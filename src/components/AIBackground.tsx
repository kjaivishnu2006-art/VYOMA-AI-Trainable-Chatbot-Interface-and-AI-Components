import React, { useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { MessageSquare, Activity } from 'lucide-react';
import { Robot } from './Robot';

export const AIBackground: React.FC<{ children: React.ReactNode; robotType?: 'classic' | 'futuristic' }> = ({ children, robotType = 'classic' }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  // Parallax motion values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth spring physics for parallax
  const springConfig = { damping: 25, stiffness: 150 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Transform values for different layers
  const layer1X = useTransform(smoothX, [0, 1], [-20, 20]);
  const layer1Y = useTransform(smoothY, [0, 1], [-20, 20]);
  const layer2X = useTransform(smoothX, [0, 1], [-40, 40]);
  const layer2Y = useTransform(smoothY, [0, 1], [-40, 40]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const x = clientX / window.innerWidth;
      const y = clientY / window.innerHeight;
      mouseX.set(x);
      mouseY.set(y);
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="relative min-h-screen w-full bg-[#0F172A] overflow-hidden font-sans text-slate-200 selection:bg-cyan-500/30">
      {/* Base Layer: Deep Slate */}
      <div className="absolute inset-0 z-0 bg-[#0F172A]" id="base-layer" />

      {/* Lighting Layer: Dynamic Neon Atmosphere */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" id="lighting-layer">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
            x: mousePos.x * 50,
            y: mousePos.y * 50
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[10%] -left-[10%] w-[80%] h-[80%] rounded-full bg-cyan-500/20 blur-[160px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.2, 0.1],
            x: -mousePos.x * 50,
            y: -mousePos.y * 50
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-[10%] -right-[10%] w-[80%] h-[80%] rounded-full bg-violet-500/20 blur-[160px]" 
        />
        
        {/* Moving Light Pulse */}
        <motion.div
          animate={{
            left: ['-20%', '120%'],
            top: ['20%', '80%'],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute w-96 h-96 bg-cyan-400/5 blur-[120px] rounded-full"
        />
      </div>

      {/* Dynamic Neural Network Layer with Pulses */}
      <div className="absolute inset-0 z-0 pointer-events-none" id="neural-network">
        <svg width="100%" height="100%" className="opacity-30">
          <defs>
            <linearGradient id="line-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
              <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
            </linearGradient>
            <filter id="glow-filter">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Animated Data Lines & Pulses */}
          {[...Array(15)].map((_, i) => {
            const x1 = Math.random() * 100;
            const y1 = Math.random() * 100;
            const x2 = Math.random() * 100;
            const y2 = Math.random() * 100;
            const cx = Math.random() * 100;
            const cy = Math.random() * 100;
            
            return (
              <g key={i}>
                {/* Static connection */}
                <path
                  d={`M ${x1}% ${y1}% Q ${cx}% ${cy}% ${x2}% ${y2}%`}
                  stroke="rgba(34, 211, 238, 0.08)"
                  strokeWidth="0.5"
                  fill="none"
                />
                {/* Pulsing data packet */}
                <motion.path
                  d={`M ${x1}% ${y1}% Q ${cx}% ${cy}% ${x2}% ${y2}%`}
                  stroke="#22D3EE"
                  strokeWidth="1.5"
                  fill="none"
                  filter="url(#glow-filter)"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ 
                    pathLength: [0, 0.3, 0],
                    pathOffset: [0, 1],
                    opacity: [0, 0.8, 0]
                  }}
                  transition={{ 
                    duration: 4 + Math.random() * 6, 
                    repeat: Infinity, 
                    ease: "easeInOut",
                    delay: i * 0.8
                  }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Pattern Layer: Static Circuits with Breathing Effect */}
      <motion.div 
        animate={{ opacity: [0.03, 0.08, 0.03] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 z-0 pointer-events-none" 
        id="pattern-layer"
      >
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="circuit-pattern" width="300" height="300" patternUnits="userSpaceOnUse">
              <path d="M 0 150 H 60 V 90 H 120 V 210 H 180 V 150 H 300" fill="none" stroke="#A78BFA" strokeWidth="0.5" />
              <circle cx="60" cy="90" r="1.5" fill="#A78BFA" />
              <circle cx="180" cy="150" r="1.5" fill="#A78BFA" />
              <path d="M 120 210 V 250 H 150" fill="none" stroke="#A78BFA" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#circuit-pattern)" />
        </svg>
      </motion.div>

      {/* Floating 3D-Style Elements with Parallax */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden" id="floating-elements" style={{ perspective: '1200px' }}>
        {/* Main Floating Robot Assistant */}
        <motion.div
          style={{ x: layer2X, y: layer2Y }}
          animate={{ 
            y: [0, -30, 0],
            rotateY: [0, 20, -20, 0],
            rotateX: [0, 15, -15, 0],
            scale: [1, 1.08, 1]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[10%] left-[5%] opacity-10"
        >
          <Robot size={180} mood="happy" glowColor="#22D3EE" type={robotType} />
        </motion.div>

        {/* Secondary Floating Robot */}
        <motion.div
          style={{ x: layer1X, y: layer1Y }}
          animate={{ 
            y: [0, 40, 0],
            rotateY: [0, -25, 25, 0],
            rotateX: [0, -20, 20, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-[15%] right-[10%] opacity-10"
        >
          <Robot size={150} mood="excited" glowColor="#A78BFA" type={robotType} />
        </motion.div>

        {/* Small Decorative Robots */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: `${Math.random() * 100}%`, 
              y: `${Math.random() * 100}%`,
              opacity: 0,
              scale: 0.2 + Math.random() * 0.3
            }}
            animate={{ 
              opacity: [0, 0.05, 0],
              y: [`${Math.random() * 100}%`, `${Math.random() * 100}%`],
              rotate: [0, 360]
            }}
            transition={{ 
              duration: 30 + Math.random() * 30, 
              repeat: Infinity, 
              ease: "linear",
              delay: i * 5
            }}
            className="absolute"
          >
            <Robot size={80} mood="sleeping" glowColor="#22D3EE" isFloating={false} type={robotType} />
          </motion.div>
        ))}

        {/* Floating Chat Bubbles with Depth */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: `${Math.random() * 100}%`, 
              y: '110%', 
              opacity: 0,
              scale: 0.3 + Math.random() * 0.7,
              z: -Math.random() * 500
            }}
            animate={{ 
              y: '-10%', 
              opacity: [0, 0.3, 0],
              x: [`${Math.random() * 100}%`, `${Math.random() * 100}%`],
              rotate: [0, 360]
            }}
            transition={{ 
              duration: 25 + Math.random() * 25, 
              repeat: Infinity, 
              ease: "linear",
              delay: i * 3
            }}
            className="absolute"
          >
            <div className="w-14 h-14 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 backdrop-blur-md flex items-center justify-center shadow-lg shadow-cyan-500/5">
              <MessageSquare size={20} className="text-cyan-400/30" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Scanline & Grid Effect */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
        <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      {/* Glassmorphism Overlay: Depth & Vignette */}
      <div className="absolute inset-0 z-0 pointer-events-none" id="glass-overlay">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#0F172A_100%)] opacity-60" />
        <div className="absolute inset-0 opacity-[0.03]">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <filter id="noiseFilter">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter="url(#noiseFilter)" />
          </svg>
        </div>
      </div>

      {/* Content Layer */}
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
};

