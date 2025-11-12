# GitLab Pipeline Watcher Chrome Extension

A Chrome extension that automatically monitors GitLab CI/CD pipelines and notifies you when all steps have passed successfully.

## Features

- 🔍 **Automatic Monitoring**: Continuously watches pipeline status on GitLab merge request pages
- 🔄 **Auto Reload**: Automatically reloads the page at configurable intervals to check for updates
- 📱 **Telegram Notifications**: Send messages directly to Telegram when pipelines complete (replaces browser notifications)
- 🔔 **Desktop Notifications**: Fallback to browser notifications if Telegram is not configured
- ⚙️ **Configurable Settings**: Customize reload intervals, enable/disable features
- 📊 **Visual Status Indicator**: Shows current pipeline status in the extension badge
- 🎯 **Smart Detection**: Monitors all pipeline stages and detects success, warnings, failures, and running states
- ⚠️ **Warning Ignore Mode**: Treats warnings as success (configurable)

## Installation

### Step 1: Configure Credentials

**Important**: Before loading the extension, you need to set up your credentials:

1. Copy `config.example.js` to `config.js`:
   ```bash
   cp config.example.js config.js
   ```

2. Edit `config.js` and add your credentials:
   ```javascript
   const CONFIG = {
     TELEGRAM_BOT_TOKEN: "your_bot_token_here",
     TELEGRAM_CHAT_ID: "your_chat_id_here",
     TELEGRAM_PROXY: "" // Optional: Add proxy URL if needed
   };
   ```

3. The `config.js` file is already in `.gitignore` and won't be committed to version control

**📚 Getting Telegram Credentials**: See [TELEGRAM_SETUP.md](docs/TELEGRAM_SETUP.md) for detailed instructions on how to get your bot token and chat ID.

### Step 2: Generate Icons

1. Open `icons/generate-icons.html` in your browser
2. The icons will be generated automatically
3. Click the download links or right-click each canvas and select "Save Image As..."
4. Save all three icons (`icon16.png`, `icon48.png`, `icon128.png`) to the `icons/` directory

### Step 3: Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" using the toggle in the top-right corner
3. Click "Load unpacked"
4. Select the `pipeline-watcher-extension` directory
5. The extension should now appear in your extensions list

### Step 4: Configure Settings

1. Click the extension icon in your Chrome toolbar
2. Configure your preferences:
   - **Enable Watcher**: Toggle to enable/disable monitoring
   - **Auto Reload**: Enable automatic page reloading
   - **Reload Interval**: Set time between reloads (10-300 seconds)
   - **Telegram Notifications**: Enable notifications when pipelines pass
3. Click "Save Settings"

**Note**: Your Telegram credentials are already configured in `config.js`, so the extension will automatically use them. You can test the connection using the "Test Telegram Connection" button in the popup.

## Documentation

For detailed documentation, see the [`docs/`](docs/) folder:

- 📖 [Installation Guide](docs/INSTALLATION.md) - Detailed installation instructions
- 📱 [Telegram Setup](docs/TELEGRAM_SETUP.md) - Complete guide to setting up Telegram notifications
- 🌐 [Proxy Setup](docs/PROXY_SETUP.md) - Configure proxy for Telegram API access
- 🚀 [Quick Start Guide](docs/QUICK_START.md) - Get started quickly
- 💡 [Usage Examples](docs/USAGE_EXAMPLE.md) - Real-world usage scenarios

## Usage

1. Navigate to any GitLab merge request page with a pipeline
2. The extension will automatically start monitoring the pipeline status
3. A temporary indicator will appear in the bottom-right corner confirming the watcher is active
4. The extension badge will show the current pipeline status:
   - ✓ (green) - All steps passed
   - ✗ (red) - Pipeline failed
   - ! (orange) - Pipeline has warnings
   - ... (blue) - Pipeline is running
5. When all steps pass successfully, you'll receive a desktop notification
6. Click the notification to return to the pipeline page

## How It Works

The extension monitors GitLab pipeline stages by:

1. **Detection**: Scans the page for pipeline stage icons with `data-testid="ci-icon"`
2. **Status Analysis**: Identifies each stage's status (success, warning, failure, running, pending)
3. **State Tracking**: Tracks changes in pipeline status
4. **Notifications**: Sends notifications when the pipeline completes
5. **Auto Reload**: Periodically reloads the page when the pipeline is still running

### Status Detection

The extension recognizes the following GitLab pipeline states:

- **Success** (`ci-icon-variant-success`): Stage completed successfully
- **Warning** (`ci-icon-variant-warning`): Stage passed with warnings
- **Failed** (`ci-icon-variant-danger/failed`): Stage failed
- **Running** (`ci-icon-variant-running`): Stage is currently running
- **Pending** (`ci-icon-variant-pending`): Stage is waiting to start

## Configuration Options

| Setting | Default | Description |
|---------|---------|-------------|
| Enable Watcher | `true` | Turn monitoring on/off |
| Auto Reload | `true` | Automatically reload page to check status |
| Reload Interval | `30` seconds | Time between page reloads |
| Telegram Notifications | `true` | Send Telegram messages when pipelines pass/fail |
| Telegram Bot Token | `empty` | Bot token from @BotFather |
| Telegram Chat ID | `empty` | Your Telegram user or group chat ID |

## Permissions

The extension requires the following permissions:

- **notifications**: To send desktop notifications
- **storage**: To save user settings
- **alarms**: For periodic checks (future feature)
- **host_permissions**: To run on GitLab pages

## Troubleshooting

### Extension not working

1. Make sure you're on a GitLab merge request page with a pipeline
2. Check that the extension is enabled in `chrome://extensions/`
3. Reload the page after installing or updating settings
4. Open the browser console (F12) and check for any error messages

### Notifications not showing

1. Check Chrome's notification permissions:
   - Go to `chrome://settings/content/notifications`
   - Ensure notifications are allowed
2. Check that "Success Notifications" is enabled in extension settings
3. Make sure your operating system allows Chrome to send notifications

### Page not auto-reloading

1. Verify "Auto Reload" is enabled in extension settings
2. Check that "Enable Watcher" is turned on
3. The extension stops auto-reloading once the pipeline completes successfully

## Development

### File Structure

```
pipeline-watcher-extension/
├── manifest.json          # Extension configuration
├── config.js             # Your credentials (gitignored)
├── config.example.js     # Template for config.js
├── content.js            # Content script (runs on GitLab pages)
├── background.js         # Service worker (handles notifications)
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── generate-icons.html
├── .gitignore            # Excludes config.js
└── README.md             # This file
```

### Key Components

1. **Content Script** (`content.js`):
   - Monitors pipeline status on GitLab pages
   - Handles auto-reload logic
   - Communicates with background service worker

2. **Background Service Worker** (`background.js`):
   - Manages notifications
   - Updates extension badge
   - Handles persistent state

3. **Popup UI** (`popup.html`, `popup.js`):
   - User interface for settings
   - Manual status checks
   - Settings persistence

## Browser Compatibility

- Chrome: ✅ Fully supported (Manifest V3)
- Edge: ✅ Should work (Chromium-based)
- Firefox: ⚠️ Requires manifest conversion
- Safari: ⚠️ Requires additional work

## Future Enhancements

- [ ] Support for multiple pipeline monitoring
- [ ] Custom notification sounds
- [ ] Pipeline history tracking
- [ ] Slack/Teams integration
- [ ] Dark mode for popup
- [ ] Export pipeline statistics

## License

MIT License - feel free to use and modify as needed.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## Support

If you encounter any issues or have suggestions, please open an issue on the project repository.

---

**Note**: This extension is not affiliated with GitLab. It's an independent tool created to enhance the GitLab CI/CD experience.

