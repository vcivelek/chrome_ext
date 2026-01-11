/**
 * No For You Tab - Popup Script
 * Handles the popup UI and storage management
 */

(function() {
  'use strict';

  const toggle = document.getElementById('enableToggle');
  const status = document.getElementById('status');

  /**
   * Update the UI based on enabled state
   */
  function updateUI(enabled) {
    toggle.checked = enabled;
    status.textContent = enabled ? 'Enabled' : 'Disabled';
  }

  /**
   * Load the current enabled state from storage
   */
  async function loadState() {
    try {
      const result = await chrome.storage.local.get(['enabled']);
      const enabled = result.enabled !== false; // default to true
      updateUI(enabled);
    } catch (error) {
      console.error('[NoForYou] Error loading state:', error);
      updateUI(true);
    }
  }

  /**
   * Save the enabled state to storage
   */
  async function saveState(enabled) {
    try {
      await chrome.storage.local.set({ enabled });
      updateUI(enabled);
      
      // Notify content script by sending a message (optional, storage.onChanged also works)
      try {
        const [tab] = await chrome.tabs.query({ 
          active: true, 
          currentWindow: true 
        });
        if (tab && tab.url && (
          tab.url.includes('x.com') || 
          tab.url.includes('twitter.com')
        )) {
          chrome.tabs.reload(tab.id);
        }
      } catch (error) {
        // Ignore errors, storage.onChanged will handle it
      }
    } catch (error) {
      console.error('[NoForYou] Error saving state:', error);
    }
  }

  /**
   * Handle toggle change
   */
  toggle.addEventListener('change', (e) => {
    saveState(e.target.checked);
  });

  // Load state on popup open
  loadState();
})();

