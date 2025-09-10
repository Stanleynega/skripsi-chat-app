const urlParams = new URLSearchParams(window.location.search);
const companyId = urlParams.get("id") || localStorage.getItem("companyId");
const addBtn = document.getElementById("add-btn");
const inputForm = document.getElementById("input-form");

if (!companyId) {
    alert("Company ID tidak ditemukan. Silakan login ulang.");
    throw new Error("companyId tidak ada");
}

// Ambil semua keyword dari backend
// Ambil semua keyword dari backend pakai axios
async function loadKeywords() {
    try {
        const res = await axios.get(`http://localhost:3000/api/keywords/${companyId}`);
        const keywords = res.data.data; // langsung JSON

        const list = document.getElementById('keyword-list');
        list.innerHTML = "";

        keywords.forEach(item => {
            const div = document.createElement('div');
            div.classList.add('keyword-item');
            div.setAttribute("data-id", item._id);
            div.innerHTML = `
                <div class="keyword-content">
                    <strong>${item.keyword}</strong>
                    <p>${item.response}</p>
                </div>
                <button class="delete-btn">🗑️</button>
            `;
            list.appendChild(div);
        });
    } catch (err) {
        console.error("Gagal ambil keyword:", err);
    }
}

// Tambah keyword
document.getElementById('save-btn').addEventListener('click', async function() {
    const keyword = document.getElementById('keyword-input').value.trim();
    const info = document.getElementById('info-input').value.trim();

    if (keyword && info) {
        try {
            await axios.post("http://localhost:3000/api/keywords", {
                companyId,
                keyword,
                response: info
            });
            await loadKeywords(); // refresh list
        } catch (err) {
            console.error("Gagal simpan keyword:", err);
        }

        // Reset form
        document.getElementById('keyword-input').value = '';
        document.getElementById('info-input').value = '';
        document.getElementById('input-form').style.display = 'none';
    } else {
        alert('Mohon isi kata kunci dan informasi!');
    }
});

// Hapus keyword
document.getElementById('keyword-list').addEventListener('click', async function(e) {
    if (e.target.classList.contains('delete-btn')) {
        const item = e.target.closest('.keyword-item');
        const id = item.getAttribute("data-id");

        try {
            await axios.delete(`http://localhost:3000/api/keywords/${id}`);
            item.remove();
        } catch (err) {
            console.error("Gagal hapus keyword:", err);
        }
    }
});

addBtn.addEventListener("click", () => {
    // toggle form
    if (inputForm.style.display === "none" || inputForm.style.display === "") {
        inputForm.style.display = "block";
    } else {
        inputForm.style.display = "none";
    }
});

// Inisialisasi
loadKeywords();
