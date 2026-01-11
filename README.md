# No For You Tab - Chrome Extension

A Chrome extension (Manifest V3) that hides the "For you" tab on X.com (Twitter) and shows only the "Following" tab.

## Features

- ✅ Hides the "For you" tab on X.com home timeline
- ✅ Auto-selects "Following" tab if page loads on "For you"
- ✅ Resilient to X's dynamic rendering using MutationObserver
- ✅ Toggle on/off via extension popup
- ✅ Minimal permissions (only storage and host permissions)
- ✅ Works on x.com, twitter.com, and mobile.twitter.com

## Installation & Loading

### Step 1: Prepare the Extension

1. Ensure all files are in the project folder:
   - `manifest.json`
   - `content.js`
   - `popup.html`
   - `popup.js`
   - Icon files (optional, but recommended):
     - `icon16.png` (16x16 pixels)
     - `icon48.png` (48x48 pixels)
     - `icon128.png` (128x128 pixels)

   **Note:** If you don't have icon files, the extension will still work but may show a default icon. You can create simple placeholder icons or remove the `icons` section from `manifest.json`.

### Step 2: Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **"Load unpacked"** button
4. Select the folder containing your extension files (`/Users/volkan/Projects/chrome_ext`)
5. The extension should now appear in your extensions list

### Step 3: Verify Installation

- You should see "No For You Tab" in your extensions list
- The extension icon should appear in your Chrome toolbar
- Click the icon to open the popup and verify the toggle is working

## Testing

### Step 1: Navigate to X.com

1. Go to https://x.com (or https://twitter.com)
2. Log in to your account if needed
3. Navigate to the home timeline

### Step 2: Verify Functionality

1. **Check that "For you" tab is hidden:**
   - Look at the top timeline switcher
   - The "For you" tab should not be visible
   - Only the "Following" tab should be visible

2. **Test auto-switching:**
   - If you were on "For you" when the page loaded, it should automatically switch to "Following"
   - Refresh the page to test this behavior

3. **Test toggle functionality:**
   - Click the extension icon in the toolbar
   - Toggle "Enable on X.com" to OFF
   - Refresh the X.com page
   - The "For you" tab should now be visible again
   - Toggle it back ON and refresh
   - The "For you" tab should be hidden again

### Step 3: Check Console Logs

To see debug logs:

1. **Open DevTools on X.com:**
   - Right-click anywhere on the X.com page
   - Select "Inspect" (or press `Cmd+Option+I` on Mac, `Ctrl+Shift+I` on Windows/Linux)
   - Go to the **Console** tab

2. **Look for logs:**
   - You should see logs prefixed with `[NoForYou]`
   - Example logs:
     - `[NoForYou] Initializing...`
     - `[NoForYou] Extension enabled: true`
     - `[NoForYou] Found "For you" tab via text/aria-label: ...`
     - `[NoForYou] Hidden "For you" tab`
     - `[NoForYou] MutationObserver started`

3. **Test dynamic content:**
   - The extension uses MutationObserver to watch for DOM changes
   - If X.com re-renders the tabs, you should see additional logs
   - The "For you" tab should remain hidden even after re-renders

## Troubleshooting

### Extension not working?

1. **Check if extension is enabled:**
   - Go to `chrome://extensions/`
   - Ensure "No For You Tab" is enabled (toggle should be ON)

2. **Check popup toggle:**
   - Click the extension icon
   - Ensure "Enable on X.com" is toggled ON

3. **Check console for errors:**
   - Open DevTools Console on X.com
   - Look for any error messages
   - Check if `[NoForYou]` logs are appearing

4. **Reload the extension:**
   - Go to `chrome://extensions/`
   - Click the reload icon on the "No For You Tab" card
   - Refresh the X.com page

5. **Check if you're on the right page:**
   - Extension only works on:
     - `https://x.com/*`
     - `https://twitter.com/*`
     - `https://mobile.twitter.com/*`
   - Make sure you're on one of these domains

### "For you" tab still visible?

1. **X.com may have changed their HTML structure:**
   - Open DevTools Console
   - Check if you see: `[NoForYou] Could not find "For you" tab`
   - If so, X.com may have updated their UI
   - The extension may need updates to match new selectors

2. **Try refreshing the page:**
   - Sometimes the content script needs a page refresh to work properly

3. **Check if MutationObserver is working:**
   - Look for `[NoForYou] MutationObserver started` in console
   - If you don't see it, there may be an initialization issue

## File Structure

```
chrome_ext/
├── manifest.json      # Extension manifest (MV3)
├── content.js         # Main content script
├── popup.html         # Popup UI
├── popup.js           # Popup logic
├── icon16.png         # Extension icon (16x16) - optional
├── icon48.png         # Extension icon (48x48) - optional
└── icon128.png        # Extension icon (128x128) - optional
```

## How It Works

1. **Content Script (`content.js`):**
   - Runs on X.com pages at `document_idle`
   - Searches for the "For you" tab using multiple strategies:
     - Role-based selectors (`role="tab"`)
     - Text content matching ("For you")
     - Aria-label matching
     - Href pattern matching
   - Hides the tab using `display: none`
   - If "For you" is active, clicks the "Following" tab
   - Uses MutationObserver to watch for DOM changes
   - Re-applies hiding when tabs re-render

2. **Popup (`popup.html` + `popup.js`):**
   - Provides a toggle to enable/disable the extension
   - Stores state in `chrome.storage.local`
   - Content script listens for storage changes

3. **Storage:**
   - Uses `chrome.storage.local` to persist enabled/disabled state
   - Default state is enabled (true)

## Permissions

- **`storage`**: To save the enable/disable toggle state
- **Host permissions**: Only for x.com, twitter.com, and mobile.twitter.com

## Development

To modify the extension:

1. Make changes to the relevant files
2. Go to `chrome://extensions/`
3. Click the reload icon on the extension card
4. Refresh the X.com page to test changes
5. Check DevTools Console for logs

## License

This extension is provided as-is for personal use.

