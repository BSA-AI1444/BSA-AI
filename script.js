
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const input = $("#promptInput");
const conversation = $("#conversation");
const welcome = $("#welcome");

let currentMode = "chat";
let chats = JSON.parse(localStorage.getItem("bsa_chats") || "[]");
let currentChat = null;

const modeNames = {
  chat: "AI Chat",
  search: "AI Search",
  image: "AI Image",
  code: "AI Coding"
};

const placeholders = {
  chat: "Tanyakan apa saja kepada BSA AI...",
  search: "Apa yang ingin kamu cari di internet?",
  image: "Jelaskan gambar yang ingin kamu buat...",
  code: "Jelaskan kode atau program yang ingin kamu buat..."
};

/* MODE SYSTEM */

function setMode(mode) {
  currentMode = mode;

  $$(".side-link, .mode-chip").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.mode === mode
    );
  });

  $$(".mode-chip").forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.mode === mode
    );
  });

  input.placeholder = placeholders[mode];

  const hints = {
    chat: "BSA AI dapat membuat kesalahan. Periksa informasi penting.",
    search: "Pencarian demo akan membuka hasil Google.",
    image: "BSA AI akan menyusun prompt gambar untuk generator.",
    code: "Mode coding menyiapkan contoh kode demo."
  };

  $("#modeHint").textContent = hints[mode];

  if (window.innerWidth < 760) {
    $("#sidebar").classList.remove("open");
  }
}

/* SAVE HISTORY */

function saveChats() {
  localStorage.setItem(
    "bsa_chats",
    JSON.stringify(chats)
  );

  renderHistory();
}

function renderHistory() {
  const element = $("#historyList");

  if (!chats.length) {
    element.innerHTML =
      '<p class="empty-history">Percakapan baru akan muncul di sini.</p>';
    return;
  }

  element.innerHTML = "";

  chats.slice().reverse().forEach(chat => {
    const button = document.createElement("button");

    button.className = "history-item";
    button.textContent = chat.title || "Percakapan baru";

    button.onclick = () => loadChat(chat.id);

    element.appendChild(button);
  });
}

/* NEW CHAT */

function startChat() {
  currentChat = {
    id: Date.now(),
    title: "Percakapan baru",
    messages: []
  };

  chats.push(currentChat);

  saveChats();

  conversation.innerHTML = "";
  conversation.classList.add("hidden");
  welcome.classList.remove("hidden");

  input.focus();
}

/* LOAD CHAT */

function loadChat(id) {
  currentChat = chats.find(chat => chat.id === id);

  if (!currentChat) return;

  welcome.classList.add("hidden");
  conversation.classList.remove("hidden");

  conversation.innerHTML = "";

  currentChat.messages.forEach(message => {
    appendMessage(
      message.role,
      message.text,
      false
    );
  });

  if (window.innerWidth < 760) {
    $("#sidebar").classList.remove("open");
  }
}

/* DISPLAY MESSAGE */

function appendMessage(role, text, scroll = true) {
  const row = document.createElement("div");

  row.className = "message " + role;

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "user" ? "G" : "B";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  bubble.textContent = text;

  row.append(avatar, bubble);

  conversation.appendChild(row);

  if (scroll) {
    conversation.scrollTop = conversation.scrollHeight;
  }
}

/* DEMO AI RESPONSES */

function demoAnswer(text, mode) {
  const question = text.toLowerCase();

  if (mode === "search") {
    const url =
      "https://www.google.com/search?q=" +
      encodeURIComponent(text);

    return `Berikut pencarian web untuk: ${text}

BSA AI Preview belum memiliki mesin pencari internal.

Kamu dapat membuka Google untuk melihat hasil pencarian terbaru.

${url}`;
  }

  if (mode === "image") {
    return `✨ KONSEP PROMPT GAMBAR

${text}

Gaya:
- Cinematic
- Detail tinggi
- Komposisi profesional
- Pencahayaan dramatis
- Warna harmonis

Catatan: Ini adalah prompt teks. Generator gambar belum terhubung pada versi preview.`;
  }

  if (mode === "code") {
    return `💻 MODE AI CODING

Saya bisa menyiapkan contoh awal berdasarkan permintaanmu.

Namun, jawaban ini masih berupa demo lokal dan belum menggunakan model AI.

Contoh HTML sederhana:

<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Proyek Saya</title>
</head>
<body>
  <h1>Halo Dunia!</h1>
  <p>Website pertama saya.</p>
</body>
</html>

Kirim kebutuhan yang lebih spesifik saat backend AI sudah dihubungkan.`;
  }

  if (
    question.includes("siapa kamu") ||
    question.includes("apa itu bsa")
  ) {
    return `Saya BSA AI, asisten digital yang dirancang untuk membantu:

- Menjawab pertanyaan
- Mencari informasi
- Mengembangkan ide
- Membantu coding

Saat ini kamu sedang memakai versi preview lokal.`;
  }

  if (
    question.includes("halo") ||
    question.includes("hai") ||
    question.includes("hello")
  ) {
    return "Halo! 👋 Selamat datang di BSA AI. Ada yang ingin kamu tanyakan atau kerjakan hari ini?";
  }

  return `Terima kasih atas pertanyaanmu:

"${text}"

BSA AI saat ini masih berupa prototype antarmuka.

Agar dapat memberikan jawaban cerdas seperti ChatGPT, memahami banyak topik, dan merangkum sumber terbaru, website ini perlu dihubungkan ke API model AI.

Mode Search dapat membuka Google, sedangkan mode Image dan Coding dapat menyiapkan konsep/demo.

Versi ini sudah bisa menyimpan riwayat percakapan di browser perangkatmu.`;
}

/* SEND MESSAGE */

function submitPrompt(text) {
  text = text.trim();

  if (!text) return;

  if (!currentChat) {
    currentChat = {
      id: Date.now(),
      title: text.slice(0, 34),
      messages: []
    };

    chats.push(currentChat);
  }

  if (!currentChat.messages.length) {
    currentChat.title = text.slice(0, 34);
  }

  welcome.classList.add("hidden");
  conversation.classList.remove("hidden");

  currentChat.messages.push({
    role: "user",
    text: text
  });

  appendMessage("user", text);

  const answer = demoAnswer(text, currentMode);

  currentChat.messages.push({
    role: "assistant",
    text: answer
  });

  appendMessage("assistant", answer);

  saveChats();

  input.value = "";
  input.style.height = "auto";

  if (currentMode === "search") {
    const url =
      "https://www.google.com/search?q=" +
      encodeURIComponent(text);

    const link = document.createElement("a");

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Buka hasil Google ↗";

    const lastMessage =
      conversation.lastElementChild.querySelector(".bubble");

    lastMessage.appendChild(document.createElement("br"));
    lastMessage.appendChild(link);
  }
}

/* FORM */

$("#chatForm").addEventListener("submit", event => {
  event.preventDefault();

  submitPrompt(input.value);
});

/* TEXTAREA AUTO HEIGHT */

input.addEventListener("input", () => {
  input.style.height = "auto";

  input.style.height =
    Math.min(input.scrollHeight, 150) + "px";
});

/* ENTER TO SEND */

input.addEventListener("keydown", event => {
  if (
    event.key === "Enter" &&
    !event.shiftKey
  ) {
    event.preventDefault();

    $("#chatForm").requestSubmit();
  }
});

/* MODE BUTTONS */

$$("[data-mode]").forEach(button => {
  button.addEventListener("click", () => {
    setMode(button.dataset.mode);
  });
});

/* SUGGESTIONS */

$$(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    input.value = button.dataset.prompt;

    submitPrompt(input.value);
  });
});

/* NEW CHAT BUTTON */

$("#newChatBtn").onclick = startChat;

/* MOBILE MENU */

$("#mobileMenu").onclick = () => {
  const open = $("#sidebar").classList.toggle("open");

  $("#mobileMenu").setAttribute(
    "aria-expanded",
    String(open)
  );
};

/* MODAL */

function showModal(title, text) {
  $("#modalTitle").textContent = title;
  $("#modalText").textContent = text;

  $("#modal").classList.remove("hidden");
}

$("#upgradeBtn").onclick = () => {
  showModal(
    "BSA AI Premium",
    "Paket Premium belum diaktifkan. Fitur, harga, dan pembayaran perlu ditentukan dan dihubungkan sebelum peluncuran."
  );
};

$("#aboutBtn").onclick = () => {
  showModal(
    "Tentang BSA AI",
    "BSA AI adalah prototype asisten digital dengan tampilan chat, pencarian, ide gambar, dan coding. Percakapan disimpan secara lokal di browser perangkat ini."
  );
};

function closeModal() {
  $("#modal").classList.add("hidden");
}

$("#modalClose").onclick = closeModal;
$("#modalOk").onclick = closeModal;

$("#modal").addEventListener("click", event => {
  if (event.target === $("#modal")) {
    closeModal();
  }
});

/* INITIALIZE */

renderHistory();
