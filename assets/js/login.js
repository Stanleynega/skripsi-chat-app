document.getElementById('login-btn').addEventListener('click', async function () {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (email && password) {
        try {
            const response = await axios.post("http://localhost:3000/api/auth/login", {
                email: email,
                password: password
            });

            // ambil data dari server
            const data = response.data;

            if (response.status === 200) {
                alert(data.message || "Login berhasil");

                // simpan token (misal JWT) ke localStorage
                if (data.token) {
                    localStorage.setItem("token", data.token);
                }

                // simpan data perusahaan ke localStorage (pakai _id sebagai companyId)
                if (data._id) {
                    localStorage.setItem("companyId", data._id);  // ⬅️ pakai _id
                }
                if (data.name) {
                    localStorage.setItem("companyName", data.name);
                }

                // setelah login berhasil
           window.location.href = `chat-owner.html?id=${data._id}&name=${encodeURIComponent(data.name)}`;
        }
            else {
                alert(data.message || "Login gagal, periksa email & password");
            }
        } catch (error) {
            console.error(error);

            // kalau ada response error dari backend
            if (error.response) {
                alert(error.response.data.message || "Login gagal");
            } else {
                alert("Tidak bisa menghubungi server.");
            }
        }
    } else {
        alert("Harap isi semua field!");
    }
});

// Tombol chat
document.getElementById("chat-btn").addEventListener("click", function () {
    window.location.href = "beranda.html";
});