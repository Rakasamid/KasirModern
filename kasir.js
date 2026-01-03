
// --- DATA ---
    const menu = [
        { name: "Nasi Goreng", price: 15000 },
        { name: "Mie Goreng", price: 12000 },
        { name: "Ayam Bakar", price: 20000 },
        { name: "Es Teh Manis", price: 5000 },
        { name: "Kopi Hitam", price: 4000 }
    ];

    let pesanan = [];
    // Mengambil data dari localStorage saat aplikasi pertama kali dibuka
    let riwayatTransaksi = JSON.parse(localStorage.getItem('riwayat_kasir')) || [];

// Segera tampilkan laporan jika sudah ada data lama
    renderLaporan();
    // --- RENDER MENU AWAL ---
    const menuDiv = document.getElementById('daftar-menu');
    menu.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'item';
        div.innerHTML = `
            <span><b>${item.name}</b> <br><small>Rp ${item.price.toLocaleString('id-ID')}</small></span>
            <button class="add-btn" onclick="tambahPesanan(${index})"> + Tambah</button>
        `;
        menuDiv.appendChild(div);
    });

    // --- FUNGSI UTAMA ---

    function tambahPesanan(index) {
        pesanan.push(menu[index]);
        renderKeranjang(); // Update tampilan list
        updateTotal();     // Update angka total
        
        // Efek Toast kecil (Feedback visual)
        const Toast = Swal.mixin({
            toast: true, position: 'top-end', showConfirmButton: false, timer: 1000,
            timerProgressBar: true,
            didOpen: (toast) => { toast.addEventListener('mouseenter', Swal.stopTimer); toast.addEventListener('mouseleave', Swal.resumeTimer); }
        });
        Toast.fire({ icon: 'success', title: `${menu[index].name} masuk!` });
    }

    // FITUR CANGGIH 1: Render List Pesanan (Bisa dilihat & dihapus per item)
    function renderKeranjang() {
        const listDiv = document.getElementById('list-pesanan');
        const emptyMsg = document.getElementById('empty-msg');
        listDiv.innerHTML = ''; // Reset tampilan list

        if (pesanan.length === 0) {
            emptyMsg.style.display = 'block';
        } else {
            emptyMsg.style.display = 'none';
            pesanan.forEach((item, index) => {
                const div = document.createElement('div');
                div.className = 'cart-item';
                div.innerHTML = `
                    <span>${index + 1}. ${item.name}</span>
                    <div style="display:flex; align-items:center;">
                        <span style="font-weight:bold;">Rp ${item.price.toLocaleString('id-ID')}</span>
                        <button class="delete-btn" onclick="hapusSatuItem(${index})">🗑️</button>
                    </div>
                `;
                listDiv.appendChild(div);
            });
        }
    }

    // FITUR CANGGIH 2: Hapus Satu Item Spesifik
    function hapusSatuItem(index) {
        // Hapus item dari array berdasarkan index
        pesanan.splice(index, 1);
        renderKeranjang();
        updateTotal();
    }

    function renderLaporan() {
    const bodyLaporan = document.getElementById('body-laporan');
    const omzetHarian = document.getElementById('omzetHarian');
    const jumlahPelanggan = document.getElementById('jumlahPelanggan');

    if (!bodyLaporan) return;

    bodyLaporan.innerHTML = '';
    let totalOmzet = 0;

    riwayatTransaksi.forEach((t) => {
        totalOmzet += t.total;
        const row = `<tr>
            <td style="vertical-align: top;">${t.waktu}</td>
            <td style="text-align: left;">${t.detailItem}</td> 
            <td style="vertical-align: top;">Rp ${t.total.toLocaleString('id-ID')}</td>
        </tr>`;
        bodyLaporan.innerHTML += row;
    });

    omzetHarian.innerText = `Rp ${totalOmzet.toLocaleString('id-ID')}`;
    jumlahPelanggan.innerText = riwayatTransaksi.length;
    localStorage.setItem('riwayat_kasir', JSON.stringify(riwayatTransaksi));
}

function hapusSemuaLaporan() {
    Swal.fire({
        title: 'Hapus Semua Laporan?',
        text: "Data omzet akan kembali ke Rp 0 dan tidak bisa dikembalikan!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Ya, Hapus Permanen!'
    }).then((result) => {
        if (result.isConfirmed) {
            riwayatTransaksi = []; // Kosongkan array
            localStorage.removeItem('riwayat_kasir'); // Hapus dari memori
            renderLaporan(); // Update tampilan
            Swal.fire('Terhapus!', 'Laporan telah dibersihkan.', 'success');
        }
    });
}

    // FITUR CANGGIH 3: Batal Semua dengan Konfirmasi Keren
    function batalSemua() {
        if (pesanan.length === 0) return;

        Swal.fire({
            title: 'Batalkan Semua?',
            text: "Keranjang akan dikosongkan!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, Kosongkan!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                pesanan = [];
                renderKeranjang();
                updateTotal();
                Swal.fire('Terhapus!', 'Keranjang sudah bersih.', 'success');
            }
        });
    }

    function hitungTotal() {
        const ADMIN_FEE = 2000;
        const DISCOUNT_THRESHOLD = 100000;
        const memberType = document.getElementById('memberType').value;

        let subtotal = pesanan.reduce((acc, item) => acc + item.price, 0);

        let discountRate = 0;
        if (memberType === 'VIP') discountRate = 0.15;
        else if (subtotal > DISCOUNT_THRESHOLD) discountRate = 0.10;

        const diskon = subtotal * discountRate;
        const admin = pesanan.length > 0 ? ADMIN_FEE : 0; 
        const totalAkhir = Math.round(subtotal - diskon + admin);

        return { subtotal, diskon, admin, totalAkhir };
    }

    function updateTotal() {
        const hasil = hitungTotal();
        document.getElementById('displayTotal').innerText = `Rp ${hasil.totalAkhir.toLocaleString('id-ID')}`;
    }

    function cetakNota() {
        if (pesanan.length === 0) {
            Swal.fire({ icon: 'error', title: 'Ups...', text: 'Belum ada pesanan yang dipilih!' });
            return;
        }

        let nomorPesanan = 0;

        const { subtotal, diskon, admin, totalAkhir } = hitungTotal();
        const daftarItem = pesanan.map(item => `${++nomorPesanan}. ${item.name.padEnd(15)} : Rp ${item.price.toLocaleString('id-ID').padStart(7)}`).join("\n");
        const date = new Date().toLocaleString('id-ID');

        Swal.fire({
            title: '🧾 Nota Pembayaran',
            html: `<pre style="text-align:left; font-family: monospace; font-size:0.85em; background:#f4f4f4; padding:15px; border-radius:8px; border: 1px solid #ddd;">
Tgl: ${date}
----------------------------------
${daftarItem}
----------------------------------
Subtotal  : Rp ${subtotal.toLocaleString('id-ID').padStart(7)}
Diskon    : Rp ${diskon.toLocaleString('id-ID').padStart(7)}
Biaya Adm : Rp ${admin.toLocaleString('id-ID').padStart(7)}
----------------------------------
<b>TOTAL     : Rp ${totalAkhir.toLocaleString('id-ID').padStart(7)}</b>
</pre>`,
            showCloseButton: true, // INI TOMBOL X NYA!
            showCancelButton: true,
            focusConfirm: false,
            confirmButtonText: '✅ Selesaikan Transaksi',
            cancelButtonText: '⬅️ Kembali',
            confirmButtonColor: '#27ae60',
            cancelButtonColor: '#ff8400ff',
            allowOutsideClick: false, // Mencegah tertutup gak sengaja jika klik di luar nota
        }).then((result) => {
            // Jika tombol Konfirmasi ditekan
            if (result.isConfirmed) {
    const { totalAkhir } = hitungTotal();

    // LOGIKA PENGELOMPOKAN: Menghitung jumlah tiap item
    // Contoh hasil: { "Kopi Hitam": { qty: 2, price: 4000 }, "Nasi Goreng": { qty: 1, price: 15000 } }
    const grouped = pesanan.reduce((acc, item) => {
        if (!acc[item.name]) {
            acc[item.name] = { qty: 1, price: item.price };
        } else {
            acc[item.name].qty++;
        }
        return acc;
    }, {});

    // Ubah objek di atas menjadi teks dengan <br> sebagai pemisah
    const ringkasanItem = Object.keys(grouped)
        .map(name => `${grouped[name].qty} ${name} : Rp ${grouped[name].price.toLocaleString('id-ID')}`)
        .join("<br>"); // Memberi jarak antar pesanan berbeda

    // Simpan ke riwayat
    riwayatTransaksi.push({
        waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        total: totalAkhir,
        detailItem: ringkasanItem // Simpan teks yang sudah rapi
    });

    // Reset & Update
    pesanan = [];
    renderKeranjang();
    updateTotal();
    renderLaporan();

    Swal.fire('Berhasil!', 'Transaksi telah terekam.', 'success');
}});
    }

function exportToCSV() {
    if (riwayatTransaksi.length === 0) {
        Swal.fire('Kosong!', 'Tidak ada data untuk dieksport.', 'info');
        return;
    }

    // 1. Judul Kolom (Header)
    let csvContent = "Jam,Item,Total\n";

    // 2. Isi Data
    riwayatTransaksi.forEach(t => {
        // Hilangkan tag <br> dan ganti dengan spasi agar rapi di Excel
        const detailBersih = t.detailItem.replace(/<br>/g, " | ");
        csvContent += `${t.waktu},"${detailBersih}",${t.total}\n`;
    });

    // 3. Proses Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_Kasir_${new Date().toLocaleDateString('id-ID')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}