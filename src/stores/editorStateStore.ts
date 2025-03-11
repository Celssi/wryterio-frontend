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

  constructor() {
    makeAutoObservable(this, {
      editBarMount: false, // Don't make this observable as it's a DOM element
    });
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
   * Set settings bar visibility explicitly
   */
  setShowSettingsBar(show: boolean) {
    this.showSettingsBar = show;
    this.updateEditBarMount();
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
      const mountPoint = document.getElementById('chapter-edit-placeholder');
      this.editBarMount = mountPoint;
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
   * Reset the editor state
   */
  reset() {
    this.isFullscreen = false;
    this.showSettingsBar = true;
    this.isSidebarOpen = false;
    this.editBarMount = null;
    document.body.style.overflow = '';
  }
}
