"use client";

import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { AutomatonEngine } from '@/lib/automaton';
import { ZoomIn, ZoomOut, RefreshCw, Layers } from 'lucide-react';

// Initialize mermaid
mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  themeVariables: {
    primaryColor: '#6366f1',
    primaryTextColor: '#fff',
    primaryBorderColor: '#4338ca',
    lineColor: '#6366f1',
    secondaryColor: '#10b981',
    tertiaryColor: '#f59e0b',
  },
  flowchart: {
    curve: 'basis',
    useMaxWidth: false,
    htmlLabels: true,
  },
});

const VisualAutomaton = ({ regex }: { regex: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const renderGraph = async () => {
      if (!regex) {
        setSvg("");
        return;
      }

      setIsRendering(true);
      setError(null);
      
      try {
        const engine = new AutomatonEngine();
        const graph = engine.build(regex);
        const mermaidDefinition = engine.toMermaid(graph);
        
        const id = `mermaid-graph-${Date.now()}`;
        const { svg: renderedSvg } = await mermaid.render(id, mermaidDefinition);
        
        // Inject styling to ensure the SVG doesn't shrink and respects our zoom
        const styledSvg = renderedSvg.replace(
          /<svg/, 
          '<svg style="max-width: none; height: auto;"'
        );
        
        setSvg(styledSvg);
      } catch (err) {
        console.error("Mermaid error:", err);
        setError("Could not generate automaton for this regex. It may be too complex or invalid.");
      } finally {
        setIsRendering(false);
      }
    };

    const timer = setTimeout(renderGraph, 500); // Debounce
    return () => clearTimeout(timer);
  }, [regex]);

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.2, 3));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.5));
  const handleReset = () => setScale(1);

  return (
    <div className="flex flex-col h-full bg-secondary/10 rounded-2xl border border-border overflow-hidden backdrop-blur-md shadow-inner">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-secondary/30 border-b border-border/50">
        <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-indigo-500" />
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Flow Diagram</span>
        </div>
        
        <div className="flex items-center gap-2">
           <div className="flex items-center gap-1 p-1 rounded-lg bg-background/50 border border-border/50 mr-2">
              <button 
                onClick={handleZoomOut}
                className="p-1 rounded-md hover:bg-secondary text-muted-foreground transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button 
                onClick={handleReset}
                className="px-2 py-0.5 rounded-md hover:bg-secondary text-[10px] font-bold text-muted-foreground transition-colors"
                title="Reset Zoom"
              >
                {Math.round(scale * 100)}%
              </button>
              <button 
                onClick={handleZoomIn}
                className="p-1 rounded-md hover:bg-secondary text-muted-foreground transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
           </div>
           
           <div className="h-4 w-px bg-border/50 mr-2" />

           <div className="flex items-center gap-1.5">
              {isRendering && <RefreshCw className="h-3 w-3 text-indigo-500 animate-spin" />}
              <div className="h-3 w-3 rounded-full bg-indigo-500/20 flex items-center justify-center">
                <div className="h-1 w-1 rounded-full bg-indigo-500" />
              </div>
              <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-50">NFA Engine</span>
           </div>
        </div>
      </div>

      {/* Diagram Area */}
      <div className="flex-1 relative overflow-auto p-4 md:p-12 min-h-[500px] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px]">
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-2">
            <p className="text-xs text-rose-500 font-medium">{error}</p>
            <p className="text-[10px] text-muted-foreground">Supported: Literals, Groups (), Alternation |, Quantifiers *, +, ?</p>
          </div>
        ) : svg ? (
          <div 
            className="transition-transform duration-200 origin-top-left inline-block"
            style={{ transform: `scale(${scale})` }}
            dangerouslySetInnerHTML={{ __html: svg }} 
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-muted-foreground/30">
            <Layers className="h-12 w-12 stroke-[1px]" />
            <p className="text-[10px] font-bold uppercase tracking-widest">Waiting for Pattern...</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="px-6 py-4 bg-secondary/20 border-t border-border/40 flex flex-wrap gap-6 items-center justify-center">
         <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-indigo-500" />
           <span className="text-[10px] font-bold uppercase tracking-tighter text-muted-foreground/60">Start State</span>
         </div>
         <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full border border-emerald-500 bg-emerald-500/20" />
           <span className="text-[10px] font-bold uppercase tracking-tighter text-muted-foreground/60">Accept State</span>
         </div>
         <div className="flex items-center gap-2">
           <span className="text-[10px] font-mono font-bold text-indigo-500">ε</span>
           <span className="text-[10px] font-bold uppercase tracking-tighter text-muted-foreground/60">Epsilon (Free)</span>
         </div>
      </div>
    </div>
  );
};

export default VisualAutomaton;
