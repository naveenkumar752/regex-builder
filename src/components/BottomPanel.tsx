"use client";

import { Lightbulb, History, Trash2, ChevronRight } from 'lucide-react';

const BottomPanel = ({ 
  onSelectExample,
  history,
  onClearHistory
}: { 
  onSelectExample: (val: string) => void; 
  history: {id: string, prompt: string, time: string}[];
  onClearHistory: () => void;
}) => {
  const examples = [
    { label: "Email validation", prompt: "A valid email address" },
    { label: "Starts with number", prompt: "Starts with a digit from 0-9" },
    { label: "Only alphabets", prompt: "Only contains uppercase and lowercase letters" },
    { label: "URL pattern", prompt: "A standard URL starting with http or https" },
    { label: "Strong password", prompt: "At least 8 chars, one uppercase, one number, one special char" }
  ];

  return (
    <div className="glass-card p-6 border-x-0 border-b-0">
      <div className="flex flex-col md:flex-row gap-8 max-w-7xl mx-auto">
        {/* Left: Examples */}
        <div className="flex-1 flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <Lightbulb className="h-4 w-4 text-amber-500" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-zinc-200">Try Examples</span>
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">Quick prompts</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none no-scrollbar snap-x snap-mandatory">
            {examples.map((example, idx) => (
              <button
                key={idx}
                onClick={() => onSelectExample(example.prompt)}
                className="snap-start flex-shrink-0 px-4 py-2 rounded-xl border border-zinc-800 bg-zinc-900/40 hover:bg-indigo-500/10 hover:border-indigo-500/30 text-zinc-400 hover:text-indigo-400 text-xs font-medium transition-all active:scale-95 glow-border"
              >
                {example.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: History */}
        <div className="w-full md:w-80 flex flex-col gap-5 border-l border-zinc-900 md:pl-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                <History className="h-4 w-4 text-indigo-400" />
              </div>
              <span className="text-sm font-semibold text-zinc-200">History</span>
            </div>
            {history.length > 0 && (
              <button 
                onClick={onClearHistory}
                className="p-1.5 rounded-md hover:bg-rose-500/10 text-zinc-600 hover:text-rose-500 transition-colors"
                title="Clear history"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {history.length === 0 ? (
              <div className="py-4 text-center border border-dashed border-zinc-800 rounded-xl">
                <span className="text-[10px] text-zinc-600 uppercase tracking-widest font-medium">No history yet</span>
              </div>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectExample(item.prompt)}
                  className="group flex flex-col gap-1 p-3 rounded-xl border border-transparent hover:border-zinc-800 hover:bg-zinc-900/50 transition-all text-left"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs text-zinc-400 group-hover:text-zinc-200 transition-colors truncate">{item.prompt}</span>
                    <ChevronRight className="h-3 w-3 text-zinc-800 group-hover:text-zinc-600" />
                  </div>
                  <span className="text-[9px] text-zinc-600 font-medium uppercase tracking-tighter">{item.time}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BottomPanel;
