import React from 'react';
import { motion } from 'motion/react';
import { 
  Database, 
  Zap, 
  ShieldCheck, 
  BrainCircuit, 
  Activity, 
  Cpu, 
  Network,
  Terminal
} from 'lucide-react';
import { Robot } from './Robot';

interface CommandCenterProps {
  robotType: 'classic' | 'futuristic';
  personality: string;
  memoryCount: number;
  logicNodes: number;
  level: number;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({ 
  robotType, 
  personality, 
  memoryCount, 
  logicNodes,
  level
}) => {
  const modules = [
    { icon: <Database size={18} />, label: 'Memory', value: `${memoryCount} Nodes`, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { icon: <BrainCircuit size={18} />, label: 'Personality', value: personality, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { icon: <Zap size={18} />, label: 'Logic', value: `${logicNodes} Flows`, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { icon: <ShieldCheck size={18} />, label: 'Security', value: 'Level ' + level, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto py-12 px-6 space-y-12">
      {/* Central Robot Controller */}
      <div className="relative flex flex-col items-center justify-center">
        {/* Orbiting Rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="w-[400px] h-[400px] border border-cyan-500/10 rounded-full border-dashed"
          />
          <motion.div 
            animate={{ rotate: -360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="w-[500px] h-[500px] border border-violet-500/10 rounded-full border-dashed"
          />
        </div>

        {/* The Controller Robot */}
        <div className="relative z-10 flex flex-col items-center gap-6">
          <div className="relative">
            <motion.div
              animate={{ 
                boxShadow: [
                  "0 0 20px rgba(34,211,238,0.2)",
                  "0 0 40px rgba(34,211,238,0.4)",
                  "0 0 20px rgba(34,211,238,0.2)"
                ]
              }}
              transition={{ duration: 4, repeat: Infinity }}
              className="rounded-full p-8 bg-slate-900/50 backdrop-blur-xl border border-white/10"
            >
              <Robot size={120} mood="excited" type={robotType} isFloating={true} />
            </motion.div>
            
            {/* Status Badge */}
            <div className="absolute -bottom-2 -right-2 px-4 py-1.5 bg-cyan-500 text-slate-950 text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-cyan-500/30 border-2 border-slate-900">
              System Master
            </div>
          </div>

          <div className="text-center space-y-2">
            <h2 className="text-3xl font-black text-white tracking-tighter">NEURAL COMMAND CENTER</h2>
            <p className="text-slate-500 font-mono text-xs uppercase tracking-[0.3em]">VYOMA AI v4.0 • Autonomous Control Active</p>
          </div>
        </div>
      </div>

      {/* Control Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {modules.map((mod, i) => (
          <motion.div
            key={mod.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-3xl group hover:border-white/20 transition-all cursor-pointer"
          >
            <div className={`p-3 ${mod.bg} rounded-2xl w-fit mb-4 group-hover:scale-110 transition-transform`}>
              <div className={mod.color}>{mod.icon}</div>
            </div>
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{mod.label}</h4>
            <p className="text-lg font-bold text-white">{mod.value}</p>
            
            {/* Progress Bar Simulation */}
            <div className="mt-4 h-1 bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${40 + Math.random() * 50}%` }}
                className={`h-full ${mod.bg.replace('/10', '')}`}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Live System Logs */}
      <div className="bg-slate-950/50 border border-white/5 rounded-3xl p-6 font-mono text-[10px] space-y-3">
        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Terminal size={14} />
            <span className="uppercase tracking-widest font-bold">Live System Logs</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-emerald-500 uppercase tracking-widest font-bold">Syncing</span>
          </div>
        </div>
        
        <div className="space-y-2 text-slate-500">
          <p className="flex gap-4">
            <span className="text-cyan-500/50">[09:13:18]</span>
            <span>Neural link established with {personality} core...</span>
          </p>
          <p className="flex gap-4">
            <span className="text-cyan-500/50">[09:13:19]</span>
            <span>Optimizing {memoryCount} memory nodes for retrieval...</span>
          </p>
          <p className="flex gap-4">
            <span className="text-cyan-500/50">[09:13:20]</span>
            <span>Logic flow engine initialized with {logicNodes} active paths...</span>
          </p>
          <p className="flex gap-4">
            <span className="text-cyan-500/50">[09:13:21]</span>
            <span className="text-cyan-400">System ready. Chatbot is in full control of all neural operations.</span>
          </p>
        </div>
      </div>
    </div>
  );
};
