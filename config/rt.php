<?php

return [

    /*
    | Modul opsional. Aktifkan hanya setelah disetujui mitra (PRD bagian 6.3, 14, 19).
    */
    'modul' => [
        'data_warga' => (bool) env('RT_MODUL_DATA_WARGA', false),
        'properti' => (bool) env('RT_MODUL_PROPERTI', false),
    ],

    /*
    | Pertanyaan terbuka PRD 19.5: apakah warga boleh membuka bukti transaksi.
    */
    'keuangan' => [
        'bukti_terlihat_warga' => (bool) env('RT_BUKTI_TERLIHAT_WARGA', false),
        'bank' => env('RT_BANK_NAMA'),
        'rekening' => env('RT_BANK_REKENING'),
        'atas_nama' => env('RT_BANK_ATAS_NAMA'),
        'qris_url' => env('RT_QRIS_URL'),
        'whatsapp_bendahara' => env('RT_WHATSAPP_BENDAHARA'),
    ],

    'token_ttl_jam' => (int) env('RT_TOKEN_TTL_JAM', 12),

    'peran' => [
        'warga' => 'Warga',
        'ketua_rt' => 'Ketua RT',
        'bendahara' => 'Bendahara',
        'sekretaris' => 'Sekretaris',
        'petugas' => 'Petugas',
    ],

    'izin' => [
        'berita.kelola' => 'Kelola berita',
        'pengumuman.kelola' => 'Kelola pengumuman',
        'agenda.kelola' => 'Kelola agenda',
        'konten.kelola' => 'Kelola profil RT, struktur pengurus, fasilitas, kontak, dan data demografi agregat',
        'keuangan.lihat' => 'Melihat data keuangan dan iuran (hanya baca)',
        'transaksi.catat' => 'Mencatat pemasukan dan pengeluaran',
        'transaksi.ubah' => 'Mengubah atau menghapus transaksi',
        'keuangan.atur' => 'Mengatur kategori transaksi dan saldo awal',
        'iuran.kelola' => 'Mengelola aturan, tagihan, dan verifikasi pembayaran iuran',
        'pengaduan.kelola' => 'Menanggapi pengaduan warga',
        'warga.kelola' => 'Mengelola data administrasi warga',
        'properti.kelola' => 'Mengelola data rumah/kavling',
        'pengguna.kelola' => 'Mengelola akun dan izin pengguna',
        'audit.lihat' => 'Melihat jejak audit',
    ],

    /*
    | DRAFT pembagian izin. PRD bagian 5 dan 19.6 menyatakan pembagian final
    | ditentukan bersama mitra, jadi ubah di sini tanpa perlu migrasi.
    | Izin per akun dapat ditambah lewat kolom users.extra_permissions.
    */
    'matriks_izin' => [
        'warga' => [],
        'ketua_rt' => [
            'berita.kelola', 'pengumuman.kelola', 'agenda.kelola', 'konten.kelola',
            'keuangan.lihat', 'pengaduan.kelola', 'pengguna.kelola', 'audit.lihat', 'properti.kelola',
        ],
        'bendahara' => [
            'keuangan.lihat', 'transaksi.catat', 'transaksi.ubah', 'keuangan.atur',
            'iuran.kelola', 'warga.kelola', 'properti.kelola',
        ],
        'sekretaris' => [
            'berita.kelola', 'pengumuman.kelola', 'agenda.kelola', 'konten.kelola',
            'pengaduan.kelola',
        ],
        'petugas' => [],
    ],

    /*
    | Daftar kategori pengaduan. Sesuaikan dengan kebutuhan RT.
    */
    'kategori_pengaduan' => ['keamanan', 'kebersihan', 'fasilitas', 'administrasi', 'lainnya'],
];
