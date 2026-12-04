'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import facts from '@/data/harsh-facts.json';

type FactCommand = keyof typeof facts;
const COMMANDS: FactCommand[] = ['projects', 'stack', 'contact', 'resume', 'education'];

export const AskHarshTerminal: React.FC = () => {
  const [input, setInput] = useState('');
  const [activeCommand, setActiveCommand] = useState<string>('projects');
  const [displayedText, setDisplayedText] = useState<string>(facts.projects);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runCommand = useCallback((raw: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    const isKnown = (COMMANDS as string[]).includes(cmd);
    const fullAnswer = isKnown
      ? facts[cmd as FactCommand]
      : `Unknown command "${raw.trim()}". Valid commands: ${COMMANDS.join(', ')}.`;

    setActiveCommand(cmd);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setDisplayedText(fullAnswer);
      return;
    }

    setDisplayedText('');
    let index = 0;

    const tick = () => {
      index += 1;
      setDisplayedText(fullAnswer.slice(0, index));
      if (index < fullAnswer.length) {
        timerRef.current = setTimeout(tick, 30);
      } else {
        timerRef.current = null;
      }
    };

    timerRef.current = setTimeout(tick, 30);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  return (
    <div
      className="bg-[#111116] border border-[#2D2D38] p-5 sm:p-6 space-y-4 font-mono text-xs text-[#F7F5F2]"
      aria-label="Ask about Harsh terminal panel"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-[#2D2D38] pb-3 text-[11px] uppercase tracking-wider">
        <span className="font-bold text-[#F7F5F2]">Ask about Harsh</span>
        <span className="text-[#2EE6A6]">LOCAL JSON</span>
      </div>

      {/* Quick Command Chips */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Quick query commands">
        {COMMANDS.map((cmd) => {
          const isCurrent = activeCommand === cmd;
          return (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className={`px-2.5 py-1.5 min-h-[34px] border text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
                isCurrent
                  ? 'bg-[#FF5A36] text-[#16161D] border-[#FF5A36] font-bold'
                  : 'bg-[#16161D] text-[#B9B9C4] border-[#2D2D38] hover:text-[#F7F5F2] hover:border-[#F7F5F2]'
              }`}
            >
              {cmd}
            </button>
          );
        })}
      </div>

      {/* Prompt Line */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 border border-[#2D2D38] bg-[#16161D] px-3 py-2">
        <span className="text-[#FF5A36] font-bold shrink-0" aria-hidden="true">
          &gt;
        </span>
        <label htmlFor="ask-harsh-input" className="sr-only">
          Type a command such as projects, stack, contact, resume, or education
        </label>
        <input
          id="ask-harsh-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type projects, stack, contact, resume, education..."
          className="w-full bg-transparent text-[#F7F5F2] placeholder:text-[#B9B9C4]/60 outline-none text-xs"
        />
        <button
          type="submit"
          className="px-2.5 py-1 bg-[#22222C] border border-[#2D2D38] text-[#F7F5F2] hover:border-[#FF5A36] text-[10px] uppercase tracking-wider cursor-pointer shrink-0"
        >
          Run
        </button>
      </form>

      {/* Output Area (fixed min-height keeps CLS = 0 during typing) */}
      <div
        aria-live="polite"
        className="min-h-[168px] p-3.5 bg-[#16161D] border border-[#2D2D38]/80 text-[#B9B9C4] leading-relaxed whitespace-pre-wrap break-words text-[12px]"
      >
        <div className="text-[#F7F5F2]/70 mb-1.5">$ {activeCommand}</div>
        <div className="text-[#F7F5F2]">{displayedText}</div>
      </div>
    </div>
  );
};
