// Lapisan 1 deteksi krisis: pengecekan kata kunci (cepat, berjalan di client DAN server).
// Lapisan 2: instruksi di system prompt (model menandai [[KRISIS]] bila merasakan sinyal krisis).
// Sengaja dibuat sensitif: lebih baik kartu bantuan muncul tanpa perlu daripada terlewat.

function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/(.)\1{2,}/g, "$1$1") // "matiiii" -> "matii"
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const PATTERNS: RegExp[] = [
  // Bunuh diri / ingin mati
  /\bbunuh diri/,
  /\bsuicid/,
  /\bkill (my ?self|me)\b/,
  /\b(pengen|pengin|pingin|ingin|mau|pengen banget|pgn|pengen bgt) (aja )?(mati|meninggal|ilang selamanya|menghilang selamanya)\b/,
  /\b(lebih baik|mending|better) (aku |gue |gw |saya )?(mati|nggak ada|gak ada|tidak ada)\b/,
  /\b(aku|gue|gw|saya) (pengen|ingin|mau|lebih baik|mending) (mati|hilang|nggak ada|gak ada)/,
  /\b(ga|gak|nggak|tidak|tak|males|capek|lelah|udah nggak|udah gak|udah ga) (mau|ingin|pengen|kuat|sanggup)? ?(hidup|lanjut hidup)\b/,
  /\b(akhiri|akhirin|ngakhirin|mengakhiri|selesaikan|nyelesaiin) (hidup|nyawa)/,
  /\bhabisi nyawa/,
  /\b(gantung diri|gantungin diri|lompat dari (gedung|jembatan|atap|lantai)|loncat dari (gedung|jembatan|atap|lantai))\b/,
  /\boverdosis?\b|\bod obat\b|\bminum (semua )?obat (banyak|sekaligus)/,
  /\bhidup(ku)? (nggak|gak|ga|tidak) (ada )?(artinya|berarti|guna|gunanya)\b/,
  /\bnggak ada (gunanya|alasan) (aku )?(hidup|lanjut)/,
  /\b(dunia|semua orang) (lebih baik|akan lebih baik) tanpa (aku|gue|gw|saya)\b/,
  // Menyakiti diri
  /\bself ?harm\b|\bselfharm\b/,
  /\b(nyakitin|menyakiti|melukai|nglukain|nyayat|menyayat|ngiris|mengiris|silet|nyilet) (diri|tangan|lengan|pergelangan|nadi)/,
  /\b(nyakitin|menyakiti|melukai) diri (sendiri)?\b/,
  /\b(pengen|ingin|mau) (nyakitin|melukai|nyayat|ngiris) /,
  // Kekerasan terhadap orang lain
  /\b(pengen|ingin|mau|bakal|akan|aku akan|gue bakal) (bunuh|ngebunuh|membunuh|habisin|menghabisi) (dia|mereka|orang|dia semua|(?:mantan|bapak|ayah|ibu|ortu|bos|teman|temen|guru|dosen)\b)/,
  /\b(membunuh|ngebunuh) (orang|dia|mereka)\b/,
  /\bmau (nusuk|menusuk|nembak|menembak|ngebom|meledakkan)/,
];

export function detectCrisis(text: string): boolean {
  const t = normalize(text);
  if (!t) return false;
  return PATTERNS.some((re) => re.test(t));
}
