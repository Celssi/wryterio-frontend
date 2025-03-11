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

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Toggle fullscreen mode
   */
  toggleFullscreen() {
    this.isFullscreen = !this.isFullscreen;

    // When entering fullscreen, handle document body styles
    if (this.isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  /**
   * Toggle settings bar visibility
   */
  toggleSettingsBar() {
    this.showSettingsBar = !this.showSettingsBar;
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
   * Set settings bar visibility explicitly
   */
  setShowSettingsBar(show: boolean) {
    this.showSettingsBar = show;
  }

  /**
   * Set sidebar visibility explicitly
   */
  setSidebarOpen(isOpen: boolean) {
    this.isSidebarOpen = isOpen;
  }

  /**
   * Reset the editor state
   */
  reset() {
    this.isFullscreen = false;
    this.showSettingsBar = true;
    this.isSidebarOpen = false;
    document.body.style.overflow = '';
  }
} 