/**
 * Service for managing toast notifications throughout the application
 */
export class ToastService {
  private showToastFn: ((title: string, message: string, type: ToastType) => void) | null = null;

  /**
   * Register a toast handler function
   * 
   * @param showToastFn The function to call when showing a toast
   */
  registerToastHandler(showToastFn: (title: string, message: string, type: ToastType) => void) {
    this.showToastFn = showToastFn;
  }

  /**
   * Show a toast notification
   * 
   * @param title The toast title
   * @param message The toast message
   * @param type The toast type (success, error, info)
   */
  showToast(title: string, message: string, type: ToastType = 'info') {
    if (this.showToastFn) {
      this.showToastFn(title, message, type);
    } else {
      console.warn('Toast handler not registered. Call registerToastHandler first.');
    }
  }

  /**
   * Show a success toast
   * 
   * @param title The toast title
   * @param message The toast message
   */
  success(title: string, message: string) {
    this.showToast(title, message, 'success');
  }

  /**
   * Show an error toast
   * 
   * @param title The toast title
   * @param message The toast message
   */
  error(title: string, message: string) {
    this.showToast(title, message, 'error');
  }

  /**
   * Show an info toast
   * 
   * @param title The toast title
   * @param message The toast message
   */
  info(title: string, message: string) {
    this.showToast(title, message, 'info');
  }
}

export type ToastType = 'success' | 'error' | 'info';

// Export a singleton instance
export const toastService = new ToastService(); 