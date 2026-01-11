/**
 * No For You Tab - Content Script
 * Hides the "For you" tab on X.com and auto-selects "Following" if needed
 */

(function() {
  'use strict';

  const LOG_PREFIX = '[NoForYou]';
  let isEnabled = true;
  let debounceTimer = null;
  const DEBOUNCE_DELAY = 300; // ms

  /**
   * Log a message to console with prefix
   */
  function log(...args) {
    console.log(LOG_PREFIX, ...args);
  }

  /**
   * Get enabled state from storage
   */
  async function getEnabledState() {
    try {
      const result = await chrome.storage.local.get(['enabled']);
      return result.enabled !== false; // default to true
    } catch (error) {
      log('Error getting enabled state:', error);
      return true;
    }
  }

  /**
   * Find the "For you" tab element using multiple strategies
   */
  function findForYouTab() {
    // Strategy 1: Look for tabs with role="tab" and check text content
    const tabs = document.querySelectorAll('[role="tab"]');
    for (const tab of tabs) {
      const text = tab.textContent?.trim() || '';
      const ariaLabel = tab.getAttribute('aria-label') || '';
      const href = tab.getAttribute('href') || '';
      
      // Check for "For you" text (case insensitive)
      if (text.toLowerCase().includes('for you') || 
          ariaLabel.toLowerCase().includes('for you')) {
        log('Found "For you" tab via text/aria-label:', tab);
        return tab;
      }
      
      // Check for href patterns that might indicate "For you" tab
      // X.com uses different patterns, but we'll check for home/for-you patterns
      if (href.includes('home') && !href.includes('following')) {
        // Additional check: if it's not "Following", it might be "For you"
        if (!text.toLowerCase().includes('following')) {
          log('Found potential "For you" tab via href:', tab);
          return tab;
        }
      }
    }

    // Strategy 2: Look for links with specific data attributes or classes
    // X.com might use data-testid or similar
    const potentialTabs = document.querySelectorAll('a[href*="home"], a[role="tab"], [data-testid*="ForYou"], [data-testid*="forYou"]');
    for (const tab of potentialTabs) {
      const text = tab.textContent?.trim() || '';
      const testId = tab.getAttribute('data-testid') || '';
      if (text.toLowerCase().includes('for you') || 
          testId.toLowerCase().includes('foryou') ||
          testId.toLowerCase().includes('for-you')) {
        log('Found "For you" tab via link/data-testid selector:', tab);
        return tab;
      }
    }

    // Strategy 3: Look in nav elements or tab lists
    const navElements = document.querySelectorAll('nav[role="tablist"], [role="tablist"]');
    for (const nav of navElements) {
      const children = nav.querySelectorAll('[role="tab"], a');
      for (const child of children) {
        const text = child.textContent?.trim() || '';
        if (text.toLowerCase().includes('for you')) {
          log('Found "For you" tab in nav:', child);
          return child;
        }
      }
    }

    log('Could not find "For you" tab');
    return null;
  }

  /**
   * Find the "Following" tab element
   */
  function findFollowingTab() {
    const tabs = document.querySelectorAll('[role="tab"]');
    for (const tab of tabs) {
      const text = tab.textContent?.trim() || '';
      const ariaLabel = tab.getAttribute('aria-label') || '';
      
      if (text.toLowerCase().includes('following') || 
          ariaLabel.toLowerCase().includes('following')) {
        log('Found "Following" tab:', tab);
        return tab;
      }
    }

    // Fallback: look for links or data-testid
    const links = document.querySelectorAll('a[href*="following"], a[role="tab"], [data-testid*="Following"], [data-testid*="following"]');
    for (const link of links) {
      const text = link.textContent?.trim() || '';
      const testId = link.getAttribute('data-testid') || '';
      if (text.toLowerCase().includes('following') ||
          testId.toLowerCase().includes('following')) {
        log('Found "Following" tab via link/data-testid:', link);
        return link;
      }
    }

    log('Could not find "Following" tab');
    return null;
  }

  /**
   * Check if "For you" tab is currently active/selected
   */
  function isForYouActive(forYouTab) {
    if (!forYouTab) return false;
    
    // Check aria-selected
    if (forYouTab.getAttribute('aria-selected') === 'true') {
      return true;
    }
    
    // Check for active classes
    if (forYouTab.classList.contains('active') || 
        forYouTab.classList.contains('selected') ||
        forYouTab.getAttribute('data-selected') === 'true') {
      return true;
    }
    
    // Check if it's the current page (check href against current URL)
    const href = forYouTab.getAttribute('href');
    if (href && window.location.pathname.includes(href.replace(/^\/+/, ''))) {
      return true;
    }
    
    return false;
  }

  /**
   * Hide the "For you" tab and switch to "Following" if needed
   */
  async function hideForYouTab() {
    if (!isEnabled) {
      log('Extension is disabled, skipping');
      return;
    }

    const forYouTab = findForYouTab();
    if (!forYouTab) {
      return; // Tab not found, might not be loaded yet
    }

    // Check if "For you" is currently active
    const shouldSwitch = isForYouActive(forYouTab);
    
    // Hide the "For you" tab
    if (forYouTab.style.display !== 'none') {
      forYouTab.style.display = 'none';
      log('Hidden "For you" tab');
    }

    // If "For you" was active, switch to "Following"
    if (shouldSwitch) {
      const followingTab = findFollowingTab();
      if (followingTab) {
        log('Switching to "Following" tab');
        // Use click event
        followingTab.click();
        // Also try programmatic navigation if click doesn't work
        const href = followingTab.getAttribute('href');
        if (href && !href.startsWith('#')) {
          setTimeout(() => {
            window.location.href = href.startsWith('/') ? 
              `https://${window.location.host}${href}` : href;
          }, 100);
        }
      } else {
        log('Warning: Could not find "Following" tab to switch to');
      }
    }
  }

  /**
   * Debounced version of hideForYouTab
   */
  function debouncedHideForYouTab() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
      hideForYouTab();
    }, DEBOUNCE_DELAY);
  }

  /**
   * Initialize the extension
   */
  async function init() {
    log('Initializing...');
    
    // Get enabled state
    isEnabled = await getEnabledState();
    log('Extension enabled:', isEnabled);

    // Listen for storage changes (when popup toggles state)
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'local' && changes.enabled) {
        isEnabled = changes.enabled.newValue !== false;
        log('Enabled state changed to:', isEnabled);
        if (isEnabled) {
          hideForYouTab();
        }
      }
    });

    // Initial hide attempt
    hideForYouTab();

    // Set up MutationObserver to watch for DOM changes
    const observer = new MutationObserver((mutations) => {
      let shouldCheck = false;
      
      for (const mutation of mutations) {
        // Check if nodes were added or attributes changed
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          shouldCheck = true;
          break;
        }
        if (mutation.type === 'attributes') {
          // Check if it's a relevant attribute change
          const attrName = mutation.attributeName;
          if (attrName === 'aria-selected' || 
              attrName === 'class' || 
              attrName === 'style' ||
              attrName === 'data-selected') {
            shouldCheck = true;
            break;
          }
        }
      }
      
      if (shouldCheck) {
        debouncedHideForYouTab();
      }
    });

    // Start observing
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-selected', 'class', 'style', 'data-selected']
    });

    log('MutationObserver started');
  }

  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

