const companyList = document.getElementById('companyList');

axios.get("http://localhost:3000/api/companies")
    .then(response => {
        const companies = response.data.data || []; // ambil array dari backend

        if (companies.length === 0) {
            companyList.innerHTML = "<p>Belum ada perusahaan yang terdaftar.</p>";
            return;
        }

        companies.forEach(company => {
            const card = document.createElement('div');
            card.classList.add('company-card');

            card.innerHTML = `
                <img src="${company.image || 'assets/img/default.jpg'}" alt="${company.name}">
                <span class="company-name">${company.name}</span>
                <a href="chat-customer.html?id=${company._id}&name=${encodeURIComponent(company.name)}" class="chat-link">Klik Untuk Chat</a>
            `;

            companyList.appendChild(card);
        });
    })
    .catch(error => {
        console.error("Gagal mengambil data perusahaan:", error);
        companyList.innerHTML = "<p>Terjadi kesalahan saat memuat perusahaan.</p>";
    });
