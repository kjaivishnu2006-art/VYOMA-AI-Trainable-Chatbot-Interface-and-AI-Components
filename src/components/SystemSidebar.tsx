import React from 'react';
import { motion } from 'motion/react';
import { 
  Activity, 
  Cpu, 
  Network, 
  HardDrive,
  BarChart3,
  Zap
} from 'lucide-react';
import { Robot } from './Robot';

interface SystemSidebarProps {
  robotType: 'classic' | 'futuristic';
  isTyping: boolean;
}

export const SystemSidebar: React.FC<SystemSidebarProps> = ({ robotType, isTyping }) => {
  const stats = [
    { label: 'Neural Load', value: '12%', color: 'text-cyan-400' },
    { label: 'Synapse Speed', value: '450ms', color: 'text-indigo-400' },
    { label: 'Core Temp', value: '32°C', color: 'text-emerald-400' },
  ];

  return (
    <div className="hidden xl:flex w-72 flex-col border-l border-cyan-500/10 bg-slate-900/10 backdrop-blur-3xl p-6 space-y-8">
      {/* Mini Robot Monitor */}
      <div className="bg-slate-950/50 border border-white/5 rounded-3xl p-6 flex flex-col items-center gap-4">
        <div className="relative">
          <Robot size={60} mood={isTyping ? "thinking" : "happy"} type={robotType} isFloating={true} />
          {isTyping && (
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)]"
            />
          )}
        </div>
        <div className="text-center">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Monitor</p>
          <p className="text-xs font-bold text-white">{isTyping ? 'Processing Neural Request...' : 'System Idle - Monitoring'}</p>
        </div>
      </div>

      {/* Live Metrics */}
      <div className="space-y-4">
        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <Activity size={12} /> Live Metrics
        </h4>
        <div className="space-y-3">
          {stats.map(stat => (
            <div key={stat.label} className="bg-slate-950/30 border border-white/5 p-3 rounded-2xl">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-slate-400 font-bold">{stat.label}</span>
                <span className={`text-[10px] font-black ${stat.color}`}>{stat.value}</span>
              </div>
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  animate={{ width: [`${30 + Math.random() * 20}%`, `${50 + Math.random() * 20}%`, `${30 + Math.random() * 20}%`] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className={`h-full ${stat.color.replace('text-', 'bg-')}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hardware Status */}
      <div className="space-y-4">
        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <Cpu size={12} /> Hardware Status
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-slate-950/30 border border-white/5 rounded-2xl flex flex-col items-center gap-2">
            <Network size={16} className="text-indigo-400" />
            <span className="text-[8px] font-black text-slate-500 uppercase">Network</span>
            <span className="text-[10px] font-bold text-white">Stable</span>
          </div>
          <div className="p-3 bg-slate-950/30 border border-white/5 rounded-2xl flex flex-col items-center gap-2">
            <HardDrive size={16} className="text-emerald-400" />
            <span className="text-[8px] font-black text-slate-500 uppercase">Storage</span>
            <span className="text-[10px] font-bold text-white">92% Free</span>
          </div>
        </div>
      </div>

      {/* AI Efficiency Chart Simulation */}
      <div className="flex-1 flex flex-col justify-end">
        <div className="bg-slate-950/50 border border-white/5 rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Neural Efficiency</span>
            <BarChart3 size={12} className="text-cyan-400" />
          </div>
          <div className="flex items-end gap-1 h-12">
            {[...Array(12)].map((_, i) => (
              <motion.div 
                key={i}
                animate={{ height: [`${20 + Math.random() * 80}%`, `${20 + Math.random() * 80}%`] }}
                transition={{ duration: 1 + Math.random(), repeat: Infinity, ease: "easeInOut" }}
                className="flex-1 bg-cyan-500/20 rounded-t-sm"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
