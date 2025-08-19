// Popup script
document.addEventListener('DOMContentLoaded', async () => {
  const statusElement = document.getElementById('status');
  const statusText = document.getElementById('status-text');
  const toggleSidebarBtn = document.getElementById('toggle-sidebar');
  const refreshDetectionBtn = document.getElementById('refresh-detection');
  const helpLink = document.getElementById('help-link');

  // Check current tab status
  await checkCurrentTab();

  // Event listeners
  toggleSidebarBtn.addEventListener('click', toggleSidebar);
  refreshDetectionBtn.addEventListener('click', refreshDetection);
  helpLink.addEventListener('click', openHelp);

  async function checkCurrentTab() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab) {
        updateStatus('No active tab', false);
        return;
      }

      if (!tab.url?.includes('github.com')) {
        updateStatus('Not on GitHub', false);
        toggleSidebarBtn.disabled = true;
        refreshDetectionBtn.disabled = true;
        return;
      }

      // Check if we're on a repository page
      const isRepoPage = /github\.com\/[^\/]+\/[^\/]+(?:\/|$)/.test(tab.url);
      if (!isRepoPage) {
        updateStatus('Navigate to a repository', false);
        toggleSidebarBtn.disabled = true;
        refreshDetectionBtn.disabled = true;
        return;
      }

      updateStatus('Ready on GitHub repository', true);
      toggleSidebarBtn.disabled = false;
      refreshDetectionBtn.disabled = false;

      // Check for swagger files
      chrome.tabs.sendMessage(tab.id, { action: 'checkSwaggerFiles' })
        .then(response => {
          if (response && response.hasSwaggerFiles) {
            updateStatus(`Found ${response.fileCount} Swagger file(s)`, true);
          } else {
            updateStatus('No Swagger files detected', false);
          }
        })
        .catch(() => {
          // Content script might not be loaded yet
          updateStatus('Ready - click refresh to detect files', true);
        });

    } catch (error) {
      console.error('Error checking tab:', error);
      updateStatus('Error checking page', false);
    }
  }

  function updateStatus(text, isActive) {
    statusText.textContent = text;
    statusElement.className = isActive ? 'status active' : 'status';
  }

  async function toggleSidebar() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && tab.url?.includes('github.com')) {
        chrome.tabs.sendMessage(tab.id, { action: 'toggleSidebar' });
        window.close();
      }
    } catch (error) {
      console.error('Error toggling sidebar:', error);
    }
  }

  async function refreshDetection() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && tab.url?.includes('github.com')) {
        chrome.tabs.sendMessage(tab.id, { action: 'refreshDetection' });
        
        // Update status
        updateStatus('Refreshing...', true);
        setTimeout(checkCurrentTab, 1000);
      }
    } catch (error) {
      console.error('Error refreshing detection:', error);
    }
  }

  function openHelp(e) {
    e.preventDefault();
    chrome.tabs.create({ url: 'https://github.com/your-username/swagger-extension#readme' });
    window.close();
  }
});
