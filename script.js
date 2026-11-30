const chatBody = document.querySelector(".chat-body");
const messageInput = document.querySelector(".message-input");
const sendMessageButton = document.querySelector("#send-message");
const chatbotToggler = document.querySelector(".chatbot-toggler");
const closeBtn = document.querySelector(".close-btn");

// Toggle chatbot visibility
chatbotToggler.addEventListener("click", () => document.body.classList.toggle("show-chatbot"));
closeBtn.addEventListener("click", () => document.body.classList.remove("show-chatbot"));

// Gemini API setup
const API_KEY = "AIzaSyC5H9P-0Y0pcQbteEbIMim-UyLRVnCH-dI"; // Replace with your key
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

const createMessageElement = (content, ...classes) => {
  const li = document.createElement("li");
  li.classList.add("chat", ...classes);
  li.innerHTML = content;
  return li;
};

const generateBotResponse = async (incomingMessageElement, messageText) => {
  const messageElement = incomingMessageElement.querySelector(".message-text");

  const requestOption = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: messageText }]
      }]
    })
  };

  try {
    const response = await fetch(API_URL, requestOption);
    const data = await response.json();

    if (!response.ok) throw new Error(data.error.message);

    const apiResponseText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    messageElement.innerText = apiResponseText || "Sorry, I couldn't process that.";
  } catch (err) {
    console.error(err);
    messageElement.innerText = "Sorry, something went wrong. Please try again.";
  }
};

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
  chatBody.scrollTop = chatBody.scrollHeight;

  // Add bot typing placeholder
  const botMessage = createMessageElement(`
    <svg class="bot-avatar" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
      <path d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5z"></path>
    </svg>
    <div class="message-text">
      <div class="thinking-indicator">
        <div class="dot"></div>
        <div class="dot"></div>
        <div class="dot"></div>
      </div>
    </div>`,
    "bot-message", "thinking"
  );
  chatBody.appendChild(botMessage);
  chatBody.scrollTop = chatBody.scrollHeight;

  generateBotResponse(botMessage, userText);
};

// Send message on click
sendMessageButton.addEventListener("click", handleOutgoingMessage);

// Send on Enter key
messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleOutgoingMessage();
  }
});
