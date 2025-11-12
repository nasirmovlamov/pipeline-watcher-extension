# Usage Examples

This document provides practical examples of how to use the GitLab Pipeline Watcher extension.

## Scenario 1: Monitoring a Running Pipeline

### Situation
You've just pushed code to a merge request and want to be notified when the pipeline completes.

### Steps
1. Navigate to your GitLab merge request page
2. The extension automatically detects the pipeline
3. You see a green indicator: "🔍 Pipeline Watcher Active"
4. The extension badge shows "..." (blue) indicating the pipeline is running
5. The page auto-reloads every 30 seconds (or your configured interval)
6. When all steps pass:
   - The badge changes to "✓" (green)
   - You receive a notification: "Pipeline Passed! ✅"
   - Auto-reload stops
7. Click the notification to return to the pipeline page

## Scenario 2: Pipeline with Warnings

### Situation
Your pipeline completes but some jobs have warnings.

### What Happens
1. Extension detects pipeline completion with warnings
2. Badge shows "!" (orange)
3. No success notification is sent (only sent when ALL steps pass without warnings)
4. You can click the extension icon to see current status

## Scenario 3: Pipeline Failure

### Situation
One or more jobs in your pipeline fail.

### What Happens
1. Extension detects the failure
2. Badge shows "✗" (red)
3. You receive a notification: "Pipeline Failed ❌"
4. Auto-reload stops
5. Click notification to investigate the failure

## Scenario 4: Multiple Merge Requests

### Situation
You're working on multiple merge requests simultaneously.

### How to Use
1. Open each merge request in a separate Chrome tab
2. The extension monitors each tab independently
3. Each tab's badge shows its own pipeline status
4. You'll receive separate notifications for each pipeline
5. Click notifications to jump to the specific merge request

## Scenario 5: Custom Configuration

### Use Case
You want faster updates for critical pipelines.

### Steps
1. Click the extension icon
2. Adjust settings:
   - Reload Interval: 15 seconds (faster checks)
   - Success Notifications: ✓ (enabled)
   - Auto Reload: ✓ (enabled)
3. Click "Save Settings"
4. The page reloads with new settings

## Scenario 6: Manual Status Check

### Situation
You want to check pipeline status without waiting for auto-reload.

### Steps
1. Click the extension icon
2. View the "Current Status" section
3. Click "Check Now" button for immediate update
4. Status displays:
   - "✅ All steps passed (#575117)"
   - "⏳ Pipeline running (#575118)"
   - "❌ Pipeline failed (#575119)"
   - "⚠️ Has warnings (#575120)"

## Scenario 7: Temporarily Disabling Monitoring

### Situation
You're reviewing code and don't want page reloads.

### Steps
1. Click the extension icon
2. Toggle "Enable Watcher" to OFF
3. Click "Save Settings"
4. Pipeline monitoring and auto-reload stop
5. To resume: Toggle "Enable Watcher" to ON and save

## Scenario 8: Reviewing Completed Pipelines

### Situation
You're reviewing old merge requests with completed pipelines.

### What Happens
1. Extension detects the pipeline is already complete
2. Badge shows final status (✓, !, or ✗)
3. No auto-reload occurs (pipeline already finished)
4. Click "Check Now" to verify current status

## Pipeline Status Legend

### Badge Icons
- **✓** (Green) = All pipeline steps passed successfully
- **✗** (Red) = One or more pipeline steps failed
- **!** (Orange) = Pipeline passed with warnings
- **...** (Blue) = Pipeline is currently running
- **(empty)** = No pipeline detected or not on pipeline page

### Notification Types

#### Success Notification
```
Title: Pipeline Passed! ✅
Message: Pipeline #575117 has completed successfully!
Action: Click to open pipeline page
```

#### Failure Notification
```
Title: Pipeline Failed ❌
Message: Pipeline #575117 has failed.
Action: Click to open pipeline page
```

## Tips and Tricks

### Tip 1: Optimal Reload Interval
- **Fast (15-20s)**: For urgent/critical pipelines
- **Normal (30-45s)**: For regular development
- **Slow (60-90s)**: For long-running pipelines

### Tip 2: Notification Management
- Enable notifications only for important projects
- Disable "Success Notifications" if you get too many alerts
- Use system "Do Not Disturb" mode for focused work

### Tip 3: Browser Performance
- Higher reload intervals = less browser resource usage
- Consider disabling for very long pipelines (>30 minutes)
- Close tabs with completed pipelines to free resources

### Tip 4: Multi-Monitor Setup
- Keep pipeline tabs on a secondary monitor
- Badge updates visible without switching tabs
- Notifications work regardless of which monitor is active

### Tip 5: Keyboard Shortcuts
You can create custom keyboard shortcuts in Chrome:
1. Go to `chrome://extensions/shortcuts`
2. Find "GitLab Pipeline Watcher"
3. Set a shortcut to open the popup (e.g., `Ctrl+Shift+P`)

## Common Workflows

### Workflow 1: Pre-Merge Checklist
1. Push code to branch
2. Create/update merge request
3. Extension monitors pipeline
4. Wait for success notification
5. Review code changes
6. Merge if pipeline passed

### Workflow 2: CI/CD Troubleshooting
1. Pipeline fails
2. Receive failure notification
3. Click notification to open pipeline
4. Fix the issue
5. Push new commit
6. Extension automatically detects new pipeline
7. Monitor until success

### Workflow 3: End of Day Review
1. Check all open merge requests
2. Extension badge shows status at a glance
3. Address any failures before leaving
4. Disable watcher for overnight pipelines
5. Re-enable in the morning

## Advanced Usage

### Detecting Pipeline Stages
The extension monitors individual stages:
- prepare
- build
- test
- lint
- image-build
- deploy-dev
- sonar-dev
- post-test

Each stage's status contributes to the overall pipeline status.

### Understanding "Passed with Warnings"
- All stages completed (no failures)
- One or more stages have warnings
- Extension does NOT send success notification
- Manual review recommended

## Troubleshooting Common Scenarios

### Scenario: Notification Didn't Appear
1. Check Chrome notification permissions
2. Verify "Success Notifications" is enabled
3. Ensure system notifications are enabled
4. Try a test: Let a pipeline complete while Chrome is in background

### Scenario: Page Keeps Reloading After Success
1. Check if "Auto Reload" is actually stopping
2. Look for pipeline status changes (warning added after initial pass)
3. Clear extension storage and reinstall if issue persists

### Scenario: Wrong Pipeline Detected
1. Multiple pipelines on page (rare)
2. Extension always monitors the most recent pipeline
3. Refresh page to ensure latest pipeline is loaded

---

For more information, see [README.md](README.md) and [INSTALLATION.md](INSTALLATION.md).

