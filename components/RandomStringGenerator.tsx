
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { GeneratorSettings, HistoryItem, StrengthLevel, StrengthBreakdown } from '../types';
import { CHAR_SETS, STORAGE_KEY, MIN_LENGTH, MAX_LENGTH, DEFAULT_LENGTH } from '../constants';
import { useDebounce } from '../hooks/useDebounce';
import { SettingsToggle } from './SettingsToggle';

export const RandomStringGenerator: React.FC = () => {
  const [settings, setSettings] = useState<GeneratorSettings>({
    length: DEFAULT_LENGTH,
    useUppercase: true,
    useLowercase: true,
    useNumbers: true,
    useSymbols: true,
    customChars: '',
    excludeChars: '',
  });

  const [currentString, setCurrentString] = useState<string>('');
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [copied, setCopied] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const debouncedSettings = useDebounce(settings, 300);

  const calculateStrength = (str: string): StrengthBreakdown => {
    const hasUpper = /[A-Z]/.test(str);
    const hasLower = /[a-z]/.test(str);
    const hasNumber = /[0-9]/.test(str);
    const hasSymbol = /[^A-Za-z0-9]/.test(str);
    const hasLength = str.length >= 12;

    if (!str || str.length === 0) {
      return {
        level: 'Too Short',
        score: 0,
        factors: { hasLength: false, hasUpper: false, hasLower: false, hasNumber: false, hasSymbol: false }
      };
    }

    if (str.length < 6) {
      return {
        level: 'Too Short',
        score: Math.round((str.length / 6) * 20),
        factors: { hasLength: false, hasUpper, hasLower, hasNumber, hasSymbol }
      };
    }
    
    let score = 0;
    // 1. Base Length Points (Max 40)
    // 2 points per character up to 20 characters
    score += Math.min(str.length * 2, 40);
    
    // 2. Character Set Contribution (Max 40)
    // 10 points for each category present
    if (hasLower) score += 10;
    if (hasUpper) score += 10;
    if (hasNumber) score += 10;
    if (hasSymbol) score += 10;

    // 3. Complexity Bonuses (Max 20)
    const varietyCount = [hasUpper, hasLower, hasNumber, hasSymbol].filter(Boolean).length;
    // Bonus for mixing 3 or more sets
    if (varietyCount >= 3) score += 5;
    if (varietyCount === 4) score += 5;
    // Length milestones
    if (str.length >= 16) score += 5;
    if (str.length >= 24) score += 5;

    let level: StrengthLevel = 'Weak';
    if (score >= 80) level = 'Strong';
    else if (score >= 60) level = 'Good';
    else if (score >= 40) level = 'Fair';
    else level = 'Weak';

    return {
      level,
      score,
      factors: { hasLength, hasUpper, hasLower, hasNumber, hasSymbol }
    };
  };

  const strength = useMemo(() => calculateStrength(currentString), [currentString]);

  const generateString = useCallback((manual: boolean = false) => {
    const { length, useUppercase, useLowercase, useNumbers, useSymbols, customChars, excludeChars } = settings;
    
    let charPool = '';
    if (useUppercase) charPool += CHAR_SETS.uppercase;
    if (useLowercase) charPool += CHAR_SETS.lowercase;
    if (useNumbers) charPool += CHAR_SETS.numbers;
    if (useSymbols) charPool += CHAR_SETS.symbols;
    
    charPool += customChars;

    if (excludeChars) {
      const excludeSet = new Set(excludeChars.split(''));
      charPool = charPool.split('').filter(char => !excludeSet.has(char)).join('');
    }

    if (charPool.length === 0) {
      setCurrentString('Error: Pool Empty');
      return;
    }

    let result = '';
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);

    for (let i = 0; i < length; i++) {
      result += charPool.charAt(array[i] % charPool.length);
    }

    setCurrentString(result);
    setCopied(false);

    if (manual) {
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        value: result,
        timestamp: Date.now(),
        settings: { ...settings },
      };
      setHistory(prev => [newItem, ...prev].slice(0, 10));
    }
  }, [settings]);

  useEffect(() => {
    generateString(false);
  }, [debouncedSettings, generateString]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleLengthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (isNaN(val)) return;
    setSettings(prev => ({ ...prev, length: Math.min(Math.max(val, MIN_LENGTH), MAX_LENGTH) }));
  };

  const applyHistorySettings = (item: HistoryItem) => {
    setSettings(item.settings);
    setCurrentString(item.value);
  };

  const strengthColor = {
    'Too Short': 'bg-slate-600',
    'Weak': 'bg-rose-500',
    'Fair': 'bg-amber-500',
    'Good': 'bg-lime-500',
    'Strong': 'bg-emerald-500'
  }[strength.level];

  const factorLabel = (satisfied: boolean, text: string) => (
    <div className={`flex items-center gap-1.5 text-[10px] font-medium transition-all duration-300 ${satisfied ? 'text-emerald-400 opacity-100' : 'text-slate-500 opacity-60'}`}>
      <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${satisfied ? 'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.5)] scale-110' : 'bg-slate-700'}`} />
      {text}
    </div>
  );

  const getHistorySettingsSummary = (s: GeneratorSettings) => {
    const sets = [];
    if (s.useUppercase) sets.push('U');
    if (s.useLowercase) sets.push('L');
    if (s.useNumbers) sets.push('N');
    if (s.useSymbols) sets.push('S');
    if (s.customChars) sets.push('+');
    return `${s.length}ch • [${sets.join('')}]`;
  };

  return (
    <div className="space-y-6">
      {/* Output Section */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Generated String</span>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${strengthColor} text-white shadow-sm transition-colors duration-500`}>
                {strength.level} ({strength.score}%)
              </span>
              <span className="text-xs text-slate-400 font-mono">{currentString.length} chars</span>
            </div>
          </div>
          
          <div className="relative">
            <div className="w-full bg-slate-900 rounded-lg p-4 font-mono text-xl sm:text-2xl break-all min-h-[5rem] flex items-center justify-center text-center text-indigo-100 selection:bg-indigo-500 selection:text-white border border-slate-700/50">
              {currentString}
            </div>
            <div className="absolute bottom-0 left-0 h-1 bg-slate-950 w-full overflow-hidden rounded-b-lg">
              <div 
                className={`h-full ${strengthColor} transition-all duration-700 ease-out`}
                style={{ width: `${Math.min(strength.score, 100)}%` }}
              />
            </div>
          </div>

          {/* Strength Breakdown Factors */}
          <div className="flex flex-wrap gap-x-4 gap-y-2 py-1 px-1 border-b border-slate-700/30 pb-3">
            {factorLabel(strength.factors.hasLength, "Length (12+)")}
            {factorLabel(strength.factors.hasUpper, "Uppercase")}
            {factorLabel(strength.factors.hasLower, "Lowercase")}
            {factorLabel(strength.factors.hasNumber, "Numbers")}
            {factorLabel(strength.factors.hasSymbol, "Symbols")}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => generateString(true)}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-4 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              Generate New
            </button>
            <button
              onClick={() => copyToClipboard(currentString)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                copied ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-700 hover:bg-slate-600 text-slate-100 border border-slate-600'
              }`}
            >
              {copied ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Copied
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                    <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                  </svg>
                  Copy
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Settings Section */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-6 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          Configuration
        </h3>
        <div className="space-y-6">
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <label htmlFor="length" className="text-slate-300 font-medium">String Length</label>
              <input
                type="number"
                value={settings.length}
                onChange={handleLengthChange}
                min={MIN_LENGTH}
                max={MAX_LENGTH}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 w-20 text-center font-mono text-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <input
              id="length"
              type="range"
              min={MIN_LENGTH}
              max={MAX_LENGTH}
              value={settings.length}
              onChange={handleLengthChange}
              className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <SettingsToggle
              label="Uppercase"
              active={settings.useUppercase}
              onClick={() => setSettings(p => ({ ...p, useUppercase: !p.useUppercase }))}
            />
            <SettingsToggle
              label="Lowercase"
              active={settings.useLowercase}
              onClick={() => setSettings(p => ({ ...p, useLowercase: !p.useLowercase }))}
            />
            <SettingsToggle
              label="Numbers"
              active={settings.useNumbers}
              onClick={() => setSettings(p => ({ ...p, useNumbers: !p.useNumbers }))}
            />
            <SettingsToggle
              label="Symbols"
              active={settings.useSymbols}
              onClick={() => setSettings(p => ({ ...p, useSymbols: !p.useSymbols }))}
            />
          </div>

          <div className="pt-2 border-t border-slate-700/50">
            <button 
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-400 transition-colors uppercase tracking-widest"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              Advanced Options
            </button>
            
            {showAdvanced && (
              <div className="mt-4 space-y-4 animate-in slide-in-from-top-2 duration-300">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Include Custom Characters</label>
                  <input
                    type="text"
                    placeholder="e.g. æßð"
                    value={settings.customChars}
                    onChange={(e) => setSettings(p => ({ ...p, customChars: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Exclude Characters</label>
                  <input
                    type="text"
                    placeholder="e.g. iIlL1oO0"
                    value={settings.excludeChars}
                    onChange={(e) => setSettings(p => ({ ...p, excludeChars: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* History Section */}
      {history.length > 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Recent History</h3>
            <button 
              onClick={() => setHistory([])}
              className="text-xs text-slate-500 hover:text-rose-400 transition-colors font-bold uppercase tracking-tighter"
            >
              Clear
            </button>
          </div>
          <div className="space-y-2">
            {history.map((item) => (
              <div 
                key={item.id} 
                className="flex items-center justify-between bg-slate-900 p-3 rounded-xl border border-slate-700/50 group hover:border-indigo-500/30 transition-colors"
              >
                <div className="flex flex-col gap-0.5 max-w-[65%]">
                  <code 
                    onClick={() => applyHistorySettings(item)}
                    className="text-indigo-300 text-sm truncate font-mono cursor-pointer hover:text-indigo-100 transition-colors"
                    title="Click to restore settings"
                  >
                    {item.value}
                  </code>
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                    {getHistorySettingsSummary(item.settings)}
                  </span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => applyHistorySettings(item)}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-amber-400"
                    title="Restore these settings"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                  <button
                    onClick={() => copyToClipboard(item.value)}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-indigo-400"
                    title="Copy"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
