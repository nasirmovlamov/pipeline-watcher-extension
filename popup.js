// GitLab Pipeline Watcher - Popup Script

// Hardcoded Telegram credentials (must match background.js)
const TELEGRAM_BOT_TOKEN = "8494093426:AAHFZD5bOugK8Ldgxx7MEGAUK2MQ2pYRQss";
const TELEGRAM_CHAT_ID = "7481802428";

// Load settings on popup open
document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  checkCurrentStatus();
  
  // Set up event listeners
  document.getElementById('saveBtn').addEventListener('click', saveSettings);
  document.getElementById('checkNowBtn').addEventListener('click', checkNow);
  document.getElementById('testTelegramBtn').addEventListener('click', testTelegramConnection);
});

function loadSettings() {
  chrome.storage.sync.get(['settings'], (result) => {
    const settings = result.settings || {
      enabled: true,
      reloadInterval: 30,
      notifyOnSuccess: true,
      autoReload: true,
      telegramProxy: ''
    };

    document.getElementById('enabledToggle').checked = settings.enabled;
    document.getElementById('autoReloadToggle').checked = settings.autoReload;
    document.getElementById('reloadInterval').value = settings.reloadInterval;
    document.getElementById('notifyToggle').checked = settings.notifyOnSuccess;
    document.getElementById('telegramProxy').value = settings.telegramProxy || '';
  });
}

function saveSettings() {
  const settings = {
    enabled: document.getElementById('enabledToggle').checked,
    autoReload: document.getElementById('autoReloadToggle').checked,
    reloadInterval: parseInt(document.getElementById('reloadInterval').value),
    notifyOnSuccess: document.getElementById('notifyToggle').checked,
    telegramProxy: document.getElementById('telegramProxy').value.trim()
  };

  chrome.storage.sync.set({ settings }, () => {
    // Show saved confirmation
    const btn = document.getElementById('saveBtn');
    const originalText = btn.textContent;
    btn.textContent = '✓ Saved!';
    btn.style.background = '#4CAF50';
    
    setTimeout(() => {
      btn.textContent = originalText;
    }, 2000);

    // Reload the current tab to apply new settings
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'RELOAD_PAGE' });
      }
    });
  });
}

function checkNow() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'CHECK_NOW' }, (response) => {
        if (response && response.status) {
          updateStatusDisplay(response.status);
        } else {
          document.getElementById('currentStatus').textContent = 'Not on pipeline page';
        }
      });
    }
  });
}

function testTelegramConnection() {
  const btn = document.getElementById('testTelegramBtn');
  const originalText = btn.textContent;
  const originalBg = btn.style.background;
  
  btn.textContent = 'Sending test message...';
  btn.style.background = '#666';
  btn.disabled = true;

  // Send message to background worker to test Telegram
  chrome.runtime.sendMessage(
    { type: 'TEST_TELEGRAM' },
    (response) => {
      if (chrome.runtime.lastError) {
        btn.textContent = '❌ Extension error';
        btn.style.background = '#F44336';
        console.error('Runtime error:', chrome.runtime.lastError);
      } else if (response && response.success) {
        btn.textContent = '✓ Message sent successfully!';
        btn.style.background = '#4CAF50';
      } else {
        btn.textContent = '❌ Failed: ' + (response?.error || 'Unknown error');
        btn.style.background = '#F44336';
      }

      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = originalBg;
        btn.disabled = false;
      }, 3000);
    }
  );
}

function checkCurrentStatus() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0] && tabs[0].url && tabs[0].url.includes('merge_request')) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'CHECK_NOW' }, (response) => {
        if (chrome.runtime.lastError) {
          document.getElementById('currentStatus').textContent = 'Reload page to start';
          return;
        }
        
        if (response && response.status) {
          updateStatusDisplay(response.status);
        } else {
          document.getElementById('currentStatus').textContent = 'No pipeline found';
        }
      });
    } else {
      document.getElementById('currentStatus').textContent = 'Not on pipeline page';
    }
  });
}

function updateStatusDisplay(status) {
  const statusElement = document.getElementById('currentStatus');
  
  if (status.allPassed) {
    if (status.hasWarnings) {
      statusElement.textContent = `✅ Passed - warnings ignored (${status.pipelineId})`;
    } else {
      statusElement.textContent = `✅ All steps passed (${status.pipelineId})`;
    }
    statusElement.style.color = '#4CAF50';
  } else if (status.hasFailed) {
    statusElement.textContent = `❌ Pipeline failed (${status.pipelineId})`;
    statusElement.style.color = '#F44336';
  } else if (status.isRunning) {
    statusElement.textContent = `⏳ Pipeline running (${status.pipelineId})`;
    statusElement.style.color = '#2196F3';
  } else {
    statusElement.textContent = `Pipeline ${status.pipelineId}`;
    statusElement.style.color = '#333';
  }
}

