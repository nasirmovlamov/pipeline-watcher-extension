// GitLab Pipeline Watcher - Background Service Worker

// Import configuration
importScripts('config.js');

// Telegram credentials from config
const TELEGRAM_BOT_TOKEN = CONFIG.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = CONFIG.TELEGRAM_CHAT_ID;
const TELEGRAM_PROXY = CONFIG.TELEGRAM_PROXY;

// Function to get Telegram API URL (with or without proxy)
async function getTelegramApiUrl(endpoint) {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['settings'], (result) => {
      const settings = result.settings || {};
      const userProxy = settings.telegramProxy;
      
      // Priority: User-defined proxy > Hardcoded proxy > Direct API
      const proxy = userProxy && userProxy.trim() ? userProxy : TELEGRAM_PROXY;
      
      if (proxy) {
        // Use proxy - forward the request through it
        resolve(`${proxy.replace(/\/$/, '')}/bot${TELEGRAM_BOT_TOKEN}/${endpoint}`);
      } else {
        // Use direct Telegram API
        resolve(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${endpoint}`);
      }
    });
  });
}

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'PIPELINE_SUCCESS') {
    const { pipelineId, mrTitle, hasWarnings, environments, pipelines, url } = request.data;
    
    let message = `<b>✅ Pipeline Success!</b>\n\n`;
    message += `<b>MR:</b> ${mrTitle}\n`;
    message += `<b>Pipeline:</b> ${pipelineId}\n`;
    
    if (environments && environments !== 'Unknown') {
      message += `<b>Environments:</b> ${environments}\n`;
    }
    
    // Show individual pipeline statuses if multiple
    if (pipelines && pipelines.length > 1) {
      message += `\n<b>Pipeline Details:</b>\n`;
      pipelines.forEach(pipeline => {
        const status = pipeline.allPassed ? '✅' : '⚠️';
        message += `  ${status} ${pipeline.environment}: ${pipeline.pipelineId}\n`;
      });
    }
    
    if (hasWarnings) {
      message += `<b>Status:</b> Passed with warnings (ignored)\n`;
    } else {
      message += `<b>Status:</b> All steps passed ✓\n`;
    }
    
    message += `\n🔗 <a href="${url}">View Pipeline</a>`;
    
    sendTelegramNotification(message, url);
  } else if (request.type === 'PIPELINE_FAILED') {
    const { pipelineId, mrTitle, failedSteps, environments, pipelines, url } = request.data;
    
    let message = `<b>❌ Pipeline Failed!</b>\n\n`;
    message += `<b>MR:</b> ${mrTitle}\n`;
    message += `<b>Pipeline:</b> ${pipelineId}\n`;
    
    if (environments && environments !== 'Unknown') {
      message += `<b>Environments:</b> ${environments}\n`;
    }
    
    // Show individual pipeline statuses if multiple
    if (pipelines && pipelines.length > 1) {
      message += `\n<b>Pipeline Details:</b>\n`;
      pipelines.forEach(pipeline => {
        const status = pipeline.hasFailed ? '❌' : pipeline.allPassed ? '✅' : '⏳';
        message += `  ${status} ${pipeline.environment}: ${pipeline.pipelineId}\n`;
      });
    }
    
    if (failedSteps && failedSteps.length > 0) {
      message += `\n<b>Failed Steps:</b>\n`;
      failedSteps.forEach(step => {
        message += `  ❌ ${step}\n`;
      });
    }
    
    message += `\n🔗 <a href="${url}">View Pipeline</a>`;
    
    sendTelegramNotification(message, url);
  } else if (request.type === 'UPDATE_BADGE') {
    updateBadge(request.data);
  } else if (request.type === 'TEST_TELEGRAM') {
    // Handle test telegram message
    testTelegramMessage(sendResponse);
    return true; // Keep the message channel open for async response
  }
});

async function sendTelegramNotification(message, url) {
  // Get notification settings
  chrome.storage.sync.get(['settings'], async (result) => {
    const settings = result.settings || {};
    
    if (!settings.notifyOnSuccess) {
      console.log('Notifications disabled');
      return;
    }

    const botToken = TELEGRAM_BOT_TOKEN;
    const chatId = TELEGRAM_CHAT_ID;

    // Message is already formatted with HTML
    const telegramMessage = message.trim();

    try {
      console.log('Sending Telegram notification...');
      
      // Use FormData instead of JSON
      const formData = new FormData();
      formData.append('chat_id', chatId);
      formData.append('text', telegramMessage);
      formData.append('parse_mode', 'HTML');
      formData.append('disable_web_page_preview', 'false');
      
      const sendMessageUrl = await getTelegramApiUrl('sendMessage');
      const response = await fetch(sendMessageUrl, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.ok) {
        console.log('Telegram message sent successfully');
      } else {
        console.error('Telegram API error:', data.description);
        // Fallback to browser notification
        showBrowserNotification(message, url);
      }
    } catch (error) {
      console.error('Error sending Telegram message:', error);
      // Fallback to browser notification
      showBrowserNotification(message, url);
    }
  });
}

function showBrowserNotification(message, url) {
  // Extract title from message (first line)
  const lines = message.split('\n');
  const title = lines[0].replace(/<[^>]*>/g, '').trim() || 'Pipeline Notification';
  const body = lines.slice(1).join('\n').replace(/<[^>]*>/g, '').trim();
  
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: title,
    message: body || message,
    priority: 2,
    requireInteraction: true,
    silent: false
  }, (notificationId) => {
    // Store URL for click handling
    chrome.storage.local.set({
      [`notification_${notificationId}`]: url
    });
  });

  // Play sound (if browser supports it)
  try {
    chrome.notifications.onClicked.addListener((notificationId) => {
      chrome.storage.local.get([`notification_${notificationId}`], (result) => {
        const url = result[`notification_${notificationId}`];
        if (url) {
          chrome.tabs.create({ url: url });
        }
      });
    });
  } catch (e) {
    console.error('Error setting up notification click handler:', e);
  }
}

function updateBadge(status) {
  if (status.allPassed) {
    chrome.action.setBadgeText({ text: '✓' });
    chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' });
  } else if (status.hasFailed) {
    chrome.action.setBadgeText({ text: '✗' });
    chrome.action.setBadgeBackgroundColor({ color: '#F44336' });
  } else if (status.isRunning) {
    chrome.action.setBadgeText({ text: '...' });
    chrome.action.setBadgeBackgroundColor({ color: '#2196F3' });
  } else if (status.hasWarnings) {
    chrome.action.setBadgeText({ text: '!' });
    chrome.action.setBadgeBackgroundColor({ color: '#FF9800' });
  } else {
    chrome.action.setBadgeText({ text: '' });
  }
}

// Test Telegram connection
async function testTelegramMessage(sendResponse) {
  try {
    console.log('Testing Telegram bot...');
    console.log('Bot Token:', TELEGRAM_BOT_TOKEN);
    console.log('Chat ID:', TELEGRAM_CHAT_ID);
    
    // First, test if bot token is valid with getMe
    console.log('Step 1: Checking if bot is valid...');
    const getMeUrl = await getTelegramApiUrl('getMe');
    console.log('Using URL:', getMeUrl);
    
    const getMeResponse = await fetch(getMeUrl);
    const getMeData = await getMeResponse.json();
    console.log('getMe response:', getMeData);
    
    if (!getMeData.ok) {
      console.error('Bot token is invalid!');
      sendResponse({ success: false, error: 'Invalid bot token: ' + getMeData.description });
      return;
    }
    
    console.log('Bot is valid:', getMeData.result.username);
    
    // Now try to send message
    console.log('Step 2: Sending test message...');
    const testMessage = `🧪 Test Message\n\nGitLab Pipeline Watcher is working! ✅\n\nSent at ${new Date().toLocaleTimeString()}`;
    
    // Use FormData instead of JSON
    const formData = new FormData();
    formData.append('chat_id', TELEGRAM_CHAT_ID);
    formData.append('text', testMessage);
    
    const sendMessageUrl = await getTelegramApiUrl('sendMessage');
    const sendResponse2 = await fetch(sendMessageUrl, {
      method: 'POST',
      body: formData
    });
    
    const sendData = await sendResponse2.json();
    console.log('sendMessage response:', sendData);

    if (sendData.ok) {
      console.log('✓ Test message sent successfully!');
      sendResponse({ success: true });
    } else {
      console.error('✗ Failed to send message:', sendData);
      let errorMsg = sendData.description || 'Unknown error';
      
      // Provide helpful error messages
      if (sendData.error_code === 403) {
        errorMsg = 'Bot was blocked by user. Please start a chat with your bot in Telegram first!';
      } else if (sendData.error_code === 400 && sendData.description.includes('chat not found')) {
        errorMsg = 'Chat not found. Please send a message to your bot in Telegram first!';
      }
      
      sendResponse({ success: false, error: errorMsg });
    }
  } catch (error) {
    console.error('Error testing Telegram:', error);
    sendResponse({ success: false, error: 'Network error: ' + error.message });
  }
}

// Initialize
chrome.runtime.onInstalled.addListener(() => {
  // Set default settings
  chrome.storage.sync.get(['settings'], (result) => {
    if (!result.settings) {
      chrome.storage.sync.set({
        settings: {
          enabled: true,
          reloadInterval: 30,
          notifyOnSuccess: true,
          autoReload: true
        }
      });
    }
  });
});

