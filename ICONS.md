# Icon Files

The `manifest.json` references icon files (`icon16.png`, `icon48.png`, `icon128.png`), but these are optional.

## Options:

1. **Remove icons from manifest** (if you don't want icons):
   - Edit `manifest.json` and remove the `"icons"` section
   - Chrome will use a default extension icon

2. **Create placeholder icons**:
   - Create three PNG files:
     - `icon16.png` (16x16 pixels)
     - `icon48.png` (48x48 pixels)
     - `icon128.png` (128x128 pixels)
   - You can use any image editor or online tool to create simple icons
   - Suggested: A simple "X" or "No" symbol in a square

3. **Use existing icons**:
   - If you have icon files, place them in the extension folder
   - Ensure they match the filenames in `manifest.json`

**Note:** If you load the extension without icon files, Chrome may show a warning but the extension will still work.

