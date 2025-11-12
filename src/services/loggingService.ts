/**
 * Service for centralized application logging including errors and user actions
 */

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

export enum LogCategory {
  USER_ACTION = 'user_action',
  SYSTEM = 'system',
  PERFORMANCE = 'performance',
  ANALYTICS = 'analytics',
  ERROR = 'error',
  NAVIGATION = 'navigation',
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  category: LogCategory;
  timestamp: Date;
  context?: Record<string, unknown>;
  userId?: string;
  sessionId?: string;
}

export type UserActivityReport = {
  sessionId: string | null;
  userId: string | null;
  sessionDuration: number;
  pageViews: Record<string, number>;
  featureUsage: Record<string, number>;
  errorCounts: Record<string, number>;
  performanceMetrics: Record<string, { avg: number; count: number }>;
  timestamp: string;
};

export class LoggingService {
  private enabled = true;
  private sessionId: string | null = null;
  private userId: string | null = null;
  private actionCounts: Record<string, number> = {};
  private errorCounts: Record<string, number> = {};
  private sessionStartTime: number = Date.now();

  // Track page views
  private pageViews: Record<string, number> = {};

  // Track feature usage by category
  private featureUsage: Record<string, Record<string, number>> = {};

  // Track performance metrics
  private performanceMetrics: Record<string, number[]> = {};

  // Controls if logs are sent to server
  private serverLoggingEnabled = true;

  // Log queue for batching logs to server
  private logQueue: LogEntry[] = [];

  // Max size before sending logs to server
  private readonly MAX_QUEUE_SIZE = 10;

  // Log endpoint URL
  private serverEndpoint = '/api/logs';

  // Last time logs were sent to server
  private lastLogSentTime = 0;

  // Minimum time between log batches in ms (5 seconds)
  private readonly MIN_LOG_INTERVAL = 5000;

  // Function to get Firebase auth token (set externally)
  private getAuthToken: (() => Promise<string | null>) | null = null;

  /**
   * Initialize the logging service
   */
  init(options?: {
    userId?: string;
    sessionId?: string;
    enabled?: boolean;
    serverLoggingEnabled?: boolean;
    serverEndpoint?: string;
    getAuthToken?: () => Promise<string | null>;
  }): void {
    if (options?.userId) {
      this.userId = options.userId;
    }

    if (options?.sessionId) {
      this.sessionId = options.sessionId;
    } else {
      // Generate a random session ID if not provided
      this.sessionId = Math.random().toString(36).substring(2, 15);
    }

    if (options?.enabled !== undefined) {
      this.enabled = options.enabled;
    }

    if (options?.serverLoggingEnabled !== undefined) {
      this.serverLoggingEnabled = options.serverLoggingEnabled;
    }

    if (options?.serverEndpoint) {
      this.serverEndpoint = options.serverEndpoint;
    }

    if (options?.getAuthToken) {
      this.getAuthToken = options.getAuthToken;
    }

    this.info('Logging service initialized', LogCategory.SYSTEM, {
      sessionId: this.sessionId,
      userId: this.userId,
      serverLoggingEnabled: this.serverLoggingEnabled,
    });
  }

  /**
   * Set the current user ID
   */
  setUserId(userId: string | null): void {
    this.userId = userId;
  }

  /**
   * Log a debug message
   */
  debug(
    message: string,
    category: LogCategory = LogCategory.SYSTEM,
    context?: Record<string, unknown>
  ): void {
    this.log(LogLevel.DEBUG, message, category, context);
  }

  /**
   * Log an info message
   */
  info(
    message: string,
    category: LogCategory = LogCategory.SYSTEM,
    context?: Record<string, unknown>
  ): void {
    this.log(LogLevel.INFO, message, category, context);
  }

  /**
   * Log a warning message
   */
  warn(
    message: string,
    category: LogCategory = LogCategory.SYSTEM,
    context?: Record<string, unknown>
  ): void {
    this.log(LogLevel.WARN, message, category, context);
  }

  /**
   * Log an error message
   */
  error(
    message: string,
    category: LogCategory = LogCategory.ERROR,
    context?: Record<string, unknown>
  ): void {
    this.log(LogLevel.ERROR, message, category, context);
  }

  /**
   * Log a user action
   */
  logUserAction(action: string, context?: Record<string, unknown>): void {
    this.info(action, LogCategory.USER_ACTION, context);
  }

  /**
   * Log a performance metric
   */
  logPerformance(operation: string, durationMs: number, context?: Record<string, unknown>): void {
    // Store the metric for averaging later
    if (!this.performanceMetrics[operation]) {
      this.performanceMetrics[operation] = [];
    }
    this.performanceMetrics[operation].push(durationMs);

    this.info(`${operation} completed in ${durationMs}ms`, LogCategory.PERFORMANCE, {
      ...context,
      durationMs,
    });
  }

  /**
   * Track user journey/flow through the application
   */
  trackUserFlow(screenName: string, context?: Record<string, unknown>): void {
    // Increment page view count
    this.pageViews[screenName] = (this.pageViews[screenName] || 0) + 1;

    this.info(`Screen visited: ${screenName}`, LogCategory.ANALYTICS, {
      screenName,
      viewCount: this.pageViews[screenName],
      sessionDuration: Date.now() - this.sessionStartTime,
      ...context,
    });
  }

  /**
   * Track feature usage
   */
  trackFeatureUsage(featureName: string, action: string, context?: Record<string, unknown>): void {
    const key = `${featureName}:${action}`;
    this.actionCounts[key] = (this.actionCounts[key] || 0) + 1;

    // Initialize feature category if not exists
    if (!this.featureUsage[featureName]) {
      this.featureUsage[featureName] = {};
    }

    // Increment action count for this feature
    this.featureUsage[featureName][action] = (this.featureUsage[featureName][action] || 0) + 1;

    this.info(`Feature used: ${featureName} - ${action}`, LogCategory.ANALYTICS, {
      featureName,
      action,
      count: this.actionCounts[key],
      ...context,
    });
  }

  /**
   * Track error patterns
   */
  trackErrorPattern(errorType: string, context?: Record<string, unknown>): void {
    this.errorCounts[errorType] = (this.errorCounts[errorType] || 0) + 1;

    this.warn(`Error pattern detected: ${errorType}`, LogCategory.ANALYTICS, {
      errorType,
      count: this.errorCounts[errorType],
      ...context,
    });
  }

  /**
   * Generate a user activity report
   */
  generateUserActivityReport(): UserActivityReport {
    // Calculate average performance metrics
    const avgPerformanceMetrics: Record<string, { avg: number; count: number }> = {};
    Object.entries(this.performanceMetrics).forEach(([key, values]) => {
      if (values.length > 0) {
        const sum = values.reduce((acc, val) => acc + val, 0);
        avgPerformanceMetrics[key] = {
          avg: sum / values.length,
          count: values.length,
        };
      }
    });

    // Flatten feature usage data
    const flatFeatureUsage: Record<string, number> = {};
    Object.entries(this.featureUsage).forEach(([category, actions]) => {
      Object.entries(actions).forEach(([action, count]) => {
        flatFeatureUsage[`${category}:${action}`] = count;
      });
    });

    return {
      sessionId: this.sessionId,
      userId: this.userId,
      sessionDuration: Date.now() - this.sessionStartTime,
      pageViews: this.pageViews,
      featureUsage: flatFeatureUsage,
      errorCounts: this.errorCounts,
      performanceMetrics: avgPerformanceMetrics,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Send the current activity report to the server
   */
  async sendActivityReportToServer(): Promise<void> {
    if (!this.serverLoggingEnabled) return;

    try {
      const report = this.generateUserActivityReport();

      const response = await fetch(`${this.serverEndpoint}/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        console.error('Failed to send activity report to server:', await response.text());
      }
    } catch (error) {
      console.error('Error sending activity report to server:', error);
    }
  }

  /**
   * Get summary of user actions and errors for the current session
   */
  getSessionSummary(): Record<string, unknown> {
    return {
      sessionId: this.sessionId,
      userId: this.userId,
      sessionDuration: Date.now() - this.sessionStartTime,
      actionCounts: this.actionCounts,
      errorCounts: this.errorCounts,
      pageViews: this.pageViews,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Log session summary when app is closing/session ends
   */
  async logSessionEnd(): Promise<void> {
    const summary = this.getSessionSummary();
    this.info('Session ended', LogCategory.ANALYTICS, summary);

    // Send the final report to the server
    if (this.serverLoggingEnabled) {
      await this.sendActivityReportToServer();

      // Send any remaining logs
      await this.sendLogsToServer(true);
    }
  }

  /**
   * Internal logging method that formats and outputs logs
   */
  private log(
    level: LogLevel,
    message: string,
    category: LogCategory,
    context?: Record<string, unknown>
  ): void {
    if (!this.enabled) return;

    const entry: LogEntry = {
      level,
      message,
      category,
      timestamp: new Date(),
      context,
      userId: this.userId || undefined,
      sessionId: this.sessionId || undefined,
    };

    const formattedMessage = this.formatLogMessage(entry);

    // Console logging
    switch (level) {
      case LogLevel.DEBUG:
        console.debug(formattedMessage, context || '');
        break;
      case LogLevel.INFO:
        console.info(formattedMessage, context || '');
        break;
      case LogLevel.WARN:
        console.warn(formattedMessage, context || '');
        break;
      case LogLevel.ERROR:
        console.error(formattedMessage, context || '');
        break;
    }

    // Add to server logging queue
    if (this.serverLoggingEnabled) {
      this.addToLogQueue(entry);
    }
  }

  /**
   * Add log entry to queue and send to server if queue is full or enough time has passed
   */
  private addToLogQueue(entry: LogEntry): void {
    this.logQueue.push(entry);

    const now = Date.now();
    const timeElapsed = now - this.lastLogSentTime;

    // Send logs if queue is full or enough time has passed since last send
    if (
      this.logQueue.length >= this.MAX_QUEUE_SIZE ||
      (this.logQueue.length > 0 && timeElapsed > this.MIN_LOG_INTERVAL)
    ) {
      this.sendLogsToServer();
    }
  }

  /**
   * Send log queue to server
   */
  private async sendLogsToServer(force: boolean = false): Promise<void> {
    // Don't send if queue is empty or not enough time has passed (unless forced)
    if (this.logQueue.length === 0) return;

    const now = Date.now();
    if (
      !force &&
      this.logQueue.length < this.MAX_QUEUE_SIZE &&
      now - this.lastLogSentTime < this.MIN_LOG_INTERVAL
    ) {
      return;
    }

    // Copy and clear the queue
    const logsToSend = [...this.logQueue];
    this.logQueue = [];
    this.lastLogSentTime = now;

    try {
      // Get authentication token if available
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (this.getAuthToken) {
        try {
          const token = await this.getAuthToken();
          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
          }
        } catch (error) {
          console.error('Failed to get auth token for logging:', error);
          // Continue without auth token - logs will be rejected by server
        }
      }

      const response = await fetch(this.serverEndpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(logsToSend),
      });

      if (!response.ok) {
        console.error('Failed to send logs to server:', await response.text());
        // Put the logs back in the queue if sending failed
        this.logQueue = [...logsToSend, ...this.logQueue];
      }
    } catch (error) {
      console.error('Error sending logs to server:', error);
      // Put the logs back in the queue if sending failed
      this.logQueue = [...logsToSend, ...this.logQueue];
    }
  }

  /**
   * Format a log message for consistent output
   */
  private formatLogMessage(entry: LogEntry): string {
    const timestamp = entry.timestamp.toISOString();
    const userInfo = entry.userId ? `[User: ${entry.userId}]` : '';
    const sessionInfo = entry.sessionId ? `[Session: ${entry.sessionId}]` : '';

    return `[${timestamp}][${entry.level.toUpperCase()}][${entry.category}]${userInfo}${sessionInfo} ${entry.message}`;
  }
}

// Export a singleton instance
export const loggingService = new LoggingService();
