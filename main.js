import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js'
import { 
    getFirestore, 
    collection, 
    addDoc, 
    deleteDoc, 
    doc, 
    onSnapshot,
    query,
    orderBy 
} from 'https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js'

// 1. Konfigurasi Firebase (Tetap gunakan API Key Anda)
const firebaseConfig = {
    apiKey: "AIzaSyDGYnq4VKq-YGu4RbfoI_ZHez9fishYjZo",
    authDomain: "insan-cemerlang-afd2f.firebaseapp.com",
    projectId: "insan-cemerlang-afd2f",
    storageBucket: "insan-cemerlang-afd2f.appspot.com",
    messagingSenderId: "686649580589",
    appId: "1:686649580589:web:61374bbbd68adb604eaca4"
};

// Inisialisasi
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const perpusCol = collection(db, "peminjaman_buku");

// 2. Referensi Elemen UI (Pastikan ID di HTML sesuai)
const judulInput = document.getElementById('judulBuku');
const kategoriInput = document.getElementById('kategori');
const peminjamInput = document.getElementById('peminjam');
const btnPinjam = document.querySelector('.btn-add');
const tabelBody = document.getElementById('tabelBody');
const pesanKosong = document.getElementById('pesanKosong');

// 3. Fungsi Tambah Data Pinjaman ke Firebase
async function tambahPinjaman() {
    const judul = judulInput.value.trim();
    const kategori = kategoriInput.value;
    const peminjam = peminjamInput.value.trim();
    
    // Format tanggal: 21 Okt 2023
    const opsiTgl = { day: 'numeric', month: 'short', year: 'numeric' };
    const tanggalPinjam = new Date().toLocaleDateString('id-ID', opsiTgl);

    if (judul === "" || peminjam === "") {
        alert("📚 Oops! Judul buku dan nama peminjam tidak boleh kosong.");
        return;
    }

    try {
        btnPinjam.disabled = true;
        btnPinjam.innerText = "MENCATAT...";
        
        await addDoc(perpusCol, {
            judul: judul,
            kategori: kategori,
            peminjam: peminjam,
            tanggal: tanggalPinjam,
            createdAt: new Date() // Digunakan untuk pengurutan (sorting)
        });

        // Reset Form
        judulInput.value = '';
        peminjamInput.value = '';
        console.log("✅ Data peminjaman berhasil dicatat!");
    } catch (error) {
        console.error("Error database: ", error);
        alert("Gagal terhubung ke server perpustakaan.");
    } finally {
        btnPinjam.disabled = false;
        btnPinjam.innerText = "PINJAM BUKU";
    }
}

// 4. Fungsi Kembalikan Buku (Hapus Data)
window.kembalikanBuku = async (id) => {
    if (confirm("Konfirmasi: Apakah buku ini sudah dikembalikan ke rak?")) {
        try {
            await deleteDoc(doc(db, "peminjaman_buku", id));
            console.log("📖 Buku telah tersedia kembali.");
        } catch (error) {
            console.error("Error saat pengembalian: ", error);
        }
    }
};

// 5. Monitor Data Real-Time
function monitorPerpustakaan() {
    // Query: Urutkan berdasarkan waktu input terbaru (descending)
    const q = query(perpusCol, orderBy("createdAt", "desc"));
    
    onSnapshot(q, (snapshot) => {
        tabelBody.innerHTML = '';
        
        if (snapshot.empty) {
            pesanKosong.style.display = 'block';
        } else {
            pesanKosong.style.display = 'none';
            snapshot.forEach((doc) => {
                const item = doc.data();
                const id = doc.id;
                
                // Logika Badge Warna Kategori
                let badgeClass = '';
                if(item.kategori === 'Fiksi') badgeClass = 'badge-fiksi';
                else if(item.kategori === 'Non-Fiksi') badgeClass = 'badge-nonfiksi';
                else badgeClass = 'badge-referensi';

                const row = `
                    <tr style="animation: fadeIn 0.4s ease-out forwards;">
                        <td style="color: #94a3b8; font-weight: 500;">${item.tanggal}</td>
                        <td>
                            <span style="font-weight: 700; color: #1e293b; display: block;">${item.judul}</span>
                        </td>
                        <td><span class="badge ${badgeClass}">${item.kategori}</span></td>
                        <td><span style="font-size: 13px; color: #64748b;">👤 ${item.peminjam}</span></td>
                        <td>
                            <button class="btn btn-delete" onclick="kembalikanBuku('${id}')">Kembalikan</button>
                        </td>
                    </tr>
                `;
                tabelBody.innerHTML += row;
            });
        }
    });
}

// 6. Event Listeners
btnPinjam.addEventListener('click', tambahPinjaman);

// Jalankan sistem saat website dibuka
monitorPerpustakaan();