import React, { useState, useEffect } from 'react';
import { UserProfile, AstrologicalProfile, CiamSiStick, JiaobeiResult, FortuneInterpretation, FortuneRecord } from './types';
import { calculateAstrology } from './utils/astrology';
import { getRandomStick, getStickById } from './data/ciamsiData';
import { CiamSi3DCanvas } from './components/CiamSi3DCanvas';
import { Jiaobei3DModal } from './components/Jiaobei3DModal';
import { UserInfoForm } from './components/UserInfoForm';
import { FortuneResultView } from './components/FortuneResultView';
import { FortuneHistoryModal } from './components/FortuneHistoryModal';
import { SoundToggle } from './components/SoundToggle';
import {
  Sparkles,
  Flame,
  History,
  Compass,
  Scroll,
  ShieldAlert,
  Info,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';

const STORAGE_KEY = 'ciamsi_fortune_history_v1';

export default function App() {
  // User profile state
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: '',
    birthYear: 1998,
    birthMonth: 6,
    birthDay: 15,
    specificConcern: '',
  });

  // State workflow: 'form' | 'shaking' | 'result'
  const [appStage, setAppStage] = useState<'form' | 'shaking' | 'result'>('form');

  // Astrological & stick results
  const [astrology, setAstrology] = useState<AstrologicalProfile | null>(null);
  const [currentStick, setCurrentStick] = useState<CiamSiStick | null>(null);
  const [targetStickId, setTargetStickId] = useState<number>(1);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);

  // Jiaobei modal
  const [showJiaobeiModal, setShowJiaobeiModal] = useState<boolean>(false);
  const [jiaobeiResult, setJiaobeiResult] = useState<JiaobeiResult | undefined>(undefined);

  // AI Interpretation from Gemini
  const [aiReading, setAiReading] = useState<FortuneInterpretation | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState<boolean>(false);

  // History state
  const [history, setHistory] = useState<FortuneRecord[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load history:', e);
    }
  }, []);

  // Save history helper
  const saveToHistory = (record: FortuneRecord) => {
    try {
      const updated = [record, ...history.filter((h) => h.id !== record.id)].slice(0, 20);
      setHistory(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save record:', e);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  // Handle Form Submission -> Prepare Astrology & Stick
  const handleProfileSubmit = (profile: UserProfile) => {
    setUserProfile(profile);

    // Calculate complete astrology profile
    const astro = calculateAstrology(profile.birthYear, profile.birthMonth, profile.birthDay);
    setAstrology(astro);

    // Pick deterministic or weighted fortune stick based on name & year
    const stick = getRandomStick(profile.name, profile.birthYear);
    setCurrentStick(stick);
    setTargetStickId(stick.id);

    setAppStage('shaking');
  };

  // When stick is popped out from 3D Canvas
  const handleStickSelected = (stickNumber: number) => {
    const chosenStick = getStickById(stickNumber);
    setCurrentStick(chosenStick);

    // Open Jiaobei (Pua Pwee) confirmation modal
    setShowJiaobeiModal(true);
  };

  // When Jiaobei is confirmed or bypassed -> Fetch AI reading & Show Result
  const handleConfirmJiaobei = async (jiaobei?: JiaobeiResult) => {
    setShowJiaobeiModal(false);
    setJiaobeiResult(jiaobei);
    setAppStage('result');

    if (!userProfile.name || !astrology || !currentStick) return;

    // Fetch deep personalized AI interpretation from server.ts (Gemini 3.7 Flash)
    setIsLoadingAI(true);
    try {
      const res = await fetch('/api/fortune/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userProfile.name,
          birthYear: userProfile.birthYear,
          calculatedAge: astrology.calculatedAge,
          shio: astrology.shio,
          element: astrology.element,
          weton: astrology.wetonFullName,
          neptu: astrology.totalNeptu,
          stickNumber: currentStick.id,
          stickTitle: currentStick.title,
          stickPoem: currentStick.poemIndonesian.join('\n'),
          stickTier: currentStick.tier,
          specificConcern: userProfile.specificConcern,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.interpretation) {
          setAiReading(data.interpretation);

          // Save complete record to history
          const newRecord: FortuneRecord = {
            id: 'record_' + Date.now(),
            timestamp: Date.now(),
            userProfile,
            astrology,
            stick: currentStick,
            jiaobei,
            aiReading: data.interpretation,
          };
          saveToHistory(newRecord);
        }
      }
    } catch (err) {
      console.error('Error fetching AI fortune interpretation:', err);
    } finally {
      setIsLoadingAI(false);
    }
  };

  // Reset to draw again
  const handleReset = () => {
    setAppStage('form');
    setJiaobeiResult(undefined);
    setAiReading(null);
  };

  // Select historical record to view
  const handleSelectHistoryRecord = (record: FortuneRecord) => {
    setUserProfile(record.userProfile);
    setAstrology(record.astrology);
    setCurrentStick(record.stick);
    setJiaobeiResult(record.jiaobei);
    setAiReading(record.aiReading || null);
    setAppStage('result');
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-stone-950 via-stone-900 to-black text-stone-100 flex flex-col items-center relative overflow-x-hidden selection:bg-amber-500 selection:text-stone-950">
      {/* Subtle Oriental background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-radial from-red-900/20 via-amber-900/10 to-transparent pointer-events-none blur-3xl" />

      {/* Header Navigation Bar */}
      <header className="w-full border-b border-amber-500/20 bg-stone-950/80 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-red-700 to-amber-600 border border-amber-400/50 flex items-center justify-center shadow-lg shadow-red-950/80">
            <span className="text-xl font-serif font-bold text-amber-200">籤</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-amber-300 tracking-tight">
                Ciam Si 3D & Primbon Weton
              </h1>
              <span className="hidden sm:inline px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-semibold">
                Klenteng AI
              </span>
            </div>
            <p className="text-[11px] text-stone-400 hidden xs:block">
              Tebak Usia • Shio & Unsur • Ciong • Weton Jawa
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setShowHistoryModal(true)}
            className="p-2.5 rounded-full bg-stone-900/80 hover:bg-stone-800 border border-amber-500/30 text-amber-300 hover:text-amber-200 transition cursor-pointer shadow-lg backdrop-blur flex items-center gap-1.5"
            title="Riwayat Ramalan"
            aria-label="Riwayat Ramalan"
          >
            <History className="w-4 h-4" />
            {history.length > 0 && (
              <span className="text-[11px] font-bold px-1.5 py-0.2 rounded-full bg-red-800 text-amber-200">
                {history.length}
              </span>
            )}
          </button>

          <SoundToggle />

          {appStage !== 'form' && (
            <button
              onClick={handleReset}
              className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold border border-stone-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ulangi</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Body */}
      <main className="w-full max-w-5xl px-4 sm:px-6 py-6 sm:py-10 flex-1 flex flex-col items-center">
        {/* Hero Title & Cultural Welcome */}
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-950/70 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Perpaduan Sakral Ciam Si Klenteng & Primbon Jawa</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-amber-200 tracking-tight leading-tight">
            Ramalan Nasib, Ciong & Keberuntungan 3D
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 leading-relaxed max-w-xl mx-auto">
            Cukup sebutkan nama asli dan tahun lahir. Temukan tebakan usia Anda, rahasia Shio & 5 Elemen, penangkal Ciong, watak Weton Jawa & Neptu, serta petunjuk bilah Ciam Si yang ditafsirkan oleh AI Suhu Waskita.
          </p>
        </div>

        {/* WORKFLOW VIEW: STEP 1 - INPUT FORM */}
        {appStage === 'form' && (
          <div className="w-full max-w-2xl space-y-6 animate-fadeIn">
            <UserInfoForm
              initialProfile={userProfile}
              onSubmit={handleProfileSubmit}
              isReady={!!userProfile.name}
            />

            {/* Cultural Information Preview Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-stone-300">
              <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800 flex items-start gap-3">
                <Flame className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-amber-200">Shio & 5 Elemen</h4>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    Menghitung siklus Yin/Yang, karakter bawaan, dan relasi kompatibilitas jodoh.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-red-200">Deteksi Ciong & Tolak Bala</h4>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    Waspada bentrok energi tahun ini dengan panduan amalan tolak bala dan warna hoki.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800 flex items-start gap-3">
                <Compass className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-emerald-200">Weton Jawa & Neptu</h4>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    Kombinasi Dino dan Pasaran Primbon untuk menyingkap arah kejayaan & watak jiwa.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WORKFLOW VIEW: STEP 2 - 3D SHAKING STAGE */}
        {appStage === 'shaking' && astrology && (
          <div className="w-full max-w-3xl space-y-6 animate-fadeIn">
            {/* Quick Profile Pill Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-stone-900/90 border border-amber-500/30 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-stone-200">
                <span className="font-bold text-amber-300">{userProfile.name}</span>
                <span className="text-stone-500">|</span>
                <span>Usia: <strong>{astrology.calculatedAge} Thn</strong></span>
                <span className="text-stone-500">|</span>
                <span>Shio: <strong>{astrology.shio}</strong> ({astrology.element})</span>
                <span className="text-stone-500">|</span>
                <span>Weton: <strong>{astrology.wetonFullName}</strong></span>
              </div>
              <button
                onClick={() => setAppStage('form')}
                className="text-xs text-amber-400 hover:underline font-medium"
              >
                Ubah Data
              </button>
            </div>

            {/* 3D Bamboo Shaker Canvas */}
            <CiamSi3DCanvas
              targetStickId={targetStickId}
              onStickSelected={handleStickSelected}
              isDrawing={isDrawing}
              setIsDrawing={setIsDrawing}
            />
          </div>
        )}

        {/* WORKFLOW VIEW: STEP 3 - FORTUNE RESULTS */}
        {appStage === 'result' && astrology && currentStick && (
          <FortuneResultView
            userProfile={userProfile}
            astrology={astrology}
            stick={currentStick}
            jiaobei={jiaobeiResult}
            aiReading={aiReading}
            isLoadingAI={isLoadingAI}
            onReset={handleReset}
          />
        )}
      </main>

      {/* Jiaobei (Pua Pwee) 3D Modal */}
      {showJiaobeiModal && currentStick && (
        <Jiaobei3DModal
          isOpen={showJiaobeiModal}
          stickNumber={currentStick.id}
          onConfirm={handleConfirmJiaobei}
          onClose={() => handleConfirmJiaobei(undefined)}
          onRerollStick={() => {
            setShowJiaobeiModal(false);
            setAppStage('shaking');
          }}
        />
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <FortuneHistoryModal
          isOpen={showHistoryModal}
          history={history}
          onSelectRecord={handleSelectHistoryRecord}
          onClearHistory={handleClearHistory}
          onClose={() => setShowHistoryModal(false)}
        />
      )}

      {/* Footer */}
      <footer className="w-full border-t border-stone-800/80 bg-stone-950 py-6 px-4 text-center text-xs text-stone-500">
        <p>
          Ciam Si 3D & Primbon Weton Jawa • Menyatukan Hikmah Kuno dengan Teknologi Modern.
        </p>
        <p className="mt-1 text-[11px] text-stone-600">
          Gunakan ramalan sebagai sarana mawas diri, refleksi batin, dan dorongan untuk senantiasa berbuat kebajikan.
        </p>
      </footer>
    </div>
  );
}
