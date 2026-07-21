const chat = document.getElementById("chat");
const form = document.getElementById("chat-form");
const input = document.getElementById("message");
const submitBtn = form.querySelector("button");
const robotToggle = document.getElementById("robot-toggle");
const chatPanel = document.getElementById("robot-chat");
const closeChatBtn = document.getElementById("close-chat");
const openFromHeroBtn = document.getElementById("open-chat-hero");

function openChat() {
  chatPanel.hidden = false;
  robotToggle.setAttribute("aria-expanded", "true");
  input.focus();
}

function closeChat() {
  chatPanel.hidden = true;
  robotToggle.setAttribute("aria-expanded", "false");
}

robotToggle.addEventListener("click", () => {
  const isOpen = !chatPanel.hidden;
  if (isOpen) {
    closeChat();
    return;
  }

  openChat();
});

closeChatBtn.addEventListener("click", closeChat);
openFromHeroBtn.addEventListener("click", openChat);

function addMessage(role, text) {
  const article = document.createElement("article");
  article.className = `msg ${role}`;

  const p = document.createElement("p");
  p.textContent = text;
  article.appendChild(p);

  chat.appendChild(article);
  chat.scrollTop = chat.scrollHeight;
}

async function sendMessage(message) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }

  return data.reply;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = input.value.trim();
  if (!message) {
    return;
  }

  addMessage("user", message);
  input.value = "";
  input.focus();
  submitBtn.disabled = true;

  try {
    const reply = await sendMessage(message);
    addMessage("bot", reply);
  } catch (error) {
    addMessage("bot", `Error: ${error.message}`);
  } finally {
    submitBtn.disabled = false;
  }
});