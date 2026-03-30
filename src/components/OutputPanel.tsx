"use client";

import React, { useState, useEffect } from 'react';
import { Copy, Check, Info, ListTree, Zap, Code2, Eye, EyeOff, Plus, Trash2, Terminal, ChevronDown, Layers } from 'lucide-react';
import { ExplanationStep, breakdownRegex } from '@/lib/regex-engine';
import { exportToJS, exportToPython, exportToGo, exportToPHP } from '@/lib/export-utils';
import VisualAutomaton from './VisualAutomaton';

const OutputPanel = ({ 
  regexValue: initialRegex,
  explanationSteps: initialSteps,
  testCases,
  setTestCases,
  flags
}: { 
  regexValue: string,
  explanationSteps: ExplanationStep[],
  testCases: {id: string, text: string, type: 'positive' | 'negative'}[],
  setTestCases: React.Dispatch<React.SetStateAction<{id: string, text: string, type: 'positive' | 'negative'}[]>>,
  flags: {
    caseSensitive: boolean;
    global: boolean;
    multiline: boolean;
    dotAll: boolean;
  }
}) => {
  const [copied, setCopied] = useState(false);
  const [isManualEdit, setIsManualEdit] = useState(false);
  const [activeTab, setActiveTab] = useState<'explanation' | 'visual'>('explanation');
  const [localRegex, setLocalRegex] = useState(initialRegex);
  const [displayedRegex, setDisplayedRegex] = useState("");
  const [explanationSteps, setExplanationSteps] = useState(initialSteps);
  const [showExplanation, setShowExplanation] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [exportLang, setExportLang] = useState<'js' | 'python' | 'go' | 'php' | 'ruby' | 'rust' | 'swift'>('js');
  const [isExportOpen, setIsExportOpen] = useState(false);

  useEffect(() => {
    if (!isManualEdit) {
        setLocalRegex(initialRegex);
        setExplanationSteps(initialSteps);
    }
  }, [initialRegex, initialSteps, isManualEdit]);

  // Handle manual changes to regex
  useEffect(() => {
    if (isManualEdit) {
        const steps = breakdownRegex(localRegex);
        setExplanationSteps(steps);
    }
  }, [localRegex, isManualEdit]);

  // Derive flags string
  const getFlagsString = () => {
    let f = "";
    if (flags.global) f += "g";
    if (!flags.caseSensitive) f += "i";
    if (flags.multiline) f += "m";
    if (flags.dotAll) f += "s";
    return f;
  };

  // Typing animation for localRegex
  useEffect(() => {
    if (!localRegex) {
      setDisplayedRegex("");
      return;
    }

    if (isManualEdit) {
        setDisplayedRegex(localRegex);
        return;
    }

    let i = 0;
    setDisplayedRegex("");
    const intervalId = setInterval(() => {
      setDisplayedRegex(localRegex.slice(0, i + 1));
      i++;
      if (i >= localRegex.length) clearInterval(intervalId);
    }, 30); // Fast typing effect

    return () => clearInterval(intervalId);
  }, [localRegex, isManualEdit]);

  const handleCopy = () => {
    if (!localRegex) return;
    navigator.clipboard.writeText(`/${localRegex}/${getFlagsString()}`);
    setCopied(true);
    setShowToast(true);
    setTimeout(() => {
      setCopied(false);
      setShowToast(false);
    }, 2000);
  };

  const checkMatch = (text: string) => {
    if (!localRegex || !text) return false;
    try {
      const regex = new RegExp(localRegex, getFlagsString());
      return regex.test(text);
    } catch (e) {
      return false;
    }
  };

  const renderHighlightedText = (text: string) => {
    if (!localRegex || !text) return text;
    try {
      const flagsStr = getFlagsString();
      // Ensure global for highlighting even if it's off in engine
      const highlightFlags = flagsStr.includes('g') ? flagsStr : flagsStr + 'g';
      
      // Escape for display if necessary, but use raw for regex
      const regex = new RegExp(`(${localRegex})`, highlightFlags);
      
      // Better regex part splitting that doesn't just rely on text.split but uses matchAll
      const matches = Array.from(text.matchAll(regex));
      if (matches.length === 0) return text;

      const result: (string | React.ReactNode)[] = [];
      let lastIndex = 0;

      matches.forEach((match, i) => {
          if (match.index! > lastIndex) {
              result.push(text.slice(lastIndex, match.index));
          }
          result.push(
            <mark key={i} className="bg-indigo-500/40 text-indigo-100 rounded-sm px-0.5 ring-1 ring-indigo-500/50">
              {match[0]}
            </mark>
          );
          lastIndex = match.index! + match[0].length;
      });

      if (lastIndex < text.length) {
          result.push(text.slice(lastIndex));
      }

      return result;
    } catch (e) {
      return text;
    }
  };

  const addTestCase = () => {
    const newId = Date.now().toString();
    setTestCases([...testCases, { id: newId, text: '', type: 'positive' }]);
  };

  const updateTestCase = (id: string, text: string) => {
    setTestCases(testCases.map(tc => tc.id === id ? { ...tc, text } : tc));
  };

  const toggleTestCaseType = (id: string) => {
    setTestCases(testCases.map(tc => tc.id === id ? { ...tc, type: tc.type === 'positive' ? 'negative' : 'positive' } : tc));
  };

  const removeTestCase = (id: string) => {
    setTestCases(testCases.filter(tc => tc.id !== id));
  };

  const getExportCode = () => {
    const f = getFlagsString();
    switch (exportLang) {
      case 'js': return exportToJS(localRegex, f);
      case 'python': return exportToPython(localRegex, f);
      case 'go': return exportToGo(localRegex);
      case 'php': return exportToPHP(localRegex, f);
      case 'ruby': return `pattern = /${localRegex}/${f}\nif pattern.match?("test string")\n  puts "Match found!"\nend`;
      case 'rust': return `use regex::Regex;\n\nlet re = Regex::new(r"${localRegex}").unwrap();\nprintln!("Is match: {}", re.is_match("test string"));`;
      case 'swift': return `import Foundation\n\nlet regex = try! NSRegularExpression(pattern: "${localRegex}", options: ${f.includes('i') ? '[.caseInsensitive]' : '[]'})\nlet range = NSRange(location: 0, length: "test string".utf16.count)\nlet match = regex.firstMatch(in: "test string", options: [], range: range)`;
      default: return '';
    }
  };

  return (
    <div className="flex flex-col h-full bg-background/80 overflow-y-auto selection:bg-indigo-500/30 relative backdrop-blur-xl">
      {/* Copy Toast Notification */}
      {showToast && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="px-4 py-2 rounded-full bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 flex items-center gap-2">
            <Check className="h-3 w-3" />
            Copied to clipboard!
          </div>
        </div>
      )}

      {!localRegex ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-500">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full" />
            <div className="relative p-6 rounded-2xl bg-secondary/50 border border-border shadow-2xl backdrop-blur-md">
              <Code2 className="h-10 w-10 text-indigo-400" />
            </div>
            <div className="absolute -bottom-2 -right-2 p-2 rounded-lg bg-background border border-border shadow-xl">
              <Zap className="h-4 w-4 text-amber-500" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2 tracking-tight">Ready to Build?</h3>
          <p className="max-w-[280px] text-muted-foreground text-sm leading-relaxed font-medium">
            Start by describing a pattern to generate your professional regex.
          </p>
          <div className="mt-8 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/30">
            <div className="w-8 h-px bg-border" />
            Vercel Style Generation
            <div className="w-8 h-px bg-border" />
          </div>
        </div>
      ) : (
        <div className="p-8 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Generated Regex Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-foreground flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                {isManualEdit ? 'Raw Regex Code' : 'Generated Regex'}
              </label>
              <div className="flex items-center gap-2">
                 <button 
                  onClick={() => setIsManualEdit(!isManualEdit)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border shadow-sm ${
                    isManualEdit ? 'bg-indigo-500 text-white border-indigo-400' : 'bg-secondary text-muted-foreground border-border hover:text-foreground active:scale-95'
                  }`}
                >
                  <Terminal className="h-3 w-3" />
                  {isManualEdit ? 'Advanced Editor' : 'Dev Mode'}
                </button>
              </div>
            </div>

            <div className="relative group bg-secondary/30 rounded-2xl border border-border p-6 flex flex-col gap-4 shadow-xl backdrop-blur-md hover:border-indigo-500/30 transition-all">
              <div className="flex items-start justify-between gap-4">
                {isManualEdit ? (
                    <input 
                        type="text"
                        value={localRegex}
                        onChange={(e) => setLocalRegex(e.target.value)}
                        className="w-full bg-background/50 border border-indigo-500/30 rounded-xl px-4 py-2.5 font-mono text-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-inner"
                    />
                ) : (
                    <code className="text-lg md:text-xl font-mono text-indigo-500 break-all leading-tight tracking-tight">
                        <span className="text-muted-foreground/40">/</span>
                        {displayedRegex}
                        <span className="text-muted-foreground/40">/{getFlagsString()}</span>
                        {displayedRegex.length < localRegex.length && (
                            <span className="animate-pulse inline-block w-1.5 h-5 bg-indigo-500 ml-0.5 translate-y-1" />
                        )}
                    </code>
                )}
                <button 
                  onClick={handleCopy}
                  className="p-2.5 rounded-xl bg-background border border-border hover:bg-secondary text-muted-foreground hover:text-foreground transition-all flex-shrink-0 shadow-sm active:scale-95"
                  title="Copy to clipboard"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </section>

          {/* Human Readable Explanation / Visual Flow Toggle */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/50 border border-border/50">
                <button 
                  onClick={() => setActiveTab('explanation')}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                    activeTab === 'explanation' ? 'bg-background text-indigo-500 shadow-sm border border-border/30' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <ListTree className="h-3 w-3" />
                  Explanation
                </button>
                <button 
                  onClick={() => setActiveTab('visual')}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                    activeTab === 'visual' ? 'bg-background text-indigo-500 shadow-sm border border-border/30' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  Visual Flow
                </button>
              </div>
            </div>
            
            {activeTab === 'explanation' ? (
              <div className="rounded-2xl border border-border bg-secondary/20 overflow-hidden divide-y divide-border/50 animate-in fade-in slide-in-from-top-2 duration-300 backdrop-blur-md">
                {explanationSteps.map((item, id) => (
                  <div key={id} className="p-4 flex items-start gap-4 hover:bg-secondary/40 transition-colors group">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500/40 mt-1.5 group-hover:bg-indigo-500 transition-colors flex-shrink-0" />
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                        <code className="text-[11px] px-2 py-0.5 rounded-lg bg-indigo-500/5 text-indigo-500 border border-indigo-500/20 font-mono font-bold">
                          {item.token}
                        </code>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="animate-in fade-in zoom-in duration-300">
                <VisualAutomaton regex={localRegex} />
              </div>
            )}
          </section>

          {/* Multi-case Test Suite */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-foreground flex items-center gap-2">
                <Code2 className="h-4 w-4 text-emerald-500" />
                Multi-case Test Suite
              </label>
              <button 
                onClick={addTestCase}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/5 text-indigo-500 text-[10px] font-bold uppercase tracking-widest hover:bg-indigo-500/10 transition-all border border-indigo-500/20 active:scale-95"
              >
                <Plus className="h-3 w-3" />
                Add Case
              </button>
            </div>

            <div className="space-y-3">
              {testCases.map((tc) => {
                const isMatchFound = checkMatch(tc.text);
                const isPassing = (tc.type === 'positive' && isMatchFound) || (tc.type === 'negative' && !isMatchFound);
                
                return (
                  <div key={tc.id} className="group relative flex flex-col gap-2 p-4 rounded-2xl border border-border bg-secondary/10 hover:border-indigo-500/20 hover:bg-secondary/20 transition-all shadow-sm backdrop-blur-md">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 relative">
                        <div className="absolute inset-x-0 top-0 pointer-events-none whitespace-pre-wrap break-all font-mono text-sm leading-relaxed text-transparent z-0 py-2.5">
                           {renderHighlightedText(tc.text)}
                        </div>
                        <input 
                          type="text"
                          value={tc.text}
                          onChange={(e) => updateTestCase(tc.id, e.target.value)}
                          placeholder="Enter test string..."
                          className="w-full bg-transparent border-none focus:ring-0 font-mono text-sm text-foreground placeholder:text-muted-foreground/30 relative z-10 py-2.5"
                        />
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => toggleTestCaseType(tc.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wide border transition-all shadow-sm ${
                            tc.type === 'positive' 
                              ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-600 hover:text-emerald-500 dark:text-emerald-500' 
                              : 'bg-rose-500/5 border-rose-500/20 text-rose-600 hover:text-rose-500 dark:text-rose-500'
                          }`}
                          title={`Expect ${tc.type === 'positive' ? 'a match' : 'no match'}`}
                        >
                          {tc.type === 'positive' ? 'Should Match' : 'Should Fail'}
                        </button>

                        <div className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wide border shadow-sm ${
                          isPassing 
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400' 
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                        }`}>
                          {isPassing ? 'Pass' : 'Fail'}
                        </div>

                        <button 
                          onClick={() => removeTestCase(tc.id)}
                          className="p-1.5 rounded-xl hover:bg-rose-500/10 text-muted-foreground/30 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-muted-foreground/60 px-1 italic font-medium">
              Matches are highlighted based on your regex. Pass/Fail indicates if expectations were met.
            </p>
          </section>

          {/* Export to Code Section */}
          <section className="space-y-4 pt-4 border-t border-border/50">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-foreground flex items-center gap-2">
                <Terminal className="h-4 w-4 text-indigo-500" />
                Export to Code
              </label>
              <div className="relative">
                <button 
                  onClick={() => setIsExportOpen(!isExportOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-secondary hover:bg-secondary/70 text-xs font-bold text-foreground border border-border transition-all shadow-sm active:scale-95"
                >
                  <span className="uppercase">{exportLang}</span>
                  <ChevronDown className={`h-3 w-3 transition-transform ${isExportOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isExportOpen && (
                  <div className="absolute right-0 bottom-full mb-2 w-32 rounded-xl bg-background border border-border shadow-2xl overflow-hidden z-50 backdrop-blur-xl ring-1 ring-black/5">
                    {(['js', 'python', 'go', 'php', 'ruby', 'rust', 'swift'] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => { setExportLang(lang); setIsExportOpen(false); }}
                        className={`w-full px-4 py-2.5 text-left text-[10px] uppercase font-bold hover:bg-indigo-500/10 transition-colors ${exportLang === lang ? 'text-indigo-500 bg-indigo-500/5' : 'text-muted-foreground'}`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="relative group bg-background/50 rounded-2xl border border-border p-4 font-mono text-[11px] leading-relaxed text-muted-foreground overflow-x-auto shadow-inner backdrop-blur-2xl">
               <pre className="whitespace-pre">{getExportCode()}</pre>
               <button 
                  onClick={() => {
                    navigator.clipboard.writeText(getExportCode());
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="absolute top-3 right-3 p-1.5 rounded-xl bg-background border border-border hover:text-indigo-500 transition-all opacity-0 group-hover:opacity-100 shadow-sm"
                >
                  {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
               </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default OutputPanel;
