"use client";

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import InputPanel from '@/components/InputPanel';
import OutputPanel from '@/components/OutputPanel';
import BottomPanel from '@/components/BottomPanel';
import { generateRegex, ExplanationStep } from '@/lib/regex-engine';

export default function Home() {
  const [description, setDescription] = useState("");
  const [flags, setFlags] = useState({
    caseSensitive: false,
    global: true,
    multiline: false,
    dotAll: false
  });

  const [generatedRegex, setGeneratedRegex] = useState("");
  const [explanationSteps, setExplanationSteps] = useState<ExplanationStep[]>([]);
  const [history, setHistory] = useState<{id: string, prompt: string, time: string}[]>([
    { id: '1', prompt: "Extract all email addresses", time: "2h ago" },
    { id: '2', prompt: "Find dates in YYYY-MM-DD format", time: "5h ago" }
  ]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [testCases, setTestCases] = useState<{id: string, text: string, type: 'positive' | 'negative'}[]>([
    { id: '1', text: "example@test.com", type: 'positive' },
    { id: '2', text: "invalid-email", type: 'negative' }
  ]);

  // Load from LocalStorage
  useEffect(() => {
    const savedDescription = localStorage.getItem('regex_description');
    const savedFlags = localStorage.getItem('regex_flags');
    const savedTestCases = localStorage.getItem('regex_test_cases');

    if (savedDescription) setDescription(savedDescription);
    if (savedFlags) setFlags(JSON.parse(savedFlags));
    if (savedTestCases) setTestCases(JSON.parse(savedTestCases));
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (description) localStorage.setItem('regex_description', description);
    localStorage.setItem('regex_flags', JSON.stringify(flags));
    localStorage.setItem('regex_test_cases', JSON.stringify(testCases));
  }, [description, flags, testCases]);
  useEffect(() => {
    if (!description.trim()) {
      setGeneratedRegex("");
      setExplanationSteps([]);
      return;
    }

    setIsGenerating(true);
    const timeoutId = setTimeout(() => {
      const { regex, steps } = generateRegex(description);
      setGeneratedRegex(regex);
      setExplanationSteps(steps);
      setIsGenerating(false);

      // Add to history if unique enough
      if (description.length > 5) {
          const newEntry = {
            id: Date.now().toString(),
            prompt: description,
            time: "Just now"
          };
          
          setHistory(prev => {
            if (prev.length > 0 && prev[0].prompt === description) return prev;
            return [newEntry, ...prev].slice(0, 5);
          });
      }
    }, 400); 

    return () => clearTimeout(timeoutId);
  }, [description]);

  const handleExampleSelect = (example: string) => {
    setDescription(example);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <main className="flex flex-col min-h-screen bg-background text-foreground selection:bg-indigo-500/30">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden pt-16">
        {/* Left Panel: Input Section */}
        <div className="w-full md:w-[40%] border-b md:border-b-0 md:border-r border-border">
          <InputPanel 
            description={description} 
            setDescription={setDescription} 
            isGenerating={isGenerating}
            flags={flags}
            setFlags={setFlags}
          />
        </div>

        {/* Right Panel: Output & Explanation */}
        <div className="w-full md:w-[60%] flex flex-col min-h-screen">
          <div className="flex-1 overflow-y-auto">
            <OutputPanel 
              regexValue={generatedRegex} 
              explanationSteps={explanationSteps}
              testCases={testCases}
              setTestCases={setTestCases}
              flags={flags}
            />
          </div>
          
          {/* Bottom Panel: History / Examples */}
          <div className="border-t border-zinc-800 bg-zinc-950/40 backdrop-blur-sm">
            <BottomPanel 
              onSelectExample={handleExampleSelect} 
              history={history}
              onClearHistory={handleClearHistory}
            />
          </div>
        </div>
      </div>

      {/* Footer Area */}
      <footer className="w-full border-t border-border bg-background px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/50">
          © 2026 Regex Builder Pro. All Rights Reserved.
        </p>
        <div className="flex items-center gap-2">
           <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/30">Made by</span>
           <span className="text-[11px] font-black uppercase tracking-widest text-foreground">Naveenkumar</span>
        </div>
      </footer>
    </main>
  );
}
