// Content script that runs on web pages
// This can be used to extract additional page content or context if needed

console.log('Website RAG Chat Extension: Content script loaded');

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getPageContent') {
        // Extract page content if needed
        const pageContent = {
            title: document.title,
            url: window.location.href,
            description: getMetaDescription(),
            headings: getHeadings(),
            textContent: getTextContent()
        };

        sendResponse(pageContent);
    }
});

function getMetaDescription() {
    const metaDesc = document.querySelector('meta[name="description"]');
    return metaDesc ? metaDesc.getAttribute('content') : '';
}

function getHeadings() {
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    return Array.from(headings).map(h => ({
        level: h.tagName.charAt(1),
        text: h.textContent.trim()
    })).slice(0, 10); // Limit to first 10 headings
}

function getTextContent() {
    // Get main content area (common selectors)
    const selectors = [
        'main',
        'article',
        '.content',
        '.main-content',
        '#content',
        '#main'
    ];

    let contentElement = null;
    for (const selector of selectors) {
        contentElement = document.querySelector(selector);
        if (contentElement) break;
    }

    if (!contentElement) {
        contentElement = document.body;
    }

    // Extract text content (simplified)
    const text = contentElement.textContent || contentElement.innerText || '';
    return text.replace(/\s+/g, ' ').trim().substring(0, 1000); // Limit to 1000 chars
}

// Optional: Send page load notification
window.addEventListener('load', () => {
    chrome.runtime.sendMessage({
        action: 'pageLoaded',
        url: window.location.href,
        title: document.title
    });
});
