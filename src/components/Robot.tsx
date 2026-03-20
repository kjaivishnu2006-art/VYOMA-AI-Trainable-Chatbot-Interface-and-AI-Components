import React from 'react';
import { motion } from 'motion/react';

interface RobotProps {
  size?: number;
  className?: string;
  mood?: 'happy' | 'thinking' | 'sleeping' | 'excited';
  glowColor?: string;
  isFloating?: boolean;
  type?: 'classic' | 'futuristic';
  primaryColor?: string;
  accessory?: 'none' | 'headphones' | 'glasses' | 'tie' | 'hat';
}

export const Robot: React.FC<RobotProps> = ({ 
  size = 100, 
  className = "", 
  mood = 'happy', 
  glowColor = "#22D3EE",
  isFloating = true,
  type = 'classic',
  primaryColor = "#1E293B",
  accessory = 'none'
}) => {
  const floatTransition = isFloating ? {
    y: {
      duration: 2,
      repeat: Infinity,
      repeatType: "reverse" as const,
      ease: "easeInOut" as any
    }
  } : {};

  const renderAccessory = () => {
    switch (accessory) {
      case 'headphones':
        return (
          <g>
            <rect x="20" y="35" width="8" height="20" rx="4" fill={glowColor} opacity="0.8" />
            <rect x="72" y="35" width="8" height="20" rx="4" fill={glowColor} opacity="0.8" />
            <path d="M25 35C25 20 75 20 75 35" stroke={glowColor} strokeWidth="4" fill="none" opacity="0.6" />
          </g>
        );
      case 'glasses':
        return (
          <g>
            <rect x="30" y="40" width="18" height="12" rx="2" stroke={glowColor} strokeWidth="2" fill="none" />
            <rect x="52" y="40" width="18" height="12" rx="2" stroke={glowColor} strokeWidth="2" fill="none" />
            <line x1="48" y1="46" x2="52" y2="46" stroke={glowColor} strokeWidth="2" />
            <line x1="25" y1="46" x2="30" y2="46" stroke={glowColor} strokeWidth="1" />
            <line x1="70" y1="46" x2="75" y2="46" stroke={glowColor} strokeWidth="1" />
          </g>
        );
      case 'tie':
        return (
          <path d="M45 75L50 85L55 75L50 70Z" fill="#EF4444" />
        );
      case 'hat':
        return (
          <g>
            <rect x="20" y="15" width="60" height="5" rx="2" fill="#334155" />
            <rect x="35" y="5" width="30" height="10" rx="2" fill="#334155" />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      className={`relative inline-block ${className}`}
      animate={isFloating ? { y: [0, -10, 0] } : {}}
      transition={floatTransition}
      style={{ width: size, height: size }}
    >
      {/* Glow Effect */}
      <div 
        className="absolute inset-0 blur-2xl opacity-20 rounded-full"
        style={{ backgroundColor: glowColor }}
      />
      
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10"
      >
        {type === 'classic' ? (
          <>
            {/* Antenna */}
            <motion.circle 
              cx="50" cy="15" r="4" 
              fill={glowColor}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <line x1="50" y1="15" x2="50" y2="25" stroke="white" strokeWidth="2" strokeLinecap="round" />

            {/* Head/Body (Unified rounded shape) */}
            <rect x="25" y="25" width="50" height="50" rx="20" fill={primaryColor} stroke="white" strokeWidth="2" />
            
            {/* Face Screen */}
            <rect x="32" y="35" width="36" height="25" rx="8" fill="#0F172A" />

            {/* Eyes */}
            {mood === 'happy' && (
              <>
                <motion.circle 
                  cx="42" cy="45" r="3" 
                  fill={glowColor}
                  animate={{ scaleY: [1, 0.1, 1] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                />
                <motion.circle 
                  cx="58" cy="45" r="3" 
                  fill={glowColor}
                  animate={{ scaleY: [1, 0.1, 1] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                />
              </>
            )}
            {mood === 'thinking' && (
              <>
                <motion.rect 
                  x="39" y="44" width="6" height="2" rx="1" 
                  fill={glowColor}
                  animate={{ x: [39, 41, 39] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                <motion.rect 
                  x="55" y="44" width="6" height="2" rx="1" 
                  fill={glowColor}
                  animate={{ x: [55, 53, 55] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              </>
            )}
            {mood === 'excited' && (
              <>
                <path d="M38 48L42 42L46 48" stroke={glowColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M54 48L58 42L62 48" stroke={glowColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </>
            )}

            {/* Mouth */}
            {mood === 'happy' && (
              <path d="M43 53C43 53 46 56 50 56C54 56 57 53 57 53" stroke={glowColor} strokeWidth="2" strokeLinecap="round" />
            )}
            {mood === 'thinking' && (
              <rect x="45" y="53" width="10" height="2" rx="1" fill={glowColor} />
            )}
            {mood === 'excited' && (
              <circle cx="50" cy="54" r="3" fill={glowColor} />
            )}

            {/* Arms */}
            <motion.path 
              d="M25 50H15" 
              stroke="white" strokeWidth="2" strokeLinecap="round"
              animate={mood === 'excited' ? { rotate: [-20, 20, -20] } : {}}
              style={{ originX: "25px", originY: "50px" }}
            />
            <motion.path 
              d="M75 50H85" 
              stroke="white" strokeWidth="2" strokeLinecap="round"
              animate={mood === 'excited' ? { rotate: [20, -20, 20] } : {}}
              style={{ originX: "75px", originY: "50px" }}
            />

            {/* Legs/Base */}
            <rect x="40" y="75" width="4" height="10" rx="2" fill="white" />
            <rect x="56" y="75" width="4" height="10" rx="2" fill="white" />

            {/* Accessory */}
            {renderAccessory()}
          </>
        ) : (
          <>
            {/* Futuristic Robot (Inspired by image) */}
            {/* Head */}
            <rect x="30" y="20" width="40" height="35" rx="15" fill={primaryColor} stroke={glowColor} strokeWidth="1.5" />
            
            {/* Side Antennas/Ears */}
            <rect x="22" y="30" width="8" height="15" rx="4" fill="#1E293B" stroke={glowColor} strokeWidth="1" />
            <rect x="70" y="30" width="8" height="15" rx="4" fill="#1E293B" stroke={glowColor} strokeWidth="1" />
            
            {/* Top Antenna */}
            <motion.circle 
              cx="50" cy="12" r="3" 
              fill={glowColor}
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <line x1="50" y1="12" x2="50" y2="20" stroke={glowColor} strokeWidth="1" />

            {/* Face Screen */}
            <rect x="35" y="25" width="30" height="25" rx="10" fill="#020617" />

            {/* Digital Eyes (Grid of dots) */}
            <g>
              {mood === 'happy' && (
                <>
                  <circle cx="42" cy="35" r="1.5" fill={glowColor} />
                  <circle cx="45" cy="35" r="1.5" fill={glowColor} />
                  <circle cx="55" cy="35" r="1.5" fill={glowColor} />
                  <circle cx="58" cy="35" r="1.5" fill={glowColor} />
                  <path d="M40 42C40 42 45 45 50 45C55 45 60 42 60 42" stroke={glowColor} strokeWidth="1.5" strokeLinecap="round" />
                </>
              )}
              {mood === 'thinking' && (
                <>
                  <rect x="40" y="34" width="6" height="1.5" fill={glowColor} />
                  <rect x="54" y="34" width="6" height="1.5" fill={glowColor} />
                  <rect x="45" y="42" width="10" height="1.5" fill={glowColor} />
                </>
              )}
              {mood === 'excited' && (
                <>
                  <circle cx="42" cy="35" r="2" fill={glowColor} />
                  <circle cx="58" cy="35" r="2" fill={glowColor} />
                  <circle cx="50" cy="42" r="2.5" fill={glowColor} />
                </>
              )}
            </g>

            {/* Neck */}
            <rect x="45" y="55" width="10" height="5" fill="#1E293B" />

            {/* Body */}
            <rect x="32" y="60" width="36" height="25" rx="8" fill="#1E293B" stroke={glowColor} strokeWidth="1" />
            <circle cx="50" cy="72" r="4" fill={glowColor} opacity="0.5" />
            <motion.circle 
              cx="50" cy="72" r="2" 
              fill={glowColor}
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />

            {/* Arms (Segmented) */}
            <g>
              {/* Left Arm */}
              <rect x="24" y="62" width="8" height="4" rx="2" fill="#1E293B" />
              <motion.path 
                d="M24 64L15 75" 
                stroke={glowColor} strokeWidth="2" strokeLinecap="round"
                animate={mood === 'excited' ? { rotate: [-10, 10, -10] } : {}}
                style={{ originX: "24px", originY: "64px" }}
              />
              {/* Right Arm */}
              <rect x="68" y="62" width="8" height="4" rx="2" fill="#1E293B" />
              <motion.path 
                d="M76 64L85 75" 
                stroke={glowColor} strokeWidth="2" strokeLinecap="round"
                animate={mood === 'excited' ? { rotate: [10, -10, 10] } : {}}
                style={{ originX: "76px", originY: "64px" }}
              />
            </g>

            {/* Legs */}
            <rect x="40" y="85" width="6" height="10" rx="3" fill="#1E293B" stroke={glowColor} strokeWidth="1" />
            <rect x="54" y="85" width="6" height="10" rx="3" fill="#1E293B" stroke={glowColor} strokeWidth="1" />

            {/* Accessory */}
            {renderAccessory()}
          </>
        )}
      </svg>
    </motion.div>
  );
};
