
import React from 'react';

interface SettingsToggleProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

export const SettingsToggle: React.FC<SettingsToggleProps> = ({ label, active, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
        active 
          ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-100' 
          : 'bg-slate-900 border-slate-700 text-slate-500'
      }`}
    >
      <span className="text-sm font-medium">{label}</span>
      <div className={`w-10 h-5 rounded-full relative transition-colors ${active ? 'bg-indigo-500' : 'bg-slate-700'}`}>
        <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${active ? 'left-6' : 'left-1'}`} />
      </div>
    </button>
  );
};
