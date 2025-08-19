// Background service worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('GitHub Swagger Sidebar extension installed');
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fetchSwaggerFile') {
    fetchSwaggerFile(request.url)
      .then(data => sendResponse({ success: true, data }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep the message channel open for async response
  }
});

async function fetchSwaggerFile(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const text = await response.text();
    return text;
  } catch (error) {
    throw new Error(`Failed to fetch Swagger file: ${error.message}`);
  }
}

// Handle tab updates to refresh content script
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url?.includes('github.com')) {
    // Inject content script if needed
    chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['content.js']
    }).catch(err => {
      // Ignore errors for tabs that don't support content scripts
    });
  }
});

// Storage management for user preferences
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync') {
    console.log('Settings changed:', changes);
  }
});
