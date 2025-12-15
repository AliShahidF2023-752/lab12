"use client";

import { Rocket, Sparkles } from "lucide-react";

type HeaderProps = {
  onTitleClick: () => void;
};

export function Header({ onTitleClick }: HeaderProps) {
  return (
    <header className="absolute top-0 left-0 right-0 z-10 p-4 md:p-6 text-white">
      <div className="flex items-center justify-between mx-auto max-w-screen-2xl">
        <button
          onClick={onTitleClick}
          className="flex items-center gap-2 text-xl md:text-2xl font-bold tracking-wider hover:text-accent transition-colors"
          aria-label="Celestial Navigator Home"
        >
          <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-accent" />
          <span className="font-headline">CELESTIAL NAVIGATOR</span>
        </button>
      </div>
    </header>
  );
}
