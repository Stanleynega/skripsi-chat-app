document.getElementById('signup-btn').addEventListener('click', async function () {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const name = document.getElementById('name').value.trim();

    if (email && password && name) {
        try {
            const response = await axios.post("http://localhost:3000/api/auth/register", {
                email: email,
                password: password,
                name: name
            });

            // Kalau sukses
            alert(response.data.message || "Sign up berhasil!");
            window.location.href = "login.html";

        } catch (error) {
            if (error.response) {
                // Error dari server (status 400/500)
                alert(error.response.data.message || "Terdapat kesalahan saat Sign Up");
            } else if (error.request) {
                // Tidak ada respon dari server
                alert("Server tidak merespon. Pastikan backend berjalan.");
            } else {
                // Error lain
                alert("Terjadi error: " + error.message);
            }
            console.error(error);
        }
    } else {
        alert("Harap isi semua field!");
    }
});

// Tombol chat
document.getElementById("chat-btn").addEventListener("click", function () {
    window.location.href = "beranda.html";
});
