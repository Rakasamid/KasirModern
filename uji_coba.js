const ADMIN_FEE = 2000;
const DISCOUNT_THRESHOLD = 100000;
const DISCOUNT_RATE = 0.1;
const VIP_DISCOUNT_RATE = 0.15;

function hitungTotal(items, isMember) {
    // 1. Validasi Input: Pastikan yang dimasukkan adalah array
    if (!Array.isArray(items)) return 0;

    // 2. Gunakan .reduce() untuk menghitung subtotal
    let subtotal = items.reduce((acc, item) => {
        // Validasi: Pastikan harga adalah angka, jika tidak anggap 0
        const validPrice = (typeof item.price === 'number' && item.price > 0) ? item.price : 0;
        return acc + validPrice;
    }, 0);

    // 3. Logika Diskon (Business Rule)
    if (isMember === 'Member VIP') {
        // Diskon 15% tanpa minimal belanja
        console.log(`> Status: Member VIP terdeteksi! Diskon 15% diterapkan.`);
        subtotal -= subtotal * VIP_DISCOUNT_RATE;
    }
    else if (subtotal > DISCOUNT_THRESHOLD) {
        console.log(`> Status: Pelanggan Reguler. Belanja > 100rb, Diskon 10%.`);
        subtotal -= subtotal * DISCOUNT_RATE;
    }
    else {
        console.log(`> Status: Pelanggan Reguler. Tidak ada diskon.`);
    }

    // 4. Tambahkan Biaya Admin dan pembulatan agar tidak ada desimal
    const totalAkhir = Math.round(subtotal + ADMIN_FEE);

    return totalAkhir;
}

// CONTOH PENGGUNAAN:
const pesanan = [
    { name: "Nasi Goreng", price: 15000 },
    { name: "Mie Goreng", price: "error_bukan_angka" }, // Ini tidak akan membuat sistem crash
    { name: "Ayam Bakar Jumbo", price: 90000 }
];

console.log("Total yang harus dibayar: Rp", hitungTotal(pesanan, 'Member VIP') );