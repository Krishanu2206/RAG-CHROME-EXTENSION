// Background service worker for the Website RAG Chat Extension

console.log('Website RAG Chat Extension: Background service worker started');

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('Extension installed');

        // Set default settings
        chrome.storage.local.set({
            chatHistory: [],
            settings: {
                backendUrl: 'https://your-rag-backend.onrender.com',
                apiEndpoint: '/chat',
                maxHistorySize: 100
            }
        });
    }
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'pageLoaded') {
        console.log('Page loaded:', request.url);
        // You can add additional logic here if needed
    }

    if (request.action === 'getSettings') {
        chrome.storage.local.get(['settings'], (result) => {
            sendResponse(result.settings || {});
        });
        return true; // Keep message channel open for async response
    }

    if (request.action === 'updateSettings') {
        chrome.storage.local.set({ settings: request.settings }, () => {
            sendResponse({ success: true });
        });
        return true;
    }
});

// Handle tab updates to track URL changes
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        console.log('Tab updated:', tab.url);
        // You can add logic here to handle URL changes
    }
});

// Optional: Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
    // This will only trigger if no popup is defined in manifest
    // Since we have a popup, this won't be called
    console.log('Extension icon clicked on tab:', tab.id);
});
