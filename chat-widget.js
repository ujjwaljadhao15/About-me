/* Shruu❤️ — portfolio assistant */
(() => {
  const launcher = document.getElementById("uj-ai-launcher");
  const panel = document.getElementById("uj-ai-panel");
  const closeButton = document.getElementById("uj-ai-close");
  const clearButton = document.getElementById("uj-ai-clear");
  const form = document.getElementById("uj-ai-form");
  const input = document.getElementById("uj-ai-input");
  const sendButton = document.getElementById("uj-ai-send");
  const messagesEl = document.getElementById("uj-ai-messages");
  const suggestions = document.getElementById("uj-ai-suggestions");
  if (!launcher || !panel || !form || !input || !messagesEl) return;

  const STORAGE_KEY = "uj-ai-chat-v1";
  let history = [];
  let busy = false;

  function saveHistory() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-16))); } catch (_) {}
  }
  function addMessage(role, text, options = {}) {
    const item = document.createElement("div");
    item.className = "uj-ai-message " + (role === "user" ? "user" : "bot") + (options.typing ? " typing" : "");
    item.textContent = text;
    if (options.id) item.id = options.id;
    messagesEl.appendChild(item);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return item;
  }
  function showPanel() {
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    launcher.setAttribute("aria-expanded", "true");
    launcher.style.display = "none";
    input.focus();
  }
  function hidePanel() {
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    launcher.setAttribute("aria-expanded", "false");
    launcher.style.display = "block";
  }
  function renderHistory() {
    messagesEl.replaceChildren();
    if (!history.length) {
      addMessage("assistant", "Hi! I'm Shruu❤️, Ujjwal's portfolio assistant. Ask me about his skills, projects, learning journey, or anything about technology.");
      return;
    }
    history.forEach((message) => addMessage(message.role, message.content));
  }
  async function sendMessage(text) {
    const clean = text.trim();
    if (!clean || busy) return;
    busy = true;
    if (suggestions) suggestions.hidden = true;
    addMessage("user", clean);
    history.push({ role: "user", content: clean });
    saveHistory();
    input.value = "";
    sendButton.disabled = true;
    const typing = addMessage("assistant", "Shruu❤️ is thinking…", { typing: true, id: "uj-ai-typing" });
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "I couldn't answer just now. Please try again.");
      typing.remove();
      const answer = typeof data.reply === "string" ? data.reply : "I couldn't generate a reply. Please try again.";
      addMessage("assistant", answer);
      history.push({ role: "assistant", content: answer });
      saveHistory();
    } catch (error) {
      typing.remove();
      addMessage("assistant", error.message || "Connection issue. Please try again.");
      history.pop();
      saveHistory();
    } finally {
      busy = false;
      sendButton.disabled = false;
      input.focus();
    }
  }

  launcher.addEventListener("click", showPanel);
  closeButton.addEventListener("click", hidePanel);
  clearButton.addEventListener("click", () => {
    history = [];
    saveHistory();
    if (suggestions) suggestions.hidden = false;
    renderHistory();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(input.value);
  });
  if (suggestions) {
    suggestions.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-prompt]");
      if (button) sendMessage(button.dataset.prompt || "");
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel.classList.contains("is-open")) hidePanel();
  });

  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(stored)) history = stored.filter(item =>
      item && ["user", "assistant"].includes(item.role) &&
      typeof item.content === "string" && item.content.length <= 4000
    ).slice(-16);
  } catch (_) { history = []; }
  renderHistory();
})();
