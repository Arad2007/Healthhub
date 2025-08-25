import openai

# Set the API key (ensure you have the key in your environment or pass it directly)
openai.api_key = "your-openai-api-key"

# Optionally set your organization if required (usually not needed for most users)
openai.organization = "your-org-id"

# Example to make a request to GPT-3 to generate a response:
response = openai.Completion.create(
    model="text-davinci-003",  # You can choose any available model
    prompt="Translate the following English text to French: 'Hello, how are you?'",
    max_tokens=60
)

print(response.choices[0].text.strip())