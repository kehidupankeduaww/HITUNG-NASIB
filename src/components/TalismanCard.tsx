import React, { useRef, useState } from 'react';
import { AstrologicalProfile, CiamSiStick, UserProfile } from '../types';
import { Sparkles, Download, Copy, Check, ShieldCheck, Star } from 'lucide-react';

interface TalismanCardProps {
  userProfile: UserProfile;
  astrology: AstrologicalProfile;
  stick: CiamSiStick;
}

export const TalismanCard: React.FC<TalismanCardProps> = ({
  userProfile,
  astrology,
  stick,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Generate downloadable image of talisman card using canvas
  const handleDownload = () => {
    setDownloading(true);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setDownloading(false);
      return;
    }

    canvas.width = 800;
    canvas.height = 1100;

    // Rich Red & Gold Gradient Background
    const bgGrad = ctx.createLinearGradient(0, 0, 800, 1100);
    bgGrad.addColorStop(0, '#7f1d1d'); // Red-900
    bgGrad.addColorStop(0.5, '#450a0a'); // Red-950
    bgGrad.addColorStop(1, '#292524'); // Stone-800
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 800, 1100);

    // Golden Borders
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 12;
    ctx.strokeRect(30, 30, 740, 1040);
    ctx.lineWidth = 3;
    ctx.strokeRect(45, 45, 710, 1010);

    // Corner Ornaments
    ctx.fillStyle = '#f5c542';
    ctx.font = 'bold 32px serif';
    ctx.fillText('卍', 60, 90);
    ctx.fillText('卍', 710, 90);
    ctx.fillText('卍', 60, 1030);
    ctx.fillText('卍', 710, 1030);

    // Top Header Banner
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('🪷 JIMAT PUSAKA KEBERUNTUNGAN & TOLAK BALA 🪷', 400, 110);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('Ciam Si Klenteng & Primbon Jawa Kuno', 400, 145);

    // Big Auspicious Red Stamp (Daoist / Buddhist Seal)
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.strokeRect(340, 170, 120, 120);
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 64px serif';
    ctx.fillText('福', 400, 255);

    // User Data Header
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(userProfile.name, 400, 340);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '22px sans-serif';
    ctx.fillText(`Usia: ${astrology.calculatedAge} Thn | Shio: ${astrology.shio} (${astrology.element})`, 400, 380);
    ctx.fillText(`Weton: ${astrology.wetonFullName} (Neptu ${astrology.totalNeptu})`, 400, 415);

    // Stick Box
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(100, 450, 600, 240);
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 2;
    ctx.strokeRect(100, 450, 600, 240);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`Bilah Ciam Si No. ${stick.id} [${stick.tier}]`, 400, 495);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'italic 20px serif';
    stick.poemIndonesian.forEach((line, i) => {
      ctx.fillText(`"${line}"`, 400, 540 + i * 32);
    });

    // Key Fortunes Grid
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`⚡ Status Ciong: ${astrology.ciongStatus}`, 400, 730);
    ctx.fillText(`🧭 Arah Kejayaan Rezeki: ${astrology.wetonArahRezeki}`, 400, 770);
    ctx.fillText(`🎨 Warna Penolak Sial: ${astrology.luckyColors.join(', ')}`, 400, 810);
    ctx.fillText(`🔢 Angka Hoki: ${astrology.luckyNumbers.join(' - ')}`, 400, 850);

    // Sacred Mantra / Petuah
    ctx.fillStyle = '#fef08a';
    ctx.font = 'italic 18px sans-serif';
    ctx.fillText(`"${stick.ancientWisdom}"`, 400, 930);

    // Footer
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Terbit pada: ' + new Date().toLocaleDateString('id-ID', { dateStyle: 'full' }), 400, 1000);

    // Download file
    const link = document.createElement('a');
    link.download = `Jimat_CiamSi_${userProfile.name.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setDownloading(false);
  };

  const handleCopyText = () => {
    const txt = `✨ Jimat Keberuntungan Ciam Si ✨\nNama: ${userProfile.name}\nUsia: ${astrology.calculatedAge} Thn\nShio: ${astrology.shio} (${astrology.element})\nWeton: ${astrology.wetonFullName} (Neptu ${astrology.totalNeptu})\nBilah: No. ${stick.id} (${stick.tier})\nPetuah: ${stick.ancientWisdom}`;
    navigator.clipboard.writeText(txt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Visual Rendered Talisman Card */}
      <div
        ref={cardRef}
        id="talisman-card-visual"
        className="w-full max-w-md rounded-3xl bg-gradient-to-b from-red-950 via-stone-900 to-amber-950 p-6 sm:p-8 border-4 border-amber-500/80 shadow-2xl shadow-red-950 text-stone-100 relative overflow-hidden text-center"
      >
        {/* Ornaments */}
        <div className="absolute top-2 left-2 text-amber-400 font-serif text-lg">卍</div>
        <div className="absolute top-2 right-2 text-amber-400 font-serif text-lg">卍</div>
        <div className="absolute bottom-2 left-2 text-amber-400 font-serif text-lg">卍</div>
        <div className="absolute bottom-2 right-2 text-amber-400 font-serif text-lg">卍</div>

        {/* Top Seal Stamp */}
        <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-red-800/80 border-2 border-red-500/80 flex items-center justify-center shadow-lg">
          <span className="text-3xl font-serif text-amber-300 font-bold">福</span>
        </div>

        <span className="text-xs text-amber-300 font-bold uppercase tracking-widest block mb-1">
          Jimat Berkah Pusaka
        </span>
        <h3 className="text-2xl font-bold text-amber-200">{userProfile.name}</h3>

        <p className="text-xs text-stone-300 mt-1">
          Usia: <strong>{astrology.calculatedAge} Thn</strong> • Shio: <strong>{astrology.shio}</strong> ({astrology.element})
        </p>
        <p className="text-xs text-stone-300 mb-4">
          Weton: <strong>{astrology.wetonFullName}</strong> (Neptu {astrology.totalNeptu})
        </p>

        {/* Stick Inscription */}
        <div className="p-4 rounded-2xl bg-stone-950/70 border border-amber-500/30 mb-4">
          <span className="text-[11px] text-amber-400 font-bold uppercase">
            Bilah Ciam Si No. {stick.id} [{stick.tier}]
          </span>
          <p className="text-sm font-bold text-amber-100 my-1">{stick.title}</p>
          <div className="text-xs italic text-stone-300 space-y-1 mt-2">
            {stick.poemIndonesian.map((l, i) => (
              <p key={i}>"{l}"</p>
            ))}
          </div>
        </div>

        {/* Auspicious Summary */}
        <div className="text-xs text-stone-300 space-y-1.5 border-t border-amber-500/20 pt-3">
          <p>
            🛡️ <strong>Status Ciong:</strong> {astrology.ciongStatus}
          </p>
          <p>
            🧭 <strong>Arah Rezeki:</strong> {astrology.wetonArahRezeki}
          </p>
          <p>
            🎨 <strong>Warna Hoki:</strong> {astrology.luckyColors.join(', ')}
          </p>
          <p>
            🔢 <strong>Angka Hoki:</strong> {astrology.luckyNumbers.join(' - ')}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-stone-800 text-[11px] text-amber-200/90 italic">
          "{stick.ancientWisdom}"
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 active:scale-95 text-stone-950 font-bold text-sm shadow-xl flex items-center gap-2 transition cursor-pointer"
        >
          <Download className="w-4 h-4 text-stone-950" />
          <span>{downloading ? 'Memproses...' : 'Unduh Kartu Jimat (PNG)'}</span>
        </button>

        <button
          onClick={handleCopyText}
          className="px-5 py-3 rounded-2xl bg-stone-800 hover:bg-stone-700 active:scale-95 text-stone-200 font-semibold text-sm border border-stone-700 flex items-center gap-2 transition cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Tersalin!' : 'Salin Teks Jimat'}</span>
        </button>
      </div>
    </div>
  );
};
