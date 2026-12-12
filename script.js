// The Flask app serves both the frontend and API from the same origin.
const API_BASE_URL = "https://badaruuganai.onrender.com";

const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const messagesEl = document.getElementById("messages");
const sendButton = document.getElementById("send-button");
const welcome = document.getElementById("welcome");

let history = [];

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

document.getElementById("new-chat").addEventListener("click", resetChat);
document.getElementById("clear-chat").addEventListener("click", resetChat);
messagesEl.addEventListener("click", event => {
  const button = event.target.closest(".suggestion");
  if (button) sendMessage(button.textContent);
});
