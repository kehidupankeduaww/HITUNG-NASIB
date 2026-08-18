import React, { useState } from 'react';
import { AstrologicalProfile, CiamSiStick, FortuneInterpretation, JiaobeiResult, UserProfile } from '../types';
import {
  Sparkles,
  Award,
  Flame,
  ShieldAlert,
  Heart,
  Briefcase,
  Coins,
  Activity,
  Compass,
  CheckCircle2,
  Copy,
  Download,
  Share2,
  Scroll,
  BookOpen,
  ChevronRight,
  RefreshCw,
  Star,
} from 'lucide-react';
import { TalismanCard } from './TalismanCard';

interface FortuneResultViewProps {
  userProfile: UserProfile;
  astrology: AstrologicalProfile;
  stick: CiamSiStick;
  jiaobei?: JiaobeiResult;
  aiReading?: FortuneInterpretation | null;
  isLoadingAI?: boolean;
  onReset: () => void;
}

export const FortuneResultView: React.FC<FortuneResultViewProps> = ({
  userProfile,
  astrology,
  stick,
  jiaobei,
  aiReading,
  isLoadingAI,
  onReset,
}) => {
  const [activeTab, setActiveTab] = useState<'ciamsi' | 'shio' | 'ciong' | 'weton' | 'talisman'>('ciamsi');
  const [copied, setCopied] = useState(false);

  // Copy summary reading to clipboard
  const handleCopySummary = () => {
    const text = `🪷 HASIL RAMALAN CIAM SI & PRIMBON WETON 🪷
Nama: ${userProfile.name}
Usia: ${astrology.calculatedAge} Tahun (Xusui: ${astrology.chineseAge} Thn)
Shio: ${astrology.shio} (${astrology.element} ${astrology.yinYang})
Weton Jawa: ${astrology.wetonFullName} (Neptu ${astrology.totalNeptu})
Bilah Ciam Si: No. ${stick.id} - ${stick.title} [${stick.tier}]

Syair:
${stick.poemIndonesian.join('\n')}

Ramalan Ringkas:
- Status Ciong: ${astrology.ciongStatus}
- Watak Weton: ${astrology.wetonWatak}
- Arah Rezeki: ${astrology.wetonArahRezeki}
- Wejangan: ${aiReading?.auspiciousMantra || stick.ancientWisdom}

Dihitung via Ciam Si 3D Klenteng & Primbon Jawa`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Shang Shang':
        return 'bg-amber-500/20 text-amber-300 border-amber-400';
      case 'Shang Ji':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-400';
      case 'Zhong Ji':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-400';
      case 'Zhong Ping':
        return 'bg-blue-500/20 text-blue-300 border-blue-400';
      case 'Xia Ping':
        return 'bg-orange-500/20 text-orange-300 border-orange-400';
      case 'Xia Xia':
        return 'bg-red-500/20 text-red-300 border-red-400';
      default:
        return 'bg-amber-500/20 text-amber-300 border-amber-400';
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fadeIn" id="fortune-result-container">
      {/* Top Banner: Overview Card */}
      <div className="relative rounded-3xl bg-gradient-to-r from-red-950 via-stone-900 to-amber-950 p-6 sm:p-8 border border-amber-500/40 shadow-2xl shadow-red-950/50 overflow-hidden text-stone-100">
        {/* Oriental watermark & corner ornaments */}
        <div className="absolute top-0 right-0 p-8 opacity-5 text-amber-300 text-9xl font-serif select-none pointer-events-none">
          吉
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-red-900/80 border border-amber-500/40 text-amber-200 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Wahyu Ramalan Terbuka
              </span>
              {jiaobei && (
                <span className="px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {jiaobei.title.split(' ')[0]} Direstui
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-amber-300">
              {userProfile.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs sm:text-sm text-stone-300">
              <span className="flex items-center gap-1">
                🎂 Tebak Usia: <strong className="text-amber-200">{astrology.calculatedAge} Tahun</strong> (Imlek: {astrology.chineseAge} Thn)
              </span>
              <span className="hidden sm:inline text-stone-600">•</span>
              <span className="flex items-center gap-1">
                🐉 Shio: <strong className="text-amber-200">{astrology.shio}</strong> ({astrology.element} {astrology.yinYang})
              </span>
              <span className="hidden sm:inline text-stone-600">•</span>
              <span className="flex items-center gap-1">
                🎋 Weton: <strong className="text-amber-200">{astrology.wetonFullName}</strong> (Neptu {astrology.totalNeptu})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
            <button
              onClick={handleCopySummary}
              className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 active:scale-95 text-stone-200 text-xs sm:text-sm font-semibold border border-stone-600 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{copied ? 'Tersalin!' : 'Salin Ringkasan'}</span>
            </button>
            <button
              onClick={onReset}
              className="px-4 py-2.5 rounded-xl bg-red-800 hover:bg-red-700 active:scale-95 text-amber-100 text-xs sm:text-sm font-semibold border border-amber-500/40 flex items-center gap-1.5 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Kocok Lagi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tab Bar */}
      <div className="flex overflow-x-auto no-scrollbar gap-2 p-1.5 rounded-2xl bg-stone-900/90 border border-stone-800 backdrop-blur">
        <button
          onClick={() => setActiveTab('ciamsi')}
          className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'ciamsi'
              ? 'bg-gradient-to-r from-red-700 to-amber-700 text-amber-100 shadow-lg border border-amber-400/40'
              : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
          }`}
        >
          <Scroll className="w-4 h-4" />
          <span>Bilah Ciam Si</span>
        </button>

        <button
          onClick={() => setActiveTab('shio')}
          className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'shio'
              ? 'bg-gradient-to-r from-red-700 to-amber-700 text-amber-100 shadow-lg border border-amber-400/40'
              : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Shio & Unsur</span>
        </button>

        <button
          onClick={() => setActiveTab('ciong')}
          className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'ciong'
              ? 'bg-gradient-to-r from-red-700 to-amber-700 text-amber-100 shadow-lg border border-amber-400/40'
              : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Ciong & Tolak Bala</span>
        </button>

        <button
          onClick={() => setActiveTab('weton')}
          className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'weton'
              ? 'bg-gradient-to-r from-red-700 to-amber-700 text-amber-100 shadow-lg border border-amber-400/40'
              : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Weton Jawa & Neptu</span>
        </button>

        <button
          onClick={() => setActiveTab('talisman')}
          className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'talisman'
              ? 'bg-gradient-to-r from-red-700 to-amber-700 text-amber-100 shadow-lg border border-amber-400/40'
              : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Jimat Keberuntungan</span>
        </button>
      </div>

      {/* TAB CONTENT 1: CIAM SI & AI READING */}
      {activeTab === 'ciamsi' && (
        <div className="space-y-6">
          {/* Ciam Si Poem Card */}
          <div className="rounded-3xl bg-stone-900/90 border border-amber-500/30 p-6 sm:p-8 shadow-xl text-stone-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-5 mb-6">
              <div>
                <span className="text-xs text-amber-400 font-bold uppercase tracking-widest block mb-1">
                  Bilah Pusaka No. {stick.id}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-amber-200">
                  {stick.title}
                </h2>
                <p className="text-stone-400 text-sm italic mt-0.5">{stick.chineseTitle}</p>
              </div>

              <div className={`px-4 py-2 rounded-2xl border font-bold text-sm sm:text-base flex items-center gap-2 self-start sm:self-auto ${getTierColor(stick.tier)}`}>
                <Star className="w-4 h-4 fill-current" />
                <span>{stick.tier} ({stick.tierChinese})</span>
              </div>
            </div>

            {/* Ancient Poem Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl bg-stone-950/70 border border-amber-500/20 mb-6">
              {/* Chinese Verse */}
              <div className="border-b md:border-b-0 md:border-r border-stone-800 pb-4 md:pb-0 md:pr-6 flex flex-col justify-center">
                <span className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-3">
                  Syair Kuno Hanzi (古诗)
                </span>
                <div className="space-y-2 text-center md:text-left">
                  {stick.poemChinese.map((line, idx) => (
                    <p key={idx} className="text-lg sm:text-xl font-serif text-amber-300 font-medium tracking-wide">
                      {line}
                    </p>
                  ))}
                </div>
              </div>

              {/* Indonesian Translation */}
              <div className="flex flex-col justify-center">
                <span className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-3">
                  Tafsir Makna Puisi
                </span>
                <div className="space-y-2 text-stone-200 text-sm sm:text-base leading-relaxed italic">
                  {stick.poemIndonesian.map((line, idx) => (
                    <p key={idx}>"{line}"</p>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Master Interpretation Box */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-950/40 via-red-950/30 to-stone-950 border border-amber-500/40 shadow-inner">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-base sm:text-lg mb-3">
                <Sparkles className="w-5 h-5 text-amber-400 animate-spin" />
                <span>Tafsir Suhu Waskita & Penafsir Batin</span>
                {isLoadingAI && (
                  <span className="text-xs text-amber-400 font-normal animate-pulse">
                    (Sedang merenungkan takdir...)
                  </span>
                )}
              </div>

              <div className="space-y-3 text-stone-200 text-sm sm:text-base leading-relaxed">
                <p className="font-medium text-amber-100">
                  {aiReading?.openingGreeting || `Salam berkah untuk Saudara/i ${userProfile.name} di usia ke-${astrology.calculatedAge} tahun.`}
                </p>
                <p>
                  {aiReading?.generalReading || stick.generalMeaning}
                </p>
              </div>

              {/* Detailed Life Aspect Predictions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 pt-5 border-t border-amber-500/20">
                <div className="p-4 rounded-xl bg-stone-900/80 border border-stone-800">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-sm mb-1.5">
                    <Briefcase className="w-4 h-4 text-amber-400" />
                    <span>Karir & Usaha</span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                    {aiReading?.careerBusiness || stick.careerAdvice}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-stone-900/80 border border-stone-800">
                  <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm mb-1.5">
                    <Coins className="w-4 h-4 text-emerald-400" />
                    <span>Rezeki & Finansial</span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                    {aiReading?.wealthFinance || stick.wealthAdvice}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-stone-900/80 border border-stone-800">
                  <div className="flex items-center gap-2 text-rose-300 font-bold text-sm mb-1.5">
                    <Heart className="w-4 h-4 text-rose-400" />
                    <span>Asmara & Keluarga</span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                    {aiReading?.romanceFamily || stick.loveAdvice}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-stone-900/80 border border-stone-800">
                  <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm mb-1.5">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    <span>Kesehatan & Chi</span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                    {aiReading?.healthWellness || stick.healthAdvice}
                  </p>
                </div>
              </div>

              {/* Auspicious Mantra / Petuah Leluhur */}
              <div className="mt-5 p-4 rounded-xl bg-amber-900/30 border border-amber-500/30 text-amber-200 text-xs sm:text-sm italic text-center">
                ✨ <strong>Petuah Kebijakan:</strong> "{aiReading?.auspiciousMantra || stick.ancientWisdom}"
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: SHIO & 5 ELEMENTS */}
      {activeTab === 'shio' && (
        <div className="rounded-3xl bg-stone-900/90 border border-amber-500/30 p-6 sm:p-8 shadow-xl text-stone-100 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
            <div>
              <span className="text-xs text-amber-400 font-bold uppercase tracking-widest block mb-1">
                Astrologi Tionghoa (生肖与五行)
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-amber-200">
                Shio {astrology.shio} - Elemen {astrology.element} ({astrology.yinYang})
              </h2>
              <p className="text-stone-400 text-sm mt-0.5">
                Karakteristik kepribadian dan potensi takdir berdasarkan tahun kelahiran {userProfile.birthYear}.
              </p>
            </div>
            <div className="text-4xl font-serif text-amber-400 px-4 py-2 rounded-2xl bg-amber-950/60 border border-amber-500/40 self-start sm:self-auto">
              {astrology.shioChinese.split(' ')[0]}
            </div>
          </div>

          {/* Traits & Properties Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-stone-950/60 border border-stone-800">
              <h3 className="text-sm font-bold text-amber-300 mb-2 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-400" /> Sifat & Karakter Utama
              </h3>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {astrology.shioTraits.map((trait, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-amber-950/50 text-amber-200 border border-amber-600/30 text-xs font-medium"
                  >
                    {trait}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-stone-950/60 border border-stone-800">
              <h3 className="text-sm font-bold text-emerald-300 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" /> Angka & Warna Keberuntungan
              </h3>
              <p className="text-xs text-stone-300 mb-1">
                <strong>Angka Hoki:</strong> {astrology.luckyNumbers.join(', ')}
              </p>
              <p className="text-xs text-stone-300">
                <strong>Warna Pelindung:</strong> {astrology.luckyColors.join(', ')}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-stone-950/60 border border-stone-800">
              <h3 className="text-sm font-bold text-cyan-300 mb-2 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-cyan-400" /> Arah Mata Angin Hoki
              </h3>
              <p className="text-xs text-stone-300">
                <strong>Arah Baik:</strong> {astrology.luckyDirections.join(', ')}
              </p>
            </div>
          </div>

          {/* Compatibility Relations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            <div className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30">
              <h3 className="text-base font-bold text-emerald-300 mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Shio Pasangan & Partner Cocok (San He / Liu He)
              </h3>
              <p className="text-xs text-stone-300 mb-3">
                Sangat serasi untuk pernikahan, persahabatan sejati, atau kerja sama bisnis yang saling melipatgandakan hoki:
              </p>
              <div className="flex flex-wrap gap-2">
                {astrology.compatibleShio.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-xl bg-emerald-900/60 border border-emerald-500/40 text-emerald-200 font-semibold text-xs"
                  >
                    Shio {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-red-950/30 border border-red-500/30">
              <h3 className="text-base font-bold text-red-300 mb-2 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-400" /> Shio Rentan Bentrok (Liu Chong)
              </h3>
              <p className="text-xs text-stone-300 mb-3">
                Cenderung memiliki perbedaan sudut pandang. Perlu komunikasi ekstra dan kompromi saling mengalah:
              </p>
              <div className="flex flex-wrap gap-2">
                {astrology.clashShio.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-xl bg-red-900/60 border border-red-500/40 text-red-200 font-semibold text-xs"
                  >
                    Shio {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: CIONG & TOLAK BALA */}
      {activeTab === 'ciong' && (
        <div className="rounded-3xl bg-stone-900/90 border border-amber-500/30 p-6 sm:p-8 shadow-xl text-stone-100 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
            <div>
              <span className="text-xs text-amber-400 font-bold uppercase tracking-widest block mb-1">
                Analisis Ciong & Penolak Bala (犯太岁与化解)
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-amber-200">
                Status Energi: {astrology.ciongStatus}
              </h2>
              <p className="text-stone-400 text-sm mt-0.5">
                Pemetaan benturan energi spiritual tahun ini dan panduan tolak bala (Ruwatan / Pojian).
              </p>
            </div>

            <div
              className={`px-4 py-2 rounded-2xl border font-bold text-sm self-start sm:self-auto ${
                astrology.ciongStatus.includes('Berat')
                  ? 'bg-red-500/20 text-red-300 border-red-400'
                  : astrology.ciongStatus.includes('Ringan')
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-400'
              }`}
            >
              {astrology.ciongStatus}
            </div>
          </div>

          {/* Ciong Explanation Card */}
          <div className="p-6 rounded-2xl bg-stone-950/70 border border-amber-500/20">
            <h3 className="text-base font-bold text-amber-300 mb-2 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              Penjelasan Dampak Astrologis
            </h3>
            <p className="text-stone-200 text-sm sm:text-base leading-relaxed">
              {astrology.ciongDescription}
            </p>
          </div>

          {/* Tolak Bala Actions & Rituals */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-red-950/40 to-stone-950 border border-red-500/30 space-y-4">
            <h3 className="text-lg font-bold text-red-200 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Amalan & Ritual Tolak Bala (Penetralisir Sial)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {astrology.ciongMitigationTips.map((tip, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-stone-900/80 border border-stone-800 flex items-start gap-3"
                >
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-red-900/80 text-amber-300 font-bold text-xs flex items-center justify-center border border-amber-500/30">
                    {idx + 1}
                  </span>
                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: WETON JAWA & PRIMBON */}
      {activeTab === 'weton' && (
        <div className="rounded-3xl bg-stone-900/90 border border-amber-500/30 p-6 sm:p-8 shadow-xl text-stone-100 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
            <div>
              <span className="text-xs text-amber-400 font-bold uppercase tracking-widest block mb-1">
                Perhitungan Primbon Jawa Kuno
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-amber-200">
                Weton {astrology.wetonFullName} (Neptu {astrology.totalNeptu})
              </h2>
              <p className="text-stone-400 text-sm mt-0.5">
                Hari {astrology.wetonDino} ({astrology.neptuDino}) + Pasaran {astrology.wetonPasaran} ({astrology.neptuPasaran}) = Jumlah Neptu {astrology.totalNeptu}.
              </p>
            </div>

            <div className="px-4 py-2 rounded-2xl bg-amber-950/70 border border-amber-500/40 text-amber-300 font-bold text-sm sm:text-base self-start sm:self-auto">
              Neptu: {astrology.totalNeptu}
            </div>
          </div>

          {/* Watak Primbon Card */}
          <div className="p-6 rounded-2xl bg-stone-950/70 border border-amber-500/20 space-y-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
              Watak / Karakter Jiwa (Pancasuda)
            </span>
            <h3 className="text-xl font-bold text-amber-100">{astrology.wetonWatak}</h3>
            <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
              {astrology.wetonDescription}
            </p>
          </div>

          {/* Weton Grid Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-stone-950/60 border border-stone-800">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Compass className="w-4 h-4" /> Arah Kejayaan & Rezeki
              </h4>
              <p className="text-stone-100 font-semibold text-sm sm:text-base">{astrology.wetonArahRezeki}</p>
              <p className="text-[11px] text-stone-400 mt-1">
                Arah terbaik saat mencari nafkah, membuka toko, atau menempatkan meja kerja.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-stone-950/60 border border-stone-800">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Hari Baik / Berkah
              </h4>
              <p className="text-stone-100 font-semibold text-xs sm:text-sm">{astrology.wetonHariBaik}</p>
              <p className="text-[11px] text-stone-400 mt-1">
                Waktu utama untuk hajatan, akad kesepakatan, atau memulai proyek penting.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-stone-950/60 border border-stone-800">
              <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" /> Hari Naas / Waspada
              </h4>
              <p className="text-stone-100 font-semibold text-xs sm:text-sm">{astrology.wetonHariNaas}</p>
              <p className="text-[11px] text-stone-400 mt-1">
                Hari peringatan untuk lebih berhati-hati, menahan diri, dan memperbanyak doa.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 5: TALISMAN CARD */}
      {activeTab === 'talisman' && (
        <TalismanCard
          userProfile={userProfile}
          astrology={astrology}
          stick={stick}
        />
      )}
    </div>
  );
};
