import React from 'react';
import { cn } from '@/lib/utils';

export const StudyScene: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn("absolute inset-0 pointer-events-none overflow-hidden select-none flex flex-col justify-end isolate", className)}>
      {/* Night Sky Elements */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Floating Text */}
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 animate-text-float opacity-80">
          <h1 className="text-[#e2ceb1] font-serif italic text-4xl md:text-6xl lg:text-7xl font-bold tracking-wider text-center" style={{ textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
            You Can DO It!
          </h1>
          <p className="text-[#e2ceb1] font-serif text-xl md:text-2xl text-center mt-2 tracking-widest uppercase">
            - Coffee ♥ -
          </p>
        </div>

        {/* Stars */}
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <g fill="#f8e5c1" opacity="0.8">
            <circle cx="15%" cy="20%" r="2" className="animate-star-twinkle" style={{ animationDelay: '0s' }} />
            <circle cx="25%" cy="10%" r="1" className="animate-star-twinkle" style={{ animationDelay: '1s' }} />
            <circle cx="80%" cy="15%" r="3" className="animate-star-twinkle" style={{ animationDelay: '0.5s' }} />
            <circle cx="90%" cy="30%" r="1" className="animate-star-twinkle" style={{ animationDelay: '1.2s' }} />
            <circle cx="10%" cy="40%" r="2" className="animate-star-twinkle" style={{ animationDelay: '0.8s' }} />
            <circle cx="85%" cy="50%" r="1.5" className="animate-star-twinkle" style={{ animationDelay: '2s' }} />
            <path d="M 10 10 L 15 5 L 20 10 L 15 15 Z" transform="translate(600, 100) scale(0.5)" className="animate-star-twinkle" />
            <path d="M 10 10 L 15 5 L 20 10 L 15 15 Z" transform="translate(200, 300) scale(0.8)" className="animate-star-twinkle" style={{ animationDelay: '1.5s' }} />
            <path d="M 10 10 L 15 5 L 20 10 L 15 15 Z" transform="translate(800, 250) scale(0.6)" className="animate-star-twinkle" style={{ animationDelay: '0.3s' }} />
          </g>
          {/* Crescent Moon */}
          <path d="M 100 150 A 40 40 0 1 0 160 90 A 50 50 0 1 1 100 150 Z" fill="#f8e5c1" className="animate-float-slow opacity-90" />
        </svg>
      </div>

      {/* Main Illustration Area - Anchored Bottom */}
      <div className="relative w-full max-w-4xl mx-auto h-[400px] md:h-[500px] z-10 flex items-end justify-center">
        <svg viewBox="0 0 1000 500" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" className="drop-shadow-2xl">
          <defs>
            <radialGradient id="lamp-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Desk Surface */}
          <path d="M 50 480 Q 500 500 950 480 L 1000 500 L 0 500 Z" fill="#4a3b32" />
          <path d="M 50 480 Q 500 500 950 480 L 900 460 Q 500 480 100 460 Z" fill="#6b5344" />

          {/* Books Stack (Left) */}
          <g transform="translate(200, 460)">
            <rect x="-80" y="-20" width="160" height="20" rx="2" fill="#3b82f6" />
            <rect x="-70" y="-35" width="140" height="15" rx="2" fill="#10b981" />
            <rect x="-75" y="-55" width="150" height="20" rx="2" fill="#ef4444" />
            <rect x="-65" y="-70" width="130" height="15" rx="2" fill="#8b5cf6" />
            <line x1="-80" y1="-10" x2="80" y2="-10" stroke="#fff" strokeOpacity="0.5" strokeWidth="1" />
            <line x1="-75" y1="-45" x2="75" y2="-45" stroke="#fff" strokeOpacity="0.5" strokeWidth="1" />
          </g>

          {/* Coffee Mug (Right) */}
          <g transform="translate(750, 460)">
            {/* Steam Elements */}
            <g opacity="0.6">
              <path d="M -15 -60 Q -30 -100 -10 -140" fill="none" stroke="#e2ceb1" strokeWidth="8" strokeLinecap="round" className="animate-steam" />
              <path d="M 5 -70 Q 20 -110 5 -150" fill="none" stroke="#e2ceb1" strokeWidth="6" strokeLinecap="round" className="animate-steam-2" />
              <path d="M 25 -50 Q 15 -90 35 -130" fill="none" stroke="#e2ceb1" strokeWidth="7" strokeLinecap="round" className="animate-steam-3" />
            </g>
            {/* Shadow */}
            <ellipse cx="10" cy="0" rx="40" ry="10" fill="#2d2218" />
            {/* Handle */}
            <path d="M 40 -30 Q 70 -30 70 -15 Q 70 0 35 0" fill="none" stroke="#ec4899" strokeWidth="12" strokeLinecap="round" />
            {/* Mug Body */}
            <path d="M -35 0 C -35 15 55 15 55 0 C 60 -50 60 -60 50 -60 L -30 -60 C -40 -60 -40 -50 -35 0 Z" fill="#fbcfe8" />
            {/* Mug Face */}
            <circle cx="-5" cy="-30" r="3" fill="#1f2937" />
            <circle cx="25" cy="-30" r="3" fill="#1f2937" />
            <path d="M 5 -20 Q 10 -5 15 -20 Z" fill="#ef4444" />
          </g>

          {/* Lamp (Far Left) */}
          <g transform="translate(180, 460)">
            <line x1="-50" y1="0" x2="-20" y2="-250" stroke="#1f2937" strokeWidth="8" strokeLinecap="round" />
            <line x1="-20" y1="-250" x2="100" y2="-180" stroke="#1f2937" strokeWidth="8" strokeLinecap="round" />
            {/* Lamp Shade */}
            <path d="M 80 -195 C 130 -220 160 -150 140 -120 L 70 -160 Z" fill="#111827" />
            {/* Light Bulb & Glow */}
            <circle cx="120" cy="-150" r="10" fill="#fef08a" className="animate-flicker" />
            <polygon points="120,-150 600,460 -100,460" fill="url(#lamp-glow)" className="animate-flicker" style={{ mixBlendMode: 'screen' }} />
          </g>

          {/* Character */}
          <g transform="translate(480, 460)">
            {/* Paper */}
            <path d="M -80 0 L 80 0 L 60 -40 L -60 -40 Z" fill="#f3f4f6" />
            {/* Body */}
            <path d="M -100 0 C -100 -80 -60 -120 0 -120 C 60 -120 100 -80 100 0 Z" fill="#65a30d" />
            {/* Head */}
            <g className="animate-breathe" transform-origin="0 -120">
              <circle cx="0" cy="-160" r="70" fill="#fcd34d" />
              {/* Hair Back / Bun */}
              <circle cx="-40" cy="-220" r="35" fill="#451a03" />
              <circle cx="30" cy="-230" r="40" fill="#451a03" />
              <path d="M -80 -140 C -90 -200 -20 -240 0 -240 C 40 -240 90 -200 80 -140 C 90 -100 -90 -100 -80 -140 Z" fill="#451a03" />
              {/* Ears */}
              <circle cx="-70" cy="-150" r="15" fill="#fcd34d" />
              <circle cx="70" cy="-150" r="15" fill="#fcd34d" />
              {/* Big Eyes */}
              <g>
                {/* Left Eye */}
                <ellipse cx="-30" cy="-150" rx="25" ry="32" fill="#fff" />
                <circle cx="-25" cy="-145" r="8" fill="#1e1b4b" />
                <circle cx="-20" cy="-150" r="3" fill="#fff" />
                {/* Right Eye */}
                <ellipse cx="30" cy="-150" rx="25" ry="32" fill="#fff" />
                <circle cx="25" cy="-145" r="8" fill="#1e1b4b" />
                <circle cx="30" cy="-150" r="3" fill="#fff" />
                {/* Eyelids (Blinking) */}
                <ellipse cx="-30" cy="-150" rx="26" ry="33" fill="#fcd34d" className="animate-blink" transform-origin="-30 -150" />
                <ellipse cx="30" cy="-150" rx="26" ry="33" fill="#fcd34d" className="animate-blink" transform-origin="30 -150" />
              </g>
              {/* Blush */}
              <ellipse cx="-55" cy="-125" rx="12" ry="6" fill="#ef4444" opacity="0.3" />
              <ellipse cx="55" cy="-125" rx="12" ry="6" fill="#ef4444" opacity="0.3" />
              {/* Mouth */}
              <path d="M -10 -115 C 0 -110 10 -115 10 -115" fill="none" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
            </g>

            {/* Arm & Hand Writing */}
            <g className="animate-write" transform-origin="40 -40">
              <path d="M 40 -100 Q 80 -60 10 -10" fill="none" stroke="#65a30d" strokeWidth="25" strokeLinecap="round" />
              <circle cx="10" cy="-10" r="12" fill="#fcd34d" />
              {/* Pencil */}
              <line x1="0" y1="0" x2="-20" y2="20" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
              <line x1="-20" y1="20" x2="-25" y2="25" stroke="#451a03" strokeWidth="4" />
            </g>
          </g>

          {/* Floating Notes / Sparkles */}
          <text x="350" y="250" fill="#fef08a" fontSize="30" className="animate-float" style={{ animationDelay: '0.5s' }}>✧</text>
          <text x="650" y="200" fill="#fbcfe8" fontSize="24" className="animate-float" style={{ animationDelay: '1.2s' }}>♪</text>
          <text x="450" y="150" fill="#a78bfa" fontSize="20" className="animate-float" style={{ animationDelay: '0.2s' }}>★</text>
        </svg>
      </div>

      {/* Dark gradient overlay to blend into the floor */}
      <div className="absolute bottom-0 w-full h-[150px] bg-gradient-to-t from-[#1e1b4b] to-transparent z-20 pointer-events-none" />
    </div>
  );
};
