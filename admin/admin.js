const $ = (selector) => document.querySelector(selector);
const loginPanel = $("#login-panel");
const inboxPanel = $("#inbox-panel");
const loginForm = $("#login-form");
const loginMessage = $("#login-message");
const messagesList = $("#messages-list");
const inboxStatus = $("#inbox-status");
const messageCount = $("#message-count");
const messageSearch = $("#message-search");
const lastUpdated = $("#last-updated");
let allMessages = [];

async function api(url, options = {}) {
    const response = await fetch(url, {
        credentials: "same-origin",
        ...options,
        headers: { ...(options.headers || {}), ...(options.body ? { "Content-Type": "application/json" } : {}) }
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Request failed.");
    return result;
}

function showInbox(isLoggedIn) {
    loginPanel.classList.toggle("hidden", isLoggedIn);
    inboxPanel.classList.toggle("hidden", !isLoggedIn);
}

async function checkLogin() {
    try {
        const result = await api("/api/admin/me");
        showInbox(result.authenticated);
        if (result.authenticated) await loadMessages();
    } catch {
        showInbox(false);
    }
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = loginForm.querySelector('button[type="submit"]');
    button.disabled = true;
    loginMessage.textContent = "Checking login...";
    try {
        await api("/api/admin/login", {
            method: "POST",
            body: JSON.stringify({ username: $("#username").value.trim(), password: $("#password").value })
        });
        loginForm.reset();
        loginMessage.textContent = "";
        showInbox(true);
        await loadMessages();
    } catch (error) {
        loginMessage.textContent = error.message;
    } finally {
        button.disabled = false;
    }
});

function renderMessages() {
    const query = (messageSearch?.value || "").trim().toLowerCase();
    const filtered = allMessages.filter((item) =>
        [item.name, item.email, item.subject, item.message].some((value) =>
            String(value || "").toLowerCase().includes(query)
        )
    );

    messageCount.textContent = query
        ? filtered.length + " of " + allMessages.length + " messages"
        : allMessages.length + (allMessages.length === 1 ? " message" : " messages");

    messagesList.replaceChildren();
    if (!filtered.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = query
            ? "No messages match your search. Try another name, email or keyword."
            : "Your inbox is empty. New portfolio messages will appear here.";
        messagesList.appendChild(empty);
        return;
    }

    filtered.forEach((item) => {
        const card = document.createElement("article");
        card.className = "message-card";

        const top = document.createElement("div");
        top.className = "message-top";
        const heading = document.createElement("div");
        const subject = document.createElement("h2");
        subject.textContent = item.subject || "(No subject)";
        const sender = document.createElement("p");
        sender.className = "message-sender";
        sender.append(document.createTextNode((item.name || "Unknown sender") + " · "));
        const email = document.createElement("a");
        email.href = "mailto:" + encodeURIComponent(item.email || "");
        email.textContent = item.email || "No email provided";
        sender.appendChild(email);
        heading.append(subject, sender);

        const date = document.createElement("p");
        date.className = "message-date";
        date.textContent = item.createdAt ? new Date(item.createdAt).toLocaleString() : "";
        top.append(heading, date);

        const body = document.createElement("p");
        body.className = "message-body";
        body.textContent = item.message || "";

        card.append(top, body);
        messagesList.appendChild(card);
    });
}

async function loadMessages() {
    messagesList.replaceChildren();
    inboxStatus.textContent = "Loading messages...";
    const refreshButton = $("#refresh-button");
    refreshButton.disabled = true;
    try {
        const result = await api("/api/admin/messages");
        allMessages = Array.isArray(result.messages) ? result.messages : [];
        inboxStatus.textContent = "";
        if (messageSearch) messageSearch.value = "";
        renderMessages();
        if (lastUpdated) lastUpdated.textContent = "Updated " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (error) {
        inboxStatus.textContent = error.message;
    } finally {
        refreshButton.disabled = false;
    }
}

messageSearch?.addEventListener("input", renderMessages);
$("#refresh-button").addEventListener("click", loadMessages);
$("#logout-button").addEventListener("click", async () => {
    const button = $("#logout-button");
    button.disabled = true;
    try { await api("/api/admin/logout", { method: "POST" }); }
    catch (error) { inboxStatus.textContent = error.message; }
    finally {
        showInbox(false);
        allMessages = [];
        button.disabled = false;
    }
});
checkLogin();
