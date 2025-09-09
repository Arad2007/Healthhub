<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Chatbot Example</title>
  <style>
    #results-container {
      border: 1px solid #ccc;
      padding: 10px;
      max-height: 300px;
      overflow-y: auto;
    }
    .user-message { color: blue; margin: 5px 0; }
    .chatbot-reply { color: green; margin: 5px 0; }
    .error-message { color: red; margin: 5px 0; }
  </style>
</head>
<body>
  <!-- Custom chatbot UI -->
  <form id="search-form">
    <input type="text" id="search-input" placeholder="Type your message..." required />
    <button type="submit">Send</button>
  </form>
  <div id="results-container"></div>

  <!-- Your local chatbot script -->
  <script>
    document.addEventListener('DOMContentLoaded', function() {
      const form = document.getElementById('search-form');
      const input = document.getElementById('search-input');
      const resultsContainer = document.getElementById('results-container');

      form.addEventListener('submit', async function(e) {
        e.preventDefault();
        const userMessage = input.value.trim();

        if (userMessage) {
          // Display user message
          resultsContainer.innerHTML += `<div class="user-message">${userMessage}</div>`;
          input.value = '';

          try {
            const response = await fetch('http://localhost:5001/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ message: userMessage }),
            });

            if (!response.ok) throw new Error('Network response was not ok');

            const data = await response.json();
            resultsContainer.innerHTML += `<div class="chatbot-reply">${data.reply}</div>`;
          } catch (error) {
            console.error('Error:', error);
            resultsContainer.innerHTML += `<div class="error-message">Error: ${error.message}</div>`;
          }
        }
      });
    });
  </script>

  <!-- Chatbase Floating Chatbot -->
  <script>
    window.embeddedChatbotConfig = {
      chatbotId: "5vaxFSVjdqqZVQz0X4jDZ",
      domain: "www.chatbase.co",
      chatButton: {
        backgroundColor: "#2563eb",
        textColor: "#ffffff",
        text: "Chat with us"
      },
      welcomeMessage: "👋 Hi! How can I help you today?"
    };
  </script>
  <script 
    src="https://www.chatbase.co/embed.min.js"
    chatbotId="5vaxFSVjdqqZVQz0X4jDZ"
    domain="www.chatbase.co"
    defer>
  </script>
</body>
</html>