import { makeAutoObservable } from 'mobx';

/**
 * Store for managing editor UI state
 */
export class EditorStateStore {
  // Whether the editor is in fullscreen mode
  isFullscreen: boolean = false;

  // Whether the settings bar is visible
  showSettingsBar: boolean = true;

  // Whether the sidebar is open (especially important for mobile)
  isSidebarOpen: boolean = false;

  // Edit bar mount point element
  editBarMount: HTMLElement | null = null;

  // Danger mode states
  isDangerMode: boolean = false;
  dangerGoalType: 'time' | 'words' = 'time';
  dangerGoalValue: number = 15; // Default 15 minutes or words
  dangerExtremeMode: boolean = false;
  dangerLastTypingTime: number = 0;
  dangerModeStartTime: number = 0;
  dangerWordsAtStart: number = 0;
  dangerIsIdle: boolean = false;

  constructor() {
    makeAutoObservable(this, {
      editBarMount: false, // Don't make this observable as it's a DOM element
    });

    // Bind methods to ensure proper 'this' context when used as callbacks
    this.toggleSidebar = this.toggleSidebar.bind(this);
    this.toggleSettingsBar = this.toggleSettingsBar.bind(this);
    this.closeSidebarOnMobile = this.closeSidebarOnMobile.bind(this);
    this.setFullscreen = this.setFullscreen.bind(this);
    this.setSidebarOpen = this.setSidebarOpen.bind(this);
    this.setEditBarMount = this.setEditBarMount.bind(this);
    this.toggleDangerMode = this.toggleDangerMode.bind(this);
    this.setDangerGoalType = this.setDangerGoalType.bind(this);
    this.setDangerGoalValue = this.setDangerGoalValue.bind(this);
    this.setDangerExtremeMode = this.setDangerExtremeMode.bind(this);
    this.setDangerIdleState = this.setDangerIdleState.bind(this);
    this.updateDangerLastTypingTime = this.updateDangerLastTypingTime.bind(this);
    this.checkDangerModeGoalReached = this.checkDangerModeGoalReached.bind(this);
    this.resetDangerMode = this.resetDangerMode.bind(this);
  }

  /**
   * Toggle settings bar visibility
   */
  toggleSettingsBar() {
    this.showSettingsBar = !this.showSettingsBar;
    this.updateEditBarMount();
  }

  /**
   * Toggle sidebar visibility
   */
  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  /**
   * Close sidebar (typically used on mobile when selecting an item)
   */
  closeSidebarOnMobile() {
    if (window.innerWidth < 768) {
      this.isSidebarOpen = false;
    }
  }

  /**
   * Set fullscreen state explicitly
   */
  setFullscreen(isFullscreen: boolean) {
    this.isFullscreen = isFullscreen;

    // Update body styles
    if (this.isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  /**
   * Set sidebar visibility explicitly
   */
  setSidebarOpen(isOpen: boolean) {
    this.isSidebarOpen = isOpen;
  }

  /**
   * Set the edit bar mount element
   */
  setEditBarMount() {
    this.updateEditBarMount();
  }

  /**
   * Update the edit bar mount element
   */
  private updateEditBarMount() {
    if (this.showSettingsBar) {
      this.editBarMount = document.getElementById('chapter-edit-placeholder');
    } else {
      this.editBarMount = null;
    }
  }

  /**
   * Get the edit bar mount element
   */
  getEditBarMount(): HTMLElement | null {
    return this.editBarMount;
  }

  /**
   * Toggle danger mode
   */
  toggleDangerMode(currentWordCount?: number) {
    this.isDangerMode = !this.isDangerMode;
    
    if (this.isDangerMode) {
      // Starting danger mode - initialize values
      this.dangerModeStartTime = Date.now();
      this.dangerLastTypingTime = Date.now();
      this.dangerWordsAtStart = currentWordCount || 0;
      this.dangerIsIdle = false;
    } else {
      // Ending danger mode - reset values
      this.resetDangerMode();
    }
  }

  /**
   * Reset danger mode values
   */
  resetDangerMode() {
    this.dangerIsIdle = false;
    this.dangerLastTypingTime = 0;
    this.dangerModeStartTime = 0;
    this.dangerWordsAtStart = 0;
  }

  /**
   * Set danger goal type
   */
  setDangerGoalType(type: 'time' | 'words') {
    this.dangerGoalType = type;
  }

  /**
   * Set danger goal value
   */
  setDangerGoalValue(value: number) {
    this.dangerGoalValue = value;
  }

  /**
   * Set danger extreme mode
   */
  setDangerExtremeMode(enabled: boolean) {
    this.dangerExtremeMode = enabled;
  }

  /**
   * Set danger idle state
   */
  setDangerIdleState(isIdle: boolean) {
    this.dangerIsIdle = isIdle;
  }

  /**
   * Update the last typing time
   */
  updateDangerLastTypingTime() {
    this.dangerLastTypingTime = Date.now();
    this.dangerIsIdle = false;
  }

  /**
   * Check if the danger mode goal has been reached
   * @param currentWordCount The current word count
   * @returns boolean indicating if goal is reached
   */
  checkDangerModeGoalReached(currentWordCount: number): boolean {
    if (!this.isDangerMode) return false;
    
    if (this.dangerGoalType === 'time') {
      // Check if we've reached the time goal (minutes)
      const elapsedMinutes = (Date.now() - this.dangerModeStartTime) / (1000 * 60);
      return elapsedMinutes >= this.dangerGoalValue;
    } else { // 'words'
      // Check if we've written enough words since starting danger mode
      const wordsWritten = currentWordCount - this.dangerWordsAtStart;
      return wordsWritten >= this.dangerGoalValue;
    }
  }
}
