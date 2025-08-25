const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const resultsContainer = document.getElementById("results-container");

// Updated API endpoint to local backend
const API_ENDPOINT = "http://localhost:5000/chat";

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Get the user input
    const message = input.value.trim();
    if (!message) return;

    // Clear previous results and show a loading message
    resultsContainer.innerHTML = "<p>Loading...</p>";

    try {
        // Fetch reply from the backend chatbot API
        const response = await fetch(API_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ message }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();

        // Render the chatbot reply
        resultsContainer.innerHTML = "";
        if (data && data.reply) {
            const div = document.createElement("div");
            div.className = "result-item";
            div.textContent = data.reply;
            resultsContainer.appendChild(div);
        } else {
            resultsContainer.innerHTML = "<p>No reply from chatbot.</p>";
        }
    } catch (error) {
        console.error("Error fetching data:", error);
        resultsContainer.innerHTML = "<p>Something went wrong. Please try again later.</p>";
    }
});
