
document.addEventListener("DOMContentLoaded", () => {

  // HTML elements
  const chatBody = document.querySelector(".chatbox");
  const messageInput = document.querySelector(".message-input");
  const sendMessageButton = document.querySelector("#send-message");
  const closeBtn = document.querySelector(".close-btn");

  // Open chatbot automatically
  document.body.classList.add("show-chatbot");

  // Close chatbot
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      document.body.classList.remove("show-chatbot");
    });
  }

  // Gemini API setup
  // IMPORTANT: Use a backend to protect your API key.
  const API_KEY = "YOUR_NEW_GEMINI_API_KEY";

  const API_URL =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

  // Create chat message
  const createMessageElement = (content, ...classes) => {
    const li = document.createElement("li");
    li.classList.add("chat", ...classes);
    li.innerHTML = content;
    return li;
  };

  // Generate bot response
  const generateBotResponse = async (incomingMessageElement, messageText) => {

    const messageElement =
      incomingMessageElement.querySelector(".message-text");

    const requestOption = {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: messageText }]
        }]
      })
    };

    try {
      const response = await fetch(API_URL, requestOption);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "API request failed");
      }

      const apiResponseText =
        data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      messageElement.innerText =
        apiResponseText || "Sorry, I couldn't process that.";

      incomingMessageElement.classList.remove("thinking");

    } catch (err) {
      console.error(err);

      messageElement.innerText =
        "Sorry, something went wrong. Please try again.";

      incomingMessageElement.classList.remove("thinking");
    }
  };

  // Handle outgoing messages
  const handleOutgoingMessage = () => {

    const userText = messageInput.value.trim();

    if (!userText) return;

    messageInput.value = "";

    const userMessage = createMessageElement(
      `<div class="message-text"></div>`,
      "user-message"
    );

    userMessage.querySelector(".message-text").innerText = userText;

    chatBody.appendChild(userMessage);

    // Bot typing animation
    const botMessage = createMessageElement(`
      <svg class="bot-avatar"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1024 1024">
        <path d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9z"></path>
      </svg>

      <div class="message-text">
        <div class="thinking-indicator">
          <div class="dot"></div>
          <div class="dot"></div>
          <div class="dot"></div>
        </div>
      </div>
    `, "bot-message", "thinking");

    chatBody.appendChild(botMessage);
    chatBody.scrollTop = chatBody.scrollHeight;

    generateBotResponse(botMessage, userText);
  };

  // Check required HTML elements
  if (!chatBody || !messageInput || !sendMessageButton) {
    console.error("Chatbot HTML elements are missing. Check your class names.");
    return;
  }

  // Send button
  sendMessageButton.addEventListener("click", handleOutgoingMessage);

  // Enter key
  messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleOutgoingMessage();
    }
  });

});
