// Data demo. Ganti dengan data dari backend/API jika sudah ada.
const SISWA = {
  nama: 'Della Tri Wahyuningrum',
  panggilan: 'Della',
  nis: '12345',
  kelas: 'XII RPL 2',
  jurusan: 'Rekayasa Perangkat Lunak',
  email: 'triyaela@gmail.com'
};

const TAGIHAN = [
  { id: 1, jenis: 'SPP',              periode: 'Desember 2026', nominal: 150000, status: 'Belum Bayar' },
  { id: 2, jenis: 'OSIS',             periode: 'Desember 2026', nominal: 50000,  status: 'Menunggu' },
  { id: 3, jenis: 'Kegiatan Sekolah', periode: 'Desember 2026', nominal: 50000,  status: 'Lunas' }
];

const PENGUMUMAN = [
  { teks: 'Pembayaran SPP periode Desember 2026 sudah dapat dilakukan mulai 1 Desember 2026.', tanggal: '29 Nov 2026' },
  { teks: 'Batas akhir pembayaran tagihan bulan Desember adalah 20 Desember 2026.', tanggal: '1 Des 2026' },
  { teks: 'Simpan bukti pembayaran Anda sebagai arsip jika sewaktu-waktu diperlukan.', tanggal: '5 Des 2026' }
];

// Data bersama admin & siswa (disimpan di browser)
const DB_AWAL = {
  // Data siswa untuk menu CRUD admin
  siswa: [
    { id: 1, nis: '12345', nama: 'Della Tri Wahyuningrum', kelas: 'XII RPL 2', jurusan: 'Rekayasa Perangkat Lunak' },
    { id: 2, nis: '12346', nama: 'Fajar Ramadhan', kelas: 'XII RPL 2', jurusan: 'Rekayasa Perangkat Lunak' },
    { id: 3, nis: '12347', nama: 'Alya Putri', kelas: 'XII DKV 1', jurusan: 'Desain Komunikasi Visual' },
    { id: 4, nis: '12348', nama: 'Rizky Aditya', kelas: 'XI RPL 1', jurusan: 'Rekayasa Perangkat Lunak' }
  ],
  iuran: TAGIHAN.map(t => ({ jenis: t.jenis, nominal: t.nominal, periode: t.periode })),
  tagihan: TAGIHAN.map(t => ({ ...t, nis: '12345', nama: 'Siswa' }))
    .concat({ id: 4, nis: '12346', nama: 'Andi Pratama', jenis: 'SPP', periode: 'Desember 2026', nominal: 150000, status: 'Menunggu' }),
  // Riwayat pembayaran. status: Menunggu (belum diverifikasi admin) | Berhasil | Ditolak
  riwayat: [
    { kode: 'TRX-0011', tagihanId: 2, nis: '12345', tgl: '08/12/2026', jam: '09:12', jenis: 'OSIS',             periode: 'Desember 2026', nominal: 50000, metode: 'Transfer Bank', status: 'Menunggu' },
    { kode: 'TRX-0010', tagihanId: 3, nis: '12345', tgl: '01/12/2026', jam: '16:45', jenis: 'Kegiatan Sekolah', periode: 'Desember 2026', nominal: 50000, metode: 'QRIS',          status: 'Berhasil' }
  ]
};
let DB = DB_AWAL;
try { DB = JSON.parse(localStorage.getItem('kp_db')) || DB_AWAL; } catch (e) {}
if (!Array.isArray(DB.siswa)) DB.siswa = [];       // migrasi data lama: siapkan daftar siswa
if (!Array.isArray(DB.iuran)) DB.iuran = [];
if (!Array.isArray(DB.tagihan)) DB.tagihan = [];
if (!Array.isArray(DB.riwayat)) DB.riwayat = [];   // data lama di browser belum punya riwayat
// Migrasi sekali jalan: lengkapi data siswa lama di browser (yang hanya berisi 1 siswa / tanpa jurusan)
try {
  if (!localStorage.getItem('kp_mig_siswa')) {
    DB_AWAL.siswa.forEach(b => {
      const a = DB.siswa.find(x => String(x.nis) === b.nis);
      if (!a) DB.siswa.push({ ...b });
      else if (!a.jurusan) a.jurusan = b.jurusan;
    });
    localStorage.setItem('kp_mig_siswa', '1');
    localStorage.setItem('kp_db', JSON.stringify(DB));
  }
} catch (e) {}
const NIS_SISWA = '12345';                           // siswa demo yang sedang login
TAGIHAN.splice(0, TAGIHAN.length, ...DB.tagihan.filter(t => t.nis === NIS_SISWA));
const riwayatSiswa = () => DB.riwayat.filter(r => r.nis === NIS_SISWA);
const saveDB = () => { try { localStorage.setItem('kp_db', JSON.stringify(DB)); } catch (e) {} };
