# PlagCheck - Plagiarism & AI Content Detector

Aplikasi web untuk mendeteksi plagiarisme dan konten AI, mirip dengan Drilbit/Turnitin.

## Fitur

- **Cek Plagiarisme**: Analisis teks menggunakan n-gram analysis, Jaccard similarity, dan cosine similarity
- **Deteksi AI**: Menggunakan analisis perplexity, burstiness, vocabulary richness, dan sentence uniformity
- **Laporan Detail**: Skor per-kalimat, sumber yang cocok, dan metrik detail
- **Upload File**: Dukungan upload file .txt
- **UI Modern**: Tampilan bersih dan profesional dengan score rings dan detail analysis

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Analysis Engine**: Custom NLP algorithms (n-gram, cosine similarity, statistical analysis)

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

## Cara Penggunaan

1. Paste atau ketik teks yang ingin dianalisis di kolom input
2. Atau upload file .txt menggunakan tombol "Upload .txt"
3. Klik "Analyze Text"
4. Lihat hasil analisis di tab Overview, Plagiarism Details, dan AI Detection Details

## Algoritma

### Plagiarism Detection
- **N-gram Analysis**: Membandingkan sequence kata (trigrams) dengan database sumber
- **Cosine Similarity**: Mengukur kesamaan vektor frekuensi kata
- **Jaccard Similarity**: Mengukur overlap antara set n-gram

### AI Detection
- **Perplexity**: Mengukur prediktabilitas teks
- **Burstiness**: Menganalisis variasi panjang kalimat
- **Vocabulary Richness**: Menganalisis keragaman kata
- **Sentence Uniformity**: Mendeteksi pola kalimat yang seragam
- **Repetitive Patterns**: Mendeteksi frasa transisi umum AI

## Catatan

Aplikasi ini menggunakan algoritma analisis lokal dan database sumber terbatas. Untuk deteksi plagiarisme yang lebih akurat, disarankan untuk menggunakan layanan profesional seperti Turnitin atau Drilbit yang memiliki database yang lebih luas.
