import React from 'react';
import { FortuneRecord } from '../types';
import { History, Trash2, X, Star, Calendar, ArrowRight } from 'lucide-react';

interface FortuneHistoryModalProps {
  isOpen: boolean;
  history: FortuneRecord[];
  onSelectRecord: (record: FortuneRecord) => void;
  onClearHistory: () => void;
  onClose: () => void;
}

export const FortuneHistoryModal: React.FC<FortuneHistoryModalProps> = ({
  isOpen,
  history,
  onSelectRecord,
  onClearHistory,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-stone-900 border border-amber-500/40 p-6 shadow-2xl text-stone-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-bold text-amber-300">Riwayat Ramalan Tersimpan</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-white hover:bg-stone-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
          {history.length === 0 ? (
            <div className="py-12 text-center text-stone-400 space-y-2">
              <History className="w-12 h-12 mx-auto text-stone-600 opacity-50" />
              <p className="text-sm">Belum ada riwayat ramalan yang disimpan.</p>
              <p className="text-xs text-stone-500">
                Kocok tabung Ciam Si untuk memulai pembacaan takdir Anda!
              </p>
            </div>
          ) : (
            history.map((record) => (
              <div
                key={record.id}
                onClick={() => {
                  onSelectRecord(record);
                  onClose();
                }}
                className="p-4 rounded-2xl bg-stone-950/70 hover:bg-stone-800/80 border border-stone-800 hover:border-amber-500/40 transition cursor-pointer flex items-center justify-between gap-4 group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-amber-200 group-hover:text-amber-300 transition">
                      {record.userProfile.name}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/30 text-amber-300 font-semibold">
                      Bilah No. {record.stick.id}
                    </span>
                  </div>
                  <p className="text-xs text-stone-400">
                    Usia {record.astrology.calculatedAge} Thn • Shio {record.astrology.shio} • Weton {record.astrology.wetonFullName}
                  </p>
                  <p className="text-[11px] text-stone-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(record.timestamp).toLocaleDateString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-stone-400 group-hover:text-amber-400 transition">
                  <span className="text-xs font-semibold hidden sm:inline">Lihat Detail</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="pt-4 border-t border-stone-800 flex justify-between items-center">
            <button
              onClick={onClearHistory}
              className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Hapus Semua Riwayat</span>
            </button>
            <span className="text-xs text-stone-500">{history.length} ramalan tersimpan</span>
          </div>
        )}
      </div>
    </div>
  );
};
