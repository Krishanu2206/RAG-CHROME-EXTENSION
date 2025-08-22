// Configuration file for the Website RAG Chat Extension
// Update these values according to your setup

var CONFIG = {
    // Your RAG backend URL (update this with your actual backend URL)
    BACKEND_URL: 'https://tvcx60pp-8000.inc1.devtunnels.ms',

    // API endpoint for chat functionality
    API_ENDPOINT: '/chat',

    // Audio processing API endpoints
    AUDIO_PROCESS_URL: 'https://hack4bengal-demo.onrender.com/process-audio',
    AUDIO_STATUS_URL: 'https://hack4bengal-demo.onrender.com/status',
    AUDIO_DOWNLOAD_URL: 'https://hack4bengal-demo.onrender.com/audio',

    // Maximum number of chat messages to store locally
    MAX_CHAT_HISTORY: 100,

    // Request timeout in milliseconds
    REQUEST_TIMEOUT: 30000,

    // Audio status check interval (milliseconds)
    AUDIO_STATUS_INTERVAL: 5000,

    // Maximum audio recording duration (milliseconds)
    MAX_RECORDING_DURATION: 30000,

    // Enable/disable debug logging
    DEBUG_MODE: false,

    // User agent string for requests
    USER_AGENT: 'Website-RAG-Chat-Extension/1.0'
};

// API Format:
// 
// Input format (sent to backend):
// {
//   "documents": "https://example.com",
//   "questions": [
//     "What is the grace period?",
//     "Does it cover maternity expenses?"
//   ]
// }
//
// Expected output format (from backend):
// {
//   "answers": [
//     "Answer to Q1...",
//     "Answer to Q2..."
//   ]
// }

// Ensure CONFIG is available globally for Chrome extension
if (typeof window !== 'undefined') {
    window.CONFIG = CONFIG;
}
