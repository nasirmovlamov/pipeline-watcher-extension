# Installation Guide

## Quick Start

Follow these steps to install and use the GitLab Pipeline Watcher extension:

### 1. Prepare the Extension

The extension is ready to use! All necessary files have been created:
- ✅ Extension manifest (`manifest.json`)
- ✅ Content script (`content.js`)
- ✅ Background service worker (`background.js`)
- ✅ Popup UI (`popup.html`, `popup.js`)
- ✅ Icons (placeholder icons included)

### 2. Install in Chrome

1. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Or click Menu (⋮) → More Tools → Extensions

2. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

3. **Load the Extension**
   - Click the "Load unpacked" button
   - Navigate to and select the `pipeline-watcher-extension` folder
   - Click "Select" or "Open"

4. **Verify Installation**
   - You should see "GitLab Pipeline Watcher" in your extensions list
   - The extension icon should appear in your Chrome toolbar
   - If you don't see it, click the puzzle icon (🧩) and pin it

### 3. Configure Settings

1. Click the extension icon in your toolbar
2. Adjust the settings to your preference:
   - **Enable Watcher**: ✓ (on by default)
   - **Auto Reload**: ✓ (on by default)
   - **Reload Interval**: 30 seconds (adjustable 10-300 seconds)
   - **Success Notifications**: ✓ (on by default)
3. Click "Save Settings"

### 4. Use the Extension

1. Navigate to any GitLab merge request page with a CI/CD pipeline
2. The extension will automatically start monitoring
3. You'll see a temporary green indicator in the bottom-right: "🔍 Pipeline Watcher Active"
4. The extension badge will update with the pipeline status
5. When all steps pass, you'll receive a desktop notification

## Testing the Extension

### Test on a GitLab Page

1. Open a GitLab merge request with a running pipeline
2. The extension should detect the pipeline automatically
3. Check the extension badge for status updates:
   - ✓ = All passed
   - ✗ = Failed
   - ! = Warning
   - ... = Running

### Manual Check

1. Click the extension icon
2. Click "Check Now" button
3. The current pipeline status will be displayed

## Customizing Icons (Optional)

If you want to create custom icons instead of using the placeholders:

1. Open `icons/generate-icons.html` in your browser
2. The page will generate three icon files
3. Click the download links to save:
   - `icon16.png`
   - `icon48.png`
   - `icon128.png`
4. Replace the existing placeholder icons in the `icons/` folder
5. Reload the extension in Chrome:
   - Go to `chrome://extensions/`
   - Click the reload icon (🔄) on the extension card

## Enabling Notifications

If notifications don't appear:

1. **Check Chrome Notification Settings**
   - Go to `chrome://settings/content/notifications`
   - Ensure notifications are "Allowed"
   - Make sure your GitLab domain is not blocked

2. **Check System Notifications**
   - **macOS**: System Preferences → Notifications → Chrome
   - **Windows**: Settings → System → Notifications → Chrome
   - **Linux**: Depends on your desktop environment

3. **Test Notifications**
   - The extension sends notifications when:
     - Pipeline completes successfully ✅
     - Pipeline fails ❌

## Troubleshooting

### Extension Not Detecting Pipeline

**Problem**: Extension doesn't detect the pipeline on a GitLab page.

**Solutions**:
- Refresh the page (F5)
- Verify you're on a merge request page (URL contains `/merge_requests/`)
- Check that the pipeline container exists on the page
- Open DevTools (F12) and check console for errors

### Auto-Reload Not Working

**Problem**: Page doesn't reload automatically.

**Solutions**:
- Ensure "Auto Reload" is enabled in extension settings
- Check that "Enable Watcher" is turned on
- Verify the reload interval is set (minimum 10 seconds)
- Note: Auto-reload stops after pipeline completes successfully

### Badge Not Updating

**Problem**: Extension badge doesn't show status.

**Solutions**:
- Reload the page
- Check that you're on a page with an active pipeline
- Open extension popup and click "Check Now"
- Verify the extension has permissions to access the page

### Settings Not Saving

**Problem**: Settings reset after closing popup.

**Solutions**:
- Make sure you click "Save Settings" button
- Check Chrome's storage permissions for the extension
- Try reinstalling the extension

## Uninstalling

To remove the extension:

1. Go to `chrome://extensions/`
2. Find "GitLab Pipeline Watcher"
3. Click "Remove"
4. Confirm removal

## Support

For issues, questions, or feature requests:
- Check the main README.md for detailed documentation
- Review common issues in the Troubleshooting section
- Check browser console (F12) for error messages

---

**Enjoy automated pipeline monitoring!** 🚀

