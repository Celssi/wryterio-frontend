import { UserActivityReport } from '@/services';
import { getAuthenticatedUserId, requireAuth } from '@/utils/apiAuth';
import { apiRateLimiter, applyRateLimit } from '@/utils/rateLimiter';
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
 * Handle POST requests to store user activity reports
 */
export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitResponse = applyRateLimit(request, apiRateLimiter);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    // Require authentication
    const authResponse = await requireAuth(request);
    if (authResponse) {
      return authResponse;
    }

    // Get authenticated user ID and verify it matches the report
    const authenticatedUserId = await getAuthenticatedUserId(request);

    // Check request content type
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return NextResponse.json({ error: 'Only JSON content is supported' }, { status: 415 });
    }

    // Parse report
    const report: UserActivityReport = await request.json();

    if (!report || typeof report !== 'object') {
      return NextResponse.json({ error: 'Invalid report format' }, { status: 400 });
    }

    // Verify that the report's userId matches the authenticated user
    if (report.userId && report.userId !== authenticatedUserId) {
      return NextResponse.json(
        { error: 'Forbidden - You can only submit reports for your own account' },
        { status: 403 }
      );
    }

    // Ensure the report has the correct userId
    report.userId = authenticatedUserId;

    // Store report in Google Cloud Storage
    await storeReportInCloudStorage(report);

    // Success
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing activity report:', error);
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
 * Store user activity report in Google Cloud Storage
 * Organizes reports by environment, year, and month
 */
async function storeReportInCloudStorage(report: UserActivityReport) {
  if (!report) return;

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

    // Create directory structure based on dates
    const userId = report.userId || 'anonymous';
    const sessionId = report.sessionId || 'unknown';
    const timestamp = now.toISOString().replace(/[:.]/g, '-');

    // Create paths
    // Main report file path: environment/year/month/reports/report_userId_sessionId_timestamp.json
    const reportPath = `${environment}/${year}/${month}/reports/report_${userId}_${sessionId}_${timestamp}.json`;

    // Daily summary file path: environment/year/month/summaries/summary_YYYY-MM-DD.jsonl
    const summaryPath = `${environment}/${year}/${month}/summaries/summary_${year}-${month}-${day}.jsonl`;

    // Store the full report
    const reportFile = bucket.file(reportPath);
    await reportFile.save(JSON.stringify(report, null, 2), {
      contentType: 'application/json',
      metadata: {
        environment,
        year: year.toString(),
        month,
        day,
        userId,
        sessionId,
        sessionDuration: report.sessionDuration.toString(),
      },
    });

    // Create a summary for quick analysis
    const summary = createReportSummary(report);

    // Append summary to the daily summary file
    const summaryFile = bucket.file(summaryPath);
    const [summaryExists] = await summaryFile.exists();

    if (summaryExists) {
      // Append to existing file
      const summaryLine = JSON.stringify(summary) + '\n';
      await summaryFile.save(summaryLine, {
        contentType: 'application/x-jsonlines',
        resumable: false,
        metadata: {
          environment,
          year: year.toString(),
          month,
          day,
        },
      });
    } else {
      // Create new file
      await summaryFile.save(JSON.stringify(summary) + '\n', {
        contentType: 'application/x-jsonlines',
        metadata: {
          environment,
          year: year.toString(),
          month,
          day,
        },
      });
    }

    console.log(`Report uploaded to ${bucketName}/${reportPath}`);
    console.log(`Summary updated at ${bucketName}/${summaryPath}`);
  } catch (error) {
    console.error('Error storing report in Google Cloud Storage:', error);
    throw error;
  }
}

/**
 * Create a simplified summary of the report for easy analysis
 */
function createReportSummary(report: UserActivityReport) {
  return {
    timestamp: report.timestamp,
    userId: report.userId,
    sessionId: report.sessionId,
    sessionDuration: report.sessionDuration,
    pageViewCount: Object.keys(report.pageViews).length,
    totalPageViews: Object.values(report.pageViews).reduce((sum, count) => sum + count, 0),
    featureUsageCount: Object.keys(report.featureUsage).length,
    errorCount: Object.keys(report.errorCounts).length,
    mostViewedPages: getTopEntries(report.pageViews, 3),
    mostUsedFeatures: getTopEntries(report.featureUsage, 3),
    mostCommonErrors: getTopEntries(report.errorCounts, 3),
  };
}

/**
 * Get top entries from a record by value
 */
function getTopEntries(record: Record<string, number>, count: number): Array<[string, number]> {
  return Object.entries(record)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count);
}
