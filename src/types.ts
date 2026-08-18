export type FortuneTier =
  | 'Shang Shang' // 大吉 - Rezeki Agung
  | 'Shang Ji'    // 上吉 - Berkah Unggul
  | 'Zhong Ji'    // 中吉 - Berkah Menengah
  | 'Zhong Ping'  // 中平 - Seimbang / Rata-rata
  | 'Xia Ping'    // 下平 - Waspada Sedang
  | 'Xia Xia';    // 下下 - Perlu Tolak Bala / Cobaan

export interface UserProfile {
  name: string;
  birthYear: number;
  birthMonth?: number; // 1-12
  birthDay?: number;   // 1-31
  gender?: 'L' | 'P';
  specificConcern?: string;
}

export interface AstrologicalProfile {
  calculatedAge: number;
  chineseAge: number;
  shio: string;
  shioChinese: string;
  element: string;
  elementChinese: string;
  yinYang: 'Yin' | 'Yang';
  shioTraits: string[];
  luckyNumbers: number[];
  luckyColors: string[];
  luckyDirections: string[];
  compatibleShio: string[];
  clashShio: string[];
  // Ciong Details
  ciongStatus: 'Ciong Berat (Direct Clash)' | 'Ciong Ringan (Indirect)' | 'Harmonis (Aman)' | 'Sangat Beruntung';
  ciongDescription: string;
  ciongMitigationTips: string[];
  // Weton Jawa Details
  wetonDino: string;
  wetonPasaran: string;
  wetonFullName: string;
  neptuDino: number;
  neptuPasaran: number;
  totalNeptu: number;
  wetonWatak: string;
  wetonDescription: string;
  wetonArahRezeki: string;
  wetonHariBaik: string;
  wetonHariNaas: string;
}

export interface CiamSiStick {
  id: number;
  title: string;
  chineseTitle: string;
  poemChinese: string[];
  poemIndonesian: string[];
  tier: FortuneTier;
  tierChinese: string;
  summary: string;
  generalMeaning: string;
  careerAdvice: string;
  wealthAdvice: string;
  loveAdvice: string;
  healthAdvice: string;
  ancientWisdom: string;
}

export interface JiaobeiResult {
  state: 'sheng_bei' | 'xiao_bei' | 'yin_bei';
  title: string;
  chineseTitle: string;
  meaning: string;
  description: string;
  isApproved: boolean;
}

export interface FortuneInterpretation {
  openingGreeting: string;
  generalReading: string;
  careerBusiness: string;
  wealthFinance: string;
  romanceFamily: string;
  healthWellness: string;
  ciongMitigation: string;
  wetonWisdom: string;
  auspiciousMantra: string;
}

export interface FortuneRecord {
  id: string;
  timestamp: number;
  userProfile: UserProfile;
  astrology: AstrologicalProfile;
  stick: CiamSiStick;
  jiaobei?: JiaobeiResult;
  aiReading?: FortuneInterpretation;
}
