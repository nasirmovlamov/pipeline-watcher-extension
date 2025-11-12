# Quick Start Guide

Get up and running with GitLab Pipeline Watcher in 3 minutes!

## 🚀 Installation (2 minutes)

### Step 1: Open Chrome Extensions
1. Open Chrome browser
2. Type `chrome://extensions/` in the address bar
3. Press Enter

### Step 2: Enable Developer Mode
- Toggle the **Developer mode** switch (top-right corner)

### Step 3: Load Extension
1. Click **Load unpacked**
2. Navigate to the `pipeline-watcher-extension` folder
3. Click **Select** or **Open**

### Step 4: Pin Extension (Optional but Recommended)
1. Click the puzzle icon (🧩) in Chrome toolbar
2. Find "GitLab Pipeline Watcher"
3. Click the pin icon 📌

✅ **Installation Complete!**

## 🎯 First Use (1 minute)

### Step 1: Configure Settings
1. Click the extension icon in your toolbar
2. Review default settings (they're usually fine):
   - ✓ Enable Watcher
   - ✓ Auto Reload (30 seconds)
   - ✓ Success Notifications
3. Click **Save Settings**

### Step 2: Test It
1. Open any GitLab merge request with a pipeline
2. Look for the green indicator: "🔍 Pipeline Watcher Active"
3. Check the extension badge for status

🎉 **You're all set!**

## 💡 What Happens Now?

### Automatic Monitoring
- Extension detects pipelines on GitLab MR pages
- Updates badge with current status
- Reloads page every 30 seconds (configurable)

### Status Indicators
- **✓** Green = All passed
- **✗** Red = Failed  
- **!** Orange = Warnings
- **...** Blue = Running

### Notifications
When your pipeline completes successfully:
- 📬 Desktop notification appears
- 🔔 "Pipeline Passed! ✅"
- 👆 Click to open the page

## 📱 Quick Actions

### Check Status Now
1. Click extension icon
2. Click "Check Now" button
3. See immediate status update

### Adjust Reload Speed
1. Click extension icon
2. Change "Reload Interval" (10-300 seconds)
3. Click "Save Settings"

### Pause Monitoring
1. Click extension icon
2. Toggle "Enable Watcher" OFF
3. Click "Save Settings"

## 🎨 Custom Icons (Optional)

Want better-looking icons?

1. Open `icons/generate-icons.html` in browser
2. Download the three generated icons
3. Replace files in `icons/` folder
4. Reload extension in `chrome://extensions/`

## ❓ Common Questions

**Q: Why isn't the extension working?**  
A: Make sure you're on a GitLab merge request page with a pipeline. Refresh the page.

**Q: No notifications appearing?**  
A: Check Chrome settings at `chrome://settings/content/notifications`

**Q: Page reloads too often?**  
A: Increase the "Reload Interval" in extension settings.

**Q: Can I monitor multiple pipelines?**  
A: Yes! Each tab is monitored independently.

## 📚 Learn More

- **Detailed Guide**: [README.md](README.md)
- **Installation Help**: [INSTALLATION.md](INSTALLATION.md)
- **Usage Examples**: [USAGE_EXAMPLE.md](USAGE_EXAMPLE.md)

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Extension not detecting pipeline | Refresh the page (F5) |
| No notifications | Check `chrome://settings/content/notifications` |
| Page not auto-reloading | Enable "Auto Reload" in settings |
| Badge not updating | Click extension → "Check Now" |

---

**Need help?** Check the [README.md](README.md) for detailed documentation.

**Enjoy monitoring your pipelines!** 🚀

