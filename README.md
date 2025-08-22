# Website RAG Chat Extension

A Chrome browser extension that allows users to chat with any website's content using a RAG (Retrieval-Augmented Generation) backend. The extension automatically detects the current website URL and provides a chat interface for asking multiple questions about the website content.

## Features

- 🚀 **Automatic URL Detection**: Automatically captures the current website URL
- 💬 **Multiple Questions Chat**: Ask multiple questions at once with a textarea input
- 🎤 **Voice Input**: Record audio questions with microphone input
- 🔄 **Chat History**: Persistent chat history stored locally
- 📱 **Responsive Design**: Beautiful UI that works on different screen sizes
- 🎯 **RAG Integration**: Sends website URL and questions to your RAG backend
- 🧹 **Chat Management**: Clear chat history and status indicators
- 📝 **Smart Input**: Support for questions separated by new lines or commas
- 🔊 **Audio Processing**: Full audio pipeline from recording to playback

## File Structure

```
CHROME EXTENSION/
├── manifest.json          # Extension manifest file
├── popup.html            # Main popup interface
├── popup.css             # Styling for the popup
├── popup.js              # Main JavaScript logic
├── content.js            # Content script for web pages
├── background.js         # Background service worker
├── config.js             # Configuration file
├── icons/                # Extension icons
│   ├── icon16.png       # 16x16 icon
│   ├── icon48.png       # 48x48 icon
│   └── icon128.png      # 128x128 icon
├── test.html             # Test page for the extension
├── setup.bat             # Windows setup script
└── README.md             # This file
```

## Setup Instructions

### 1. Update Backend Configuration

Before installing the extension, you need to update the backend URL in `config.js`:

```javascript
const CONFIG = {
    BACKEND_URL: 'https://your-rag-backend.onrender.com', // Update this URL
    API_ENDPOINT: '/chat'
};
```

Replace `'https://your-rag-backend.onrender.com'` with your actual RAG backend URL.

### 2. Create Extension Icons

Replace the placeholder icon files in the `icons/` directory with actual PNG images:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)  
- `icon128.png` (128x128 pixels)

You can create simple icons using:
- [Favicon.io](https://favicon.io/) - Online favicon generator
- [Canva](https://canva.com/) - Online design tool
- Any image editor like GIMP, Photoshop, or Paint.NET

### 3. Install the Extension

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked" and select the `CHROME EXTENSION` folder
4. The extension should now appear in your extensions list

### 4. Use the Extension

1. Click the extension icon in your Chrome toolbar
2. The popup will show the current website URL
3. Type your questions in the textarea (one per line or separated by commas)
4. Press Enter or click the send button
5. Your questions and the current URL will be sent to your RAG backend
6. The answers will appear in the chat with a clear Q&A format

## Backend API Requirements

Your RAG backend should accept POST requests to the `/chat` endpoint with the following JSON payload:

```json
{
    "documents": "https://example.com",
    "questions": [
        "What is the grace period?",
        "Does it cover maternity expenses?"
    ]
}
```

And return a JSON response like:

```json
{
    "answers": [
        "The grace period is 30 days from the due date.",
        "Yes, maternity expenses are covered under the policy."
    ]
}
```

## Voice Input API Requirements

The extension includes voice input functionality that integrates with your audio processing backend:

### 1. Audio Processing Endpoint
**POST** `https://hack4bengal-demo.onrender.com/process-audio`
- Accepts audio file upload via FormData
- Returns JSON response with `request_id`

**Response Format:**
```json
{
    "request_id": "unique-request-identifier"
}
```

### 2. Status Check Endpoint
**GET** `https://hack4bengal-demo.onrender.com/status/{request_id}`
- Extension polls every 5 seconds
- Returns processing status and audio files when complete

**Response Format:**
```json
{
    "status": "completed",
    "audio_files": [
        "responses/tts_c8069904-858e-4065-8c79-436fa56649cb_001.wav",
        "responses/tts_c8069904-858e-4065-8c79-436fa56649cb_002.wav"
    ]
}
```

### 3. Audio Download Endpoint
**GET** `https://hack4bengal-demo.onrender.com/audio/{filename}`
- Downloads audio files for playback
- Filename parameter excludes "responses/" prefix

## Voice Input Features

- **🎙️ Microphone Button**: Click to start/stop recording
- **⏱️ Auto-stop**: Recording stops automatically after 30 seconds
- **🔄 Audio Processing**: Sends audio to your backend API
- **📡 Status Polling**: Checks processing status every 5 seconds
- **🔊 Audio Playback**: Automatically plays response audio files
- **🎯 Smart Permissions**: Handles microphone access gracefully

## Input Format

Users can input questions in several ways:
- **Single question**: Just type one question
- **Multiple questions**: Separate questions with new lines or commas
- **Examples**:
  ```
  What is this website about?
  How do I contact support?
  What are the main features?
  ```

## Output Format

The extension displays answers in a clear Q&A format:
- **Single question**: Shows just the answer
- **Multiple questions**: Shows each question with its corresponding answer in a structured format

## Customization

### Changing the Backend URL

You can update the backend URL in `config.js`:

```javascript
BACKEND_URL: 'https://your-rag-backend.onrender.com'
```

### Modifying the Chat Interface

- **popup.css** - Customize colors, fonts, and layout
- **popup.html** - Modify the HTML structure
- **popup.js** - Add new features or modify existing functionality

### Adding New Features

- **content.js** - Extract additional page content or add page-specific functionality
- **background.js** - Handle background tasks, notifications, or data processing

## Troubleshooting

### Extension Not Loading
- Check that all files are in the correct directory structure
- Verify that `manifest.json` is valid JSON
- Check Chrome's developer console for errors

### Backend Connection Issues
- Verify your backend URL is correct and accessible
- Check that your backend accepts CORS requests from Chrome extensions
- Ensure your backend is running and the `/chat` endpoint is working
- Verify your backend returns responses in the expected `answers` array format

### Chat Not Working
- Check the browser console for JavaScript errors
- Verify that the extension has the necessary permissions
- Make sure your backend is responding with the expected format
- Ensure the response contains an `answers` array

## Security Considerations

- The extension only requests necessary permissions (`activeTab`, `storage`)
- Chat history is stored locally in the browser
- No sensitive data is sent to external services except your RAG backend
- Consider implementing rate limiting on your backend

## Browser Compatibility

This extension is designed for Chrome and other Chromium-based browsers (Edge, Brave, etc.). It uses Manifest V3, which is the current standard for Chrome extensions.

## Contributing

Feel free to modify and improve this extension for your needs. Some ideas for enhancements:
- Add support for multiple RAG backends
- Implement user authentication
- Add export/import functionality for chat history
- Create different chat themes
- Add support for file uploads
- Implement question templates or presets

## License

This project is open source. Feel free to use and modify as needed.

## Support

If you encounter issues or have questions:
1. Check the troubleshooting section above
2. Review the Chrome extension documentation
3. Check your browser's developer console for error messages
4. Verify your backend API is working correctly and returning the expected format
