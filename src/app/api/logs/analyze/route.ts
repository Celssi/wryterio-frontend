import { NextRequest, NextResponse } from 'next/server';
import { LogCategory, LogLevel } from '@/services';
import { Storage } from '@google-cloud/storage';
import path from 'path';

// Configure Google Cloud Storage client with service account credentials
const storage = new Storage({
  keyFilename: path.resolve(process.cwd(), 'serviceaccount.json')
});
const bucketName = process.env.LOGS_BUCKET_NAME || 'wryterio-logs';
const environment = process.env.NODE_ENV || 'development';

interface LogAnalysisOptions {
  startDate?: string;
  endDate?: string;
  userId?: string;
  categories?: LogCategory[];
  levels?: LogLevel[];
  limit?: number;
}

interface AnalysisResult {
  totalLogs: number;
  logsByCategory: Record<string, number>;
  logsByLevel: Record<string, number>;
  userStats: Record<string, {
    totalLogs: number;
    sessionCount: number;
    firstSeen: string;
    lastSeen: string;
  }>;
  errorSummary: Array<{
    message: string;
    count: number;
    firstSeen: string;
    lastSeen: string;
  }>;
  topFeatures: Array<{
    feature: string;
    count: number;
  }>;
  topPages: Array<{
    page: string;
    views: number;
  }>;
}

interface ErrorSummary {
  date: string;
  environment: string;
  totalErrorCount: number;
  uniqueErrorCount: number;
  topErrors: Array<{
    message: string;
    count: number;
    uniqueUsers: string[];
    userCount: number;
    firstSeen: string;
    lastSeen: string;
    sampleContexts: Record<string, unknown>[];
  }>;
  allErrors: Array<{
    message: string;
    count: number;
    uniqueUsers: string[];
    userCount: number;
    firstSeen: string;
    lastSeen: string;
    sampleContexts: Record<string, unknown>[];
  }>;
  generatedAt: string;
}

/**
 * Handle GET requests to analyze logs
 */
export async function GET(request: NextRequest) {
  try {
    // In production, add authentication for this endpoint
    // This endpoint should only be accessible to administrators
    
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;
    const userId = searchParams.get('userId') || undefined;
    const categories = searchParams.get('categories')?.split(',') as LogCategory[] | undefined;
    const levels = searchParams.get('levels')?.split(',') as LogLevel[] | undefined;
    const limit = parseInt(searchParams.get('limit') || '1000', 10);
    const errorsOnly = searchParams.get('errorsOnly') === 'true';
    const errorSummaries = searchParams.get('errorSummaries') === 'true';
    
    // If we're looking for error summaries, fetch those directly
    if (errorSummaries) {
      const summaries = await getErrorSummaries(startDate, endDate);
      return NextResponse.json(summaries);
    }
    
    // If we're only looking for errors, use the dedicated error files
    if (errorsOnly) {
      const result = await analyzeErrorLogs({
        startDate,
        endDate,
        userId,
        limit
      });
      return NextResponse.json(result);
    }
    
    // Otherwise, analyze all logs
    const result = await analyzeLogs({
      startDate,
      endDate,
      userId,
      categories,
      levels,
      limit
    });
    
    // Return results
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error analyzing logs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * Get error summaries for the specified date range
 */
async function getErrorSummaries(startDate?: string, endDate?: string): Promise<ErrorSummary[]> {
  try {
    const bucket = storage.bucket(bucketName);
    
    // Define date range
    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(new Date().getDate() - 30)); // Default to last 30 days
    const end = endDate ? new Date(endDate) : new Date();
    
    // Get summary files using the generic function
    const summaryFiles = await getFilesFromCloudStorage(
      (year, month) => `${environment}/${year}/${month}/errors/summary_`,
      startDate,
      endDate
    );
    
    // Sort summary files by name (which includes the date)
    summaryFiles.sort();
    
    // Load each summary file
    const summaries: ErrorSummary[] = [];
    for (const filePath of summaryFiles) {
      try {
        const file = bucket.file(filePath);
        const [exists] = await file.exists();
        
        if (exists) {
          const [content] = await file.download();
          const summary = JSON.parse(content.toString()) as ErrorSummary;
          
          // Check if the summary is within the date range
          const summaryDate = new Date(summary.date);
          if (summaryDate >= start && summaryDate <= end) {
            summaries.push(summary);
          }
        }
      } catch (err) {
        console.error(`Error reading summary file ${filePath}:`, err);
      }
    }
    
    return summaries;
  } catch (error) {
    console.error('Error getting error summaries:', error);
    return [];
  }
}

/**
 * Process user statistics from a log entry
 */
function processUserStats(
  userStats: Record<string, {
    totalLogs: number;
    sessionCount: number;
    firstSeen: string;
    lastSeen: string;
  }>,
  log: any
): void {
  if (!log.userId) return;
  
  if (!userStats[log.userId]) {
    userStats[log.userId] = {
      totalLogs: 0,
      sessionCount: 0,
      firstSeen: log.timestamp.toISOString(),
      lastSeen: log.timestamp.toISOString(),
    };
    
    // Count unique sessions
    const sessions = new Set();
    if (log.sessionId) {
      sessions.add(log.sessionId);
    }
    userStats[log.userId].sessionCount = sessions.size;
  }
  
  userStats[log.userId].totalLogs++;
  
  // Update first and last seen
  if (new Date(log.timestamp) < new Date(userStats[log.userId].firstSeen)) {
    userStats[log.userId].firstSeen = log.timestamp.toISOString();
  }
  if (new Date(log.timestamp) > new Date(userStats[log.userId].lastSeen)) {
    userStats[log.userId].lastSeen = log.timestamp.toISOString();
  }
}

/**
 * Process error information from a log entry
 */
function processErrorSummary(
  errorSummary: Array<{
    message: string;
    count: number;
    firstSeen: string;
    lastSeen: string;
  }>,
  log: any
): void {
  const errorMessage = log.message;
  const existingError = errorSummary.find(e => e.message === errorMessage);
  
  if (existingError) {
    existingError.count++;
    if (new Date(log.timestamp) < new Date(existingError.firstSeen)) {
      existingError.firstSeen = log.timestamp.toISOString();
    }
    if (new Date(log.timestamp) > new Date(existingError.lastSeen)) {
      existingError.lastSeen = log.timestamp.toISOString();
    }
  } else {
    errorSummary.push({
      message: errorMessage,
      count: 1,
      firstSeen: log.timestamp.toISOString(),
      lastSeen: log.timestamp.toISOString(),
    });
  }
}

/**
 * Analyze only error logs based on provided options
 */
async function analyzeErrorLogs(options: Omit<LogAnalysisOptions, 'categories' | 'levels'>): Promise<AnalysisResult> {
  // Default result structure
  const result: AnalysisResult = {
    totalLogs: 0,
    logsByCategory: { [LogCategory.ERROR]: 0 },
    logsByLevel: { [LogLevel.ERROR]: 0 },
    userStats: {},
    errorSummary: [],
    topFeatures: [],
    topPages: [],
  };
  
  try {
    // Get error log files from Google Cloud Storage
    const errorFiles = await getErrorLogFilesFromCloudStorage(options.startDate, options.endDate);
    if (errorFiles.length === 0) {
      return result;
    }
    
    // Process each error log file
    const allErrors = [];
    for (const filePath of errorFiles) {
      const logs = await readLogsFromCloudStorage(filePath);
      allErrors.push(...logs);
    }
    
    // Filter by user ID if provided
    const filteredErrors = options.userId 
      ? allErrors.filter(log => log.userId === options.userId)
      : allErrors;
    
    // Apply limit
    const limitedErrors = filteredErrors.slice(0, options.limit || 1000);
    
    // Process errors
    result.totalLogs = limitedErrors.length;
    result.logsByCategory[LogCategory.ERROR] = limitedErrors.length;
    result.logsByLevel[LogLevel.ERROR] = limitedErrors.length;
    
    // Process each error log
    limitedErrors.forEach(log => {
      // Collect user stats using the shared function
      processUserStats(result.userStats, log);
      
      // Collect error information using the shared function
      processErrorSummary(result.errorSummary, log);
    });
    
    // Sort error summary
    result.errorSummary.sort((a, b) => b.count - a.count);
    
    return result;
  } catch (error) {
    console.error('Error analyzing error logs:', error);
    throw error;
  }
}

/**
 * Get files from Google Cloud Storage based on date range and prefix pattern
 */
async function getFilesFromCloudStorage(
  prefixGenerator: (year: number, month: string) => string,
  startDate?: string, 
  endDate?: string
): Promise<string[]> {
  try {
    const bucket = storage.bucket(bucketName);
    
    // Define date range
    const start = startDate ? new Date(startDate) : new Date(0);
    const end = endDate ? new Date(endDate) : new Date();
    
    // Calculate year/month ranges to query
    const startYear = start.getFullYear();
    const startMonth = start.getMonth() + 1;
    const endYear = end.getFullYear();
    const endMonth = end.getMonth() + 1;
    
    const filePaths: string[] = [];
    
    // Get files for each year/month in the range
    for (let year = startYear; year <= endYear; year++) {
      const monthStart = (year === startYear) ? startMonth : 1;
      const monthEnd = (year === endYear) ? endMonth : 12;
      
      for (let month = monthStart; month <= monthEnd; month++) {
        const monthStr = month.toString().padStart(2, '0');
        const prefix = prefixGenerator(year, monthStr);
        
        // List files in this prefix
        const [files] = await bucket.getFiles({ prefix });
        
        // Add file paths to the list
        filePaths.push(...files.map(file => file.name));
      }
    }
    
    return filePaths;
  } catch (error) {
    console.error('Error getting files from Google Cloud Storage:', error);
    return [];
  }
}

/**
 * Get error log files from Google Cloud Storage for the specified date range
 */
async function getErrorLogFilesFromCloudStorage(startDate?: string, endDate?: string): Promise<string[]> {
  return getFilesFromCloudStorage(
    (year, month) => `${environment}/${year}/${month}/errors/error_`,
    startDate,
    endDate
  );
}

/**
 * Analyze logs based on provided options
 */
async function analyzeLogs(options: LogAnalysisOptions): Promise<AnalysisResult> {
  // Default result structure
  const result: AnalysisResult = {
    totalLogs: 0,
    logsByCategory: {},
    logsByLevel: {},
    userStats: {},
    errorSummary: [],
    topFeatures: [],
    topPages: [],
  };
  
  try {
    // Get log files from Google Cloud Storage
    const logFiles = await getLogFilesFromCloudStorage(options.startDate, options.endDate);
    if (logFiles.length === 0) {
      return result;
    }
    
    // Process each log file
    const allLogs = [];
    for (const filePath of logFiles) {
      const logs = await readLogsFromCloudStorage(filePath);
      allLogs.push(...logs);
    }
    
    // Filter logs based on options
    const filteredLogs = filterLogs(allLogs, options);
    result.totalLogs = filteredLogs.length;
    
    // Group logs by category and level
    filteredLogs.forEach(log => {
      // Count by category
      result.logsByCategory[log.category] = (result.logsByCategory[log.category] || 0) + 1;
      
      // Count by level
      result.logsByLevel[log.level] = (result.logsByLevel[log.level] || 0) + 1;
      
      // Collect user stats using the shared function
      processUserStats(result.userStats, log);
      
      // Collect error information using the shared function
      if (log.level === LogLevel.ERROR) {
        processErrorSummary(result.errorSummary, log);
      }
      
      // Collect feature usage (ANALYTICS category)
      if (log.category === LogCategory.ANALYTICS && log.context) {
        // Track feature usage
        if (log.message.startsWith('Feature used:') && log.context.featureName && log.context.action) {
          const featureName = `${log.context.featureName}:${log.context.action}`;
          const existingFeature = result.topFeatures.find(f => f.feature === featureName);
          
          if (existingFeature) {
            existingFeature.count++;
          } else {
            result.topFeatures.push({
              feature: featureName,
              count: 1,
            });
          }
        }
        
        // Track page views
        if (log.message.startsWith('Screen visited:') && log.context.screenName) {
          const pageName = log.context.screenName as string;
          const existingPage = result.topPages.find(p => p.page === pageName);
          
          if (existingPage) {
            existingPage.views++;
          } else {
            result.topPages.push({
              page: pageName,
              views: 1,
            });
          }
        }
      }
    });
    
    // Sort results
    result.errorSummary.sort((a, b) => b.count - a.count);
    result.topFeatures.sort((a, b) => b.count - a.count);
    result.topPages.sort((a, b) => b.views - a.views);
    
    return result;
  } catch (error) {
    console.error('Error analyzing logs:', error);
    throw error;
  }
}

/**
 * Get log files from Google Cloud Storage for the specified date range
 */
async function getLogFilesFromCloudStorage(startDate?: string, endDate?: string): Promise<string[]> {
  return getFilesFromCloudStorage(
    (year, month) => `${environment}/${year}/${month}/logs_`,
    startDate,
    endDate
  );
}

/**
 * Read logs from a file in Google Cloud Storage
 */
async function readLogsFromCloudStorage(filePath: string): Promise<any[]> {
  try {
    const bucket = storage.bucket(bucketName);
    const file = bucket.file(filePath);
    
    // Check if file exists
    const [exists] = await file.exists();
    if (!exists) {
      console.warn(`File does not exist: ${filePath}`);
      return [];
    }
    
    // Download file content
    const [content] = await file.download();
    const fileContent = content.toString('utf-8');
    
    // Parse JSON Lines (one JSON object per line)
    return fileContent.split('\n')
      .filter(line => line.trim() !== '')
      .map(line => JSON.parse(line));
  } catch (error) {
    console.error(`Error reading logs from file ${filePath}:`, error);
    return [];
  }
}

/**
 * Filter logs based on options
 */
function filterLogs(logs: any[], options: LogAnalysisOptions): any[] {
  return logs.filter(log => {
    // Filter by date range
    if (options.startDate && new Date(log.timestamp) < new Date(options.startDate)) {
      return false;
    }
    if (options.endDate && new Date(log.timestamp) > new Date(options.endDate)) {
      return false;
    }
    
    // Filter by user ID
    if (options.userId && log.userId !== options.userId) {
      return false;
    }
    
    // Filter by categories
    if (options.categories && options.categories.length > 0 && 
        !options.categories.includes(log.category)) {
      return false;
    }
    
    // Filter by levels
    if (options.levels && options.levels.length > 0 && 
        !options.levels.includes(log.level)) {
      return false;
    }
    
    return true;
  }).slice(0, options.limit || 1000);
} 