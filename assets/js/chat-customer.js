// Elemen HTML
const companyName = document.getElementById('companyName');
const companyLogo = document.getElementById('companyLogo');
const chatContainer = document.getElementById('chatContainer');
const quickRepliesContainer = document.getElementById('quickReplies');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

// ====== Ambil query param dari URL ======
const urlParams = new URLSearchParams(window.location.search);
const companyId = urlParams.get("id");   // ObjectId dari MongoDB
const companyNameText = urlParams.get("name");  // sesuai dari beranda.js

if (companyNameText) {
    companyName.textContent = companyNameText;
}

// ====== 1. Ambil data perusahaan ======
async function loadCompany() {
    try {
        const res = await axios.get(`http://localhost:3000/api/companies/${companyId}`);
        const data = res.data;
        companyName.textContent = data.name;
        companyLogo.src = data.logo;
    } catch (err) {
        console.error("Gagal ambil data perusahaan:", err);
    }
}

// ====== 2. Ambil riwayat chat ======
let chatMessages = [];

const socket = io("http://localhost:3000");

if (companyId) {
  socket.emit("join-company", companyId);
}

// ==== Minta izin notifikasi di awal ====
if ("Notification" in window) {
  if (Notification.permission !== "granted") {
    Notification.requestPermission().then((permission) => {
      console.log("Notification permission:", permission);
    });
  }
}

socket.on("new-message", (msg) => {
  console.log("Pesan realtime diterima:", msg);
  chatMessages.push(msg);
  renderMessages();

  // 🔔 notifikasi
  if (msg.senderRole === "owner") {
    showToast("👨‍💼 Balasan dari admin!");
  }

  // ✅ kirim notifikasi desktop kalau tab nggak aktif
  if (document.hidden && Notification.permission === "granted") {
    new Notification(companyNameText || "Pesan Baru", {
      body: msg.text,
    });
  }
});

async function loadChat() {
    try {
        const res = await axios.get(`http://localhost:3000/api/chat/customer/history?companyId=${companyId}`);
        
        // Kalau backend bungkus pakai { data: [...] }
        chatMessages = res.data.data || res.data;

        renderMessages();
    } catch (err) {
        console.error("Gagal ambil riwayat chat:", err);
    }
}

// ====== 3. Ambil quick replies ======
async function loadQuickReplies() {
    try {
        const res = await axios.get(`http://localhost:3000/api/keywords/${companyId}`);
        const quickReplies = res.data.data;

        quickRepliesContainer.innerHTML = "";
        quickReplies.forEach(item => {
            const btn = document.createElement('button');
            btn.textContent = item.keyword;
            btn.addEventListener('click', () => {
                sendMessage(item.keyword);
            });
            quickRepliesContainer.appendChild(btn);
        });
    } catch (err) {
        console.error("Gagal ambil quick replies:", err);
    }
}

// ====== Render chat ke UI ======
function renderMessages() {
    chatContainer.innerHTML = "";
    chatMessages.forEach(msg => {
        const div = document.createElement('div');
        div.classList.add('chat-message');
        
        if (msg.senderRole === "customer") {
            div.classList.add('customer');  // bubble kanan
        } else {
            div.classList.add('owner');   // bubble kiri
        }

        div.textContent = msg.text;
        chatContainer.appendChild(div);
    });
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// ====== 4. Kirim pesan ke backend ======
async function sendMessage(text) {
  if (!text.trim()) return;

  

  try {
    const res = await axios.post("http://localhost:3000/api/chat/customer/message", { companyId, text });

    
  } catch (err) {
    console.error("Gagal kirim pesan:", err);
    // opsi: hapus optimistic / tampilkan error
  }
}

// Tombol kirim manual
sendBtn.addEventListener('click', () => {
    const text = messageInput.value.trim();
    if (text) {
        sendMessage(text);
        messageInput.value = "";
    }
});

function showToast(message) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.classList.add("toast");
  toast.textContent = message;

  container.appendChild(toast);

  // biar animasi muncul
  setTimeout(() => toast.classList.add("show"), 100);

  // hilang setelah 3 detik
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ====== Inisialisasi ======
if (companyId) {
    loadCompany();
    loadChat();
    loadQuickReplies();
} else {
    console.error("companyId tidak ditemukan di URL");
}
