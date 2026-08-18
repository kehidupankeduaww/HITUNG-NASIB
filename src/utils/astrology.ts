import { AstrologicalProfile } from '../types';
import { calculateWeton } from './weton';

// Chinese Zodiac Reference
const SHIO_DATA = [
  { name: 'Tikus', chinese: '鼠 (Shǔ)', branch: 'Zi', traits: ['Cerdas', 'Gesit', 'Hemat', 'Penuh Akal', 'Peka Peluang'] },
  { name: 'Kerbau', chinese: '牛 (Niú)', branch: 'Chou', traits: ['Ulet', 'Sabar', 'Pekerja Keras', 'Jujur', 'Bisa Diandalkan'] },
  { name: 'Macan', chinese: '虎 (Hǔ)', branch: 'Yin', traits: ['Pemberani', 'Berjiwa Pemimpin', 'Percaya Diri', 'Kharismatik', 'Tegas'] },
  { name: 'Kelinci', chinese: '兔 (Tù)', branch: 'Mao', traits: ['Lembut', 'Bijaksana', 'Cermat', 'Suka Damai', 'Diplomatis'] },
  { name: 'Naga', chinese: '龙 (Lóng)', branch: 'Chen', traits: ['Megah', 'Visioner', 'Berwibawa', 'Dinamis', 'Beruntung'] },
  { name: 'Ular', chinese: '蛇 (Shé)', branch: 'Si', traits: ['Intuitif', 'Misterius', 'Filosofis', 'Tajam Berpikir', 'Elegan'] },
  { name: 'Kuda', chinese: '马 (Mǎ)', branch: 'Wu', traits: ['Energik', 'Bebas', 'Antusias', 'Suka Berkelana', 'Pantang Menyerah'] },
  { name: 'Kambing', chinese: '羊 (Yáng)', branch: 'Wei', traits: ['Artistik', 'Penuh Kasih', 'Lemah Lembut', 'Tenang', 'Setia'] },
  { name: 'Monyet', chinese: '猴 (Hóu)', branch: 'Shen', traits: ['Cerdik', 'Humoris', 'Cepat Belajar', 'Kreatif', 'Serba Bisa'] },
  { name: 'Ayam', chinese: '鸡 (Jī)', branch: 'You', traits: ['Disiplin', 'Teliti', 'Percaya Diri', 'Suka Kerapihan', 'Tulus'] },
  { name: 'Anjing', chinese: '狗 (Gǒu)', branch: 'Xu', traits: ['Setia', 'Ksatria', 'Jujur', 'Pelindung', 'Dapat Dipercaya'] },
  { name: 'Babi', chinese: '猪 (Zhū)', branch: 'Hai', traits: ['Dermawan', 'Tulus', 'Ramah', 'Suka Kedamaian', 'Makmur'] },
];

// 5 Elements based on the last digit of the Lunar/Solar year
const ELEMENTS_DATA = [
  { element: 'Logam', chinese: '金 (Jīn)', yinYang: 'Yang' as const, colors: ['Putih', 'Emas', 'Perak', 'Abu-abu'], directions: ['Barat', 'Barat Laut'] }, // 0
  { element: 'Logam', chinese: '金 (Jīn)', yinYang: 'Yin' as const, colors: ['Putih', 'Krem', 'Silver'], directions: ['Barat', 'Barat Laut'] }, // 1
  { element: 'Air', chinese: '水 (Shuǐ)', yinYang: 'Yang' as const, colors: ['Hitam', 'Biru Tua', 'Navy'], directions: ['Utara'] }, // 2
  { element: 'Air', chinese: '水 (Shuǐ)', yinYang: 'Yin' as const, colors: ['Biru Muda', 'Aquamarine', 'Hitam'], directions: ['Utara'] }, // 3
  { element: 'Kayu', chinese: '木 (Mù)', yinYang: 'Yang' as const, colors: ['Hijau Zamrud', 'Hijau Tua', 'Cokelat'], directions: ['Timur', 'Tenggara'] }, // 4
  { element: 'Kayu', chinese: '木 (Mù)', yinYang: 'Yin' as const, colors: ['Hijau Muda', 'Tosca', 'Kayu Alami'], directions: ['Timur', 'Tenggara'] }, // 5
  { element: 'Api', chinese: '火 (Huǒ)', yinYang: 'Yang' as const, colors: ['Merah Menyala', 'Oranye', 'Ungu Tua'], directions: ['Selatan'] }, // 6
  { element: 'Api', chinese: '火 (Huǒ)', yinYang: 'Yin' as const, colors: ['Merah Muda', 'Peach', 'Rose Gold'], directions: ['Selatan'] }, // 7
  { element: 'Tanah', chinese: '土 (Tǔ)', yinYang: 'Yang' as const, colors: ['Kuning Tua', 'Cokelat Tanah', 'Khaki'], directions: ['Pusat', 'Barat Daya', 'Timur Laut'] }, // 8
  { element: 'Tanah', chinese: '土 (Tǔ)', yinYang: 'Yin' as const, colors: ['Kuning Muda', 'Beige', 'Moka'], directions: ['Pusat', 'Barat Daya', 'Timur Laut'] }, // 9
];

// Compatibility (Liu He & San He) and Clashes (Liu Chong)
const SHIO_RELATIONS: Record<string, { compatible: string[]; clash: string[] }> = {
  Tikus: { compatible: ['Kerbau', 'Naga', 'Monyet'], clash: ['Kuda', 'Kambing', 'Kelinci'] },
  Kerbau: { compatible: ['Tikus', 'Ular', 'Ayam'], clash: ['Kambing', 'Kuda', 'Anjing'] },
  Macan: { compatible: ['Babi', 'Kuda', 'Anjing'], clash: ['Monyet', 'Ular'] },
  Kelinci: { compatible: ['Anjing', 'Kambing', 'Babi'], clash: ['Ayam', 'Tikus', 'Naga'] },
  Naga: { compatible: ['Ayam', 'Tikus', 'Monyet'], clash: ['Anjing', 'Kelinci', 'Naga'] },
  Ular: { compatible: ['Monyet', 'Kerbau', 'Ayam'], clash: ['Babi', 'Macan'] },
  Kuda: { compatible: ['Kambing', 'Macan', 'Anjing'], clash: ['Tikus', 'Kerbau', 'Kuda'] },
  Kambing: { compatible: ['Kuda', 'Kelinci', 'Babi'], clash: ['Kerbau', 'Tikus'] },
  Monyet: { compatible: ['Ular', 'Tikus', 'Naga'], clash: ['Macan', 'Babi'] },
  Ayam: { compatible: ['Naga', 'Kerbau', 'Ular'], clash: ['Kelinci', 'Ayam', 'Anjing'] },
  Anjing: { compatible: ['Kelinci', 'Macan', 'Kuda'], clash: ['Naga', 'Kerbau', 'Kambing'] },
  Babi: { compatible: ['Macan', 'Kelinci', 'Kambing'], clash: ['Ular', 'Monyet', 'Babi'] },
};

export function calculateAstrology(
  birthYear: number,
  birthMonth = 6,
  birthDay = 15
): AstrologicalProfile {
  const currentYear = new Date().getFullYear();
  const calculatedAge = currentYear - birthYear;
  const chineseAge = calculatedAge + 1; // Xu Sui (Traditional Chinese age)

  // Shio calculation: Base year 1900 is Rat (Tikus)
  const shioIndex = ((birthYear - 1900) % 12 + 12) % 12;
  const shioInfo = SHIO_DATA[shioIndex];

  // Element calculation: based on last digit of year
  const elementIndex = ((birthYear % 10) + 10) % 10;
  const elementInfo = ELEMENTS_DATA[elementIndex];

  // Lucky numbers generation based on shio & element
  const baseNumbers = [1, 2, 3, 6, 8, 9];
  const luckyNumbers = [
    (shioIndex * 2 + 3) % 9 + 1,
    (birthYear % 9) + 1,
    (shioIndex + elementIndex + 1) % 9 + 1,
  ].filter((v, i, a) => a.indexOf(v) === i);

  const relations = SHIO_RELATIONS[shioInfo.name] || { compatible: ['Naga', 'Monyet'], clash: ['Kuda'] };

  // Current year Ciong calculation (2026 is Year of Kuda / Horse)
  let ciongStatus: AstrologicalProfile['ciongStatus'] = 'Harmonis (Aman)';
  let ciongDescription = '';
  let ciongMitigationTips: string[] = [];

  // Determine Ciong relation to Horse (Wu) / current energetic cycle
  if (shioInfo.name === 'Tikus') {
    ciongStatus = 'Ciong Berat (Direct Clash)';
    ciongDescription = 'Shio Anda berhadapan langsung (Chong / Bentrok Utama) dengan penguasa energi tahun ini. Potensi gejolak pada emosi, kestabilan finansial, atau perubahan mendadak dalam karir.';
    ciongMitigationTips = [
      'Lakukan ritual Fang Sheng (melepas burung/ikan/kura-kura ke alam bebas) untuk menebar kebajikan.',
      'Hindari renovasi atau duduk menghadap arah Selatan secara langsung saat bekerja.',
      'Kenakan batu giok (Jade) atau aksesoris bernuansa elemen ' + elementInfo.colors[0] + ' sebagai penyeimbang chi.',
      'Rutin bersedekah dan berdonasi darah/sosial untuk membuang hawa ciong (buang sial).',
    ];
  } else if (shioInfo.name === 'Kuda' || shioInfo.name === 'Kerbau' || shioInfo.name === 'Kelinci') {
    ciongStatus = 'Ciong Ringan (Indirect)';
    ciongDescription = 'Mengalami pengaruh ciong sampingan (Xing / Po / Hai). Cenderung mudah salah paham dalam komunikasi, waspada terhadap dokumen hukum, dan jaga kesehatan pencernaan/jantung.';
    ciongMitigationTips = [
      'Perbanyak berpikir jernih dan hindari mengambil keputusan besar saat emosi bergejolak.',
      'Sediakan garam kasar atau air suci pembersih di sudut ruangan untuk menyerap energi negatif.',
      'Gunakan pakaian bernuansa warna penyeimbang: ' + elementInfo.colors.join(', ') + '.',
      'Jaga tutur kata dan pererat silaturahmi dengan keluarga.',
    ];
  } else if (shioInfo.name === 'Macan' || shioInfo.name === 'Anjing' || shioInfo.name === 'Kambing') {
    ciongStatus = 'Sangat Beruntung';
    ciongDescription = 'Shio Anda berada dalam segitiga keharmonisan agung (San He / Liu He). Peluang emas terbuka lebar di bidang usaha, promosi karir, serta kedamaian dalam hubungan asmara.';
    ciongMitigationTips = [
      'Maksimalkan momentum untuk memulai proyek baru atau membuka usaha.',
      'Tetap rendah hati dan rajin berbagi rezeki agar berkah semakin berlipat.',
      'Manfaatkan arah keberuntungan (' + elementInfo.directions.join(', ') + ') untuk negosiasi penting.',
    ];
  } else {
    ciongStatus = 'Harmonis (Aman)';
    ciongDescription = 'Energi kehidupan Anda cenderung stabil dan tenang. Tidak ada benturan besar, langkah Anda diberkahi selama menjaga ketekunan dan budi pekerti luhur.';
    ciongMitigationTips = [
      'Pertahankan ritme kerja dan pola hidup sehat secara konsisten.',
      'Perbanyak doa dan meditasi ketenangan batin.',
      'Bina hubungan baik dengan rekan kerja dan kerabat dekat.',
    ];
  }

  // Calculate Weton Jawa
  const weton = calculateWeton(birthYear, birthMonth, birthDay);

  return {
    calculatedAge,
    chineseAge,
    shio: shioInfo.name,
    shioChinese: shioInfo.chinese,
    element: elementInfo.element,
    elementChinese: elementInfo.chinese,
    yinYang: elementInfo.yinYang,
    shioTraits: shioInfo.traits,
    luckyNumbers,
    luckyColors: elementInfo.colors,
    luckyDirections: elementInfo.directions,
    compatibleShio: relations.compatible,
    clashShio: relations.clash,
    ciongStatus,
    ciongDescription,
    ciongMitigationTips,
    wetonDino: weton.dino,
    wetonPasaran: weton.pasaran,
    wetonFullName: weton.fullName,
    neptuDino: weton.neptuDino,
    neptuPasaran: weton.neptuPasaran,
    totalNeptu: weton.totalNeptu,
    wetonWatak: weton.watak,
    wetonDescription: weton.description,
    wetonArahRezeki: weton.arahRezeki,
    wetonHariBaik: weton.hariBaik,
    wetonHariNaas: weton.hariNaas,
  };
}
