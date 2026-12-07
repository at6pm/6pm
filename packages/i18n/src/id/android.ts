import type { Entry } from '../catalogue-types';
import type { enAndroid } from '../en-android';

// Android's own wording: “ponsel ini” for the phone, Google Play for purchases, the gallery for
// pictures, and no Apple product to point at.
export const idAndroid: { readonly [Key in keyof typeof enAndroid]: Entry } = {
  'ask.howTo.ways':
    'Tiga jalan masuk: Tambah cepat (diketik atau diucapkan), memindai QR atau struk, dan meneruskan email struk. Yang ditangkap SpendMate menunggu di Kotak masuk sampai tutup hari.',
  'capture.share.headline':
    'Simpan struknya sebagai gambar, lalu pilih di Pindai. Aku yang baca jumlahnya.',
  'capture.wallet.headline':
    'Apple Pay tidak ada di ponsel ini. Teruskan email struk dari kartumu, dan semuanya muncul sendiri.',
  'capture.widgets.headline':
    'Tahan bagian kosong di layar utama, ketuk Widget, lalu tambahkan 6pm. Pindai QR dan Tambah cepat juga ada di Setelan Cepat.',

  'backup.row.on': 'Terenkripsi · {when}',
  'backup.status.sub': {
    other: '{count} item · terenkripsi. SpendMate tetap jalan tanpanya.',
  },
  'backup.status.neverSub': 'Terenkripsi. SpendMate tetap jalan tanpanya.',
  'backup.off.sub':
    'Disegel di ponsel ini sebelum dikirim. Kuncinya tetap di ponsel ini, jadi kami tidak bisa membaca apa pun.',
  'backup.tooLarge':
    'Cadangan terakhir terlalu besar untuk dikirim. Semuanya masih ada di ponsel ini.',
  'backup.note':
    'Mencadangkan sekali sehari, setelah kamu tutup hari. Kuncinya tidak pernah meninggalkan ponsel ini, jadi cadangan hanya bisa dibuka di sini, bukan di ponsel baru.',
  'backup.paused': 'Pencadangan dijeda tanpa Max. Cadangan terakhirmu tetap aman dan terenkripsi.',
  'backup.found.title': 'Sudah ada cadangan untuk ponsel ini.',
  'backup.found.sub':
    'Asalnya dari instalasi sebelumnya. Mencadangkan dari sini akan menggantinya.',
  'backup.found.restoreConfirm': 'Ketuk lagi untuk mengganti hari-hari di ponsel ini',
  'backup.found.replace': 'Ganti dengan ponsel ini',
  'backup.restore.sub': { other: '{count} item · terenkripsi.' },
  'backup.restore.none': 'Tidak ada cadangan untuk ponsel ini.',
  'backup.restore.wrongKey': 'Kunci di ponsel ini tidak bisa membuka cadangan ini.',
  'backup.error.keychain':
    'Ponsel ini tidak mau menyimpan kuncinya, jadi belum ada yang dicadangkan. Coba lagi.',
  'backup.error.tooLarge':
    'Cadangan ini terlalu besar untuk dikirim. Semuanya masih ada di ponsel ini.',

  'capture.email.sub': 'Belum ada alamat penerusan di ponsel ini',
  'capture.scan.tip': 'Tahan tombol pindai untuk Tambah cepat saat tidak ada kode untuk dipindai.',
  'onboarding.catch.add.body':
    'Tahan tombol pindai untuk Tambah cepat, lalu ucapkan “kopi {amount}”.',
  'today.list.empty': 'Belum ada yang tertangkap. Pindai QR atau struk, atau ketuk + saat belanja.',

  'looks.restore.none': 'Tidak ada yang bisa dipulihkan di akun Google ini.',
  'looks.restore.failed': 'Tidak bisa terhubung ke Google Play. Coba lagi.',
  'looks.legal':
    'Tampilan adalah pembelian sekali bayar di akun Google-mu. Max adalah langganan yang bisa kamu batalkan kapan saja di Google Play. Harga ditampilkan oleh Google Play.',
  'look.buying': 'Menunggu Google Play…',
  'look.noteStoreOff': 'Google Play tidak merespons, jadi tampilan ini belum bisa dibeli.',
  'max.cta.waiting': 'Menunggu Google Play…',
  'max.terms.storeOff': 'Max belum bisa dibeli sekarang: Google Play tidak merespons.',
  'max.sub.backup': 'Cadangan terenkripsi dan riwayat lengkap.',
  'max.note.backup': 'Cadangan terenkripsi',
  'max.welcome.win.more': 'Toples, perjalanan, dan Buku tahunan',

  'privacy.ai.device.title': 'Hanya di ponsel ini',
  'privacy.ai.device.unavailable': 'Di Android, SpendMate tidak punya model yang berjalan di ponsel.',
  'settings.ai.device': 'Di ponsel ini',
  'privacy.leaves.device.none': 'Tidak ada AI. Semuanya dihitung di ponsel ini.',
  'receiptEmail.deviceMode': 'Mati selama AI tetap di ponsel ini',
  'receiptEmail.deviceMode.body':
    'Email struk butuh server kami untuk membaca emailmu, jadi fitur ini mati selama SpendMate menjaga AI tetap di ponsel ini. Pindai struknya saja.',
  'settings.privacyBody':
    'Uangmu tetap di ponsel ini, terenkripsi. Untuk membaca pertanyaan Tanya SpendMate dan menulis kalimat temanmu, SpendMate mengirim ke Anthropic, sebuah layanan AI, pertanyaannya atau beberapa fakta tentang harimu: jumlah, tempat, dan nama kategori, tidak pernah daftar pengeluaranmu. Foto struk yang tidak bisa dibaca ponselmu juga dikirim ke sana. Anthropic tidak melatih model dengannya dan menghapusnya dalam 30 hari. Saat kamu mengucapkan pengeluaran, suaramu dikirim ke Deepgram untuk diubah jadi teks. Di bagian AI di atas, kamu bisa menjaga semua ini tetap di ponsel ini. Cadangan hanya keluar kalau kamu menyalakannya, dengan enkripsi end-to-end. Laporan crash dikirim ke Sentry tanpa jumlah, nama, atau catatan, dan RevenueCat menangani pembelian.',

  'scan.handoff.store': '{wallet} belum ada di ponsel ini',
  'scan.handoff.savedQr':
    'QR disimpan ke galeri: pindai dari fotomu di app bank. Nanti aku tanya waktu kamu kembali.',
  'sharing.saved': 'Tersimpan di galeri.',
  'sharing.photosOff': 'Akses foto untuk SpendMate sedang mati.',

  'startup.failedSub':
    'Tidak ada yang hilang. Coba lagi, dan kalau terus terjadi, mulai ulang ponselmu.',
  'voice.unavailable': 'Suara butuh dikte {language} di ponsel ini',

  'onboarding.privacy.phone': 'Hanya di ponsel ini',
  'onboarding.privacy.backupSub': 'Dikunci dengan kunci yang tak pernah meninggalkan ponsel ini',

  'capture.alerts.time': 'Sepuluh detik, sekali',
  'capture.alerts.step1': 'Nyalakan SpendMate di Akses notifikasi',
  'capture.alerts.step1Chip': 'Akses notifikasi → SpendMate',
  'capture.alerts.step2': 'Biarkan notifikasi aplikasi bank dan dompetmu tetap menyala',
  'capture.alerts.step3': 'Tiap pembayaran menunggu di Kotak masuk sampai tutup hari',
  'capture.alerts.step3Chip': 'Kotak masuk',
  'capture.alerts.tip':
    'Kode, pembayaran gagal, dan promo dilewati. Pembayaran yang sudah tertangkap lewat email tidak ditambahkan dua kali.',
  'capture.alerts.privacy':
    'Dibaca dulu di ponsel ini. SpendMate hanya membaca notifikasi bank dan dompetmu. Setelah itu server kami membaca tiap notifikasi sekali lagi: kata-kata dan nominalnya, juga saldo kalau tercantum. Nomor panjang seperti rekening, kartu, dan telepon disamarkan dulu.',
  // Android has no model to keep on the phone, so the step's card does not offer that.
  'onboarding.catch.alerts.body':
    'Notifikasi bank dan dompetmu mencatat uang yang bergerak. Dibaca di ponsel ini, lalu sekali lagi di server kami.',
  'capture.alerts.actionAdd': 'Izinkan akses notifikasi',
  'capture.alerts.actionOpen': 'Setelan akses notifikasi',

  'widgetsGuide.title': 'Widget & kartu',
  'widgetsGuide.home.title': 'Widget layar utama',
  'widgetsGuide.home.largeWhat':
    'Sisa hari ini, pengeluaran terbaru hari ini, plus Pindai QR dan Tambah cepat.',
  'widgetsGuide.home.step1': 'Sentuh lama bagian kosong di layar utama.',
  'widgetsGuide.home.step2': 'Ketuk Widget, lalu cari 6pm.',
  'widgetsGuide.home.step3':
    'Tahan Aman hari ini atau Hari ini lalu seret ke tempatnya. Lebarkan Aman hari ini untuk mendapat Pindai QR dan Tambah cepat.',
  'capture.settings.widgetsValue': 'Layar & kartu',
  // Settings pages: the receipts read and the money kept on this phone.
  'catch.reading.explain':
    'Struk yang kamu bagikan atau pindai dibaca oleh ponsel ini. Titik menandai struk yang harus kamu perbaiki: jumlah atau nama tokonya.',
  'privacyPage.headline': 'Uangmu tetap di ponsel ini, terenkripsi.',
  'privacyPage.keep': 'Simpan semuanya di ponsel ini',

  // Capture: Android reads bank alerts through Notification access, not a Shortcuts automation.
  'notify.quiet.soft':
    'Tidak ada kabar dari {way} selama {count} hari. SpendMate masih punya akses notifikasi?',
  'notify.quiet.cheeky':
    'Tidak ada kabar dari {way} selama {count} hari. Lagi hemat, atau SpendMate kehilangan akses notifikasi?',
  'notify.quiet.roast':
    'Tidak ada kabar dari {way} selama {count} hari. Kamu super hemat, atau SpendMate kehilangan akses notifikasi.',
  'notify.quiet.plain':
    'Tidak ada kabar dari {way} selama {count} hari. Periksa apakah SpendMate masih punya akses notifikasi.',
};
