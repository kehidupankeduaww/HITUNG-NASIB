export interface WetonCalculation {
  dino: string;
  pasaran: string;
  fullName: string;
  neptuDino: number;
  neptuPasaran: number;
  totalNeptu: number;
  watak: string;
  description: string;
  arahRezeki: string;
  hariBaik: string;
  hariNaas: string;
}

const DINO_LIST = [
  { name: 'Minggu', neptu: 5 },
  { name: 'Senin', neptu: 4 },
  { name: 'Selasa', neptu: 3 },
  { name: 'Rabu', neptu: 7 },
  { name: 'Kamis', neptu: 8 },
  { name: 'Jumat', neptu: 6 },
  { name: 'Sabtu', neptu: 9 },
];

const PASARAN_LIST = [
  { name: 'Legi', neptu: 5 },
  { name: 'Pahing', neptu: 9 },
  { name: 'Pon', neptu: 7 },
  { name: 'Wage', neptu: 4 },
  { name: 'Kliwon', neptu: 8 },
];

// Watak based on Total Neptu according to Primbon Jawa
const WATAK_PRIMBON: Record<number, { watak: string; desc: string; arah: string }> = {
  7: {
    watak: 'Pendito Kang Lelaku',
    desc: 'Gemar bepergian jauh, suka bertualang dan mencari pengalaman baru. Bicara apa adanya, cerdas, namun terkadang kurang sabaran.',
    arah: 'Utara & Timur',
  },
  8: {
    watak: 'Lakuning Geni',
    desc: 'Memiliki semangat membara, pantang mundur, dan teguh pada prinsip. Mudah tersulut emosi namun cepat memaafkan dan dermawan.',
    arah: 'Selatan & Barat',
  },
  9: {
    watak: 'Lakuning Angin',
    desc: 'Lincah, fleksibel, mudah bergaul dan disukai banyak orang. Pikiran cepat tanggap, pandai meredam perselisihan.',
    arah: 'Timur & Selatan',
  },
  10: {
    watak: 'Pendito Mbangun Deso',
    desc: 'Suka menolong tanpa pamrih, gemar membangun kebaikan di lingkungan. Berjiwa sosial tinggi, disegani kawan maupun lawan.',
    arah: 'Barat & Utara',
  },
  11: {
    watak: 'Lakuning Bintang',
    desc: 'Memiliki aura karismatik, pendiam namun tajam pikirannya. Menjadi tempat bersandar bagi orang lain dalam mencari solusi.',
    arah: 'Utara & Timur',
  },
  12: {
    watak: 'Lakuning Kembang',
    desc: 'Suka kedamaian, berhati lembut, menyenangkan hati orang di sekitarnya. Gemar memperindah lingkungan dan setia kawan.',
    arah: 'Timur & Selatan',
  },
  13: {
    watak: 'Lakuning Lintang',
    desc: 'Berbakat memimpin secara tersembunyi, mandiri, tidak suka bergantung pada orang lain. Memiliki tekad baja dalam meraih cita-cita.',
    arah: 'Selatan & Barat',
  },
  14: {
    watak: 'Lakuning Rembulan',
    desc: 'Mampu menjadi penerang di saat gulita, teduh, bijaksana, dan tutur katanya menyejukkan hati. Sangat dipercaya memegang rahasia.',
    arah: 'Utara & Barat',
  },
  15: {
    watak: 'Lakuning Srengenge',
    desc: 'Bagaikan matahari yang menghidupi dan berwibawa tinggi. Berjiwa pemimpin sejati, penuh percaya diri, dan membawa rezeki bagi keluarga.',
    arah: 'Timur & Utara',
  },
  16: {
    watak: 'Lakuning Bumi',
    desc: 'Sabar, penyayang, kokoh, dan berlapang dada. Siap menampung keluh kesah dan selalu mendahulukan kepentingan bersama.',
    arah: 'Selatan & Timur',
  },
  17: {
    watak: 'Lakuning Gunung',
    desc: 'Tinggi cita-citanya, tenang dari luar namun menyimpan kekuatan besar. Berwawasan luas dan disegani dalam pergaulan.',
    arah: 'Barat & Selatan',
  },
  18: {
    watak: 'Lakuning Paripurna',
    desc: 'Neptu tertinggi yang melambangkan kematangan jiwa. Penuh wibawa, disegani, teguh dalam pendirian, dan memiliki insting tajam.',
    arah: 'Segala Penjuru (Pusat Kejayaan)',
  },
};

/**
 * Calculates Javanese Weton (Dino + Pasaran + Neptu) from Gregorian Date
 */
export function calculateWeton(year: number, month = 6, day = 15): WetonCalculation {
  // Ensure valid date
  const safeMonth = Math.max(1, Math.min(12, month));
  const safeDay = Math.max(1, Math.min(31, day));
  const targetDate = new Date(year, safeMonth - 1, safeDay);

  // Day of week (0 = Sunday, 1 = Monday, ...)
  const dayIndex = targetDate.getDay();
  const dino = DINO_LIST[dayIndex];

  // Julian Day Number for accurate Pasaran calculation
  // Reference epoch: 1 January 1900 was Monday Pahing (Pasaran Pahing = 1)
  const refDate = new Date(1900, 0, 1);
  const diffTime = targetDate.getTime() - refDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  // 1 Jan 1900 was Pahing (index 1 in [Legi, Pahing, Pon, Wage, Kliwon])
  const pasaranIndex = ((1 + diffDays) % 5 + 5) % 5;
  const pasaran = PASARAN_LIST[pasaranIndex];

  const totalNeptu = dino.neptu + pasaran.neptu;
  const watakData = WATAK_PRIMBON[totalNeptu] || {
    watak: 'Lakuning Rembulan & Bumi',
    desc: 'Berjiwa sabar, ulet, dan memiliki ketenangan batin yang tinggi.',
    arah: 'Timur & Utara',
  };

  // Generate Hari Baik & Hari Naas based on Pasaran
  const hariBaikMap: Record<string, string> = {
    Legi: 'Kamis Pahing, Jumat Kliwon, dan Rabu Legi',
    Pahing: 'Senin Pon, Selasa Wage, dan Kamis Kliwon',
    Pon: 'Minggu Legi, Rabu Pon, dan Jumat Pahing',
    Wage: 'Sabtu Kliwon, Senin Legi, dan Kamis Wage',
    Kliwon: 'Jumat Legi, Selasa Kliwon, dan Minggu Pahing',
  };

  const hariNaasMap: Record<string, string> = {
    Legi: 'Selasa Pon dan Sabtu Wage (Waspada bepergian jauh)',
    Pahing: 'Minggu Wage dan Rabu Kliwon (Hindari spekulasi finansial)',
    Pon: 'Kamis Wage dan Sabtu Legi (Jaga emosi dan ucapan)',
    Wage: 'Jumat Pahing dan Senin Kliwon (Perbanyak doa tolak bala)',
    Kliwon: 'Rabu Wage dan Senin Pahing (Jaga kondisi kesehatan)',
  };

  return {
    dino: dino.name,
    pasaran: pasaran.name,
    fullName: `${dino.name} ${pasaran.name}`,
    neptuDino: dino.neptu,
    neptuPasaran: pasaran.neptu,
    totalNeptu,
    watak: watakData.watak,
    description: watakData.desc,
    arahRezeki: watakData.arah,
    hariBaik: hariBaikMap[pasaran.name] || 'Senin Legi dan Kamis Pahing',
    hariNaas: hariNaasMap[pasaran.name] || 'Waspada di hari pasaran yang berseberangan',
  };
}
