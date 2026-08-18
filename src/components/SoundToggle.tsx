import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { toggleMute, getIsMuted } from '../utils/audio';

export const SoundToggle: React.FC = () => {
  const [muted, setMuted] = useState(getIsMuted());

  const handleToggle = () => {
    const next = toggleMute();
    setMuted(next);
  };

  return (
    <button
      onClick={handleToggle}
      id="btn-sound-toggle"
      className="p-2.5 rounded-full bg-stone-900/80 hover:bg-stone-800 border border-amber-500/30 text-amber-300 hover:text-amber-200 transition cursor-pointer shadow-lg backdrop-blur"
      title={muted ? 'Nyalakan Efek Suara' : 'Matikan Efek Suara'}
      aria-label="Sound Toggle"
    >
      {muted ? <VolumeX className="w-5 h-5 text-stone-400" /> : <Volume2 className="w-5 h-5 text-amber-400 animate-pulse" />}
    </button>
  );
};
