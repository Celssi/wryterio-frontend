import { makeAutoObservable } from 'mobx';

/**
 * Store for managing editor UI state
 */
export class EditorStateStore {
  // Whether the editor is in fullscreen mode
  isFullscreen: boolean = false;

  // Whether the settings bar is visible
  showSettingsBar: boolean = false;

  /** Books/chapters navigation panel (popover on desktop, drawer on mobile). */
  isNavigationOpen: boolean = false;

  // Whether book metadata is visible
  isBookMetadataVisible: boolean = false;

  // Modal states
  isPomodoroModalOpen: boolean = false;
  isDangerModeModalOpen: boolean = false;
  isExportModalOpen: boolean = false;

  // Danger mode states
  isDangerMode: boolean = false;
  dangerGoalType: 'time' | 'words' = 'time';
  dangerGoalValue: number = 15; // Default 15 minutes or words
  dangerExtremeMode: boolean = false;
  dangerLastTypingTime: number = 0;
  dangerModeStartTime: number = 0;
  dangerWordsAtStart: number = 0;
  dangerIsIdle: boolean = false;

  // Pomodoro timer states
  isPomodoroActive: boolean = false;
  pomodoroPhase: 'work' | 'shortBreak' | 'longBreak' = 'work';
  pomodoroWorkDuration: number = 25; // Default 25 minutes
  pomodoroShortBreakDuration: number = 5; // Default 5 minutes
  pomodoroLongBreakDuration: number = 15; // Default 15 minutes
  pomodoroStartTime: number = 0;
  pomodoroCycleCount: number = 0; // Tracks completed work sessions
  pomodoroTimeRemaining: number = 0; // Remaining time in current phase (seconds)
  pomodoroTotalCycles: number = 4; // Default 4 cycles before long break

  constructor() {
    makeAutoObservable(this);

    // Bind methods to ensure proper 'this' context when used as callbacks
    this.toggleNavigation = this.toggleNavigation.bind(this);
    this.toggleSettingsBar = this.toggleSettingsBar.bind(this);
    this.closeNavigationPanel = this.closeNavigationPanel.bind(this);
    this.setFullscreen = this.setFullscreen.bind(this);
    this.setNavigationOpen = this.setNavigationOpen.bind(this);
    this.toggleDangerMode = this.toggleDangerMode.bind(this);
    this.setDangerGoalType = this.setDangerGoalType.bind(this);
    this.setDangerGoalValue = this.setDangerGoalValue.bind(this);
    this.setDangerExtremeMode = this.setDangerExtremeMode.bind(this);
    this.setDangerIdleState = this.setDangerIdleState.bind(this);
    this.updateDangerLastTypingTime = this.updateDangerLastTypingTime.bind(this);
    this.checkDangerModeGoalReached = this.checkDangerModeGoalReached.bind(this);
    this.resetDangerMode = this.resetDangerMode.bind(this);
    this.togglePomodoro = this.togglePomodoro.bind(this);
    this.resetPomodoro = this.resetPomodoro.bind(this);
    this.setPomodoroWorkDuration = this.setPomodoroWorkDuration.bind(this);
    this.setPomodoroShortBreakDuration = this.setPomodoroShortBreakDuration.bind(this);
    this.setPomodoroLongBreakDuration = this.setPomodoroLongBreakDuration.bind(this);
    this.setPomodoroTotalCycles = this.setPomodoroTotalCycles.bind(this);
    this.updatePomodoroTimeRemaining = this.updatePomodoroTimeRemaining.bind(this);
    this.advancePomodoroPhase = this.advancePomodoroPhase.bind(this);
    this.openPomodoroModal = this.openPomodoroModal.bind(this);
    this.closePomodoroModal = this.closePomodoroModal.bind(this);
    this.openDangerModeModal = this.openDangerModeModal.bind(this);
    this.closeDangerModeModal = this.closeDangerModeModal.bind(this);
    this.openExportModal = this.openExportModal.bind(this);
    this.closeExportModal = this.closeExportModal.bind(this);
    this.setBookMetadataVisible = this.setBookMetadataVisible.bind(this);
  }

  /**
   * Toggle settings bar visibility
   */
  toggleSettingsBar() {
    this.showSettingsBar = !this.showSettingsBar;
  }

  /**
   * Toggle books/chapters navigation panel
   */
  toggleNavigation() {
    this.isNavigationOpen = !this.isNavigationOpen;
  }

  /**
   * Close navigation after picking a book/chapter (popover or drawer).
   */
  closeNavigationPanel() {
    this.isNavigationOpen = false;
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
   * Set navigation panel open state
   */
  setNavigationOpen(isOpen: boolean) {
    this.isNavigationOpen = isOpen;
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
    } else {
      // 'words'
      // Check if we've written enough words since starting danger mode
      const wordsWritten = currentWordCount - this.dangerWordsAtStart;
      return wordsWritten >= this.dangerGoalValue;
    }
  }

  /**
   * Toggle Pomodoro timer
   */
  togglePomodoro() {
    this.isPomodoroActive = !this.isPomodoroActive;

    if (this.isPomodoroActive) {
      // Starting Pomodoro - initialize values
      this.pomodoroStartTime = Date.now();
      this.pomodoroPhase = 'work';
      this.pomodoroCycleCount = 0;
      this.pomodoroTimeRemaining = this.pomodoroWorkDuration * 60; // Convert to seconds
    } else {
      // Ending Pomodoro - reset values
      this.resetPomodoro();
    }
  }

  /**
   * Reset Pomodoro timer values
   */
  resetPomodoro() {
    this.pomodoroPhase = 'work';
    this.pomodoroStartTime = 0;
    this.pomodoroCycleCount = 0;
    this.pomodoroTimeRemaining = 0;
  }

  /**
   * Set Pomodoro work duration
   */
  setPomodoroWorkDuration(minutes: number) {
    this.pomodoroWorkDuration = minutes;
    if (this.isPomodoroActive && this.pomodoroPhase === 'work') {
      this.pomodoroTimeRemaining = minutes * 60;
    }
  }

  /**
   * Set Pomodoro short break duration
   */
  setPomodoroShortBreakDuration(minutes: number) {
    this.pomodoroShortBreakDuration = minutes;
    if (this.isPomodoroActive && this.pomodoroPhase === 'shortBreak') {
      this.pomodoroTimeRemaining = minutes * 60;
    }
  }

  /**
   * Set Pomodoro long break duration
   */
  setPomodoroLongBreakDuration(minutes: number) {
    this.pomodoroLongBreakDuration = minutes;
    if (this.isPomodoroActive && this.pomodoroPhase === 'longBreak') {
      this.pomodoroTimeRemaining = minutes * 60;
    }
  }

  /**
   * Set total number of cycles before a long break
   */
  setPomodoroTotalCycles(cycles: number) {
    this.pomodoroTotalCycles = cycles;
  }

  /**
   * Update remaining time in current Pomodoro phase
   */
  updatePomodoroTimeRemaining(seconds: number) {
    this.pomodoroTimeRemaining = seconds;
  }

  /**
   * Advance to the next Pomodoro phase
   */
  advancePomodoroPhase() {
    if (this.pomodoroPhase === 'work') {
      this.pomodoroCycleCount += 1;

      // After completing specified number of work sessions, take a long break
      if (this.pomodoroCycleCount % this.pomodoroTotalCycles === 0) {
        this.pomodoroPhase = 'longBreak';
        this.pomodoroTimeRemaining = this.pomodoroLongBreakDuration * 60;
      } else {
        this.pomodoroPhase = 'shortBreak';
        this.pomodoroTimeRemaining = this.pomodoroShortBreakDuration * 60;
      }
    } else {
      // After any break, go back to work phase
      this.pomodoroPhase = 'work';
      this.pomodoroTimeRemaining = this.pomodoroWorkDuration * 60;
    }

    // Reset the start time for the new phase
    this.pomodoroStartTime = Date.now();
  }

  /**
   * Open pomodoro modal
   */
  openPomodoroModal() {
    this.isPomodoroModalOpen = true;
  }

  /**
   * Close pomodoro modal
   */
  closePomodoroModal() {
    this.isPomodoroModalOpen = false;
  }

  /**
   * Open danger mode modal
   */
  openDangerModeModal() {
    this.isDangerModeModalOpen = true;
  }

  /**
   * Close danger mode modal
   */
  closeDangerModeModal() {
    this.isDangerModeModalOpen = false;
  }

  /**
   * Open export modal
   */
  openExportModal() {
    this.isExportModalOpen = true;
  }

  /**
   * Close export modal
   */
  closeExportModal() {
    this.isExportModalOpen = false;
  }

  /**
   * Set book metadata visibility
   */
  setBookMetadataVisible(isVisible: boolean) {
    this.isBookMetadataVisible = isVisible;
  }
}
