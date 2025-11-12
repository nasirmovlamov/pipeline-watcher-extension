# Telegram Integration Setup Guide

This guide will help you set up Telegram notifications for the GitLab Pipeline Watcher extension.

## 📱 Step 1: Create a Telegram Bot

### 1.1 Open Telegram
- Open the Telegram app on your phone or desktop
- Or use the web version at https://web.telegram.org

### 1.2 Find BotFather
1. Search for `@BotFather` in Telegram
2. Start a chat with @BotFather
3. This is the official bot for creating other bots

### 1.3 Create Your Bot
1. Send the command: `/newbot`
2. BotFather will ask for a name for your bot
   - Example: `My Pipeline Watcher`
3. BotFather will ask for a username (must end in 'bot')
   - Example: `my_pipeline_watcher_bot`
4. BotFather will respond with your bot token
   - Example: `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`
5. **Save this token** - you'll need it for the extension

## 🆔 Step 2: Get Your Chat ID

### Option A: Using @userinfobot (Easiest)

1. Search for `@userinfobot` in Telegram
2. Start a chat with @userinfobot
3. The bot will immediately send you your user ID
4. Copy the number (e.g., `123456789`)

### Option B: Using @raw_data_bot

1. Search for `@raw_data_bot` in Telegram
2. Send any message to the bot
3. Look for `"id":` in the response
4. Copy the number after `"id":`

### Option C: Manual Method

1. First, send a message to your bot (search for it by username)
2. Visit this URL in your browser (replace `YOUR_BOT_TOKEN`):
   ```
   https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates
   ```
3. Look for `"chat":{"id":` in the JSON response
4. Copy the chat ID number

### For Group Chats

If you want to receive notifications in a group:

1. Create a group or use an existing one
2. Add your bot to the group (use the bot's username)
3. Make the bot an admin (optional, but recommended)
4. Send a message in the group
5. Use Option C above to get the group chat ID
   - Group IDs are negative numbers (e.g., `-987654321`)

## ⚙️ Step 3: Configure the Extension

1. Click the Pipeline Watcher extension icon in Chrome
2. Scroll down to the Telegram settings section
3. Enter your **Bot Token** in the first field
   - Example: `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`
4. Enter your **Chat ID** in the second field
   - Example: `123456789` (or `-987654321` for groups)
5. Click "Test Telegram Connection" to verify it works
6. If successful, you'll receive a test message in Telegram
7. Toggle "Telegram Notifications" to ON
8. Click "Save Settings"

## 🎯 Step 4: Test It

1. Navigate to a GitLab merge request with a pipeline
2. Wait for the pipeline to complete
3. You should receive a Telegram message with:
   - Pipeline status (✅ Passed or ❌ Failed)
   - Pipeline ID
   - Link to view the pipeline

## 📋 Example Configuration

### Bot Token Format
```
1234567890:ABCdefGHIjklMNOpqrsTUVwxyz-1234567890
```
- Always starts with numbers
- Contains a colon `:`
- Followed by letters, numbers, hyphens, underscores

### Chat ID Format

**Personal Chat:**
```
123456789
```
- Positive number
- Usually 9-10 digits

**Group Chat:**
```
-987654321
```
- Negative number
- Starts with a minus sign `-`

## 🔒 Security Notes

1. **Keep Your Bot Token Secret**
   - Never share your bot token publicly
   - Anyone with your token can send messages as your bot
   - If compromised, revoke it via @BotFather using `/revoke`

2. **Bot Token Storage**
   - The extension stores tokens in Chrome's sync storage
   - Tokens are synced across your Chrome browsers
   - Data is encrypted by Chrome

3. **Chat ID Privacy**
   - Your Chat ID is not sensitive like the bot token
   - But it's still personal information

## 🛠️ Troubleshooting

### "❌ Failed: Unauthorized"
- Your bot token is incorrect
- Double-check you copied the entire token from @BotFather
- Make sure there are no extra spaces

### "❌ Failed: Bad Request: chat not found"
- Your Chat ID is incorrect
- Make sure you've sent at least one message to your bot first
- For groups, ensure the bot is added as a member

### "❌ Failed: Forbidden: bot was blocked by the user"
- You've blocked the bot in Telegram
- Unblock it by going to the bot chat and clicking "Unblock"

### "❌ Connection error"
- Check your internet connection
- Make sure you're not behind a firewall blocking Telegram
- Try again in a few moments

### No message received after pipeline completes
1. Check that "Telegram Notifications" is enabled (toggle ON)
2. Verify your credentials with "Test Telegram Connection"
3. Check the Chrome extension console for errors:
   - Right-click the extension icon
   - Select "Inspect popup"
   - Look for errors in the Console tab

### Messages appear in wrong chat
- You may have entered a group Chat ID instead of personal
- Or vice versa
- Re-verify your Chat ID using the methods above

## 🎨 Customizing Bot

### Change Bot Name or Picture

1. Open @BotFather in Telegram
2. Send `/mybots`
3. Select your bot
4. Choose "Edit Bot"
5. Options available:
   - Edit Name
   - Edit Description
   - Edit About
   - Edit Botpic (profile picture)
   - Edit Commands

### Set Bot Commands (Optional)

This helps users interact with your bot:

1. Open @BotFather
2. Send `/setcommands`
3. Select your bot
4. Send command list (example):
   ```
   status - Check current status
   help - Get help
   ```

## 💡 Advanced: Multiple Recipients

To send notifications to multiple people or groups:

### Option 1: Use a Group
1. Create a Telegram group
2. Add all recipients to the group
3. Add your bot to the group
4. Use the group's Chat ID in the extension

### Option 2: Multiple Bots
1. Create separate bots for different projects/teams
2. Each can have different credentials
3. You'll need separate browser profiles or extensions

## 📱 Message Format

When a pipeline completes, you'll receive:

### Success Message
```
Pipeline Passed! ✅

Pipeline #575117 has completed successfully!

🔗 View Pipeline
```

### Success with Warnings
```
Pipeline Passed! ✅

Pipeline #575117 completed with warnings (ignored)!

🔗 View Pipeline
```

### Failure Message
```
Pipeline Failed ❌

Pipeline #575117 has failed.

🔗 View Pipeline
```

## 🔄 Switching Back to Browser Notifications

If you prefer browser notifications instead:

1. Open the extension popup
2. Clear the Bot Token and Chat ID fields
3. Toggle "Telegram Notifications" OFF (optional)
4. Click "Save Settings"

The extension will automatically fall back to browser notifications if Telegram credentials are not configured.

## 📚 Additional Resources

- [Telegram Bot API Documentation](https://core.telegram.org/bots/api)
- [BotFather Commands](https://core.telegram.org/bots#6-botfather)
- [Telegram Bot Features](https://core.telegram.org/bots/features)

## 🆘 Need More Help?

If you're still having issues:
1. Check the extension's console logs (Developer Tools)
2. Try creating a new bot with @BotFather
3. Verify your Chat ID is correct
4. Test the connection using the "Test" button

---

**Enjoy Telegram notifications for your pipelines!** 🚀

