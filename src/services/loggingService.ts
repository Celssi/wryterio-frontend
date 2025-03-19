/**
 * Service for centralized application logging including errors and user actions
 */
import React from 'react';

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

  /**
   * Initialize the logging service
   */
  init(options?: { 
    userId?: string; 
    sessionId?: string; 
    enabled?: boolean;
    serverLoggingEnabled?: boolean;
    serverEndpoint?: string; 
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
    
    this.info('Logging service initialized', LogCategory.SYSTEM, { 
      sessionId: this.sessionId,
      userId: this.userId,
      serverLoggingEnabled: this.serverLoggingEnabled
    });
  }

  /**
   * Set the current user ID
   */
  setUserId(userId: string | null): void {
    this.userId = userId;
  }

  /**
   * Enable or disable logging
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.info(`Logging ${enabled ? 'enabled' : 'disabled'}`, LogCategory.SYSTEM);
  }
  
  /**
   * Enable or disable server-side logging
   */
  setServerLoggingEnabled(enabled: boolean): void {
    this.serverLoggingEnabled = enabled;
    this.info(`Server logging ${enabled ? 'enabled' : 'disabled'}`, LogCategory.SYSTEM);
  }
  
  /**
   * Set server endpoint for logs
   */
  setServerEndpoint(endpoint: string): void {
    this.serverEndpoint = endpoint;
  }

  /**
   * Log a debug message
   */
  debug(message: string, category: LogCategory = LogCategory.SYSTEM, context?: Record<string, unknown>): void {
    this.log(LogLevel.DEBUG, message, category, context);
  }

  /**
   * Log an info message
   */
  info(message: string, category: LogCategory = LogCategory.SYSTEM, context?: Record<string, unknown>): void {
    this.log(LogLevel.INFO, message, category, context);
  }

  /**
   * Log a warning message
   */
  warn(message: string, category: LogCategory = LogCategory.SYSTEM, context?: Record<string, unknown>): void {
    this.log(LogLevel.WARN, message, category, context);
  }

  /**
   * Log an error message
   */
  error(message: string, category: LogCategory = LogCategory.ERROR, context?: Record<string, unknown>): void {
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
    
    this.info(
      `${operation} completed in ${durationMs}ms`, 
      LogCategory.PERFORMANCE, 
      { ...context, durationMs }
    );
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
      ...context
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
      ...context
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
      ...context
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
          count: values.length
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
      timestamp: new Date().toISOString()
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
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(report)
      });
      
      if (!response.ok) {
        console.error('Failed to send activity report to server:', await response.text());
      }
    } catch (error) {
      console.error('Error sending activity report to server:', error);
    }
  }
  
  /**
   * Clear tracking data (useful for testing)
   */
  clearTrackingData(): void {
    this.actionCounts = {};
    this.errorCounts = {};
    this.pageViews = {};
    this.featureUsage = {};
    this.performanceMetrics = {};
    this.sessionStartTime = Date.now();
    
    this.debug('Tracking data cleared', LogCategory.SYSTEM);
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
      timestamp: new Date().toISOString()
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
  private log(level: LogLevel, message: string, category: LogCategory, context?: Record<string, unknown>): void {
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
    if (this.logQueue.length >= this.MAX_QUEUE_SIZE || 
        (this.logQueue.length > 0 && timeElapsed > this.MIN_LOG_INTERVAL)) {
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
    if (!force && this.logQueue.length < this.MAX_QUEUE_SIZE && 
        now - this.lastLogSentTime < this.MIN_LOG_INTERVAL) {
      return;
    }
    
    // Copy and clear the queue
    const logsToSend = [...this.logQueue];
    this.logQueue = [];
    this.lastLogSentTime = now;
    
    try {
      const response = await fetch(this.serverEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(logsToSend)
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

  /**
   * Get error logs or summaries from the server
   * @param options Options for fetching error logs
   * @returns The requested error data
   */
  async getErrorLogs(options: {
    startDate?: string;
    endDate?: string;
    userId?: string;
    summariesOnly?: boolean;
    limit?: number;
  } = {}): Promise<any> {
    try {
      const params = new URLSearchParams();
      
      if (options.startDate) {
        params.append('startDate', options.startDate);
      }
      
      if (options.endDate) {
        params.append('endDate', options.endDate);
      }
      
      if (options.userId) {
        params.append('userId', options.userId);
      }
      
      if (options.limit) {
        params.append('limit', options.limit.toString());
      }
      
      // Always filter for errors
      params.append('errorsOnly', 'true');
      
      // If we want summaries, add that parameter
      if (options.summariesOnly) {
        params.append('errorSummaries', 'true');
      }
      
      const url = `/api/logs/analyze?${params.toString()}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch error logs: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching error logs:', error);
      throw error;
    }
  }
  
  /**
   * Get a daily error summary for the specified date
   * @param date The date to get the summary for (defaults to today)
   * @returns The error summary for the specified date
   */
  async getErrorSummaryForDate(date: string = new Date().toISOString().split('T')[0]): Promise<any> {
    try {
      // Convert to ISO format if needed
      const formattedDate = date.includes('T') ? date : `${date}T00:00:00.000Z`;
      
      // Get summary for just this date
      return this.getErrorLogs({
        startDate: formattedDate,
        endDate: formattedDate,
        summariesOnly: true
      });
    } catch (error) {
      console.error(`Error fetching error summary for date ${date}:`, error);
      throw error;
    }
  }

  /**
   * Automatically track a page visit without requiring explicit tracking code in each page
   * @param Component The Next.js page component to wrap
   * @returns The wrapped component with automatic page tracking
   */
  withPageTracking<P extends object>(Component: React.ComponentType<P>): React.ComponentType<P> {
    const displayName = Component.displayName || Component.name || 'UnknownPage';
    
    const TrackedComponent = (props: P) => {
      React.useEffect(() => {
        // Get the current route
        const pathname = window.location.pathname;
        this.trackUserFlow(pathname, { 
          component: displayName,
          referrer: document.referrer || undefined
        });
      }, []);
      
      return React.createElement(Component, props);
    };
    
    TrackedComponent.displayName = `TrackedPage(${displayName})`;
    return TrackedComponent;
  }
  
  /**
   * Create a custom hook to automatically track component rendering
   * @param componentName Name of the component using this hook
   * @param options Additional options for tracking
   */
  useComponentTracking(componentName: string, options?: { 
    trackMounts?: boolean, 
    trackUnmounts?: boolean,
    trackRerenders?: boolean,
    additionalContext?: Record<string, unknown>
  }): void {
    const { 
      trackMounts = true, 
      trackUnmounts = false,
      trackRerenders = false,
      additionalContext = {}
    } = options || {};
    
    // Track initial render
    const renderCountRef = React.useRef(0);
    
    React.useEffect(() => {
      if (trackMounts) {
        this.debug(`Component mounted: ${componentName}`, LogCategory.ANALYTICS, {
          componentName,
          event: 'mount',
          ...additionalContext
        });
      }
      
      return () => {
        if (trackUnmounts) {
          this.debug(`Component unmounted: ${componentName}`, LogCategory.ANALYTICS, {
            componentName,
            event: 'unmount',
            renderCount: renderCountRef.current,
            ...additionalContext
          });
        }
      };
    }, []);
    
    // Track re-renders
    React.useEffect(() => {
      renderCountRef.current++;
      
      if (trackRerenders && renderCountRef.current > 1) {
        this.debug(`Component re-render: ${componentName}`, LogCategory.ANALYTICS, {
          componentName,
          event: 're-render',
          renderCount: renderCountRef.current,
          ...additionalContext
        });
      }
    });
  }
  
  /**
   * Create a HOC to automatically track component rendering
   * @param Component The component to wrap with tracking
   * @param options Additional options for tracking
   */
  withComponentTracking<P extends object>(
    Component: React.ComponentType<P>,
    options?: {
      trackMounts?: boolean,
      trackUnmounts?: boolean,
      trackRerenders?: boolean,
      additionalContext?: Record<string, unknown> | ((props: P) => Record<string, unknown>)
    }
  ): React.ComponentType<P> {
    const displayName = Component.displayName || Component.name || 'UnknownComponent';
    
    const TrackedComponent = (props: P) => {
      const additionalContext = typeof options?.additionalContext === 'function'
        ? options.additionalContext(props)
        : options?.additionalContext || {};
        
      this.useComponentTracking(displayName, {
        ...options,
        additionalContext
      });
      
      return React.createElement(Component, props);
    };
    
    TrackedComponent.displayName = `TrackedComponent(${displayName})`;
    return TrackedComponent;
  }
  
  /**
   * Create a function that automatically tracks its execution and performance
   * @param fn The function to wrap
   * @param actionName The name of the action for tracking
   * @param category The category for the log
   */
  trackFunction<T extends (...args: any[]) => any>(
    fn: T,
    actionName: string,
    category: LogCategory = LogCategory.USER_ACTION
  ): (...args: Parameters<T>) => ReturnType<T> {
    return (...args: Parameters<T>): ReturnType<T> => {
      const start = performance.now();
      
      try {
        const result = fn(...args);
        
        // Check if the result is a promise
        if (result instanceof Promise) {
          return result
            .then(value => {
              const duration = performance.now() - start;
              this.logPerformance(actionName, duration);
              this.logUserAction(actionName, { 
                category,
                status: 'success',
                duration,
                timestamp: new Date().toISOString()
              });
              return value;
            })
            .catch((error: unknown) => {
              const duration = performance.now() - start;
              const errorMessage = error instanceof Error ? error.message : String(error);
              const errorStack = error instanceof Error ? error.stack : undefined;
              
              this.error(`Error in ${actionName}: ${errorMessage}`, LogCategory.ERROR, {
                action: actionName,
                duration,
                error: String(error),
                stack: errorStack
              });
              throw error;
            }) as ReturnType<T>;
        }
        
        // Handle synchronous functions
        const duration = performance.now() - start;
        this.logPerformance(actionName, duration);
        this.logUserAction(actionName, { 
          category,
          status: 'success',
          duration,
          timestamp: new Date().toISOString()
        });
        
        return result;
      } catch (error: unknown) {
        const duration = performance.now() - start;
        const errorMessage = error instanceof Error ? error.message : String(error);
        const errorStack = error instanceof Error ? error.stack : undefined;
        
        this.error(`Error in ${actionName}: ${errorMessage}`, LogCategory.ERROR, {
          action: actionName,
          duration,
          error: String(error),
          stack: errorStack
        });
        throw error;
      }
    };
  }
  
  /**
   * Create a utility to track form submissions
   * @param options Options for form tracking
   */
  createFormTracker(options: {
    formName: string,
    trackFieldChanges?: boolean,
    trackSubmit?: boolean,
    trackErrors?: boolean,
    additionalContext?: Record<string, unknown>
  }) {
    const {
      formName,
      trackFieldChanges = true,
      trackSubmit = true,
      trackErrors = true,
      additionalContext = {}
    } = options;
    
    return {
      // Track form field changes
      handleFieldChange: trackFieldChanges ? (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const fieldName = e.target.name || e.target.id || 'unknown-field';
        const fieldType = e.target.type || 'unknown-type';
        
        this.debug(`Form field changed: ${fieldName}`, LogCategory.USER_ACTION, {
          formName,
          fieldName,
          fieldType,
          event: 'field-change',
          ...additionalContext
        });
      } : undefined,
      
      // Track form submission
      handleSubmit: trackSubmit ? (e: React.FormEvent<HTMLFormElement>, data?: Record<string, unknown>) => {
        e.preventDefault();
        
        this.info(`Form submitted: ${formName}`, LogCategory.USER_ACTION, {
          formName,
          event: 'submit',
          data,
          ...additionalContext
        });
        
        return true; // Allow form submission to continue
      } : undefined,
      
      // Track form errors
      trackError: trackErrors ? (error: Error | string, fieldName?: string) => {
        const errorMessage = typeof error === 'string' ? error : error.message;
        
        this.error(`Form error: ${errorMessage}`, LogCategory.ERROR, {
          formName,
          fieldName,
          error: errorMessage,
          event: 'form-error',
          ...additionalContext
        });
      } : undefined
    };
  }
}

// Export a singleton instance
export const loggingService = new LoggingService(); 