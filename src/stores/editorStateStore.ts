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
    
    // Bind methods to ensure proper 'this' context when used as callbacks
    this.toggleSidebar = this.toggleSidebar.bind(this);
    this.toggleSettingsBar = this.toggleSettingsBar.bind(this);
    this.closeSidebarOnMobile = this.closeSidebarOnMobile.bind(this);
    this.setFullscreen = this.setFullscreen.bind(this);
    this.setSidebarOpen = this.setSidebarOpen.bind(this);
    this.setEditBarMount = this.setEditBarMount.bind(this);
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
}
