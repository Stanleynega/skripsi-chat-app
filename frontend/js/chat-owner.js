const urlParams = new URLSearchParams(window.location.search);
let companyId = urlParams.get("id") || localStorage.getItem("companyId");
let companyNameText = urlParams.get("name") || localStorage.getItem("companyName");
let companyLogoUrl = localStorage.getItem("companyLogo");

// Elemen DOM
const companyName = document.getElementById('companyName');
const companyLogo = document.getElementById('companyLogo');
const chatContainer = document.getElementById('chatContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const popup = document.getElementById('popup');
const settingsBtn = document.getElementById('settingsBtn');
const customerCount = document.querySelector('.customer-count');
const editBtn = document.getElementById('editBtn');
const logoutBtn = document.getElementById('logoutBtn');

// ✅ Baru update tampilan
if (companyNameText) {
    companyName.textContent = companyNameText;
}
if (companyLogoUrl) {
    companyLogo.src = companyLogoUrl;
}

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
  if (msg.senderRole === "customer") {
    showToast("📩 Pesan baru dari customer!");
  } 

  // ✅ kirim notifikasi desktop kalau tab nggak aktif
  if (document.hidden && Notification.permission === "granted") {
    new Notification("Pesan Baru Customer", {
      body: msg.text,
    });
  }
});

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

// Render chat
function renderMessages() {
    chatContainer.innerHTML = "";
    chatMessages.forEach(msg => {
        const div = document.createElement('div');
        div.classList.add('chat-message');

        if (msg.senderRole === "owner") {
            div.classList.add('owner');
        } else {
            div.classList.add('customer'); 
        }
            
        div.textContent = msg.text;
        chatContainer.appendChild(div);
    });
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Ambil chat history dari backend
async function loadChat() {
    try {
        const res = await axios.get(`http://localhost:3000/api/chat/owner/history?companyId=${companyId}`);
        chatMessages = res.data.data || res.data; // backend kirim array message
        renderMessages();
        customerCount.textContent = `(${chatMessages.length}) Pesan`; // sementara tampilkan jumlah pesan
    } catch (err) {
        console.error("Gagal ambil riwayat chat:", err);
    }
}

// Kirim pesan admin/owner
sendBtn.addEventListener('click', async () => {
    const text = messageInput.value.trim();
    if (!text) return;

    
    messageInput.value = "";

    try {
        console.log("DEBUG kirim pesan:", { companyId, text });
        await axios.post("http://localhost:3000/api/chat/owner/message", {
            companyId,
            text
        });
    } catch (err) {
        console.error("Error sending message:", err);
    }
});


// Setelan
settingsBtn.addEventListener('click', () => {
    popup.style.display = 'flex';
});

popup.addEventListener('click', (e) => {
    if (e.target === popup) {
        popup.style.display = 'none';
    }
});

editBtn.addEventListener('click', () => {
    window.location.href = "edit-akun.html"; // halaman edit akun
});

logoutBtn.addEventListener('click', () => {
    window.location.href = "login.html"; // balik ke login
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

// Inisialisasi
if (companyId) {
    loadChat();
} else {
    console.error("companyId tidak ditemukan di localStorage");
}
