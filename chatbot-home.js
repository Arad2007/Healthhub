// HealthHub Medical Chatbot - Home Page Integration

class HealthHubChatbot {
    constructor() {
        this.API_ENDPOINT = "http://localhost:5001/chat";
        this.DOCTOR_ENDPOINT = "http://localhost:5001/connect-doctor";
        this.isModalOpen = false;
        this.conversationHistory = [];
        this.currentSymptoms = [];
        
        this.initializeChatbot();
    }
    

    initializeChatbot() {
        // Initialize event listeners
        this.setupEventListeners();
        
        // Load conversation history if available
        this.loadConversationHistory();
        
        // Initialize symptom tracker
        this.initializeSymptomTracker();
        
        console.log('HealthHub AI Doctor initialized successfully!');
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
            transferBtn.addEventListener('click', () => this.showDoctorConnectionForm('main'));
        }
        
        if (modalTransferBtn) {
            modalTransferBtn.addEventListener('click', () => this.showDoctorConnectionForm('modal'));
        }

        // Close modal when clicking outside
        const chatModal = document.getElementById('chat-modal');
        if (chatModal) {
            chatModal.addEventListener('click', (e) => {
                if (e.target === chatModal) this.closeChatModal();
            });
        }

        // Symptom selection buttons
        this.setupSymptomButtons();
    }

    initializeSymptomTracker() {
        // Load saved symptoms from localStorage
        try {
            const savedSymptoms = localStorage.getItem('healthhub_symptoms');
            if (savedSymptoms) {
                this.currentSymptoms = JSON.parse(savedSymptoms);
            }
        } catch (error) {
            console.error("Error loading symptoms:", error);
            this.currentSymptoms = [];
        }
    }

    setupSymptomButtons() {
        // Common symptoms quick selection
        const commonSymptoms = ['Headache', 'Fever', 'Cough', 'Nausea', 'Fatigue', 'Pain'];
        
        const symptomContainer = document.getElementById('symptom-buttons');
        if (symptomContainer) {
            commonSymptoms.forEach(symptom => {
                const button = document.createElement('button');
                button.className = 'symptom-btn';
                button.textContent = symptom;
                button.addEventListener('click', () => this.addSymptom(symptom));
                symptomContainer.appendChild(button);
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

        // Track symptoms in the message
        this.trackSymptoms(message);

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
                this.saveToHistory(message, data.reply, data.isMedical);

                // Show doctor connection options for medical queries
                if (data.isMedical) {
                    this.showDoctorConnectionPrompt(context);
                }
            } else {
                this.addMessage("I'm sorry, I didn't get a response. Please try again.", 'bot', context);
            }

        } catch (error) {
            console.error("Error sending message:", error);
            this.removeLoadingIndicator(context);
            this.addMessage("Sorry, I'm having trouble connecting. Please check your internet connection and try again.", 'bot', context);
        }
    }

    trackSymptoms(message) {
        const symptomKeywords = ['pain', 'fever', 'headache', 'cough', 'nausea', 'vomit', 'diarrhea', 
                               'rash', 'allergy', 'infection', 'injury', 'bleeding', 'breathing', 
                               'chest pain', 'dizziness', 'fatigue', 'weakness', 'swelling'];
        
        symptomKeywords.forEach(symptom => {
            if (message.toLowerCase().includes(symptom) && !this.currentSymptoms.includes(symptom)) {
                this.currentSymptoms.push(symptom);
            }
        });

        // Save symptoms to localStorage
        localStorage.setItem('healthhub_symptoms', JSON.stringify(this.currentSymptoms));
    }

    addSymptom(symptom) {
        if (!this.currentSymptoms.includes(symptom)) {
            this.currentSymptoms.push(symptom);
            localStorage.setItem('healthhub_symptoms', JSON.stringify(this.currentSymptoms));
            
            // Add symptom to chat
            const context = this.isModalOpen ? 'modal' : 'main';
            const message = `I'm experiencing: ${symptom}`;
            this.addMessage(message, 'user', context);
            
            // Auto-send the symptom message
            const inputField = context === 'main' ? 
                document.getElementById('chat-input') : 
                document.getElementById('modal-chat-input');
            inputField.value = message;
            this.sendMessage(context);
        }
    }

    showDoctorConnectionPrompt(context = 'main') {
        const messagesContainer = context === 'main' ? 
            document.getElementById('chat-messages') : 
            document.getElementById('chat-modal-messages');

        const promptDiv = document.createElement('div');
        promptDiv.className = 'doctor-prompt';
        
        const promptContent = document.createElement('div');
        promptContent.className = 'message-content';
        
        const promptText = document.createElement('p');
        promptText.innerHTML = `
            <strong>Need to speak with a doctor?</strong><br>
            <button class="btn btn-primary btn-sm" onclick="window.HealthHubChatbot.showDoctorConnectionForm('${context}')">
                Connect with Doctor
            </button>
        `;
        
        promptContent.appendChild(promptText);
        promptDiv.appendChild(promptContent);
        messagesContainer.appendChild(promptDiv);

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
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

    showDoctorConnectionForm(context = 'main') {
        const messagesContainer = context === 'main' ? 
            document.getElementById('chat-messages') : 
            document.getElementById('chat-modal-messages');

        // Create doctor connection form
        const formDiv = document.createElement('div');
        formDiv.className = 'doctor-connection-form';
        
        const formContent = document.createElement('div');
        formContent.className = 'message-content';
        
        const formHTML = `
            <div class="doctor-form">
                <h4>Connect with a Doctor</h4>
                <p>Please provide some details to help us connect you with the right specialist:</p>
                
                <div class="form-group">
                    <label>Main Symptoms:</label>
                    <div class="symptoms-list">
                        ${this.currentSymptoms.map(symptom => 
                            `<span class="symptom-tag">${symptom}</span>`
                        ).join('')}
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="urgency-${context}">Urgency Level:</label>
                    <select id="urgency-${context}" class="form-control">
                        <option value="normal">Normal (Schedule appointment)</option>
                        <option value="urgent">Urgent (Today)</option>
                        <option value="emergency">Emergency (Immediate attention needed)</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="contact-${context}">Contact Info (Optional):</label>
                    <input type="text" id="contact-${context}" class="form-control" placeholder="Phone number or email">
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-primary" onclick="window.HealthHubChatbot.submitDoctorRequest('${context}')">
                        Request Doctor Connection
                    </button>
                    <button type="button" class="btn btn-outline" onclick="window.HealthHubChatbot.cancelDoctorForm('${context}')">
                        Cancel
                    </button>
                </div>
                
                <div class="disclaimer">
                    <small>⚠️ For emergencies, please call emergency services immediately.</small>
                </div>
            </div>
        `;
        
        formContent.innerHTML = formHTML;
        formDiv.appendChild(formContent);
        messagesContainer.appendChild(formDiv);

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    cancelDoctorForm(context = 'main') {
        const messagesContainer = context === 'main' ? 
            document.getElementById('chat-messages') : 
            document.getElementById('chat-modal-messages');
        
        const form = messagesContainer.querySelector('.doctor-connection-form');
        if (form) {
            form.remove();
        }
    }

    async submitDoctorRequest(context = 'main') {
        const urgencySelect = document.getElementById(`urgency-${context}`);
        const contactInput = document.getElementById(`contact-${context}`);
        
        if (!urgencySelect) return;

        const symptoms = this.currentSymptoms.join(', ');
        const urgency = urgencySelect.value;
        const contactInfo = contactInput ? contactInput.value : '';

        try {
            // Show loading
            this.showNotification("Connecting you with a doctor...", "info");

            const response = await fetch(this.DOCTOR_ENDPOINT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    symptoms,
                    urgency,
                    contactInfo
                }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();

            // Remove the form
            this.cancelDoctorForm(context);

            // Add success message
            this.addMessage(`Doctor connection requested successfully! ${data.message}`, 'bot', context);
            
            // Show additional instructions
            if (data.instructions) {
                this.addMessage(data.instructions, 'bot', context);
            }

            // Show reference ID
            if (data.referenceId) {
                this.addMessage(`Reference ID: ${data.referenceId}`, 'bot', context);
            }

            // Clear symptoms after successful connection
            this.currentSymptoms = [];
            localStorage.removeItem('healthhub_symptoms');

        } catch (error) {
            console.error("Error connecting with doctor:", error);
            this.showNotification("Failed to connect with doctor. Please try again.", "error");
        }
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

    saveToHistory(userMessage, botReply, isMedical = false) {
        this.conversationHistory.push({
            user: userMessage,
            bot: botReply,
            timestamp: new Date().toISOString(),
            isMedical: isMedical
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
