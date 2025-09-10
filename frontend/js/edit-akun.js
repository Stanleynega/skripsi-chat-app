// Elemen popup template
const popupOverlay = document.getElementById('popup-overlay');
const addKeywordBtn = document.getElementById('add-keyword-btn');
const addTemplateBtn = document.getElementById('add-template-btn');
const closePopupBtn = document.getElementById('close-popup');
const saveTemplateBtn = document.getElementById('save-template');
const autoReplyText = document.getElementById('auto-reply-text');

// Elemen form
const companyNameInput = document.getElementById('company-name');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const addressInput = document.getElementById('address');

// Foto profil
const uploadPhoto = document.getElementById('upload-photo');
const profileImg = document.getElementById('profile-img');

// Tombol utama
const saveBtn = document.querySelector('.save-btn');
const cancelBtn = document.querySelector('.cancel-btn');

// =======================
// POPUP Template Balasan
// =======================
addTemplateBtn.addEventListener('click', () => {
    popupOverlay.style.display = 'flex';
});

closePopupBtn.addEventListener('click', () => {
    popupOverlay.style.display = 'none';
});

addKeywordBtn.addEventListener('click', () => {
    // pindah ke halaman keywords
    window.location.href = "tambah-kata-kunci.html";
}); 

saveTemplateBtn.addEventListener('click', () => {
    const text = autoReplyText.value.trim();
    if (text) {
        localStorage.setItem('autoReplyTemplate', text);
        alert('Template berhasil disimpan!');
        popupOverlay.style.display = 'none';
    } else {
        alert('Isi template tidak boleh kosong!');
    }
});

// =======================
// Upload Foto Profil (preview saja)
// =======================
uploadPhoto.addEventListener('change', function () {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            profileImg.src = e.target.result;
        }
        reader.readAsDataURL(file);
    }
});

// =======================
// SIMPAN DATA AKUN
// =======================
document.querySelector('.save-btn').addEventListener('click', async () => {
    const name = document.getElementById('company-name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const address = document.getElementById('address').value.trim();
    const autoReplyTemplate = localStorage.getItem('autoReplyTemplate') || "";

    // bikin payload
    const payload = { name, email, address, autoReplyTemplate };
    if (password) payload.password = password; // hanya kirim kalau user isi

    try {
        const res = await axios.put("http://localhost:3000/api/owner/account/update", payload, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });

        alert("Update berhasil!");
        window.location.href = "chat-owner.html";
    } catch (err) {
        console.error("Update error:", err.response ? err.response.data : err.message);
        alert("Update gagal, periksa input!");
    }
});

// =======================
// BATAL → balik ke chat
// =======================
cancelBtn.addEventListener('click', () => {
    window.location.href = "chat-owner.html";
});
