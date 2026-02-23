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
   * Show a toast notification using a translation key
   *
   * @param translationKey The key for the toast message in translations
   * @param t Translation function
   * @param type The toast type (success, error, info)
   */
  showTranslatedToast(
    translationKey: string,
    t: TranslationFunction,
    type: ToastType = 'success'
  ): void {
    const toastData = t.raw(translationKey) as { title: string; message: string };
    this.showToast(toastData.title, toastData.message, type);
  }
}

export type ToastType = 'success' | 'error' | 'info';

/**
 * Type definition for translation function
 */
export type TranslationFunction = {
  (key: string, params?: object): string;
  raw: (key: string) => { title: string; message: string };
};

// Export a singleton instance
export const toastService = new ToastService();
