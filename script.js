// The Flask app serves both the frontend and API from the same origin.
const API_BASE_URL = "https://badaruuganai.onrender.com";

const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const messagesEl = document.getElementById("messages");
const sendButton = document.getElementById("send-button");
const welcome = document.getElementById("welcome");

const STORAGE_KEY = "badaruuganai_chat_history_v1";
const MAX_SAVED_MESSAGES = 100;

let history = [];

function saveHistory() {
  try {
    history = history.slice(-MAX_SAVED_MESSAGES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    console.warn("Чатын түүхийг хадгалж чадсангүй:", error);
  }
}

function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return;

    history = saved.filter(item =>
      item &&
      (item.role === "user" || item.role === "assistant") &&
      typeof item.content === "string"
    ).slice(-MAX_SAVED_MESSAGES);

    history.forEach(item => addMessage(item.role, item.content));
  } catch (error) {
    console.warn("Өмнөх чатын түүхийг уншиж чадсангүй:", error);
    history = [];
  }
}

function addMessage(role, text, extraClass = "") {
  if (welcome && welcome.isConnected) welcome.remove();
  const bubble = document.createElement("div");
  bubble.className = "message " + role + (extraClass ? " " + extraClass : "");
  bubble.textContent = text;
  messagesEl.appendChild(bubble);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return bubble;
}

function resetChat() {
  history = [];
  localStorage.removeItem(STORAGE_KEY);
  messagesEl.innerHTML = "";
  const intro = document.createElement("div");
  intro.className = "welcome";
  intro.innerHTML = '<div class="welcome-orb">✦</div><h1>Сайн уу! Би BadaruuganAI.</h1><p>Юу мэдмээр байна? Асуултаа бичээрэй, хамтдаа олж мэдье.</p><div class="suggestions"><button type="button" class="suggestion">Python гэж юу вэ?</button><button type="button" class="suggestion">Надад C++ бодлого тайлбарла</button><button type="button" class="suggestion">Сонирхолтой шинжлэх ухааны баримт хэл</button></div>';
  messagesEl.appendChild(intro);
}

async function sendMessage(text) {
  const clean = text.trim();
  if (!clean || sendButton.disabled) return;

  addMessage("user", clean);
  history.push({ role: "user", content: clean });
  saveHistory();
  input.value = "";
  input.style.height = "auto";
  sendButton.disabled = true;
  const pending = addMessage("assistant", "Түр хүлээнэ үү…");

  try {
    const response = await fetch(API_BASE_URL + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-12) })
    });
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const responseText = await response.text();
      throw new Error(
        `Сервер JSON биш хариу буцаалаа (HTTP ${response.status}). Backend URL болон Render deployment-ээ шалга.`
      );
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Хүсэлт амжилтгүй боллоо.");
    if (typeof data.reply !== "string" || !data.reply.trim()) {
      throw new Error("AI хоосон хариу буцаалаа.");
    }
    pending.textContent = data.reply;
    history.push({ role: "assistant", content: data.reply });
    saveHistory();
  } catch (error) {
    pending.classList.add("error");
    pending.textContent = "Алдаа: " + error.message;
  } finally {
    sendButton.disabled = false;
    input.focus();
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 150) + "px";
});

loadHistory();

document.getElementById("new-chat").addEventListener("click", resetChat);
document.getElementById("clear-chat").addEventListener("click", resetChat);
messagesEl.addEventListener("click", event => {
  const button = event.target.closest(".suggestion");
  if (button) sendMessage(button.textContent);
});
