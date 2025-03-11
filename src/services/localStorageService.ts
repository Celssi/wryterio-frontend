/**
 * Service for handling localStorage interactions
 */
export class LocalStorageService {
  /**
   * Save data to localStorage
   * 
   * @param key The key to save under
   * @param data The data to save
   */
  saveData<T>(key: string, data: T): void {
    try {
      const serializedData = JSON.stringify(data);
      localStorage.setItem(key, serializedData);
    } catch (error) {
      console.error(`Error saving data to localStorage: ${error}`);
    }
  }

  /**
   * Load data from localStorage
   * 
   * @param key The key to load
   * @returns The loaded data, or null if not found
   */
  loadData<T>(key: string): T | null {
    try {
      const serializedData = localStorage.getItem(key);
      if (serializedData === null) {
        return null;
      }
      return JSON.parse(serializedData) as T;
    } catch (error) {
      console.error(`Error loading data from localStorage: ${error}`);
      return null;
    }
  }

  /**
   * Remove data from localStorage
   * 
   * @param key The key to remove
   */
  removeData(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing data from localStorage: ${error}`);
    }
  }

  /**
   * Check if localStorage has a key
   * 
   * @param key The key to check
   * @returns Whether the key exists
   */
  hasData(key: string): boolean {
    return localStorage.getItem(key) !== null;
  }

  /**
   * Clear all data from localStorage
   */
  clearAll(): void {
    try {
      localStorage.clear();
    } catch (error) {
      console.error(`Error clearing localStorage: ${error}`);
    }
  }
}

// Export a singleton instance
export const localStorageService = new LocalStorageService(); 