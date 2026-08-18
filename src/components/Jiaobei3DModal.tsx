import React, { useState } from 'react';
import { JiaobeiResult } from '../types';
import { JIAOBEI_OUTCOMES } from '../data/ciamsiData';
import { playJiaobeiClack, playTempleGong, playCelestialChime } from '../utils/audio';
import { Sparkles, CheckCircle2, RotateCcw, HelpCircle, X } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Jiaobei3DModalProps {
  isOpen: boolean;
  stickNumber: number;
  onConfirm: (result: JiaobeiResult) => void;
  onClose: () => void;
  onRerollStick: () => void;
}

export const Jiaobei3DModal: React.FC<Jiaobei3DModalProps> = ({
  isOpen,
  stickNumber,
  onConfirm,
  onClose,
  onRerollStick,
}) => {
  const [isTossing, setIsTossing] = useState(false);
  const [tossResult, setTossResult] = useState<JiaobeiResult | null>(null);
  const [leftBlockState, setLeftBlockState] = useState<'flat' | 'curved'>('flat');
  const [rightBlockState, setRightBlockState] = useState<'flat' | 'curved'>('curved');

  if (!isOpen) return null;

  const handleToss = () => {
    setIsTossing(true);
    setTossResult(null);

    playJiaobeiClack();

    // 3D toss animation with rotating moon blocks
    setTimeout(() => {
      // 70% chance of Sheng Bei (Divine Approval), 20% Xiao Bei, 10% Yin Bei for good UX flow
      const rand = Math.random();
      let outcome: JiaobeiResult;
      let left: 'flat' | 'curved';
      let right: 'flat' | 'curved';

      if (rand < 0.75) {
        outcome = JIAOBEI_OUTCOMES.SHENG_BEI;
        left = 'flat';
        right = 'curved';
        playTempleGong();
        setTimeout(() => playCelestialChime(), 300);
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.5 } });
      } else if (rand < 0.90) {
        outcome = JIAOBEI_OUTCOMES.XIAO_BEI;
        left = 'flat';
        right = 'flat';
        playJiaobeiClack();
      } else {
        outcome = JIAOBEI_OUTCOMES.YIN_BEI;
        left = 'curved';
        right = 'curved';
        playJiaobeiClack();
      }

      setLeftBlockState(left);
      setRightBlockState(right);
      setTossResult(outcome);
      setIsTossing(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-3xl bg-stone-900 border border-amber-500/40 p-6 sm:p-8 shadow-2xl shadow-red-950/80 text-stone-100 overflow-hidden">
        {/* Decorative corner borders */}
        <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-amber-400" />
        <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-amber-400" />
        <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-amber-400" />
        <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-amber-400" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-100 rounded-full hover:bg-stone-800 transition"
          aria-label="Tutup"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-900/60 border border-red-500/40 text-red-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Ritual Lempar Pua Pwee (掷筊 Jiaobei)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-amber-300">
            Konfirmasi Berkah Batang No. {stickNumber}
          </h2>
          <p className="text-stone-400 text-xs sm:text-sm mt-1">
            Dalam tradisi Klenteng, lempar sepasang balok kayu bulan sabit untuk memohon persetujuan dewa atas bilah yang Anda peroleh.
          </p>
        </div>

        {/* Visual 3D Wooden Blocks Stage */}
        <div className="w-full h-44 sm:h-52 rounded-2xl bg-gradient-to-b from-stone-950 via-red-950/40 to-stone-950 border border-amber-500/20 flex items-center justify-center gap-6 sm:gap-10 relative overflow-hidden mb-6">
          {/* Altar cloth texture */}
          <div className="absolute inset-x-0 bottom-0 h-12 bg-red-900/30 border-t border-amber-600/30" />

          {/* Left Block */}
          <div
            className={`transition-all duration-700 transform ${
              isTossing ? 'animate-spin scale-110' : ''
            }`}
          >
            <div
              className={`w-16 h-24 sm:w-20 sm:h-30 rounded-[50%_10%_50%_50%] border-2 shadow-2xl transition-all duration-500 ${
                leftBlockState === 'flat'
                  ? 'bg-gradient-to-br from-amber-700 via-amber-600 to-amber-800 border-amber-400 -rotate-12 translate-y-2'
                  : 'bg-gradient-to-br from-amber-900 via-amber-950 to-stone-900 border-amber-600 rotate-45 scale-y-90'
              }`}
            >
              <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                <span className="text-[10px] sm:text-xs font-bold text-amber-200 uppercase tracking-tighter">
                  {leftBlockState === 'flat' ? 'Datar (Yang)' : 'Cembung (Yin)'}
                </span>
                <span className="text-lg font-serif text-amber-300">
                  {leftBlockState === 'flat' ? '阳' : '阴'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Block */}
          <div
            className={`transition-all duration-700 transform ${
              isTossing ? 'animate-spin scale-110' : ''
            }`}
          >
            <div
              className={`w-16 h-24 sm:w-20 sm:h-30 rounded-[10%_50%_50%_50%] border-2 shadow-2xl transition-all duration-500 ${
                rightBlockState === 'flat'
                  ? 'bg-gradient-to-br from-amber-700 via-amber-600 to-amber-800 border-amber-400 rotate-12 translate-y-2'
                  : 'bg-gradient-to-br from-amber-900 via-amber-950 to-stone-900 border-amber-600 -rotate-45 scale-y-90'
              }`}
            >
              <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                <span className="text-[10px] sm:text-xs font-bold text-amber-200 uppercase tracking-tighter">
                  {rightBlockState === 'flat' ? 'Datar (Yang)' : 'Cembung (Yin)'}
                </span>
                <span className="text-lg font-serif text-amber-300">
                  {rightBlockState === 'flat' ? '阳' : '阴'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Result Explanation */}
        {tossResult && (
          <div
            className={`p-4 rounded-2xl border mb-6 text-sm animate-fadeIn ${
              tossResult.isApproved
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-100'
                : 'bg-amber-950/60 border-amber-500/50 text-amber-100'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-base mb-1">
              <CheckCircle2
                className={`w-5 h-5 ${
                  tossResult.isApproved ? 'text-emerald-400' : 'text-amber-400'
                }`}
              />
              <span>{tossResult.title}</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed opacity-95">
              {tossResult.description}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={handleToss}
            disabled={isTossing}
            className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-amber-600 hover:from-red-600 hover:to-amber-500 active:scale-98 text-amber-100 font-bold text-sm sm:text-base shadow-xl border border-amber-400/50 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isTossing ? 'Melempar Balok...' : tossResult ? 'Lempar Ulang' : 'Lempar Balok Pua Pwee'}</span>
          </button>

          {tossResult?.isApproved && (
            <button
              onClick={() => onConfirm(tossResult)}
              className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-bold text-sm sm:text-base shadow-xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Lihat Ramalan Lengkap</span>
            </button>
          )}

          {tossResult && !tossResult.isApproved && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={onRerollStick}
                className="py-3 px-4 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs sm:text-sm font-medium flex items-center gap-1.5 transition cursor-pointer border border-stone-700"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Kocok Bilah Baru</span>
              </button>
              <button
                onClick={() => onConfirm(tossResult)}
                className="py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs sm:text-sm transition cursor-pointer"
              >
                <span>Tetap Buka</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
