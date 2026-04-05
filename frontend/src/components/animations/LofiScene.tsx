import React from 'react';

export const LofiScene: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-[-1] bg-gradient-to-b from-[#0a0718] via-[#1a113b] to-[#04010a]">
      
      {/* Dynamic Starry Sky */}
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
         <defs>
            <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.8" />
              <stop offset="30%" stopColor="#fef08a" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </radialGradient>
            
            <filter id="blur-star">
               <feGaussianBlur stdDeviation="1.5" />
            </filter>
         </defs>

         {/* Moon with heavy glow */}
         <circle cx="85%" cy="15%" r="150" fill="url(#moon-glow)" className="animate-pulse" style={{ animationDuration: '8s' }} />
         <path d="M 85% 15% A 40 40 0 1 0 85% 10% A 50 50 0 1 1 85% 15% Z" fill="#fff" opacity="0.9" transform="translate(-20, 20) scale(1.5)" />
         
         {/* Complex Stars */}
         <g fill="#fff" opacity="0.8">
           {[...Array(30)].map((_, i) => (
             <circle 
               key={i}
               cx={`${Math.random() * 100}%`} 
               cy={`${Math.random() * 60}%`} 
               r={Math.random() * 1.5 + 0.5} 
               className="animate-star-twinkle" 
               style={{ animationDelay: `${Math.random() * 5}s` }} 
             />
           ))}
         </g>
         
         {/* Floating Light Particles */}
         <g fill="#a78bfa" opacity="0.6" filter="url(#blur-star)">
           {[...Array(15)].map((_, i) => (
             <circle 
               key={`particle-${i}`}
               cx={`${Math.random() * 100}%`} 
               cy={`${Math.random() * 100}%`} 
               r={Math.random() * 3 + 1} 
               className="animate-particle-float" 
               style={{ animationDelay: `${Math.random() * 8}s`, animationDuration: `${10 + Math.random() * 5}s` }} 
             />
           ))}
         </g>

         {/* Slowly Drifting Mist Layers */}
         <path d="M -200 400 Q 200 350 500 450 T 1200 400 L 1200 600 L -200 600 Z" fill="#a78bfa" opacity="0.1" filter="url(#blur-star)" className="animate-mist-drift" />
         <path d="M -200 500 Q 300 450 700 550 T 1400 450 L 1400 700 L -200 700 Z" fill="#8b5cf6" opacity="0.05" filter="url(#blur-star)" className="animate-mist-drift" style={{ animationDelay: '-20s', animationDuration: '60s' }} />
      </svg>

      {/* Birds absolute layer */}
      <div className="absolute inset-0 z-0">
        <svg viewBox="0 0 1000 500" width="100%" height="100%" preserveAspectRatio="none">
           {/* Bird 1 */}
           <g className="animate-bird-fly" fill="#000" opacity="0.5">
             <path d="M0,0 Q5,-5 10,0 Q5,0 0,0" className="animate-wing-flap" transform-origin="5 0" />
           </g>
           {/* Bird 2 */}
           <g className="animate-bird-fly-delayed" fill="#000" opacity="0.4" transform="translate(-20, 10)">
             <path d="M0,0 Q4,-4 8,0 Q4,0 0,0" className="animate-wing-flap" transform-origin="4 0" style={{ animationDelay: '0.1s' }} />
           </g>
        </svg>
      </div>

      {/* Foreground Scene: Desktop, Girl, Window/Tree, Coffee */}
      <div className="absolute bottom-0 w-full h-[60vh] max-h-[600px] z-10 flex items-end justify-center pointer-events-none">
        <svg viewBox="0 0 1200 600" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" className="drop-shadow-2xl">
          <defs>
             {/* Window Glow Filter */}
             <radialGradient id="desk-lamp" cx="50%" cy="50%" r="50%">
               <stop offset="0%" stopColor="#fef08a" stopOpacity="0.4" />
               <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
             </radialGradient>
             <linearGradient id="window-frame" x1="0" y1="0" x2="1" y2="0">
               <stop offset="0%" stopColor="#0f172a" />
               <stop offset="100%" stopColor="#1e293b" />
             </linearGradient>
          </defs>

          {/* Large Window Frame Background */}
          <rect x="50" y="50" width="1100" height="400" fill="#020617" opacity="0.5" rx="10" />
          <path d="M 50 50 L 1150 50 L 1150 450 L 50 450 Z" fill="none" stroke="url(#window-frame)" strokeWidth="15" rx="10" />
          <line x1="600" y1="50" x2="600" y2="450" stroke="url(#window-frame)" strokeWidth="15" />
          <line x1="50" y1="250" x2="1150" y2="250" stroke="url(#window-frame)" strokeWidth="15" />

          {/* Tree Branch Outside Window (Left Side) */}
          <g transform="translate(30, 150)">
            <path d="M -50 150 Q 150 100 300 50 L 320 60 Q 150 120 -50 180 Z" fill="#020617" />
            <path d="M 150 100 Q 200 50 250 -20 Q 230 -10 180 80 Z" fill="#020617" />
            
            {/* Leaves */}
            <circle cx="280" cy="30" r="40" fill="#0f172a" opacity="0.9" />
            <circle cx="320" cy="60" r="30" fill="#0f172a" opacity="0.8" />
            <circle cx="250" cy="-20" r="35" fill="#0f172a" opacity="0.9" />

            {/* Squirrel Peeking */}
            <g transform="translate(180, 80) scale(0.6)" className="animate-squirrel-peek" transform-origin="0 0">
               <path d="M 0 0 C -20 -40 20 -60 40 -20 C 60 20 20 40 0 0 Z" fill="#451a03" /> {/* Body/Tail */}
               <circle cx="30" cy="-30" r="15" fill="#78350f" /> {/* Head */}
               <circle cx="25" cy="-35" r="2" fill="#000" /> {/* Eye */}
               <path d="M 25 -40 L 20 -50 L 35 -45 Z" fill="#78350f" /> {/* Ear */}
            </g>
          </g>

          {/* The Desk Surface */}
          <path d="M 0 450 L 1200 450 L 1200 600 L 0 600 Z" fill="#0f0a1c" />
          <path d="M 0 450 Q 600 470 1200 450 L 1200 460 Q 600 480 0 460 Z" fill="#2d1b4e" />

          {/* High-Quality Animated Lamp */}
          <g transform="translate(200, 450)">
             {/* Arm */}
             <path d="M -50 0 L -20 -200 L 80 -150" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
             <circle cx="-50" cy="-5" r="30" fill="#1e1b4b" />
             {/* Shade */}
             <path d="M 60 -180 C 120 -200 150 -130 110 -100 L 50 -130 Z" fill="#1e1b4b" />
             <path d="M 50 -130 L 110 -100 L 70 -90 Z" fill="#fef08a" className="animate-flicker" />
             {/* Glow Light */}
             <polygon points="80,-115 500,450 -100,450" fill="url(#desk-lamp)" className="animate-flicker" style={{ mixBlendMode: 'screen' }} />
          </g>

          {/* Coffee Mug with Highly Detailed Steam */}
          <g transform="translate(850, 450)">
             {/* Dynamic Steam Paths */}
             <g opacity="0.7">
               <path d="M -15 -80 Q -40 -130 -10 -180" fill="none" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" className="animate-steam" filter="url(#blur-star)" />
               <path d="M 5 -90 Q 30 -140 0 -190" fill="none" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" className="animate-steam-2" filter="url(#blur-star)" />
               <path d="M 25 -70 Q 10 -120 30 -170" fill="none" stroke="#94a3b8" strokeWidth="7" strokeLinecap="round" className="animate-steam-3" filter="url(#blur-star)" />
             </g>
             <ellipse cx="10" cy="-5" rx="50" ry="15" fill="#020617" /> {/* Shadow */}
             <path d="M 50 -40 Q 80 -40 80 -15 Q 80 10 40 0" fill="none" stroke="#2563eb" strokeWidth="14" strokeLinecap="round" /> {/* Handle */}
             <path d="M -40 0 C -40 15 60 15 60 0 C 65 -70 65 -80 50 -80 L -30 -80 C -45 -80 -45 -70 -40 0 Z" fill="#1e293b" /> {/* Cup Body */}
             <ellipse cx="10" cy="-80" rx="40" ry="10" fill="#0f172a" /> {/* Liquid Rim */}
             <ellipse cx="10" cy="-80" rx="35" ry="7" fill="#451a03" /> {/* Liquid Coffee */}
          </g>

          {/* Plant / Aesthetic Decor */}
          <g transform="translate(1000, 450)">
             <path d="M -30 0 L 30 0 L 20 -60 L -20 -60 Z" fill="#bd93f9" />
             <path d="M 0 -60 Q -50 -120 -80 -90 Q -40 -60 0 -60" fill="#50fa7b" />
             <path d="M 0 -60 Q 50 -140 80 -100 Q 40 -50 0 -60" fill="#50fa7b" />
             <path d="M 0 -60 Q 0 -150 -20 -150 Q -10 -100 0 -60" fill="#50fa7b" />
          </g>

          {/* Lofi Girl character */}
          <g transform="translate(550, 460)">
             {/* Open Book */}
             <path d="M -150 0 L 50 0 L 30 -30 L -120 -30 Z" fill="#f8fafc" />
             <path d="M -50 -30 L -50 0" stroke="#cbd5e1" strokeWidth="2" />
             <path d="M -100 -20 L -60 -20 M -100 -10 L -60 -10" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
             
             {/* Body Focus */}
             <path d="M -120 0 C -120 -120 -70 -160 0 -160 C 70 -160 120 -120 120 0 Z" fill="#312e81" /> {/* Deep purple oversized hoodie */}
             
             {/* Head & Hair */}
             <g className="animate-breathe" transform-origin="0 -160">
                {/* Hair Underneath */}
                <path d="M -90 -160 L -120 -100 L -70 -100 Z" fill="#171717" />
                <path d="M 90 -160 L 120 -100 L 70 -100 Z" fill="#171717" />
                
                {/* Neck/Face */}
                <path d="M -30 -160 L -30 -220 L 30 -220 L 30 -160 Z" fill="#fcd34d" />
                <circle cx="0" cy="-210" r="75" fill="#fde68a" />
                
                {/* Hair Top / Bangs / Headphones */}
                <path d="M -90 -200 C -90 -300 90 -300 90 -200 C 90 -180 80 -180 80 -200 C 80 -280 -80 -280 -80 -200 C -80 -180 -90 -180 -90 -200 Z" fill="#171717" />
                {/* Big Headphones */}
                <circle cx="-75" cy="-210" r="25" fill="#0f172a" />
                <circle cx="75" cy="-210" r="25" fill="#0f172a" />
                <circle cx="-75" cy="-210" r="15" fill="#38bdf8" opacity="0.8" />
                <circle cx="75" cy="-210" r="15" fill="#38bdf8" opacity="0.8" />

                {/* Face Details */}
                <circle cx="-35" cy="-210" r="8" fill="#ec4899" opacity="0.4" /> {/* Blush */}
                <circle cx="35" cy="-210" r="8" fill="#ec4899" opacity="0.4" />
                <path d="M -10 -195 Q 0 -190 10 -195" fill="none" stroke="#451a03" strokeWidth="2" strokeLinecap="round" /> {/* Mouth */}
                
                {/* High Detail Blinking Eyes */}
                <g>
                  {/* Left Eye Base */}
                  <ellipse cx="-35" cy="-225" rx="15" ry="4" stroke="#451a03" strokeWidth="4" fill="none" />
                  <ellipse cx="35" cy="-225" rx="15" ry="4" stroke="#451a03" strokeWidth="4" fill="none" />
                  
                  {/* Blink Eyelids Overlay overlaying the eyes completely when animated */}
                  <rect x="-55" y="-235" width="40" height="20" fill="#fde68a" className="animate-blink" transform-origin="-35 -225" />
                  <rect x="15" y="-235" width="40" height="20" fill="#fde68a" className="animate-blink" transform-origin="35 -225" />
                </g>
             </g>

             {/* Right Arm (Static leaning) */}
             <path d="M 60 -130 C 130 -100 130 -10 60 -10" fill="none" stroke="#28266e" strokeWidth="35" strokeLinecap="round" />
             <circle cx="60" cy="-10" r="18" fill="#fde68a" />

             {/* Left Arm (Writing Animation) */}
             <g className="animate-write" transform-origin="0 -20">
                <path d="M -60 -140 Q -100 -50 0 -20" fill="none" stroke="#312e81" strokeWidth="35" strokeLinecap="round" />
                <circle cx="0" cy="-20" r="18" fill="#fde68a" />
                {/* Pencil */}
                <line x1="-10" y1="-10" x2="-35" y2="25" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
                <line x1="-35" y1="25" x2="-40" y2="30" stroke="#171717" strokeWidth="4" strokeLinecap="round" />
             </g>
          </g>

          {/* Floating Lofi Music Notes */}
          <text x="450" y="200" fill="#a78bfa" fontSize="40" className="animate-float" opacity="0.6">♫</text>
          <text x="750" y="150" fill="#f472b6" fontSize="30" className="animate-float-slow" opacity="0.5">♪</text>
          <text x="350" y="300" fill="#38bdf8" fontSize="25" className="animate-float" style={{ animationDelay: '2s' }} opacity="0.7">♬</text>

        </svg>
      </div>

    </div>
  );
};
