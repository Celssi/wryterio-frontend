/**
 * Alert Models
 * 
 * This file contains models related to the alert/notification system.
 */

/**
 * Types of alerts that can be displayed
 */
export type AlertType = 'success' | 'error' | 'warning' | 'info';

/**
 * Data structure for an alert notification
 */
export interface AlertData {
  id: string;
  message: string;
  type: AlertType;
  title?: string;
  duration?: number;
}

/**
 * Context interface for the alert system
 */
export interface AlertContextType {
  showAlert: (message: string, type?: AlertType, title?: string, duration?: number) => void;
} 