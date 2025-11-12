// GitLab Pipeline Watcher - Content Script

let checkInterval = null;
let lastStatus = null;
let lastNotifiedPipeline = null; // Track which pipeline we already notified about
let isInitialLoad = true; // Track if this is the first check after page load
let lastPipelineId = null; // Track the last pipeline ID to detect restarts
let notificationStateLoaded = false; // Track if we've loaded state from storage
let hasSeenStatusChange = false; // Track if we've seen at least one status change in this session
let settings = {
  enabled: true,
  reloadInterval: 30, // seconds
  notifyOnSuccess: true,
  autoReload: true
};

// Load settings and notification state from storage
chrome.storage.sync.get(['settings'], (result) => {
  if (result.settings) {
    settings = { ...settings, ...result.settings };
  }
  
  // Load the last notification state from local storage
  chrome.storage.local.get(['lastNotifiedPipeline', 'lastPipelineId'], (localResult) => {
    if (localResult.lastNotifiedPipeline) {
      lastNotifiedPipeline = localResult.lastNotifiedPipeline;
      console.log('Loaded notification state:', lastNotifiedPipeline);
    }
    if (localResult.lastPipelineId) {
      lastPipelineId = localResult.lastPipelineId;
    }
    notificationStateLoaded = true;
    
    if (settings.enabled && settings.autoReload) {
      startWatching();
    }
  });
});

// Listen for settings changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (changes.settings) {
    settings = { ...settings, ...changes.settings.newValue };
    if (settings.enabled && settings.autoReload) {
      startWatching();
    } else {
      stopWatching();
    }
  }
});

function checkPipelineStatus() {
  // Get MR title
  const mrTitle = document.querySelector('.merge-request-title-text')?.textContent.trim() || 
                  document.querySelector('h1')?.textContent.trim() || 
                  'Unknown MR';

  // Find ALL pipeline sections (both merge request and post-merge pipelines)
  const pipelineSections = document.querySelectorAll('.mr-section-container');
  
  if (pipelineSections.length === 0) {
    console.log('No pipeline sections found');
    return null;
  }

  const pipelines = [];
  const globalStatuses = {
    total: 0,
    success: 0,
    warning: 0,
    failed: 0,
    running: 0,
    pending: 0,
    skipped: 0
  };
  const allFailedSteps = [];
  const allRunningSteps = [];

  // Process each pipeline section
  pipelineSections.forEach(section => {
    const pipelineContainer = section.querySelector('[data-testid="pipeline-container"]');
    if (!pipelineContainer) return;

    const stageContainers = pipelineContainer.querySelectorAll('[data-testid="pipeline-mini-graph-dropdown"]');
    if (stageContainers.length === 0) return;

    // Get pipeline ID
    const pipelineIdLink = pipelineContainer.querySelector('[data-testid="pipeline-id"]');
    const pipelineId = pipelineIdLink ? pipelineIdLink.textContent.trim() : 'Unknown';

    // Detect environment from the deployment section within this pipeline section
    let environment = 'Unknown';
    const deployInfo = section.querySelector('.js-deployment-info');
    if (deployInfo) {
      const deployEnvElement = deployInfo.querySelector('.js-deploy-env-name');
      if (deployEnvElement) {
        environment = deployEnvElement.textContent.trim();
      }
    }

    const statuses = {
      total: stageContainers.length,
      success: 0,
      warning: 0,
      failed: 0,
      running: 0,
      pending: 0,
      skipped: 0
    };

    const failedSteps = [];
    const runningSteps = [];
    const allStages = [];

    // Check each stage
    stageContainers.forEach(container => {
      const icon = container.querySelector('[data-testid="ci-icon"]');
      const button = container.querySelector('[data-testid="pipeline-mini-graph-dropdown-toggle"]');
      const stageName = button?.getAttribute('title')?.split(':')[0] || 'Unknown stage';
      
      if (!icon) return;
      
      const variant = icon.getAttribute('class');
      let stageStatus = 'unknown';
      
      if (variant.includes('ci-icon-variant-success')) {
        statuses.success++;
        stageStatus = 'success';
      } else if (variant.includes('ci-icon-variant-warning')) {
        statuses.warning++;
        stageStatus = 'warning';
      } else if (variant.includes('ci-icon-variant-danger') || variant.includes('ci-icon-variant-failed')) {
        statuses.failed++;
        failedSteps.push(stageName);
        allFailedSteps.push(`${stageName} (${environment})`);
        stageStatus = 'failed';
      } else if (variant.includes('ci-icon-variant-running')) {
        statuses.running++;
        runningSteps.push(stageName);
        allRunningSteps.push(`${stageName} (${environment})`);
        stageStatus = 'running';
      } else if (variant.includes('ci-icon-variant-pending')) {
        statuses.pending++;
        stageStatus = 'pending';
      } else if (variant.includes('ci-icon-variant-neutral') || variant.includes('ci-icon-variant-skipped')) {
        statuses.skipped++;
        stageStatus = 'skipped';
      }
      
      allStages.push({ name: stageName, status: stageStatus });
    });

    // Fallback: detect environment from stage names if not found
    if (environment === 'Unknown') {
      stageContainers.forEach(container => {
        const button = container.querySelector('[data-testid="pipeline-mini-graph-dropdown-toggle"]');
        const stageName = button?.getAttribute('title')?.split(':')[0] || '';
        if (stageName.includes('deploy-dev') || stageName.includes('sonar-dev')) {
          environment = 'development';
        } else if (stageName.includes('deploy-test') || stageName.includes('sonar-test')) {
          environment = 'testing';
        }
      });
    }

    // Add to global stats
    globalStatuses.total += statuses.total;
    globalStatuses.success += statuses.success;
    globalStatuses.warning += statuses.warning;
    globalStatuses.failed += statuses.failed;
    globalStatuses.running += statuses.running;
    globalStatuses.pending += statuses.pending;
    globalStatuses.skipped += statuses.skipped;

    pipelines.push({
      pipelineId,
      environment,
      statuses,
      failedSteps,
      runningSteps,
      allStages,
      allPassed: (statuses.success + statuses.warning + statuses.skipped) === statuses.total && statuses.failed === 0,
      hasWarnings: statuses.warning > 0,
      hasFailed: statuses.failed > 0,
      isRunning: statuses.running > 0 || statuses.pending > 0
    });
  });

  if (pipelines.length === 0) {
    console.log('No pipelines found');
    return null;
  }

  // Return combined status
  return {
    ...globalStatuses,
    allPassed: (globalStatuses.success + globalStatuses.warning + globalStatuses.skipped) === globalStatuses.total && globalStatuses.failed === 0,
    hasWarnings: globalStatuses.warning > 0,
    hasFailed: globalStatuses.failed > 0,
    isRunning: globalStatuses.running > 0 || globalStatuses.pending > 0,
    pipelineId: pipelines.map(p => p.pipelineId).join(', '),
    mrTitle,
    failedSteps: allFailedSteps,
    runningSteps: allRunningSteps,
    pipelines, // Array of individual pipeline info
    environments: pipelines.map(p => p.environment).join(', ')
  };
}

function handleStatusChange(status) {
  if (!status) return;

  // Detect if pipeline has restarted (new pipeline ID or pipeline started running again)
  if (lastPipelineId && lastPipelineId !== status.pipelineId) {
    console.log('New pipeline detected - resetting initial load flag');
    isInitialLoad = true;
    hasSeenStatusChange = false;
    lastNotifiedPipeline = null;
    // Set to false after this check to allow notifications on next status change
    setTimeout(() => { isInitialLoad = false; }, 100);
  }
  lastPipelineId = status.pipelineId;

  const statusKey = JSON.stringify({
    allPassed: status.allPassed,
    hasWarnings: status.hasWarnings,
    hasFailed: status.hasFailed,
    isRunning: status.isRunning
  });

  // Create unique key for this specific pipeline state
  const notificationKey = `${status.pipelineId}-${status.allPassed ? 'success' : status.hasFailed ? 'failed' : 'running'}`;

  // Check if status changed
  if (lastStatus !== statusKey) {
    // If this is the first status we're seeing (page just loaded), just record it
    // Don't count it as a "change" for notification purposes
    if (lastStatus === null) {
      lastStatus = statusKey;
      console.log('Initial status recorded:', statusKey);
      
      // Update badge on initial load
      chrome.runtime.sendMessage({
        type: 'UPDATE_BADGE',
        data: status
      });
      
      return; // Exit without sending notifications
    }
    
    lastStatus = statusKey;
    hasSeenStatusChange = true; // Mark that we've seen at least one real change

    // Send notification only if:
    // 1. We're not in initial load state
    // 2. Notification state has been loaded from storage
    // 3. We haven't already notified about this specific result
    // 4. We've seen at least one status change (not just initial load)
    const shouldNotify = !isInitialLoad && notificationStateLoaded && hasSeenStatusChange && lastNotifiedPipeline !== notificationKey;

    if (shouldNotify) {
      // Send message to background script for notification
      if (status.allPassed && settings.notifyOnSuccess) {
        chrome.runtime.sendMessage({
          type: 'PIPELINE_SUCCESS',
          data: {
            pipelineId: status.pipelineId,
            mrTitle: status.mrTitle,
            hasWarnings: status.hasWarnings,
            environments: status.environments,
            pipelines: status.pipelines,
            url: window.location.href
          }
        });
        
        // Mark this pipeline as notified and save to storage
        lastNotifiedPipeline = notificationKey;
        chrome.storage.local.set({ 
          lastNotifiedPipeline: notificationKey,
          lastPipelineId: status.pipelineId
        });
        
        // Stop auto-reload after success
        if (settings.autoReload) {
          stopWatching();
        }
      } else if (status.hasFailed) {
        chrome.runtime.sendMessage({
          type: 'PIPELINE_FAILED',
          data: {
            pipelineId: status.pipelineId,
            mrTitle: status.mrTitle,
            failedSteps: status.failedSteps,
            environments: status.environments,
            pipelines: status.pipelines,
            url: window.location.href
          }
        });
        
        // Mark this pipeline as notified and save to storage
        lastNotifiedPipeline = notificationKey;
        chrome.storage.local.set({ 
          lastNotifiedPipeline: notificationKey,
          lastPipelineId: status.pipelineId
        });
      } else if (status.isRunning) {
        // Reset notification flag when pipeline starts running
        // This allows notification for the next completion
        lastNotifiedPipeline = null;
        chrome.storage.local.set({ 
          lastNotifiedPipeline: null,
          lastPipelineId: status.pipelineId
        });
      }
    } else {
      // Log why we're not notifying
      if (!notificationStateLoaded) {
        console.log('Notification state not loaded yet - skipping');
      } else if (!hasSeenStatusChange) {
        console.log('No status change in this session yet - skipping');
      } else if (lastNotifiedPipeline === notificationKey) {
        console.log('Already notified about this pipeline state - skipping');
      }
    }

    // Always update badge
    chrome.runtime.sendMessage({
      type: 'UPDATE_BADGE',
      data: status
    });
  }

  // Log status
  console.log('Pipeline Status:', {
    pipelineCount: status.pipelines ? status.pipelines.length : 0,
    environments: status.environments,
    totalStats: {
      success: status.success,
      warning: status.warning,
      failed: status.failed,
      running: status.running,
      pending: status.pending,
      skipped: status.skipped
    },
    allPassed: status.allPassed,
    pipelines: status.pipelines
  });
}

function startWatching() {
  if (checkInterval) {
    clearInterval(checkInterval);
  }

  // Reset flags when starting to watch
  isInitialLoad = true;
  hasSeenStatusChange = false;

  // Initial check - this will record the baseline status without notifying
  const status = checkPipelineStatus();
  handleStatusChange(status);
  
  // Mark initial load as complete after first check
  isInitialLoad = false;
  console.log('Initial load complete, will monitor for changes');

  // Set up periodic checks and reload
  checkInterval = setInterval(() => {
    const currentStatus = checkPipelineStatus();
    handleStatusChange(currentStatus);
    
    // Update status panel if it exists
    const panel = document.getElementById('pipeline-watcher-status-panel');
    if (panel && panel.style.display !== 'none') {
      updateStatusPanel();
    }

    // Reload page if pipeline is still running
    if (currentStatus && currentStatus.isRunning && settings.autoReload) {
      console.log(`Reloading page in ${settings.reloadInterval} seconds...`);
      setTimeout(() => {
        window.location.reload();
      }, settings.reloadInterval * 1000);
    }
  }, 5000); // Check every 5 seconds
}

function stopWatching() {
  if (checkInterval) {
    clearInterval(checkInterval);
    checkInterval = null;
  }
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'CHECK_NOW') {
    const status = checkPipelineStatus();
    sendResponse({ status });
  } else if (request.action === 'RELOAD_PAGE') {
    window.location.reload();
  }
  return true;
});

// Add visual indicator
function addWatcherIndicator() {
  if (document.getElementById('pipeline-watcher-indicator')) return;

  const indicator = document.createElement('div');
  indicator.id = 'pipeline-watcher-indicator';
  indicator.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: #4CAF50;
    color: white;
    padding: 10px 15px;
    border-radius: 5px;
    font-size: 12px;
    z-index: 10000;
    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    font-family: Arial, sans-serif;
  `;
  indicator.textContent = '🔍 Pipeline Watcher Active';
  document.body.appendChild(indicator);

  // Remove indicator after 3 seconds
  setTimeout(() => {
    indicator.remove();
  }, 3000);
}

// Create persistent eye icon with status panel
function createStatusPanel() {
  // Remove existing panel if any
  const existing = document.getElementById('pipeline-watcher-panel');
  if (existing) existing.remove();

  // Create eye icon button
  const eyeButton = document.createElement('div');
  eyeButton.id = 'pipeline-watcher-eye';
  eyeButton.innerHTML = '👁️';
  eyeButton.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 50px;
    height: 50px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    cursor: pointer;
    z-index: 10001;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    transition: all 0.3s ease;
    user-select: none;
  `;
  
  // Add hover effect
  eyeButton.addEventListener('mouseenter', () => {
    eyeButton.style.transform = 'scale(1.1)';
    eyeButton.style.boxShadow = '0 6px 16px rgba(0,0,0,0.4)';
  });
  
  eyeButton.addEventListener('mouseleave', () => {
    eyeButton.style.transform = 'scale(1)';
    eyeButton.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
  });

  // Create status panel
  const panel = document.createElement('div');
  panel.id = 'pipeline-watcher-status-panel';
  panel.style.cssText = `
    position: fixed;
    bottom: 80px;
    right: 20px;
    width: 350px;
    max-height: 500px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.2);
    z-index: 10000;
    display: none;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;

  // Panel header
  const header = document.createElement('div');
  header.style.cssText = `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 16px;
    font-weight: 600;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  `;
  header.innerHTML = `
    <span>🔍 Pipeline Watcher</span>
    <span id="pipeline-watcher-close" style="cursor: pointer; font-size: 20px; line-height: 1;">&times;</span>
  `;

  // Panel content
  const content = document.createElement('div');
  content.id = 'pipeline-watcher-content';
  content.style.cssText = `
    padding: 16px;
    overflow-y: auto;
    max-height: 400px;
  `;
  content.innerHTML = `
    <div style="color: #666; text-align: center; padding: 20px;">
      Loading pipeline status...
    </div>
  `;

  panel.appendChild(header);
  panel.appendChild(content);
  document.body.appendChild(eyeButton);
  document.body.appendChild(panel);

  // Toggle panel visibility
  let panelVisible = false;
  eyeButton.addEventListener('click', () => {
    panelVisible = !panelVisible;
    panel.style.display = panelVisible ? 'block' : 'none';
    updateStatusPanel();
  });

  // Close button
  const closeBtn = document.getElementById('pipeline-watcher-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      panelVisible = false;
      panel.style.display = 'none';
    });
  }
}

// Update status panel content
function updateStatusPanel() {
  const content = document.getElementById('pipeline-watcher-content');
  if (!content) return;

  const status = checkPipelineStatus();
  if (!status) {
    content.innerHTML = `
      <div style="color: #666; text-align: center; padding: 20px;">
        No pipeline information available
      </div>
    `;
    return;
  }

  const getStatusColor = () => {
    if (status.hasFailed) return '#ef4444';
    if (status.isRunning) return '#3b82f6';
    if (status.allPassed) return '#10b981';
    return '#6b7280';
  };

  const getStatusIcon = () => {
    if (status.hasFailed) return '❌';
    if (status.isRunning) return '⏳';
    if (status.allPassed) return '✅';
    return '⚪';
  };

  const getStatusText = () => {
    if (status.hasFailed) return 'Failed';
    if (status.isRunning) return 'Running';
    if (status.allPassed && status.hasWarnings) return 'Passed with Warnings';
    if (status.allPassed) return 'Passed';
    return 'Unknown';
  };

  let html = `
    <div style="margin-bottom: 16px;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
        <span style="font-size: 24px;">${getStatusIcon()}</span>
        <div style="flex: 1;">
          <div style="font-weight: 600; font-size: 14px; color: #1f2937;">Overall Status: ${getStatusText()}</div>
          <div style="font-size: 12px; color: #6b7280;">${status.pipelines ? status.pipelines.length : 0} Pipeline(s)</div>
        </div>
      </div>
      
      <div style="background: #f3f4f6; padding: 12px; border-radius: 8px; margin-bottom: 12px;">
        <div style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">MR Title</div>
        <div style="font-size: 13px; color: #1f2937; font-weight: 500;">${status.mrTitle}</div>
      </div>

      ${status.environments && status.environments !== 'Unknown' ? `
        <div style="background: #f3f4f6; padding: 12px; border-radius: 8px; margin-bottom: 12px;">
          <div style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">Environments</div>
          <div style="font-size: 13px; color: #1f2937; font-weight: 500;">${status.environments}</div>
        </div>
      ` : ''}
      
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 12px;">
        <div style="background: #f3f4f6; padding: 8px; border-radius: 6px; text-align: center;">
          <div style="font-size: 18px; font-weight: 600; color: #10b981;">${status.success}</div>
          <div style="font-size: 11px; color: #6b7280;">Success</div>
        </div>
        <div style="background: #f3f4f6; padding: 8px; border-radius: 6px; text-align: center;">
          <div style="font-size: 18px; font-weight: 600; color: #ef4444;">${status.failed}</div>
          <div style="font-size: 11px; color: #6b7280;">Failed</div>
        </div>
        <div style="background: #f3f4f6; padding: 8px; border-radius: 6px; text-align: center;">
          <div style="font-size: 18px; font-weight: 600; color: #f59e0b;">${status.warning}</div>
          <div style="font-size: 11px; color: #6b7280;">Warning</div>
        </div>
        <div style="background: #f3f4f6; padding: 8px; border-radius: 6px; text-align: center;">
          <div style="font-size: 18px; font-weight: 600; color: #3b82f6;">${status.running}</div>
          <div style="font-size: 11px; color: #6b7280;">Running</div>
        </div>
        ${status.skipped > 0 ? `
          <div style="background: #f3f4f6; padding: 8px; border-radius: 6px; text-align: center;">
            <div style="font-size: 18px; font-weight: 600; color: #9ca3af;">${status.skipped}</div>
            <div style="font-size: 11px; color: #6b7280;">Skipped</div>
          </div>
        ` : ''}
      </div>
  `;

  // Show individual pipelines with their stages
  if (status.pipelines && status.pipelines.length > 0) {
    html += `
      <div style="margin-top: 16px; margin-bottom: 12px;">
        <div style="font-size: 12px; color: #6b7280; margin-bottom: 8px; font-weight: 600;">Pipelines by Environment:</div>
    `;
    
    status.pipelines.forEach(pipeline => {
      const pipelineIcon = pipeline.hasFailed ? '❌' : pipeline.allPassed ? '✅' : pipeline.isRunning ? '⏳' : '⚪';
      const headerBg = pipeline.hasFailed ? '#fef2f2' : pipeline.allPassed ? '#f0fdf4' : pipeline.isRunning ? '#eff6ff' : '#f3f4f6';
      
      html += `
        <div style="background: white; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 8px; overflow: hidden;">
          <div style="background: ${headerBg}; padding: 10px 12px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e5e7eb;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 16px;">${pipelineIcon}</span>
              <div>
                <div style="font-weight: 600; font-size: 13px; color: #1f2937;">${pipeline.environment}</div>
                <div style="font-size: 11px; color: #6b7280;">Pipeline ${pipeline.pipelineId}</div>
              </div>
            </div>
            <div style="font-size: 10px; color: #6b7280;">
              <span style="color: #10b981;">✓${pipeline.statuses.success}</span>
              ${pipeline.statuses.failed > 0 ? `<span style="color: #ef4444; margin-left: 6px;">✗${pipeline.statuses.failed}</span>` : ''}
              ${pipeline.statuses.running > 0 ? `<span style="color: #3b82f6; margin-left: 6px;">⏳${pipeline.statuses.running}</span>` : ''}
            </div>
          </div>
          <div style="padding: 8px;">
            <div style="display: flex; flex-direction: column; gap: 3px;">
              ${pipeline.allStages.map(stage => {
                let icon = '⚪';
                let bgColor = '#f9fafb';
                let textColor = '#6b7280';
                
                switch(stage.status) {
                  case 'success':
                    icon = '✅';
                    bgColor = '#f0fdf4';
                    textColor = '#16a34a';
                    break;
                  case 'warning':
                    icon = '⚠️';
                    bgColor = '#fffbeb';
                    textColor = '#f59e0b';
                    break;
                  case 'failed':
                    icon = '❌';
                    bgColor = '#fef2f2';
                    textColor = '#dc2626';
                    break;
                  case 'running':
                    icon = '⏳';
                    bgColor = '#eff6ff';
                    textColor = '#2563eb';
                    break;
                  case 'pending':
                    icon = '⏸️';
                    bgColor = '#f3f4f6';
                    textColor = '#9ca3af';
                    break;
                  case 'skipped':
                    icon = '⏭️';
                    bgColor = '#f9fafb';
                    textColor = '#9ca3af';
                    break;
                }
                
                return `
                  <div style="background: ${bgColor}; padding: 6px 8px; border-radius: 4px; font-size: 11px; color: ${textColor}; display: flex; align-items: center; gap: 6px;">
                    <span style="font-size: 12px;">${icon}</span>
                    <span style="flex: 1; font-weight: 500;">${stage.name}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    });
    
    html += `</div>`;
  }

  if (status.failedSteps && status.failedSteps.length > 0) {
    html += `
      <div style="margin-top: 12px;">
        <div style="font-size: 12px; color: #6b7280; margin-bottom: 8px; font-weight: 600;">Failed Steps:</div>
        ${status.failedSteps.map(step => `
          <div style="background: #fee; padding: 8px; border-radius: 6px; margin-bottom: 4px; font-size: 12px; color: #dc2626; display: flex; align-items: center; gap: 6px;">
            <span>❌</span>
            <span>${step}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (status.runningSteps && status.runningSteps.length > 0) {
    html += `
      <div style="margin-top: 12px;">
        <div style="font-size: 12px; color: #6b7280; margin-bottom: 8px; font-weight: 600;">Running Steps:</div>
        ${status.runningSteps.map(step => `
          <div style="background: #eff6ff; padding: 8px; border-radius: 6px; margin-bottom: 4px; font-size: 12px; color: #2563eb; display: flex; align-items: center; gap: 6px;">
            <span>⏳</span>
            <span>${step}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  html += `</div>`;
  content.innerHTML = html;
}

// Show indicator when watcher starts
if (settings.enabled) {
  addWatcherIndicator();
  // Create the status panel
  setTimeout(() => {
    createStatusPanel();
  }, 100);
}

