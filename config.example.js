// Configuration file for Pipeline Watcher Extension
// Copy this file to config.js and fill in your credentials
// DO NOT commit config.js to version control

const CONFIG = {
  // Telegram Bot Configuration
  // Get your bot token from @BotFather on Telegram
  TELEGRAM_BOT_TOKEN: "YOUR_BOT_TOKEN_HERE",
  
  // Get your chat ID by messaging your bot and checking the updates
  TELEGRAM_CHAT_ID: "YOUR_CHAT_ID_HERE",
  
  // Telegram Proxy (optional - leave empty string for direct API access)
  // Use a Cloudflare Worker or other proxy if Telegram API is blocked
  TELEGRAM_PROXY: ""
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}

