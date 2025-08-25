// HealthHub Medical Chatbot - Frontend Implementation
class ChatbotFrontend {
    constructor() {
    this.API_ENDPOINT = "http://localhost:5001/chat";
        this.searchForm = document.getElementById('search-form');
        this.searchInput = document.getElementById('search-input');
        this.resultsContainer = document.getElementById('results-container');
        
        this.initializeChatbot();
    }

    initializeChatbot() {
        this.setupEventListeners();
        this.addWelcomeMessage();
        console.log('Chatbot frontend initialized successfully!');
    }

    setupEventListeners() {
        if (this.searchForm) {
            this.searchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSearch();
            });
        }

        if (this.searchInput) {
            this.searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.handleSearch();
                }
            });
        }
    }

    async handleSearch() {
        const query = this.searchInput.value.trim();
        if (!query) return;

        // Clear input
        this.searchInput.value = '';

        // Add user message
        this.addMessage(query, 'user');

        // Show loading indicator
        this.showLoadingIndicator();

        try {
            // Send message to backend
            const response = await fetch(this.API_ENDPOINT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message: query }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();

            // Remove loading indicator
            this.removeLoadingIndicator();

            // Add bot response
            if (data && data.reply) {
                this.addMessage(data.reply, 'bot');
            } else {
                this.addMessage("I'm sorry, I didn't get a response. Please try again.", 'bot');
            }

        } catch (error) {
            console.error("Error sending message:", error);
            this.removeLoadingIndicator();
            this.addMessage("Sorry, I'm having trouble connecting. Please check your internet connection and try again.", 'bot');
        }
    }

    addMessage(content, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        const messageText = document.createElement('p');
        messageText.textContent = content;
        
        messageContent.appendChild(messageText);
        messageDiv.appendChild(messageContent);
        this.resultsContainer.appendChild(messageDiv);

        // Scroll to bottom
        this.resultsContainer.scrollTop = this.resultsContainer.scrollHeight;
    }

    showLoadingIndicator() {
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'message bot-message';
        loadingDiv.id = 'loading-indicator';
        
        const loadingContent = document.createElement('div');
        loadingContent.className = 'message-content';
        
        const loadingText = document.createElement('p');
        loadingText.innerHTML = 'Thinking...';
        
        loadingContent.appendChild(loadingText);
        loadingDiv.appendChild(loadingContent);
        this.resultsContainer.appendChild(loadingDiv);

        // Scroll to bottom
        this.resultsContainer.scrollTop = this.resultsContainer.scrollHeight;
    }

    removeLoadingIndicator() {
        const loadingIndicator = document.getElementById('loading-indicator');
        if (loadingIndicator) {
            loadingIndicator.remove();
        }
    }

    addWelcomeMessage() {
        const welcomeMessage = "Hello! I'm your HealthHub medical assistant. How can I help you with your health concerns today?";
        this.addMessage(welcomeMessage, 'bot');
    }

    clearChat() {
        this.resultsContainer.innerHTML = '';
        this.addWelcomeMessage();
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.ChatbotFrontend = new ChatbotFrontend();
    console.log('HealthHub Medical Chatbot frontend loaded successfully!');
});

// Add some basic styles for the chat interface
const style = document.createElement('style');
style.textContent = `
    .chat-container {
        max-width: 800px;
        margin: 2rem auto;
        background: white;
        border-radius: 12px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        overflow: hidden;
    }

    .chat-header {
        background: #4a90e2;
        color: white;
        padding: 1rem 2rem;
        text-align: center;
    }

    .chat-body {
        height: 400px;
        overflow-y: auto;
        padding: 1rem;
    }

    .chat-messages {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .message {
        display: flex;
        max-width: 80%;
    }

    .user-message {
        align-self: flex-end;
        margin-left: auto;
    }

    .bot-message {
        align-self: flex-start;
    }

    .message-content {
        padding: 0.75rem 1rem;
        border-radius: 18px;
        background: #f1f3f4;
    }

    .user-message .message-content {
        background: #4a90e2;
        color: white;
    }

    .bot-message .message-content {
        background: #e8f0fe;
        color: #333;
    }

    .search-bar {
        display: flex;
        gap: 0.5rem;
        margin: 2rem auto;
        max-width: 600px;
    }

    #search-input {
        flex: 1;
        padding: 0.75rem 1rem;
        border: 2px solid #e2e8f0;
        border-radius: 25px;
        font-size: 1rem;
        outline: none;
    }

    #search-input:focus {
        border-color: #4a90e2;
    }

    #search-button {
        padding: 0.75rem 1.5rem;
        background: #4a90e2;
        color: white;
        border: none;
        border-radius: 25px;
        cursor: pointer;
        font-size: 1rem;
    }

    #search-button:hover {
        background: #357abd;
    }
`;
document.head.appendChild(style);
