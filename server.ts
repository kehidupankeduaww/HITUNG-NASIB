import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini Client
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", aiConfigured: !!apiKey });
  });

  // AI Fortune Interpretation Endpoint
  app.post("/api/fortune/interpret", async (req, res) => {
    try {
      const {
        name,
        birthYear,
        calculatedAge,
        shio,
        element,
        weton,
        neptu,
        stickNumber,
        stickTitle,
        stickPoem,
        stickTier,
        specificConcern,
      } = req.body;

      if (!name || !birthYear || !stickNumber) {
        return res.status(400).json({ error: "Data nama, tahun lahir, dan nomor ciam si wajib diisi." });
      }

      if (!ai) {
        // Fallback response if no API key
        return res.json({
          interpretation: {
            openingGreeting: `Salam kebajikan dan berkah agung untuk Saudara/i ${name}. Di usia ke-${calculatedAge} tahun ini (${shio} ${element}, Weton ${weton} Neptu ${neptu}), Anda menarik Batang Ciam Si No. ${stickNumber} (${stickTier}).`,
            generalReading: `Bait syair '${stickTitle}' menandakan arus energi kehidupan Anda berada dalam siklus pembaharuan. Segala ikhtiar yang dijalankan dengan ketulusan dan ketenangan hati akan membuahkan berkah bertahap.`,
            careerBusiness: `Dalam karir dan perniagaan, hindari spekulasi terburu-buru. Kerja sama dengan rekan yang memiliki energi selaras akan membuka pintu rezeki baru.`,
            wealthFinance: `Keuangan cenderung stabil namun perlu cermat mengelola pengeluaran tak terduga. Bersedekah akan melipatgandakan tolak bala.`,
            romanceFamily: `Harmoni keluarga dan asmara membutuhkan komunikasi yang hangat. Singkirkan ego demi keharmonisan bersama.`,
            healthWellness: `Jaga keseimbangan istirahat dan pola makan. Hindari beban pikiran berlebih di malam hari.`,
            ciongMitigation: `Untuk menolak bala dan menetralisir ciong di tahun ini: perbanyak berbuat kebajikan (Fang Sheng / sedekah), kenakan warna keberuntungan Anda, dan jaga tutur kata.`,
            wetonWisdom: `Sebagai pemilik Weton ${weton} dengan Neptu ${neptu}, kekuatan batin Anda terletak pada kesabaran dan tekad baja. Tetaplah rendah hati saat di atas.`,
            auspiciousMantra: `Semoga langit memberkahi setiap langkah, dijauhkan dari marabahaya, dan didekatkan pada kemakmuran sejati.`,
          },
        });
      }

      const prompt = `Anda adalah seorang Suhu / Tetua Spiritual Klenteng dan Ahli Primbon Jawa Kuno (Suhu Xiang & Ki Danu Waskita).
Berikanlah wejangan dan ramalan mendalam, bijak, hangat, bernuansa mistik Nusantara-Tionghoa (fusion Ciam Si Klenteng & Primbon Jawa) untuk pemohon berikut:

DATA PEMOHON:
- Nama Asli: ${name}
- Tahun Lahir: ${birthYear} (Usia saat ini: ${calculatedAge} tahun)
- Shio & Unsur: Shio ${shio} (Elemen ${element})
- Weton Jawa: ${weton} (Jumlah Neptu: ${neptu})
- Batang Ciam Si yang Ditarik: Nomor ${stickNumber} - "${stickTitle}" (${stickTier})
- Syair Kuno:
"${stickPoem}"
- Pertanyaan / Fokus Khusus: ${specificConcern || "Peruntungan Umum, Rezeki, Karir, Jodoh, dan Kesehatan"}

INSTRUKSI:
Buatlah interpretasi yang sangat personal, menyentuh hati, puitis, dan mendalam dalam format JSON yang valid.
Gunakan Bahasa Indonesia yang elegan, berwibawa, penuh doa restu dan nasehat hidup.

Format JSON yang HARUS dikembalikan:
{
  "openingGreeting": "Sapaan pembuka agung dengan menyebut nama, usia, shio, dan weton secara puitis",
  "generalReading": "Tafsir utama makna bait Ciam Si dikaitkan dengan fase hidup saat ini di usia ${calculatedAge} tahun",
  "careerBusiness": "Panduan mendalam urusan karir, usaha, bisnis, dan kepemimpinan",
  "wealthFinance": "Ramalan rezeki, aliran uang, peluang investasi, dan keberuntungan",
  "romanceFamily": "Ramalan jodoh/asmara, keharmonisan rumah tangga, dan relasi",
  "healthWellness": "Wejangan kesehatan fisik, kestabilan emosi, dan energi chi",
  "ciongMitigation": "Analisis ciong (pantangan/waspada) dan ritual tolak bala (sedekah/ruwatan/warna keberuntungan)",
  "wetonWisdom": "Petuah khusus berdasarkan watak weton ${weton} dan neptu ${neptu}",
  "auspiciousMantra": "Kalimat petuah / doa berkah penutup penyejuk jiwa"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "";
      let parsed = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        // Extract JSON if wrapped in markdown code blocks
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        }
      }

      if (parsed) {
        return res.json({ interpretation: parsed });
      }

      return res.json({
        interpretation: {
          openingGreeting: `Salam berkah kebajikan untuk ${name} (${shio}, Weton ${weton}).`,
          generalReading: text || `Bait Ciam Si No. ${stickNumber} membawa pertanda baik bagi perjalanan hidup Anda.`,
          careerBusiness: `Teruslah berusaha dengan tekun dan jaga integritas.`,
          wealthFinance: `Rezeki akan mengalir seiring ketulusan niat Anda.`,
          romanceFamily: `Jaga kehangatan hati dalam membina hubungan.`,
          healthWellness: `Istirahat cukup dan jaga ketenangan pikiran.`,
          ciongMitigation: `Perbanyak amal dan kebajikan untuk menepis energi buruk.`,
          wetonWisdom: `Watak luhur weton Anda adalah kunci keberhasilan.`,
          auspiciousMantra: `Berkah melimpah, panjang umur, dan sentosa selalu.`,
        },
      });
    } catch (err: any) {
      console.error("Error generating fortune interpretation:", err);
      res.status(500).json({ error: "Gagal menafsirkan ramalan: " + (err.message || "Internal server error") });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Ciam Si 3D running on http://localhost:${PORT}`);
  });
}

startServer();
