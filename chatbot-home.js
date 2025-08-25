// HealthHub Medical Chatbot - Home Page Integration

class HealthHubChatbot {
    constructor() {
        this.API_ENDPOINT = "http://localhost:5000/chat";
        this.isModalOpen = false;
        this.conversationHistory = [];
        
        this.initializeChatbot();
    }

    initializeChatbot() {
        // Initialize event listeners
        this.setupEventListeners();
        
        // Load conversation history if available
        this.loadConversationHistory();
        
        console.log('HealthHub Chatbot initialized successfully!');
    }

    setupEventListeners() {
        // Floating chat button
        const floatingBtn = document.getElementById('floating-chat-btn');
        if (floatingBtn) {
            floatingBtn.addEventListener('click', () => this.toggleChatModal());
        }

        // Close chat modal
        const closeChat = document.getElementById('close-chat');
        if (closeChat) {
            closeChat.addEventListener('click', () => this.closeChatModal());
        }

        // Send message from main chat interface
        const sendBtn = document.getElementById('send-message');
        const chatInput = document.getElementById('chat-input');
        if (sendBtn && chatInput) {
            sendBtn.addEventListener('click', () => this.sendMessage('main'));
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendMessage('main');
            });
        }

        // Send message from modal chat interface
        const modalSendBtn = document.getElementById('modal-send-message');
        const modalChatInput = document.getElementById('modal-chat-input');
        if (modalSendBtn && modalChatInput) {
            modalSendBtn.addEventListener('click', () => this.sendMessage('modal'));
            modalChatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendMessage('modal');
            });
        }

        // Doctor transfer buttons
        const transferBtn = document.getElementById('transfer-to-doctor');
        const modalTransferBtn = document.getElementById('modal-transfer-to-doctor');
        
        if (transferBtn) {
            transferBtn.addEventListener('click', () => this.transferToDoctor('main'));
        }
        
        if (modalTransferBtn) {
            modalTransferBtn.addEventListener('click', () => this.transferToDoctor('modal'));
        }

        // Close modal when clicking outside
        const chatModal = document.getElementById('chat-modal');
        if (chatModal) {
            chatModal.addEventListener('click', (e) => {
                if (e.target === chatModal) this.closeChatModal();
            });
        }
    }

    async sendMessage(context = 'main') {
        const inputField = context === 'main' ? 
            document.getElementById('chat-input') : 
            document.getElementById('modal-chat-input');
        
        const messagesContainer = context === 'main' ? 
            document.getElementById('chat-messages') : 
            document.getElementById('chat-modal-messages');

        const message = inputField.value.trim();
        if (!message) return;

        // Clear input
        inputField.value = '';

        // Add user message to chat
        this.addMessage(message, 'user', context);

        // Show loading indicator
        this.showLoadingIndicator(context);

        try {
            // Send message to backend
            const response = await fetch(this.API_ENDPOINT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();

            // Remove loading indicator
            this.removeLoadingIndicator(context);

            // Add bot response
            if (data && data.reply) {
                this.addMessage(data.reply, 'bot', context);
                
                // Save to conversation history
                this.saveToHistory(message, data.reply);
            } else {
                this.addMessage("I'm sorry, I didn't get a response. Please try again.", 'bot', context);
            }

        } catch (error) {
            console.error("Error sending message:", error);
            this.removeLoadingIndicator(context);
            this.addMessage("Sorry, I'm having trouble connecting. Please check your internet connection and try again.", 'bot', context);
        }
    }

    addMessage(content, sender, context = 'main') {
        const messagesContainer = context === 'main' ? 
            document.getElementById('chat-messages') : 
            document.getElementById('chat-modal-messages');

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        const messageText = document.createElement('p');
        messageText.textContent = content;
        
        messageContent.appendChild(messageText);
        messageDiv.appendChild(messageContent);
        messagesContainer.appendChild(messageDiv);

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    showLoadingIndicator(context = 'main') {
        const messagesContainer = context === 'main' ? 
            document.getElementById('chat-messages') : 
            document.getElementById('chat-modal-messages');

        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'message bot-message';
        loadingDiv.id = 'loading-indicator';
        
        const loadingContent = document.createElement('div');
        loadingContent.className = 'message-content';
        
        const loadingText = document.createElement('p');
        loadingText.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Thinking...';
        
        loadingContent.appendChild(loadingText);
        loadingDiv.appendChild(loadingContent);
        messagesContainer.appendChild(loadingDiv);

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    removeLoadingIndicator(context = 'main') {
        const loadingIndicator = document.getElementById('loading-indicator');
        if (loadingIndicator) {
            loadingIndicator.remove();
        }
    }

    transferToDoctor(context = 'main') {
        const transferMessage = "I'd like to speak with a real doctor. Please connect me with an available medical professional.";
        
        if (context === 'main') {
            const inputField = document.getElementById('chat-input');
            inputField.value = transferMessage;
            this.sendMessage('main');
        } else {
            const inputField = document.getElementById('modal-chat-input');
            inputField.value = transferMessage;
            this.sendMessage('modal');
        }

        // Show notification
        this.showNotification("Connecting you with an available doctor...", "info");
        
        // Simulate doctor connection (in real implementation, this would connect to your doctor system)
        setTimeout(() => {
            this.addMessage("I've notified our medical team. A doctor will be with you shortly. In the meantime, could you please describe your symptoms in more detail?", 'bot', context);
        }, 2000);
    }

    toggleChatModal() {
        const chatModal = document.getElementById('chat-modal');
        if (chatModal) {
            if (this.isModalOpen) {
                this.closeChatModal();
            } else {
                this.openChatModal();
            }
        }
    }

    openChatModal() {
        const chatModal = document.getElementById('chat-modal');
        if (chatModal) {
            chatModal.classList.add('active');
            this.isModalOpen = true;
            
            // Focus on input field when modal opens
            setTimeout(() => {
                const inputField = document.getElementById('modal-chat-input');
                if (inputField) inputField.focus();
            }, 100);
        }
    }

    closeChatModal() {
        const chatModal = document.getElementById('chat-modal');
        if (chatModal) {
            chatModal.classList.remove('active');
            this.isModalOpen = false;
        }
    }

    saveToHistory(userMessage, botReply) {
        this.conversationHistory.push({
            user: userMessage,
            bot: botReply,
            timestamp: new Date().toISOString()
        });

        // Save to localStorage (optional)
        localStorage.setItem('healthhub_chat_history', JSON.stringify(this.conversationHistory));
    }

    loadConversationHistory() {
        try {
            const savedHistory = localStorage.getItem('healthhub_chat_history');
            if (savedHistory) {
                this.conversationHistory = JSON.parse(savedHistory);
            }
        } catch (error) {
            console.error("Error loading conversation history:", error);
            this.conversationHistory = [];
        }
    }

    showNotification(message, type = 'info') {
        // Use the existing notification system from script.js if available
        if (window.HealthHub && window.HealthHub.showNotification) {
            window.HealthHub.showNotification(message, type);
        } else {
            // Fallback notification
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${type === 'info' ? '#4a90e2' : type === 'success' ? '#48bb78' : '#f56565'};
                color: white;
                padding: 1rem 2rem;
                border-radius: 0.5rem;
                box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
                z-index: 2000;
            `;
            notification.textContent = message;
            document.body.appendChild(notification);

            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    }

    // Utility method to clear chat history
    clearChatHistory(context = 'main') {
        const messagesContainer = context === 'main' ? 
            document.getElementById('chat-messages') : 
            document.getElementById('chat-modal-messages');
        
        if (messagesContainer) {
            // Keep only the first welcome message
            const welcomeMessage = messagesContainer.querySelector('.bot-message:first-child');
            messagesContainer.innerHTML = '';
            if (welcomeMessage) {
                messagesContainer.appendChild(welcomeMessage);
            }
        }

        this.conversationHistory = [];
        localStorage.removeItem('healthhub_chat_history');
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.HealthHubChatbot = new HealthHubChatbot();
    
    // Add chatbot script to the main script.js initialization
    console.log('HealthHub Medical Chatbot loaded successfully!');
});

// Export for global access
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HealthHubChatbot;
}
