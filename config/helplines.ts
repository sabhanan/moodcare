// Data layanan bantuan Indonesia. Pisah dari kode UI agar mudah diperbarui.
//
// TODO (WAJIB sebelum rilis): verifikasi SEMUA nomor, jam layanan, dan tautan di bawah
// langsung ke sumber resmi masing-masing. Kontak bisa berubah tanpa pemberitahuan.
// Tetapkan juga PIC yang mengecek ulang data ini secara berkala (mis. tiap 3 bulan).

export type Helpline = {
  id: string;
  name: string;
  description: string;
  /** Nomor untuk tautan tel: (tanpa spasi), mis. "119" */
  tel?: string;
  /** Teks nomor yang ditampilkan ke user */
  telLabel?: string;
  url?: string;
  /** Tampil di kartu bantuan darurat saat krisis */
  featured?: boolean;
  category: "darurat" | "kesehatan-jiwa" | "kekerasan" | "komunitas";
};

export const HELPLINES: Helpline[] = [
  {
    id: "darurat-112",
    name: "Layanan Darurat 112",
    description: "Untuk situasi yang mengancam nyawa saat ini juga. Hubungi atau minta orang di dekatmu menelepon.",
    tel: "112",
    telLabel: "112",
    featured: true,
    category: "darurat",
  },
  {
    id: "kemenkes-119-8",
    name: "Layanan Kesehatan Jiwa Kemenkes (SEJIWA)",
    description: "Layanan konsultasi kesehatan jiwa dari Kementerian Kesehatan. Telepon 119 lalu pilih ekstensi 8.",
    tel: "119,8",
    telLabel: "119 ext. 8",
    featured: true,
    category: "kesehatan-jiwa",
  },
  {
    id: "halo-kemenkes",
    name: "Halo Kemenkes",
    description: "Pusat kontak Kementerian Kesehatan untuk informasi dan layanan kesehatan.",
    tel: "1500567",
    telLabel: "1500-567",
    category: "kesehatan-jiwa",
  },
  {
    id: "into-the-light",
    name: "Into The Light Indonesia",
    description: "Komunitas yang berfokus pada pencegahan bunuh diri dan dukungan kesehatan jiwa. Cek situsnya untuk sumber bantuan dan informasi.",
    url: "https://www.intothelightid.org",
    featured: true,
    category: "komunitas",
  },
  {
    id: "pulih",
    name: "Yayasan Pulih",
    description: "Lembaga layanan psikologis untuk pemulihan trauma dan konseling.",
    url: "https://pulih.or.id",
    category: "kesehatan-jiwa",
  },
  {
    id: "sapa-129",
    name: "SAPA 129 (KemenPPPA)",
    description: "Layanan pengaduan kekerasan terhadap perempuan dan anak.",
    tel: "129",
    telLabel: "129",
    category: "kekerasan",
  },
];

export const CATEGORY_LABEL: Record<Helpline["category"], string> = {
  darurat: "Darurat",
  "kesehatan-jiwa": "Kesehatan jiwa",
  kekerasan: "Kekerasan",
  komunitas: "Komunitas",
};
