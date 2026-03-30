import React, { useState } from 'react';
import { Wand2, Type, Globe, Info, Sparkles } from 'lucide-react';

interface InputPanelProps {
  description: string;
  setDescription: (value: string) => void;
  isGenerating?: boolean;
  flags: {
    caseSensitive: boolean;
    global: boolean;
    multiline: boolean;
    dotAll: boolean;
  };
  setFlags: React.Dispatch<React.SetStateAction<{
    caseSensitive: boolean;
    global: boolean;
    multiline: boolean;
    dotAll: boolean;
  }>>;
}

const InputPanel = ({ description, setDescription, isGenerating, flags, setFlags }: InputPanelProps) => {
  const toggleFlag = (key: keyof typeof flags) => {
    setFlags(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex flex-col h-full bg-background bg-grid relative overflow-y-auto border-r border-border/40">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background pointer-events-none" />
      <div className="relative p-8 space-y-10">
        {/* Input Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-foreground flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-indigo-500" />
              Describe your pattern
            </label>
          </div>
          
          <div className="relative group">
            <textarea 
              className="w-full h-40 bg-secondary/30 border border-border rounded-2xl px-5 py-4 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all resize-none placeholder:text-muted-foreground/40 leading-relaxed shadow-sm glow-border backdrop-blur-sm"
              placeholder='Example: "Starts with a number and ends with .com"'
              spellCheck={false}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="absolute bottom-3 right-4 text-[10px] text-muted-foreground/50 pointer-events-none select-none italic font-bold uppercase tracking-tighter">
              AI Engine 2.0
            </div>
          </div>
          
          <div className="flex items-start gap-2.5 px-1">
            <Info className="h-3.5 w-3.5 text-indigo-500/70 mt-0.5" />
            <p className="text-[11px] text-muted-foreground leading-tight font-medium">
              Describe what you want to match in simple English. The regex will update automatically as you type.
            </p>
          </div>
        </section>

        {/* Toggles Section */}
        <section className="space-y-4">
          <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/80 px-1">
            Engine Configuration
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => toggleFlag('caseSensitive')}
              className={`flex flex-col items-start gap-3 p-4 rounded-2xl border transition-all glow-border backdrop-blur-md ${
                flags.caseSensitive 
                  ? 'bg-indigo-500/10 border-indigo-500/40 text-foreground shadow-[0_0_20px_rgba(99,102,241,0.1)]' 
                  : 'bg-secondary/40 border-border text-muted-foreground hover:bg-secondary/60 hover:border-border/80'
              }`}
            >
                <div className={`p-1.5 rounded-xl border ${flags.caseSensitive ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-500' : 'bg-background border-border shadow-inner'}`}>
                  <Type className="h-3.5 w-3.5" />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-xs font-bold">Case Sensitive</span>
                  <span className="text-[9px] opacity-60">/i flag</span>
                </div>
            </button>

            <button 
              onClick={() => toggleFlag('global')}
              className={`flex flex-col items-start gap-3 p-4 rounded-2xl border transition-all glow-border backdrop-blur-md ${
                flags.global 
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-foreground shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                  : 'bg-secondary/40 border-border text-muted-foreground hover:bg-secondary/60 hover:border-border/80'
              }`}
            >
                <div className={`p-1.5 rounded-xl border ${flags.global ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-500' : 'bg-background border-border shadow-inner'}`}>
                  <Globe className="h-3.5 w-3.5" />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-xs font-bold">Global Match</span>
                  <span className="text-[9px] opacity-60">/g flag</span>
                </div>
            </button>

            <button 
              onClick={() => toggleFlag('multiline')}
              className={`flex flex-col items-start gap-3 p-4 rounded-2xl border transition-all glow-border backdrop-blur-md ${
                flags.multiline 
                  ? 'bg-amber-500/10 border-amber-500/40 text-foreground shadow-[0_0_20px_rgba(245,158,11,0.1)]' 
                  : 'bg-secondary/40 border-border text-muted-foreground hover:bg-secondary/60 hover:border-border/80'
              }`}
            >
                <div className={`p-1.5 rounded-xl border ${flags.multiline ? 'bg-amber-500/20 border-amber-500/30 text-amber-500' : 'bg-background border-border shadow-inner'}`}>
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-xs font-bold">Multiline</span>
                  <span className="text-[9px] opacity-60">/m flag</span>
                </div>
            </button>

            <button 
              onClick={() => toggleFlag('dotAll')}
              className={`flex flex-col items-start gap-3 p-4 rounded-2xl border transition-all glow-border backdrop-blur-md ${
                flags.dotAll 
                  ? 'bg-rose-500/10 border-rose-500/40 text-foreground shadow-[0_0_20px_rgba(244,63,94,0.1)]' 
                  : 'bg-secondary/40 border-border text-muted-foreground hover:bg-secondary/60 hover:border-border/80'
              }`}
            >
                <div className={`p-1.5 rounded-xl border ${flags.dotAll ? 'bg-rose-500/20 border-rose-500/30 text-rose-500' : 'bg-background border-border shadow-inner'}`}>
                  <Globe className="h-3.5 w-3.5 rotate-45" />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-xs font-bold">Dot All</span>
                  <span className="text-[9px] opacity-60">/s flag</span>
                </div>
            </button>
          </div>
        </section>

        {/* Generation Status Indicator */}
        <div className="flex items-center justify-between pt-4 pb-2 px-1 border-t border-border/50">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            <Sparkles className={`h-3 w-3 ${isGenerating ? 'text-indigo-500 animate-pulse' : 'text-muted-foreground'}`} />
            {isGenerating ? 'Syncing Pattern...' : 'Engine Online'}
          </div>
          
          {isGenerating && (
            <div className="flex gap-1">
              <div className="w-1 h-1 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1 h-1 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1 h-1 rounded-full bg-indigo-500 animate-bounce" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InputPanel;
