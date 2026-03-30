"use client";

import React, { useEffect, useState } from 'react';
import { Github, Sun, Moon, Sparkles, Linkedin } from 'lucide-react';
import { useTheme } from 'next-themes';

const Navbar = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return (
    <nav className="sticky top-0 z-50 w-full glass-card px-6 py-3 border-b border-border/40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 shadow-inner">
                    <Sparkles className="h-5 w-5" />
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-bold tracking-tight text-foreground">Regex Builder</span>
                    <span className="text-[10px] text-muted-foreground font-medium">AI-Powered Pattern Designer</span>
                </div>
            </div>
        </div>
    </nav>
  );

  return (
    <nav className="sticky top-0 z-50 w-full glass-card px-6 py-3 border-b border-border/40">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 shadow-inner animate-pulse">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-foreground text-glow">Regex Builder</span>
            <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Professional Tool</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2.5 rounded-xl bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all border border-border shadow-sm active:scale-95"
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <div className="h-6 w-px bg-border mx-1 hidden sm:block" />
          
          <a 
            href="https://www.linkedin.com/in/naveenkumar-m-4024b7245/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl text-muted-foreground hover:text-[#0A66C2] hover:bg-[#0A66C2]/10 transition-all border border-transparent hover:border-[#0A66C2]/30 active:scale-95"
            title="LinkedIn"
          >
            <Linkedin className="h-4 w-4" />
          </a>

          <a 
            href="https://github.com/naveenkumar752" 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-all border border-transparent hover:border-border active:scale-95"
            title="GitHub"
          >
            <Github className="h-4 w-4" />
          </a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
