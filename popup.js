class WebsiteRAGChat {
    constructor() {
        this.currentUrl = '';
        this.chatHistory = [];
        this.isLoading = false;
        this.isRecording = false;
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.audioStatusInterval = null;

        // Configuration - Update this with your RAG backend URL
        console.log('CONFIG object:', CONFIG); // Debug log

        // Fallback configuration in case CONFIG fails to load
        const fallbackConfig = {
            backendUrl: 'https://tvcx60pp-8000.inc1.devtunnels.ms',
            apiEndpoint: '/chat'
        };

        this.config = {
            backendUrl: (CONFIG && CONFIG.BACKEND_URL) || fallbackConfig.backendUrl,
            apiEndpoint: (CONFIG && CONFIG.API_ENDPOINT) || fallbackConfig.apiEndpoint
        };
        console.log('Extension config:', this.config); // Debug log

        this.init();
    }

    init() {
        this.bindEvents();
        this.loadCurrentUrl();
        this.loadChatHistory();

        // Cleanup any previous state
        this.cleanup();
    }

    bindEvents() {
        const chatInput = document.getElementById('chatInput');
        const sendButton = document.getElementById('sendButton');
        const clearButton = document.getElementById('clearChat');
        const micButton = document.getElementById('micButton');

        // Check if audio recording is supported
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
            micButton.disabled = true;
            micButton.title = 'Audio recording not supported';
            micButton.style.opacity = '0.5';
        } else if (!window.isSecureContext) {
            micButton.disabled = true;
            micButton.title = 'Audio recording requires secure context (HTTPS)';
            micButton.style.opacity = '0.5';
        }

        // Send message on Enter key (but allow Shift+Enter for new lines)
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Send message on button click
        sendButton.addEventListener('click', () => {
            this.sendMessage();
        });

        // Clear chat history
        clearButton.addEventListener('click', () => {
            this.clearChat();
        });

        // Voice input button
        micButton.addEventListener('click', () => {
            if (!micButton.disabled) {
                this.toggleVoiceRecording();
            }
        });

        // Auto-resize textarea
        chatInput.addEventListener('input', () => {
            this.adjustTextareaHeight();
        });
    }

    async loadCurrentUrl() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            this.currentUrl = tab.url;
            document.getElementById('urlText').textContent = this.currentUrl;

            // Update page title if available
            if (tab.title) {
                document.title = `Chat: ${tab.title}`;
            }
        } catch (error) {
            console.error('Error loading current URL:', error);
            document.getElementById('urlText').textContent = 'Unable to load URL';
        }
    }

    loadChatHistory() {
        chrome.storage.local.get(['chatHistory'], (result) => {
            if (result.chatHistory) {
                this.chatHistory = result.chatHistory;
                this.renderChatHistory();
            }
        });
    }

    saveChatHistory() {
        chrome.storage.local.set({ chatHistory: this.chatHistory });
    }

    parseQuestions(input) {
        // Split by new lines or commas and clean up
        const questions = input
            .split(/[\n,]+/)
            .map(q => q.trim())
            .filter(q => q.length > 0);

        return questions;
    }

    async sendMessage() {
        const chatInput = document.getElementById('chatInput');
        const input = chatInput.value.trim();

        if (!input || this.isLoading) return;

        // Parse questions from input
        const questions = this.parseQuestions(input);

        if (questions.length === 0) {
            this.addMessage('error', 'Please enter at least one question.');
            return;
        }

        // Add user message to chat (showing the questions)
        this.addMessage('user', this.formatQuestionsForDisplay(questions));
        chatInput.value = '';
        this.adjustTextareaHeight();

        // Show typing indicator
        this.showTypingIndicator();

        try {
            this.isLoading = true;
            this.updateStatus('Sending questions...');

            // Send to RAG backend
            const response = await this.sendToBackend(questions);

            // Remove typing indicator
            this.hideTypingIndicator();

            // Add assistant response
            this.addMessage('assistant', this.formatAnswersForDisplay(questions, response));

            this.updateStatus('Ready');
        } catch (error) {
            console.error('Error sending message:', error);
            this.hideTypingIndicator();
            this.addMessage('error', 'Sorry, I encountered an error. Please try again.');
            this.updateStatus('Error occurred');
        } finally {
            this.isLoading = false;
        }
    }

    async sendToBackend(questions) {
        const payload = {
            documents: this.currentUrl,
            questions: questions
        };

        const response = await fetch(`${this.config.backendUrl}${this.config.apiEndpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data.answers || [];
    }

    formatQuestionsForDisplay(questions) {
        if (questions.length === 1) {
            return questions[0];
        }

        return `Questions:\n${questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`;
    }

    formatAnswersForDisplay(questions, answers) {
        if (!Array.isArray(answers) || answers.length === 0) {
            return 'No answers received from the backend.';
        }

        if (questions.length === 1 && answers.length === 1) {
            return answers[0];
        }

        let formattedResponse = '';
        questions.forEach((question, index) => {
            const answer = answers[index] || 'No answer provided';
            formattedResponse += `<div class="answer-item">
                <div class="answer-question">Q${index + 1}: ${this.escapeHtml(question)}</div>
                <div class="answer-text">${this.escapeHtml(answer)}</div>
            </div>`;
        });

        return formattedResponse;
    }

    addMessage(type, content) {
        const message = {
            id: Date.now(),
            type: type,
            content: content,
            timestamp: new Date().toISOString()
        };

        this.chatHistory.push(message);
        this.saveChatHistory();
        this.renderMessage(message);
        this.scrollToBottom();
    }

    renderMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        const messageElement = document.createElement('div');
        messageElement.className = `message ${message.type}`;
        messageElement.id = `message-${message.id}`;

        messageElement.innerHTML = `
            <div class="message-content">
                ${message.content}
            </div>
        `;

        chatMessages.appendChild(messageElement);
    }

    renderChatHistory() {
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = '';

        // Add welcome message
        const welcomeMessage = document.createElement('div');
        welcomeMessage.className = 'message system';
        welcomeMessage.innerHTML = `
            <div class="message-content">
                Welcome! I can help you understand this website. Ask multiple questions about the content, navigation, or any other questions you have.
            </div>
        `;
        chatMessages.appendChild(welcomeMessage);

        // Render existing messages
        this.chatHistory.forEach(message => {
            this.renderMessage(message);
        });
    }

    showTypingIndicator() {
        const chatMessages = document.getElementById('chatMessages');
        const typingElement = document.createElement('div');
        typingElement.className = 'message assistant';
        typingElement.id = 'typing-indicator';

        typingElement.innerHTML = `
            <div class="message-content">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;

        chatMessages.appendChild(typingElement);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    clearChat() {
        this.chatHistory = [];
        this.saveChatHistory();
        this.renderChatHistory();
        this.updateStatus('Chat cleared');
    }

    cleanup() {
        // Stop recording if active
        if (this.isRecording) {
            this.stopRecording();
        }

        // Clear audio status polling
        if (this.audioStatusInterval) {
            clearInterval(this.audioStatusInterval);
            this.audioStatusInterval = null;
        }
    }

    updateStatus(status) {
        document.getElementById('status').textContent = status;
    }

    scrollToBottom() {
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    adjustTextareaHeight() {
        const chatInput = document.getElementById('chatInput');
        chatInput.style.height = 'auto';
        chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    async toggleVoiceRecording() {
        if (this.isRecording) {
            this.stopRecording();
        } else {
            await this.startRecording();
        }
    }

    async startRecording() {
        try {
            console.log('Starting audio recording...');
            console.log('MediaDevices available:', !!navigator.mediaDevices);
            console.log('getUserMedia available:', !!navigator.mediaDevices?.getUserMedia);
            console.log('MediaRecorder available:', !!window.MediaRecorder);
            console.log('Secure context:', window.isSecureContext);

            // Use simpler audio constraints that are more widely supported
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            console.log('Audio stream obtained successfully');
            this.mediaRecorder = new MediaRecorder(stream);

            // Check if MediaRecorder is properly initialized
            if (!this.mediaRecorder) {
                throw new Error('Failed to initialize MediaRecorder');
            }

            this.audioChunks = [];
            this.isRecording = true;

            // Update UI
            const micButton = document.getElementById('micButton');
            const voiceStatus = document.getElementById('voiceStatus');

            micButton.classList.add('recording');
            micButton.title = 'Click to stop recording';
            voiceStatus.style.display = 'block';

            // Handle audio data
            this.mediaRecorder.ondataavailable = (event) => {
                this.audioChunks.push(event.data);
            };

            // Handle recording stop
            this.mediaRecorder.onstop = async () => {
                stream.getTracks().forEach(track => track.stop());
                await this.processAudioRecording();
            };

            // Start recording with error handling
            try {
                this.mediaRecorder.start();
                console.log('MediaRecorder started successfully');
            } catch (startError) {
                console.error('Error starting MediaRecorder:', startError);
                stream.getTracks().forEach(track => track.stop());
                throw new Error(`Failed to start recording: ${startError.message}`);
            }

            // Auto-stop after maximum duration
            const maxDuration = CONFIG?.MAX_RECORDING_DURATION || 30000;
            setTimeout(() => {
                if (this.isRecording) {
                    this.stopRecording();
                }
            }, maxDuration);

        } catch (error) {
            console.error('Error starting recording:', error);
            console.error('Error details:', {
                name: error.name,
                message: error.message,
                code: error.code
            });

            if (error.name === 'NotAllowedError') {
                this.addMessage('error', 'Microphone access denied. Please allow microphone access and try again.');
            } else if (error.name === 'NotFoundError') {
                this.addMessage('error', 'No microphone found. Please connect a microphone and try again.');
            } else if (error.name === 'NotSupportedError') {
                this.addMessage('error', 'Audio recording is not supported in this browser. Please use a modern browser.');
            } else if (error.name === 'SecurityError') {
                this.addMessage('error', 'Security error: Audio recording blocked by browser security policy.');
            } else if (error.name === 'AbortError') {
                this.addMessage('error', 'Audio recording was aborted. Please try again.');
            } else {
                this.addMessage('error', `Could not access microphone: ${error.message || 'Unknown error'}. Please check permissions and try again.`);
            }
        }
    }

    stopRecording() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.isRecording = false;

            // Update UI
            const micButton = document.getElementById('micButton');
            const voiceStatus = document.getElementById('voiceStatus');

            micButton.classList.remove('recording');
            micButton.title = 'Voice Input';
            voiceStatus.style.display = 'none';
        }
    }

    async processAudioRecording() {
        try {
            this.updateStatus('Processing audio...');

            // Create audio blob
            const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });

            // Create FormData for file upload
            const formData = new FormData();
            formData.append('audio', audioBlob, 'recording.wav');

            // Send audio to processing API
            const response = await fetch(CONFIG.AUDIO_PROCESS_URL, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Audio processing failed: ${response.status}`);
            }

            const data = await response.json();
            const requestId = data.request_id;

            if (!requestId) {
                throw new Error('No request ID received from audio processing API');
            }

            this.updateStatus('Audio processing started...');

            // Start polling for status
            this.pollAudioStatus(requestId);

        } catch (error) {
            console.error('Error processing audio:', error);
            this.addMessage('error', 'Audio processing failed. Please try again.');
            this.updateStatus('Audio processing failed');
        }
    }

    async pollAudioStatus(requestId) {
        this.audioStatusInterval = setInterval(async () => {
            try {
                const response = await fetch(`${CONFIG.AUDIO_STATUS_URL}/${requestId}`);

                if (!response.ok) {
                    throw new Error(`Status check failed: ${response.status}`);
                }

                const data = await response.json();

                if (data.status === 'completed') {
                    clearInterval(this.audioStatusInterval);
                    this.updateStatus('Audio ready, playing response...');

                    // Get audio files and play them
                    const audioFiles = data.audio_files || [];
                    if (audioFiles.length > 0) {
                        await this.playAudioFiles(audioFiles);
                    } else {
                        this.addMessage('error', 'No audio response received.');
                    }

                    this.updateStatus('Ready');
                } else if (data.status === 'failed') {
                    clearInterval(this.audioStatusInterval);
                    this.addMessage('error', 'Audio processing failed on server.');
                    this.updateStatus('Audio processing failed');
                } else {
                    this.updateStatus(`Processing audio... (${data.status})`);
                }

            } catch (error) {
                console.error('Error checking audio status:', error);
                clearInterval(this.audioStatusInterval);
                this.addMessage('error', 'Failed to check audio processing status.');
                this.updateStatus('Status check failed');
            }
        }, CONFIG.AUDIO_STATUS_INTERVAL);
    }

    async playAudioFiles(audioFiles) {
        try {
            for (let i = 0; i < audioFiles.length; i++) {
                const filename = audioFiles[i];

                // Remove "responses/" prefix from filename
                const cleanFilename = filename.replace('responses/', '');

                // Download and play audio
                await this.playAudioFile(cleanFilename);

                // Small delay between audio files
                if (i < audioFiles.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
            }
        } catch (error) {
            console.error('Error playing audio files:', error);
            this.addMessage('error', 'Failed to play audio response.');
        }
    }

    async playAudioFile(filename) {
        try {
            const response = await fetch(`${CONFIG.AUDIO_DOWNLOAD_URL}/${filename}`);

            if (!response.ok) {
                throw new Error(`Audio download failed: ${response.status}`);
            }

            const audioBlob = await response.blob();
            const audioUrl = URL.createObjectURL(audioBlob);

            // Create and play audio
            const audio = new Audio(audioUrl);

            return new Promise((resolve, reject) => {
                audio.onended = () => {
                    URL.revokeObjectURL(audioUrl);
                    resolve();
                };

                audio.onerror = (error) => {
                    URL.revokeObjectURL(audioUrl);
                    reject(error);
                };

                audio.play().catch(reject);
            });

        } catch (error) {
            console.error('Error playing audio file:', error);
            throw error;
        }
    }
}

// Initialize the chat when the popup loads
document.addEventListener('DOMContentLoaded', () => {
    // Verify CONFIG is loaded
    if (typeof CONFIG === 'undefined') {
        console.error('CONFIG failed to load');
        document.getElementById('status').textContent = 'Configuration Error';
        return;
    }

    console.log('CONFIG loaded successfully:', CONFIG.BACKEND_URL);

    new WebsiteRAGChat();
});
