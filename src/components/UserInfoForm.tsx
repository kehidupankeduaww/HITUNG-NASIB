import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Sparkles, Calendar, User, Compass, ChevronDown, ChevronUp, Star, ShieldAlert } from 'lucide-react';

interface UserInfoFormProps {
  initialProfile: UserProfile;
  onSubmit: (profile: UserProfile) => void;
  isReady: boolean;
}

export const UserInfoForm: React.FC<UserInfoFormProps> = ({
  initialProfile,
  onSubmit,
  isReady,
}) => {
  const [name, setName] = useState(initialProfile.name || '');
  const [birthYear, setBirthYear] = useState<number | string>(initialProfile.birthYear || 1998);
  const [birthMonth, setBirthMonth] = useState<number | string>(initialProfile.birthMonth || 6);
  const [birthDay, setBirthDay] = useState<number | string>(initialProfile.birthDay || 15);
  const [showAdvancedDate, setShowAdvancedDate] = useState(false);
  const [specificConcern, setSpecificConcern] = useState(initialProfile.specificConcern || '');

  const currentYear = new Date().getFullYear();
  const numericYear = typeof birthYear === 'number' ? birthYear : parseInt(birthYear) || 1998;
  const estimatedAge = currentYear - numericYear;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      birthYear: numericYear,
      birthMonth: Number(birthMonth) || 6,
      birthDay: Number(birthDay) || 15,
      specificConcern: specificConcern.trim(),
    });
  };

  const focusSuggestions = [
    'Peruntungan Karir & Usaha',
    'Jodoh & Keharmonisan Asmara',
    'Kelimpahan Rezeki & Finansial',
    'Kesehatan & Ketenangan Batin',
    'Tolak Bala & Ciong Tahun Ini',
  ];

  return (
    <form
      id="form-user-profile"
      onSubmit={handleSubmit}
      className="w-full bg-stone-900/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-2xl shadow-stone-950 text-stone-100"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-500/20 pb-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-amber-300 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>Data Pemohon & Penyelaras Batin</span>
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-0.5">
            Cukup masukkan nama asli dan tahun lahir untuk membuka ramalan lengkap Shio, Weton, Ciong, & Ciam Si.
          </p>
        </div>

        {numericYear > 1900 && numericYear <= currentYear && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-300 text-xs font-semibold self-start sm:self-auto">
            <span>Tebakan Usia:</span>
            <span className="text-amber-100 text-sm font-bold">{estimatedAge} Tahun</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
        {/* Name Input */}
        <div>
          <label className="block text-xs sm:text-sm font-semibold text-amber-200 mb-1.5 flex items-center gap-1.5">
            <User className="w-4 h-4 text-amber-400" />
            <span>Nama Asli / Lengkap *</span>
          </label>
          <input
            id="input-user-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Budi Santoso / Alvin Agam"
            className="w-full px-4 py-3 rounded-2xl bg-stone-800/90 border border-stone-700 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-stone-100 placeholder:text-stone-500 text-sm sm:text-base outline-none transition"
          />
        </div>

        {/* Birth Year Input */}
        <div>
          <label className="block text-xs sm:text-sm font-semibold text-amber-200 mb-1.5 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>Tahun Lahir *</span>
          </label>
          <input
            id="input-user-birthyear"
            type="number"
            required
            min={1920}
            max={currentYear}
            value={birthYear}
            onChange={(e) => setBirthYear(e.target.value)}
            placeholder="Contoh: 1998"
            className="w-full px-4 py-3 rounded-2xl bg-stone-800/90 border border-stone-700 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-stone-100 placeholder:text-stone-500 text-sm sm:text-base outline-none transition"
          />
        </div>
      </div>

      {/* Expandable Exact Date for Ultra Precise Weton */}
      <div className="mb-5">
        <button
          type="button"
          onClick={() => setShowAdvancedDate(!showAdvancedDate)}
          className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium transition cursor-pointer"
        >
          <span>{showAdvancedDate ? 'Sembunyikan' : '+ Tambah Tanggal & Bulan Lahir (Untuk Akurasi Weton & Neptu Maksimal)'}</span>
          {showAdvancedDate ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showAdvancedDate && (
          <div className="grid grid-cols-2 gap-4 mt-3 p-4 rounded-2xl bg-stone-950/60 border border-stone-800 animate-fadeIn">
            <div>
              <label className="block text-xs text-stone-400 mb-1">Tanggal (1-31)</label>
              <input
                type="number"
                min={1}
                max={31}
                value={birthDay}
                onChange={(e) => setBirthDay(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-stone-100 text-sm outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">Bulan (1-12)</label>
              <select
                value={birthMonth}
                onChange={(e) => setBirthMonth(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-stone-100 text-sm outline-none focus:border-amber-400"
              >
                <option value={1}>Januari</option>
                <option value={2}>Februari</option>
                <option value={3}>Maret</option>
                <option value={4}>April</option>
                <option value={5}>Mei</option>
                <option value={6}>Juni</option>
                <option value={7}>Juli</option>
                <option value={8}>Agustus</option>
                <option value={9}>September</option>
                <option value={10}>Oktober</option>
                <option value={11}>November</option>
                <option value={12}>Desember</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Focus / Specific Question */}
      <div className="mb-6">
        <label className="block text-xs sm:text-sm font-semibold text-amber-200 mb-1.5 flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-amber-400" />
          <span>Hajat / Pertanyaan Khusus (Opsional)</span>
        </label>
        <input
          id="input-user-concern"
          type="text"
          value={specificConcern}
          onChange={(e) => setSpecificConcern(e.target.value)}
          placeholder="Misal: Prospek buka usaha baru tahun ini, atau kepastian jodoh..."
          className="w-full px-4 py-3 rounded-2xl bg-stone-800/90 border border-stone-700 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-stone-100 placeholder:text-stone-500 text-sm sm:text-base outline-none transition"
        />

        {/* Suggestion Chips */}
        <div className="flex flex-wrap gap-1.5 mt-2">
          {focusSuggestions.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSpecificConcern(item)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-stone-800 hover:bg-amber-950/70 hover:text-amber-300 text-stone-400 border border-stone-700 hover:border-amber-500/40 transition cursor-pointer"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <button
        id="btn-simpan-profil"
        type="submit"
        disabled={!name.trim()}
        className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 active:scale-98 text-stone-950 font-bold text-base sm:text-lg shadow-xl shadow-amber-950/50 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Star className="w-5 h-5 text-stone-900 fill-stone-900" />
        <span>{isReady ? 'Perbarui Data & Lanjutkan' : 'Kunci Data & Mulai Kocok Ciam Si'}</span>
      </button>
    </form>
  );
};
