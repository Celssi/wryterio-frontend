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

  /**
   * Initialize the logging service
   */
  init(options?: {
    userId?: string;
    sessionId?: string;
    enabled?: boolean;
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

    this.info('Logging service initialized', LogCategory.SYSTEM, {
      sessionId: this.sessionId,
      userId: this.userId,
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
  logSessionEnd(): void {
    const summary = this.getSessionSummary();
    this.info('Session ended', LogCategory.ANALYTICS, summary);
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
