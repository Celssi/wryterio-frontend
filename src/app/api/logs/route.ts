import { adminAuth } from '@/lib/firebase-admin';
import { LogEntry, LogLevel } from '@/services';
import { Storage } from '@google-cloud/storage';
import { NextRequest, NextResponse } from 'next/server';
import path from 'path';

// Configure Google Cloud Storage client with service account credentials
const storage = new Storage({
  keyFilename: path.resolve(process.cwd(), 'serviceaccount.json'),
});
const bucketName = process.env.LOGS_BUCKET_NAME || 'wryterio-logs';
const environment = process.env.NODE_ENV || 'development';

/**
 * Handle POST requests to store logs
 */
export async function POST(request: NextRequest) {
  try {
    // Verify Firebase authentication token
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized - Missing or invalid authorization header' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
      // Verify the Firebase ID token
      await adminAuth.verifyIdToken(token);
    } catch (authError) {
      console.error('Authentication failed:', authError);
      return NextResponse.json({ error: 'Unauthorized - Invalid token' }, { status: 401 });
    }

    // Check request content type
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return NextResponse.json({ error: 'Only JSON content is supported' }, { status: 415 });
    }

    // Parse log entries
    const logs: LogEntry[] = await request.json();

    if (!Array.isArray(logs)) {
      return NextResponse.json({ error: 'Invalid log format' }, { status: 400 });
    }

    // Write logs to Google Cloud Storage
    await storeLogsInCloudStorage(logs);

    // Success
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing logs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * Handle GET requests (not allowed)
 */
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

/**
 * Store logs in Google Cloud Storage
 * Organizes logs by environment, year, and month
 * Stores ERROR level logs in separate files
 */
async function storeLogsInCloudStorage(logs: LogEntry[]) {
  if (!logs || logs.length === 0) return;

  try {
    // Ensure the bucket exists
    const bucket = storage.bucket(bucketName);
    const exists = await bucket.exists();

    if (!exists[0]) {
      await bucket.create();
    }

    // Get current date for file naming
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0'); // 01-12
    const day = now.getDate().toString().padStart(2, '0'); // 01-31
    const timestamp = now.toISOString().replace(/[:.]/g, '-');

    // Create path: environment/year/month/logs_YYYY-MM-DD_timestamp.jsonl
    const allLogsPath = `${environment}/${year}/${month}/logs_${year}-${month}-${day}_${timestamp}.jsonl`;

    // Create error logs path: environment/year/month/errors/error_YYYY-MM-DD_timestamp.jsonl
    const errorLogsPath = `${environment}/${year}/${month}/errors/error_${year}-${month}-${day}_${timestamp}.jsonl`;

    // Separate error logs from all logs
    const errorLogs = logs.filter(log => log.level === LogLevel.ERROR);
    const hasErrorLogs = errorLogs.length > 0;

    // Format logs as JSON Lines (one JSON object per line)
    const allLogLines = logs.map(log => JSON.stringify(log)).join('\n') + '\n';

    // Upload all logs
    const allLogsFile = bucket.file(allLogsPath);
    await allLogsFile.save(allLogLines, {
      contentType: 'application/x-jsonlines',
      metadata: {
        environment,
        year: year.toString(),
        month,
        day,
        logCount: logs.length.toString(),
        errorCount: errorLogs.length.toString(),
      },
    });

    // If there are error logs, store them separately
    if (hasErrorLogs) {
      const errorLogLines = errorLogs.map(log => JSON.stringify(log)).join('\n') + '\n';
      const errorLogsFile = bucket.file(errorLogsPath);

      await errorLogsFile.save(errorLogLines, {
        contentType: 'application/x-jsonlines',
        metadata: {
          environment,
          year: year.toString(),
          month,
          day,
          errorCount: errorLogs.length.toString(),
        },
      });

      console.log(`Error logs uploaded to ${bucketName}/${errorLogsPath}`);
    }

    console.log(`All logs uploaded to ${bucketName}/${allLogsPath}`);

    // If there are a significant number of errors, also create a daily error summary
    if (errorLogs.length >= 5) {
      await createErrorSummary(errorLogs, year, month, day);
    }
  } catch (error) {
    console.error('Error storing logs in Google Cloud Storage:', error);
    throw error;
  }
}

/**
 * Create a daily summary of errors for quick review
 */
async function createErrorSummary(errorLogs: LogEntry[], year: number, month: string, day: string) {
  try {
    const bucket = storage.bucket(bucketName);

    // Path for daily error summary: environment/year/month/errors/summary_YYYY-MM-DD.json
    const summaryPath = `${environment}/${year}/${month}/errors/summary_${year}-${month}-${day}.json`;

    // Check if summary already exists
    const summaryFile = bucket.file(summaryPath);

    // Group errors by message
    const errorGroups: Record<
      string,
      {
        count: number;
        message: string;
        contexts: Record<string, unknown>[];
        userIds: Set<string>;
        firstSeen: Date;
        lastSeen: Date;
      }
    > = {};

    // Process each error log
    errorLogs.forEach(log => {
      const errorKey = log.message;
      if (!errorGroups[errorKey]) {
        errorGroups[errorKey] = {
          count: 0,
          message: log.message,
          contexts: [],
          userIds: new Set(),
          firstSeen: new Date(log.timestamp),
          lastSeen: new Date(log.timestamp),
        };
      }

      // Update the error group
      const group = errorGroups[errorKey];
      group.count++;

      if (log.context) {
        group.contexts.push(log.context);
      }

      if (log.userId) {
        group.userIds.add(log.userId);
      }

      // Update timestamps
      const logTime = new Date(log.timestamp);
      if (logTime < group.firstSeen) {
        group.firstSeen = logTime;
      }
      if (logTime > group.lastSeen) {
        group.lastSeen = logTime;
      }
    });

    // Convert to array and sort by count
    const sortedErrors = Object.values(errorGroups)
      .map(group => ({
        message: group.message,
        count: group.count,
        uniqueUsers: Array.from(group.userIds),
        userCount: group.userIds.size,
        firstSeen: group.firstSeen.toISOString(),
        lastSeen: group.lastSeen.toISOString(),
        // Include up to 5 sample contexts
        sampleContexts: group.contexts.slice(0, 5),
      }))
      .sort((a, b) => b.count - a.count);

    // Create summary object
    const summary = {
      date: `${year}-${month}-${day}`,
      environment,
      totalErrorCount: errorLogs.length,
      uniqueErrorCount: sortedErrors.length,
      topErrors: sortedErrors.slice(0, 10), // Top 10 errors
      allErrors: sortedErrors,
      generatedAt: new Date().toISOString(),
    };

    // Save the summary
    await summaryFile.save(JSON.stringify(summary, null, 2), {
      contentType: 'application/json',
      metadata: {
        environment,
        year: year.toString(),
        month,
        day,
        errorCount: errorLogs.length.toString(),
        uniqueErrorCount: sortedErrors.length.toString(),
      },
    });

    console.log(`Error summary created at ${bucketName}/${summaryPath}`);
  } catch (error) {
    console.error('Error creating error summary:', error);
    // Don't throw here - this is a non-critical operation
  }
}
