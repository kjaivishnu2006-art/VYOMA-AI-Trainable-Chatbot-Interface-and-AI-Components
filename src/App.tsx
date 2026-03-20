import React, { useState, useEffect, useRef } from 'react';
import { 
  auth, 
  db, 
  onAuthStateChanged, 
  collection, 
  onSnapshot, 
  addDoc, 
  setDoc,
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where,
  limit,
  getDocs,
  orderBy, 
  Timestamp, 
  User,
  handleFirestoreError,
  OperationType,
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from './firebase';
import { 
  signOut 
} from 'firebase/auth';
import { 
  MessageSquare, 
  Database, 
  Zap, 
  Settings, 
  LogOut, 
  Send, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  User as UserIcon,
  Loader2,
  ChevronRight,
  Plus,
  Smile,
  Frown,
  Angry,
  HelpCircle,
  Meh,
  History,
  Clock,
  Star,
  Pin,
  Search,
  Sliders,
  UserCircle,
  Download,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle2,
  Layers,
  ShieldCheck,
  BookOpen,
  Trophy,
  Medal,
  TrendingUp,
  Award,
  Globe,
  ShoppingBag,
  Github,
  Mail,
  UserPlus,
  LogIn,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Robot } from './components/Robot';
import { CommandCenter } from './components/CommandCenter';
import { SystemSidebar } from './components/SystemSidebar';
import { chatWithVyoma, analyzeConversation, detectEmotion, summarizeMemory, generateSpeech, KnowledgeBaseEntry, Message, ImprovementSuggestion, Memory, PersonalityConfig, UserStats } from './services/geminiService';
import { LogicDesigner } from './components/LogicDesigner';
import { Marketplace } from './components/Marketplace';
import { AIBackground } from './components/AIBackground';
import { FloatingAssistant } from './components/FloatingAssistant';
import { Node, Edge } from 'reactflow';

import localforage from 'localforage';

// --- Types ---
interface Improvement extends ImprovementSuggestion {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Timestamp;
}

const INITIAL_KNOWLEDGE: Omit<KnowledgeBaseEntry, 'id'>[] = [
  {
    topic: "VYOMA AI Overview",
    content: "VYOMA AI is a self-improving AI researcher designed to learn from user interactions. It uses a multi-brain architecture (FAQ, Reasoning, Creative) to handle different types of queries efficiently.",
    source: "initial",
    lastUpdated: new Date().toISOString()
  },
  {
    topic: "Self-Improvement Loop",
    content: "VYOMA AI improves by analyzing conversations for knowledge gaps. When it detects a gap, it enters 'Learning Mode' to ask the user for clarification. These suggestions are then reviewed by an admin for inclusion in the core knowledge base.",
    source: "initial",
    lastUpdated: new Date().toISOString()
  },
  {
    topic: "Multi-Brain Architecture",
    content: "The system routes queries to specialized brains: FAQ for facts, REASONING for complex logic (using Gemini 3.1 Pro), and CREATIVE for imaginative tasks. This ensures the most appropriate model handles each request.",
    source: "initial",
    lastUpdated: new Date().toISOString()
  }
];

import Markdown from 'react-markdown';

const ArchitectureView = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8 pb-12"
    >
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-indigo-600 rounded-2xl">
          <Layers className="text-white" size={24} />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-white">Edge AI Architecture</h3>
          <p className="text-slate-500">System design for offline-first, private, and lightweight chatbots.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="p-2 bg-emerald-500/10 rounded-lg w-fit">
            <ShieldCheck className="text-emerald-400" size={20} />
          </div>
          <h4 className="font-bold text-white">No Internet Required</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            All processing happens on the device. No data ever leaves the local environment, ensuring 100% privacy and zero latency from network calls.
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="p-2 bg-blue-500/10 rounded-lg w-fit">
            <Database className="text-blue-400" size={20} />
          </div>
          <h4 className="font-bold text-white">Local Embeddings</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Vector embeddings are generated locally using Transformers.js. Semantic search is performed against a local IndexedDB vector store.
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="p-2 bg-purple-500/10 rounded-lg w-fit">
            <Zap className="text-purple-400" size={20} />
          </div>
          <h4 className="font-bold text-white">SLM Inference</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Small Language Models (SLMs) like Phi-3 or Gemma 2B run in the browser using WebGPU/WebLLM for near-native performance.
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-8">
        <h4 className="text-lg font-bold text-white flex items-center gap-2">
          <Settings size={20} className="text-indigo-400" />
          Implementation Blueprint
        </h4>

        <div className="space-y-6">
          <section className="space-y-3">
            <h5 className="text-sm font-bold text-slate-300 uppercase tracking-widest">1. Recommended Models (SLMs)</h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                <div className="font-bold text-indigo-400">Phi-3 Mini (3.8B)</div>
                <div className="text-[10px] text-slate-500 mt-1">Microsoft · Best balance of logic and size.</div>
              </div>
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                <div className="font-bold text-emerald-400">Gemma 2B</div>
                <div className="text-[10px] text-slate-500 mt-1">Google · Highly optimized for mobile/edge.</div>
              </div>
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                <div className="font-bold text-amber-400">Qwen 1.5 1.8B</div>
                <div className="text-[10px] text-slate-500 mt-1">Alibaba · Excellent multilingual support.</div>
              </div>
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
                <div className="font-bold text-blue-400">all-MiniLM-L6-v2</div>
                <div className="text-[10px] text-slate-500 mt-1">Embeddings · Only 23MB, perfect for RAG.</div>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h5 className="text-sm font-bold text-slate-300 uppercase tracking-widest">2. Performance Optimization</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                <span><strong>Quantization:</strong> Use 4-bit (INT4) or 8-bit quantization to reduce model size by 70% with minimal accuracy loss.</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                <span><strong>WebGPU Acceleration:</strong> Leverage the GPU for parallel processing, achieving 10x speedup over CPU-only WASM.</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                <span><strong>KV Caching:</strong> Cache previous conversation states to avoid re-processing the entire prompt on every turn.</span>
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h5 className="text-sm font-bold text-slate-300 uppercase tracking-widest">3. Mobile-Friendly Strategy</h5>
            <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl">
              <p className="text-xs text-slate-400 italic">
                "For mobile devices, we prioritize <strong>Progressive Web Apps (PWAs)</strong> with Service Workers to cache model weights. We use <strong>WebWorker</strong> threads to prevent the UI from freezing during heavy inference tasks."
              </p>
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
};

// --- Components ---

const LeaderboardView = ({ stats }: { stats: UserStats[] }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8 pb-12"
    >
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-amber-500 rounded-2xl">
          <Trophy className="text-white" size={24} />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-white">Training Leaderboard</h3>
          <p className="text-slate-500">Top contributors shaping the future of VYOMA AI.</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/50">
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Rank</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Contributor</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Level</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Contributions</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {stats.map((user, idx) => (
              <tr key={user.uid} className={`hover:bg-slate-800/30 transition-colors ${idx === 0 ? 'bg-amber-500/5' : ''}`}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {idx === 0 && <Medal size={16} className="text-amber-400" />}
                    {idx === 1 && <Medal size={16} className="text-slate-400" />}
                    {idx === 2 && <Medal size={16} className="text-amber-700" />}
                    <span className={`font-mono ${idx < 3 ? 'text-white font-bold' : 'text-slate-500'}`}>
                      #{idx + 1}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                      <UserIcon size={14} className="text-slate-400" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{user.displayName}</div>
                      <div className="text-[10px] text-slate-500">Lvl {user.level} Contributor</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-bold border border-indigo-500/20">
                    Lvl {user.level}
                  </span>
                </td>
                <td className="px-6 py-4 text-center text-sm text-slate-400">
                  {user.contributions}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="text-sm font-bold text-amber-400">{user.points.toLocaleString()}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-indigo-400">
            <Plus size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">New Entry</span>
          </div>
          <div className="text-2xl font-bold text-white">+50 Pts</div>
          <p className="text-[10px] text-slate-500">Earn points for every new knowledge base entry added.</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">Approved Edit</span>
          </div>
          <div className="text-2xl font-bold text-white">+100 Pts</div>
          <p className="text-[10px] text-slate-500">Get double points when your improvement suggestion is approved.</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-400">
            <TrendingUp size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">Level Up</span>
          </div>
          <div className="text-2xl font-bold text-white">Rewards</div>
          <p className="text-[10px] text-slate-500">Unlock special badges and priority training status as you level up.</p>
        </div>
      </div>
    </motion.div>
  );
};

const ErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  const [hasError, setHasError] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      setHasError(true);
      setErrorMsg(event.message);
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (hasError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6 text-center">
        <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Something went wrong</h1>
        <p className="text-slate-600 mb-6 max-w-md">{errorMsg}</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Reload Application
        </button>
      </div>
    );
  }

  return <>{children}</>;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<UserStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'chat' | 'knowledge' | 'improvements' | 'logic' | 'memory' | 'personality' | 'architecture' | 'leaderboard' | 'marketplace'>('chat');
  const [authMode, setAuthMode] = useState<'options' | 'email-login' | 'email-register'>('options');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  
  // Data State
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeBaseEntry[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [pinnedMemories, setPinnedMemories] = useState<string[]>([]);
  const [memorySearchQuery, setMemorySearchQuery] = useState('');
  const [improvements, setImprovements] = useState<Improvement[]>([]);
  const [personality, setPersonality] = useState<PersonalityConfig>({
    personality: 'teacher',
    tone: 50,
    style: 'detailed',
    robotType: 'classic',
    robotColor: '#1E293B',
    robotAccessory: 'none'
  });
  const [expandedExplanations, setExpandedExplanations] = useState<Set<number>>(new Set());
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [logicFlow, setLogicFlow] = useState<{ nodes: Node[], edges: Edge[] } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Local Storage Initialization
  useEffect(() => {
    localforage.config({
      name: 'VYOMA_OFFLINE',
      storeName: 'vyoma_data'
    });
  }, []);

  // Sync Local Data
  useEffect(() => {
    if (isOfflineMode) {
      localforage.getItem<Message[]>('messages').then(m => m && setMessages(m));
      localforage.getItem<KnowledgeBaseEntry[]>('knowledgeBase').then(k => k && setKnowledgeBase(k));
    }
  }, [isOfflineMode]);

  useEffect(() => {
    if (isOfflineMode) {
      localforage.setItem('messages', messages);
    }
  }, [messages, isOfflineMode]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u) {
        // Check if admin
        if (u.email === 'kjaivishnu2006@gmail.com') {
          setIsAdmin(true);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync User Stats
  useEffect(() => {
    if (!user) {
      setUserStats(null);
      return;
    }

    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
      if (snapshot.exists()) {
        setUserStats(snapshot.data() as UserStats);
      } else {
        // Initialize stats
        const initialStats: UserStats = {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || user.email?.split('@')[0] || 'Anonymous',
          points: 0,
          level: 1,
          contributions: 0,
          lastActive: new Date().toISOString()
        };
        const { email, ...publicStats } = initialStats;
        
        Promise.all([
          setDoc(doc(db, 'users', user.uid), initialStats),
          setDoc(doc(db, 'users_public', user.uid), publicStats)
        ]).catch(err => handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`));
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}`));

    return () => unsubscribe();
  }, [user]);

  // Sync Leaderboard
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users_public'), orderBy('points', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const stats = snapshot.docs.map(doc => doc.data() as UserStats);
      setLeaderboard(stats);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'users_public'));
    return () => unsubscribe();
  }, [user]);

  const awardPoints = async (amount: number, isContribution: boolean = false) => {
    if (!user || !userStats) return;
    
    const newPoints = userStats.points + amount;
    const newLevel = Math.floor(Math.sqrt(newPoints / 100)) + 1;
    const newContributions = isContribution ? userStats.contributions + 1 : userStats.contributions;

    try {
      const updateData = {
        points: newPoints,
        level: newLevel,
        contributions: newContributions,
        lastActive: new Date().toISOString()
      };
      
      await Promise.all([
        updateDoc(doc(db, 'users', user.uid), updateData),
        updateDoc(doc(db, 'users_public', user.uid), updateData)
      ]);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }

    if (newLevel > userStats.level) {
      // Level up logic could go here (e.g., notification)
      console.log("Level Up!");
    }
  };

  // Sync Knowledge Base
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'knowledge_base'), orderBy('topic'));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const kb = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as KnowledgeBaseEntry));
      setKnowledgeBase(kb);
      
      // Auto-seed if empty and user is admin
      if (kb.length === 0 && isAdmin) {
        console.log("Seeding initial knowledge base...");
        try {
          await Promise.all(INITIAL_KNOWLEDGE.map(entry => 
            addDoc(collection(db, 'knowledge_base'), entry)
          ));
        } catch (err) {
          console.error("Failed to seed knowledge base", err);
        }
      }
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'knowledge_base'));
    return () => unsubscribe();
  }, [user, isAdmin]);

  // Sync Improvements
  useEffect(() => {
    if (!user || !isAdmin) return;
    const q = query(collection(db, 'improvements'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const imps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Improvement));
      setImprovements(imps);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'improvements'));
    return () => unsubscribe();
  }, [user, isAdmin]);

  // Sync Logic Flow
  useEffect(() => {
    if (!user) return;
    const unsubscribe = onSnapshot(doc(db, 'logic_flows', 'current'), (snapshot) => {
      if (snapshot.exists()) {
        setLogicFlow(snapshot.data() as any);
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'logic_flows'));
    return () => unsubscribe();
  }, [user]);

  // Sync Memories
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'memories'), where('userId', '==', user.uid), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const mems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Memory));
      setMemories(mems);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'memories'));
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error("Google Login failed", err);
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGithubLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    const provider = new GithubAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error("GitHub Login failed", err);
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAnonymousLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInAnonymously(auth);
    } catch (err: any) {
      console.error("Anonymous Login failed", err);
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      console.error("Email Login failed", err);
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      console.error("Email Registration failed", err);
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => signOut(auth);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      role: 'user',
      text: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      // --- Emotion Detection ---
      const emotion = await detectEmotion(input);
      userMsg.emotion = emotion;
      
      let responseText = '';
      let activeBrain = 'FAQ';
      let usedLogic = false;
      let sources: string[] = [];
      let confidence: number = 0;
      let reasoning: string = '';
      let aiResult: any = null;

      // --- Logic Execution Engine ---
      if (logicFlow) {
        const triggers = logicFlow.nodes.filter(n => n.type === 'trigger');
        const matchedTrigger = triggers.find(t => 
          input.toLowerCase().includes(t.data.keyword?.toLowerCase())
        );

        if (matchedTrigger) {
          // Follow edges
          let currentNode = matchedTrigger;
          let iterations = 0;
          while (iterations < 5) { // Prevent infinite loops
            const edge = logicFlow.edges.find(e => e.source === currentNode.id);
            if (!edge) break;

            const nextNode = logicFlow.nodes.find(n => n.id === edge.target);
            if (!nextNode) break;

            if (nextNode.type === 'response') {
              responseText = nextNode.data.text;
              usedLogic = true;
              break;
            } else if (nextNode.type === 'ai') {
              // Use AI with specific prompt
              const currentMemories = memories.filter(m => pinnedMemories.includes(m.id) || !pinnedMemories.length);
              aiResult = await chatWithVyoma(input, messages, [
                ...knowledgeBase,
                { topic: 'Logic Context', content: nextNode.data.prompt, source: 'logic_flow', lastUpdated: new Date().toISOString() }
              ], emotion, currentMemories, personality);
              responseText = aiResult.text;
              activeBrain = aiResult.brain;
              sources = aiResult.sources || [];
              confidence = aiResult.confidence || 0;
              reasoning = aiResult.reasoning || '';
              usedLogic = true;
              break;
            }
            currentNode = nextNode;
            iterations++;
          }
        }
      }

      if (!usedLogic) {
        if (isOfflineMode) {
          // Local Offline Logic (Keyword-based RAG simulation)
          const matched = knowledgeBase.find(k => input.toLowerCase().includes(k.topic.toLowerCase()));
          responseText = matched 
            ? `[OFFLINE MODE] Found in local knowledge base: ${matched.content}`
            : "[OFFLINE MODE] I'm currently offline and couldn't find a specific match in my local knowledge base. Please check your connection for full AI capabilities.";
          activeBrain = 'LOCAL_EDGE';
          sources = matched ? [matched.topic] : [];
          confidence = matched ? 0.9 : 0.1;
          reasoning = "Performed a local keyword search on IndexedDB storage as internet is disabled.";
        } else {
          const currentMemories = memories.filter(m => pinnedMemories.includes(m.id) || !pinnedMemories.length);
          aiResult = await chatWithVyoma(input, messages, knowledgeBase, emotion, currentMemories, personality);
          responseText = aiResult.text;
          activeBrain = aiResult.brain;
          sources = aiResult.sources || [];
          confidence = aiResult.confidence || 0;
          reasoning = aiResult.reasoning || '';
        }
      }
      
      const lastMsg = messages[messages.length - 1];
      const isAnsweringLearningQuestion = lastMsg?.role === 'model' && lastMsg?.isLearningMode;

      const modelMsg: Message = {
        role: 'model',
        text: responseText,
        timestamp: new Date().toISOString(),
        isLogic: usedLogic,
        emotion: emotion, // Store context
        brain: activeBrain,
        sources,
        confidence,
        reasoning,
        isLearningMode: aiResult?.isLearningMode || false,
        learningQuestion: aiResult?.learningQuestion,
        language: aiResult?.language
      };
      setMessages(prev => [...prev, modelMsg]);
      
      if (isAnsweringLearningQuestion) {
        awardPoints(50); // High reward for helping the AI learn
      } else {
        awardPoints(1);
      }
      
      // Auto-analyze after each exchange (or periodically)
      // For this demo, we analyze after each response to show the "self-improving" aspect
      const suggestions = await analyzeConversation([...messages, userMsg, modelMsg], knowledgeBase);
      if (suggestions.length > 0 && isAdmin) {
        for (const suggestion of suggestions) {
          await addDoc(collection(db, 'improvements'), {
            ...suggestion,
            status: 'pending',
            createdAt: Timestamp.now()
          });
        }
      }

    } catch (err) {
      console.error("Chat failed", err);
    } finally {
      setIsTyping(false);
    }
  };

  // Load Personality
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'settings'), where('userId', '==', user.uid), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const data = snapshot.docs[0].data() as any;
        if (data.personality) {
          setPersonality(data.personality);
        }
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings');
    });
    return () => unsubscribe();
  }, [user]);

  const updatePersonality = async (newConfig: Partial<PersonalityConfig>) => {
    const updated = { ...personality, ...newConfig };
    setPersonality(updated);
    
    if (user) {
      try {
        const q = query(collection(db, 'settings'), where('userId', '==', user.uid), limit(1));
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
          await addDoc(collection(db, 'settings'), {
            userId: user.uid,
            personality: updated,
            updatedAt: Timestamp.now()
          });
        } else {
          await updateDoc(doc(db, 'settings', snapshot.docs[0].id), {
            personality: updated,
            updatedAt: Timestamp.now()
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'settings');
      }
    }
  };

  const handleClearChat = async () => {
    if (messages.length > 3 && user) {
      try {
        const summaryData = await summarizeMemory(messages);
        await addDoc(collection(db, 'memories'), {
          userId: user.uid,
          ...summaryData,
          timestamp: new Date().toISOString()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'memories');
      }
    }
    setMessages([]);
  };

  // --- Voice Support ---
  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      
      // If it's the final result, we can trigger the send logic
      if (event.results[0].isFinal) {
        // Use a timeout to ensure the state is updated before sending
        setTimeout(() => {
          const sendBtn = document.querySelector('button[type="submit"]') as HTMLButtonElement;
          if (sendBtn && !sendBtn.disabled) {
            sendBtn.click();
          }
        }, 100);
      }
    };

    recognition.start();
  };

  const handleSpeak = async (text: string, msgId: string) => {
    if (isSpeaking === msgId) {
      if (audioRef.current) {
        audioRef.current.pause();
        setIsSpeaking(null);
      }
      return;
    }

    setIsSpeaking(msgId);
    const audioUrl = await generateSpeech(text, personality.personality === 'friendly' ? 'Kore' : 'Fenrir');
    
    if (audioUrl) {
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play();
        audioRef.current.onended = () => setIsSpeaking(null);
      } else {
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        audio.play();
        audio.onended = () => setIsSpeaking(null);
      }
    } else {
      setIsSpeaking(null);
    }
  };

  const approveImprovement = async (imp: Improvement) => {
    try {
      if (imp.type === 'new') {
        await addDoc(collection(db, 'knowledge_base'), {
          topic: imp.suggestedTopic,
          content: imp.suggestedContent,
          source: 'ai_refinement',
          lastUpdated: new Date().toISOString()
        });
      } else if (imp.type === 'update' && imp.targetEntryId) {
        await updateDoc(doc(db, 'knowledge_base', imp.targetEntryId), {
          topic: imp.suggestedTopic,
          content: imp.suggestedContent,
          lastUpdated: new Date().toISOString()
        });
      } else if (imp.type === 'delete' && imp.targetEntryId) {
        await deleteDoc(doc(db, 'knowledge_base', imp.targetEntryId));
      }

      await updateDoc(doc(db, 'improvements', imp.id), { status: 'approved' });
      awardPoints(100, true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'knowledge_base');
    }
  };

  const rejectImprovement = async (id: string) => {
    try {
      await updateDoc(doc(db, 'improvements', id), { status: 'rejected' });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'improvements');
    }
  };

  const handleImportModel = async (model: any) => {
    if (model.personality) {
      await updatePersonality(model.personality);
    }
    if (model.logicFlow) {
      setLogicFlow(model.logicFlow);
      // Persist logic flow
      await setDoc(doc(db, 'logic_flows', 'current'), model.logicFlow);
    }
    setActiveTab('chat');
    // Add a system message about the import
    setMessages(prev => [...prev, {
      role: 'model',
      text: `Successfully imported model: "${model.name}". My personality and logic have been updated!`,
      timestamp: new Date().toISOString(),
      brain: 'System'
    }]);
  };

  if (loading) {
    return (
      <AIBackground robotType={personality.robotType}>
        <div className="flex flex-col items-center justify-center min-h-screen gap-6">
          <Robot 
            size={120} 
            mood="thinking" 
            glowColor="#22D3EE" 
            type={personality.robotType} 
            primaryColor={personality.robotColor}
            accessory={personality.robotAccessory}
          />
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
            <p className="text-cyan-400/60 font-mono text-[10px] uppercase tracking-[0.3em] animate-pulse">Initializing Neural Link...</p>
          </div>
        </div>
      </AIBackground>
    );
  }

  if (!user) {
    return (
      <AIBackground robotType={personality.robotType}>
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md w-full bg-slate-900/30 backdrop-blur-2xl rounded-[2.5rem] p-10 border border-cyan-500/20 shadow-[0_0_40px_rgba(34,211,238,0.1)] text-center relative overflow-hidden group"
          >
            {/* Animated border glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 via-transparent to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            
            <div className="w-24 h-24 bg-slate-950 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-cyan-500/20 rotate-3 relative z-10 border border-white/10">
              <Robot 
                size={70} 
                mood="happy" 
                isFloating={false} 
                type={personality.robotType} 
                primaryColor={personality.robotColor}
                accessory={personality.robotAccessory}
              />
            </div>
            <h1 className="text-4xl font-black text-white mb-3 tracking-tight relative z-10">VYOMA AI</h1>
            <p className="text-slate-400 mb-10 leading-relaxed relative z-10">The self-improving AI researcher. Connect to start exploring the future of intelligence.</p>
            
            <AnimatePresence mode="wait">
              {authMode === 'options' && (
                <motion.div 
                  key="options"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4 relative z-10"
                >
                  <button 
                    onClick={handleLogin}
                    disabled={authLoading}
                    className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-cyan-50 transition-all active:scale-95 shadow-xl shadow-white/10 disabled:opacity-50"
                  >
                    <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
                    Sign in with Google
                  </button>

                  <button 
                    onClick={handleGithubLogin}
                    disabled={authLoading}
                    className="w-full py-4 bg-slate-800 text-white font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-slate-700 transition-all active:scale-95 shadow-xl shadow-black/20 border border-white/5 disabled:opacity-50"
                  >
                    <Github size={20} />
                    Sign in with GitHub
                  </button>

                  <button 
                    onClick={() => setAuthMode('email-login')}
                    disabled={authLoading}
                    className="w-full py-4 bg-indigo-600/20 text-indigo-400 font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-indigo-600/30 transition-all active:scale-95 border border-indigo-500/30 disabled:opacity-50"
                  >
                    <Mail size={20} />
                    Sign in with Email
                  </button>

                  <div className="flex items-center gap-4 py-2">
                    <div className="h-px bg-white/5 flex-1" />
                    <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Or</span>
                    <div className="h-px bg-white/5 flex-1" />
                  </div>

                  <button 
                    onClick={handleAnonymousLogin}
                    disabled={authLoading}
                    className="w-full py-3 text-slate-500 hover:text-cyan-400 transition-all text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <UserCircle size={16} />
                    Continue as Guest
                  </button>
                </motion.div>
              )}

              {(authMode === 'email-login' || authMode === 'email-register') && (
                <motion.div 
                  key="email-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6 relative z-10"
                >
                  <div className="flex items-center justify-between mb-2">
                    <button 
                      onClick={() => setAuthMode('options')}
                      className="text-slate-500 hover:text-white transition-colors flex items-center gap-2 text-xs font-bold"
                    >
                      <ArrowLeft size={16} />
                      Back
                    </button>
                    <h2 className="text-xl font-bold text-white">
                      {authMode === 'email-login' ? 'Sign In' : 'Create Account'}
                    </h2>
                  </div>

                  <form onSubmit={authMode === 'email-login' ? handleEmailLogin : handleEmailRegister} className="space-y-4">
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-4">Email Address</label>
                      <input 
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="neural@vyoma.ai"
                        className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-cyan-500 transition-all"
                      />
                    </div>
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-4">Password</label>
                      <input 
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-cyan-500 transition-all"
                      />
                    </div>

                    {authError && (
                      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3 text-left">
                        <AlertTriangle className="text-red-400 shrink-0" size={16} />
                        <p className="text-[10px] text-red-400 font-medium leading-relaxed">{authError}</p>
                      </div>
                    )}

                    <button 
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-2xl flex items-center justify-center gap-3 hover:scale-[1.02] transition-all active:scale-95 shadow-xl shadow-cyan-500/20 disabled:opacity-50"
                    >
                      {authLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          {authMode === 'email-login' ? <LogIn size={20} /> : <UserPlus size={20} />}
                          {authMode === 'email-login' ? 'Sign In' : 'Register'}
                        </>
                      )}
                    </button>
                  </form>

                  <button 
                    onClick={() => setAuthMode(authMode === 'email-login' ? 'email-register' : 'email-login')}
                    className="text-xs text-slate-500 hover:text-cyan-400 transition-all font-bold"
                  >
                    {authMode === 'email-login' ? "Don't have an account? Register" : "Already have an account? Sign In"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-8 pt-8 border-t border-white/5 relative z-10">
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-bold">Neural Link v4.0 Active</p>
            </div>
          </motion.div>
        </div>
      </AIBackground>
    );
  }

  const filteredMemories = memories.filter(m => 
    m.summary.toLowerCase().includes(memorySearchQuery.toLowerCase()) ||
    m.topics.some(t => t.toLowerCase().includes(memorySearchQuery.toLowerCase()))
  );

  const togglePinMemory = (id: string) => {
    setPinnedMemories(prev => 
      prev.includes(id) ? prev.filter(mid => mid !== id) : [...prev, id]
    );
  };

  const masteredTopics = Array.from(new Set(memories.flatMap(m => m.topics)));

  const handleExportPersonality = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(personality, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `vyoma_personality_${personality.personality}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <ErrorBoundary>
      <AIBackground robotType={personality.robotType}>
        <div className="flex h-screen text-slate-200 overflow-hidden font-sans">
          {/* Sidebar */}
          <aside className="w-20 md:w-64 bg-slate-900/30 backdrop-blur-3xl border-r border-cyan-500/10 flex flex-col transition-all duration-300 relative z-30">
            <div className="p-8 flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-950 rounded-2xl flex items-center justify-center shrink-0 shadow-xl shadow-cyan-500/10 border border-white/5">
                <Robot 
                  size={35} 
                  mood="happy" 
                  isFloating={false} 
                  type={personality.robotType} 
                  primaryColor={personality.robotColor}
                  accessory={personality.robotAccessory}
                />
              </div>
              <span className="hidden md:block font-black text-2xl tracking-tighter text-white">VYOMA</span>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto scrollbar-hide">
            <SidebarItem 
              icon={<MessageSquare size={20} />} 
              label="Chat" 
              active={activeTab === 'chat'} 
              onClick={() => setActiveTab('chat')} 
            />
            <SidebarItem 
              icon={<Database size={20} />} 
              label="Knowledge Base" 
              active={activeTab === 'knowledge'} 
              onClick={() => setActiveTab('knowledge')} 
            />
            {isAdmin && (
              <SidebarItem 
                icon={<Zap size={20} />} 
                label="Improvements" 
                active={activeTab === 'improvements'} 
                onClick={() => setActiveTab('improvements')} 
                badge={improvements.filter(i => i.status === 'pending').length}
              />
            )}
            {isAdmin && (
              <SidebarItem 
                icon={<Settings size={20} />} 
                label="Logic Designer" 
                active={activeTab === 'logic'} 
                onClick={() => setActiveTab('logic')} 
              />
            )}
            <SidebarItem 
              icon={<History size={20} />} 
              label="Memory Timeline" 
              active={activeTab === 'memory'} 
              onClick={() => setActiveTab('memory')} 
            />
            <SidebarItem 
              icon={<ShoppingBag size={20} />} 
              label="Marketplace" 
              active={activeTab === 'marketplace'} 
              onClick={() => setActiveTab('marketplace')} 
            />
            <SidebarItem 
              icon={<UserCircle size={20} />} 
              label="Personality" 
              active={activeTab === 'personality'} 
              onClick={() => setActiveTab('personality')} 
            />
            <SidebarItem 
              icon={<Layers size={20} />} 
              label="Architecture" 
              active={activeTab === 'architecture'} 
              onClick={() => setActiveTab('architecture')} 
            />
          </nav>

          <div className="p-4 border-t border-white/5">
            <div className="flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 transition-all cursor-pointer group border border-transparent hover:border-white/10">
              <img src={user.photoURL || ''} className="w-10 h-10 rounded-full border-2 border-cyan-500/30" alt="Avatar" />
              <div className="hidden md:block flex-1 min-w-0">
                <p className="text-sm font-bold truncate text-white">{user.displayName}</p>
                <p className="text-[10px] text-slate-500 truncate uppercase tracking-widest font-bold">Lvl {userStats?.level || 1} Explorer</p>
              </div>
              <button onClick={handleLogout} className="text-slate-500 hover:text-red-400 transition-colors p-2">
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col relative bg-transparent">
          <header className="h-20 border-b border-cyan-500/10 flex items-center justify-between px-10 bg-slate-900/20 backdrop-blur-2xl z-20">
            <div className="flex items-center gap-6">
              <h2 className="text-xl font-black text-white capitalize tracking-tight flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                {activeTab}
              </h2>
              <button 
                onClick={() => setIsOfflineMode(!isOfflineMode)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.15em] transition-all border shadow-lg ${
                  isOfflineMode 
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-amber-500/10' 
                    : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-cyan-500/10'
                }`}
              >
                {isOfflineMode ? <ShieldCheck size={14} /> : <Zap size={14} />}
                {isOfflineMode ? 'Edge Mode' : 'Cloud Sync'}
              </button>
            </div>
            <div className="flex items-center gap-6">
              {activeTab === 'chat' && messages.length > 0 && (
                <button 
                  onClick={handleClearChat}
                  className="flex items-center gap-2 px-4 py-2 bg-white/5 text-slate-400 rounded-xl text-xs font-bold uppercase tracking-widest border border-white/10 hover:bg-white/10 hover:text-white transition-all"
                >
                  <History size={14} />
                  Archive
                </button>
              )}
              <div className="flex items-center gap-3 px-4 py-2 bg-cyan-500/10 text-cyan-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-cyan-500/20">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                Neural Link Active
              </div>
            </div>
          </header>

          <div className="flex-1 flex overflow-hidden">
            <div className="flex-1 overflow-y-auto p-10 scrollbar-hide">
              <AnimatePresence mode="wait">
                {activeTab === 'chat' && (
                  <motion.div 
                    key="chat"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="max-w-4xl mx-auto h-full flex flex-col"
                  >
                  <div className="flex-1 space-y-6 pb-24">
                    {pinnedMemories.length > 0 && (
                      <div className="flex items-center gap-3 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl mb-4">
                        <Pin size={14} className="text-emerald-400" />
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                          {pinnedMemories.length} Pinned Memories in Context
                        </span>
                      </div>
                    )}
                    {messages.length === 0 && (
                      <CommandCenter 
                        robotType={personality.robotType}
                        personality={personality.personality}
                        memoryCount={memories.length}
                        logicNodes={5} // Placeholder or lift state if possible
                        level={userStats?.level || 1}
                      />
                    )}
                    {messages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group/msg mb-6`}>
                        <div className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-lg transition-all duration-500 group-hover/msg:scale-110 ${
                            msg.role === 'user' 
                              ? 'bg-gradient-to-br from-indigo-500 to-violet-600 shadow-indigo-500/20' 
                              : 'bg-slate-950 border border-cyan-500/30 shadow-cyan-500/10'
                          }`}>
                            {msg.role === 'user' ? <UserIcon size={20} className="text-white" /> : <Robot size={28} mood={isTyping && i === messages.length - 1 ? "thinking" : "happy"} isFloating={false} type={personality.robotType} primaryColor={personality.robotColor} accessory={personality.robotAccessory} />}
                          </div>
                          <div className={`relative p-5 rounded-[2rem] shadow-2xl transition-all duration-300 ${
                            msg.role === 'user' 
                              ? 'bg-indigo-600/20 backdrop-blur-xl border border-indigo-500/30 rounded-tr-none text-white' 
                              : 'bg-slate-900/40 backdrop-blur-2xl border border-cyan-500/20 rounded-tl-none text-slate-200'
                          }`}>
                            {/* Message Glow */}
                            <div className={`absolute -inset-1 rounded-[2rem] opacity-0 group-hover/msg:opacity-100 transition-opacity duration-500 blur-lg -z-10 ${
                              msg.role === 'user' ? 'bg-indigo-500/10' : 'bg-cyan-500/10'
                            }`} />

                            {msg.isLogic && (
                              <div className="flex items-center gap-1.5 text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em] mb-3 border-b border-indigo-500/20 pb-2">
                                <Zap size={12} /> Neural Logic Triggered
                              </div>
                            )}
                            {msg.brain && (
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-3 border-b border-white/5 pb-2">
                                {msg.brain === 'FAQ' && <Database size={12} className="text-cyan-400" />}
                                {msg.brain === 'REASONING' && <Robot size={12} mood="thinking" isFloating={false} type={personality.robotType} primaryColor={personality.robotColor} accessory={personality.robotAccessory} />}
                                {msg.brain === 'CREATIVE' && <Zap size={12} className="text-amber-400" />}
                                {msg.brain === 'LOCAL_EDGE' && <ShieldCheck size={12} className="text-emerald-400" />}
                                Active Core: {msg.brain}
                              </div>
                            )}
                            {msg.language && (
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-3 border-b border-white/5 pb-2">
                                <Globe size={12} className="text-indigo-400" />
                                Language: {msg.language}
                              </div>
                            )}
                            {msg.emotion && msg.emotion !== 'neutral' && (
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-3 border-b border-white/5 pb-2">
                                {msg.emotion === 'happy' && <Smile size={12} className="text-emerald-400" />}
                                {msg.emotion === 'sad' && <Frown size={12} className="text-blue-400" />}
                                {msg.emotion === 'angry' && <Angry size={12} className="text-red-400" />}
                                {msg.emotion === 'confused' && <HelpCircle size={12} className="text-amber-400" />}
                                Detected Emotion: {msg.emotion}
                              </div>
                            )}
                            {msg.isLearningMode && (
                              <div className="flex items-center gap-1.5 text-[10px] text-amber-400 font-black uppercase tracking-[0.2em] mb-3 border-b border-amber-500/20 pb-2 animate-pulse">
                                <HelpCircle size={12} /> Neural Gap Detected
                              </div>
                            )}
                            
                            <div className={`markdown-body ${msg.role === 'model' ? 'font-mono text-[13px] tracking-tight' : 'text-sm'}`}>
                              <Markdown>{msg.text}</Markdown>
                            </div>

                            {msg.isLearningMode && msg.learningQuestion && (
                              <div className="mt-4 p-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl space-y-3">
                                <p className="text-xs text-amber-200/70 italic leading-relaxed">
                                  "I've detected a gap in my neural patterns. Could you provide training data for this?"
                                </p>
                                <button 
                                  onClick={() => {
                                    setInput(msg.learningQuestion || '');
                                    inputRef.current?.focus();
                                  }}
                                  className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 text-amber-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-500/20 transition-all border border-amber-500/20 shadow-lg shadow-amber-500/5"
                                >
                                  <Plus size={14} /> Provide Training Data
                                </button>
                              </div>
                            )}

                            {msg.role === 'model' && (msg.reasoning || msg.sources?.length || msg.confidence) && (
                              <div className="mt-4 pt-4 border-t border-slate-700/50">
                                <button 
                                  onClick={() => {
                                    setExpandedExplanations(prev => {
                                      const next = new Set(prev);
                                      if (next.has(i)) next.delete(i);
                                      else next.add(i);
                                      return next;
                                    });
                                  }}
                                  className="flex items-center gap-2 text-[10px] font-bold text-indigo-400 uppercase tracking-widest hover:text-indigo-300 transition-colors"
                                >
                                  {expandedExplanations.has(i) ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                  How I answered
                                </button>
                                
                                {expandedExplanations.has(i) && (
                                  <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    className="mt-3 space-y-4 overflow-hidden"
                                  >
                                    {msg.confidence !== undefined && (
                                      <div className="space-y-1.5">
                                        <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                          <span>Confidence Score</span>
                                          <span>{Math.round(msg.confidence * 100)}%</span>
                                        </div>
                                        <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
                                          <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${msg.confidence * 100}%` }}
                                            className={`h-full ${msg.confidence > 0.8 ? 'bg-emerald-500' : msg.confidence > 0.5 ? 'bg-amber-500' : 'bg-red-500'}`}
                                          />
                                        </div>
                                      </div>
                                    )}

                                    {msg.reasoning && (
                                      <div className="bg-slate-900/50 rounded-xl p-3 border border-slate-700/30">
                                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                                          <Robot size={12} mood="thinking" isFloating={false} type={personality.robotType} primaryColor={personality.robotColor} accessory={personality.robotAccessory} />
                                          Reasoning Process
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed italic">
                                          {msg.reasoning}
                                        </p>
                                      </div>
                                    )}

                                    {msg.sources && msg.sources.length > 0 && (
                                      <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                          <BookOpen size={12} className="text-emerald-400" />
                                          Knowledge Sources
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                          {msg.sources.map((source, idx) => (
                                            <span key={idx} className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-md text-[10px] font-medium border border-emerald-500/20">
                                              {source}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </motion.div>
                                )}
                              </div>
                            )}

                            {msg.role === 'model' && (
                              <button 
                                onClick={() => handleSpeak(msg.text, i.toString())}
                                className={`mt-3 p-1.5 rounded-lg transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest ${
                                  isSpeaking === i.toString() ? 'bg-indigo-500 text-white' : 'bg-slate-900/50 text-slate-500 hover:text-indigo-400'
                                }`}
                              >
                                {isSpeaking === i.toString() ? <VolumeX size={12} /> : <Volume2 size={12} />}
                                {isSpeaking === i.toString() ? 'Stop Listening' : 'Listen to Response'}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="flex gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
                            <Robot size={16} mood="happy" isFloating={false} type={personality.robotType} primaryColor={personality.robotColor} accessory={personality.robotAccessory} />
                          </div>
                          <div className="p-4 bg-slate-800 rounded-2xl rounded-tl-none border border-slate-700 flex gap-1">
                            <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" />
                            <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                            <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <div className="absolute bottom-8 left-8 right-8 max-w-4xl mx-auto">
                    <form onSubmit={handleSendMessage} className="relative group">
                      <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-violet-500/20 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <input 
                        ref={inputRef}
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={isListening ? "NEURAL LINK ACTIVE: LISTENING..." : "TRANSMIT DATA TO VYOMA..."}
                        className={`w-full bg-slate-900/60 backdrop-blur-2xl border border-cyan-500/20 rounded-[2rem] px-8 py-5 pr-32 focus:outline-none focus:border-cyan-500/50 focus:ring-4 focus:ring-cyan-500/10 transition-all text-white placeholder-slate-500 shadow-2xl relative z-10 ${isListening ? 'ring-2 ring-cyan-500/50' : ''}`}
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-3 z-20">
                        <button 
                          type="button"
                          onClick={startListening}
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg ${
                            isListening ? 'bg-red-500 text-white animate-pulse shadow-red-500/20' : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700 hover:text-cyan-400 border border-white/5'
                          }`}
                        >
                          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                        </button>
                        <button 
                          type="submit"
                          disabled={!input.trim() || isTyping}
                          className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center text-white hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all shadow-xl shadow-cyan-500/20"
                        >
                          <Send size={20} />
                        </button>
                      </div>
                    </form>
                  </div>
                </motion.div>
              )}

              {activeTab === 'architecture' && (
                <ArchitectureView />
              )}

              {activeTab === 'leaderboard' && (
                <LeaderboardView stats={leaderboard} />
              )}

              {activeTab === 'knowledge' && (
                <motion.div 
                  key="knowledge"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="max-w-6xl mx-auto space-y-6"
                >
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-2xl font-bold text-white">Knowledge Repository</h3>
                      <p className="text-slate-500">The core intelligence powering VYOMA AI.</p>
                    </div>
                    <button 
                      onClick={async () => {
                        const topic = prompt("Enter topic:");
                        const content = prompt("Enter content:");
                        if (topic && content) {
                          await addDoc(collection(db, 'knowledge_base'), {
                            topic,
                            content,
                            source: 'manual',
                            lastUpdated: new Date().toISOString()
                          });
                          awardPoints(50, true);
                        }
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors text-sm font-bold"
                    >
                      <Plus size={18} /> Add Entry
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {knowledgeBase.map((entry) => (
                      <div key={entry.id} className="bg-slate-900/40 backdrop-blur-xl border border-cyan-500/10 rounded-3xl p-6 hover:border-cyan-500/40 transition-all group relative overflow-hidden">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-500/5 blur-3xl group-hover:bg-cyan-500/10 transition-all" />
                        <div className="flex items-center justify-between mb-4">
                          <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 rounded-full text-[10px] uppercase tracking-widest font-black border border-cyan-500/20 shadow-sm shadow-cyan-500/5">
                            {entry.topic}
                          </span>
                          <span className="text-[10px] text-slate-600 font-mono">
                            {new Date(entry.lastUpdated).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed line-clamp-4 mb-4 font-medium">
                          {entry.content}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                          <Robot size={12} mood="thinking" isFloating={false} type={personality.robotType} primaryColor={personality.robotColor} accessory={personality.robotAccessory} />
                          Source: {entry.source}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'improvements' && (
                <motion.div 
                  key="improvements"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="max-w-5xl mx-auto space-y-6"
                >
                  <div className="mb-8">
                    <h3 className="text-2xl font-bold text-white">Self-Improvement Queue</h3>
                    <p className="text-slate-500">Review and approve AI-generated knowledge refinements.</p>
                  </div>

                  <div className="space-y-4">
                    {improvements.length === 0 && (
                      <div className="text-center py-20 bg-slate-900 rounded-3xl border border-slate-800 border-dashed">
                        <Zap size={48} className="text-slate-700 mx-auto mb-4" />
                        <p className="text-slate-500">No pending improvements. The AI is currently stable.</p>
                      </div>
                    )}
                    {improvements.map((imp) => (
                      <div key={imp.id} className={`bg-slate-900 border ${imp.status === 'pending' ? 'border-indigo-500/30' : 'border-slate-800'} rounded-2xl p-6 transition-all`}>
                        <div className="flex flex-col md:flex-row gap-6">
                          <div className="flex-1 space-y-4">
                            <div className="flex items-center gap-3">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                imp.type === 'new' ? 'bg-emerald-500/10 text-emerald-400' : 
                                imp.type === 'update' ? 'bg-amber-500/10 text-amber-400' : 
                                'bg-red-500/10 text-red-400'
                              }`}>
                                {imp.type}
                              </span>
                              <h4 className="text-lg font-bold text-white">{imp.suggestedTopic}</h4>
                              {imp.status !== 'pending' && (
                                <span className={`ml-auto px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  imp.status === 'approved' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                                }`}>
                                  {imp.status}
                                </span>
                              )}
                            </div>
                            <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
                              <p className="text-sm text-slate-300 leading-relaxed">{imp.suggestedContent}</p>
                            </div>
                            <div className="flex items-start gap-2 text-xs text-slate-500 italic">
                              <Robot size={14} mood="happy" isFloating={false} type={personality.robotType} primaryColor={personality.robotColor} accessory={personality.robotAccessory} />
                              Reasoning: {imp.reasoning}
                            </div>
                          </div>
                          
                          {imp.status === 'pending' && (
                            <div className="flex md:flex-col gap-2 justify-end">
                              <button 
                                onClick={() => approveImprovement(imp)}
                                className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-500 transition-colors text-sm font-bold"
                              >
                                <CheckCircle size={18} /> Approve
                              </button>
                              <button 
                                onClick={() => rejectImprovement(imp.id)}
                                className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 text-slate-300 rounded-xl hover:bg-red-500 hover:text-white transition-all text-sm font-bold"
                              >
                                <XCircle size={18} /> Reject
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === ('logic' as any) && (
                <motion.div 
                  key="logic"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full -m-6"
                >
                  <LogicDesigner robotType={personality.robotType} />
                </motion.div>
              )}

              {activeTab === 'personality' && (
                <motion.div 
                  key="personality"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="max-w-4xl mx-auto space-y-8"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-white">Chatbot Personality</h3>
                      <p className="text-slate-500">Define how VYOMA AI interacts with you.</p>
                    </div>
                    <button 
                      onClick={handleExportPersonality}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-xl border border-slate-700 hover:bg-slate-700 transition-all"
                    >
                      <Download size={18} />
                      Export Config
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Personality Type */}
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-cyan-500/10 rounded-[2.5rem] p-8 space-y-6">
                      <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-cyan-500/10 rounded-2xl border border-cyan-500/20">
                          <UserCircle className="text-cyan-400" size={24} />
                        </div>
                        <div>
                          <h4 className="font-black text-xl text-white tracking-tight">Core Personality</h4>
                          <p className="text-xs text-slate-500">Define the AI's fundamental behavior</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        {(['friendly', 'strict', 'teacher', 'motivator'] as const).map((p) => (
                          <button
                            key={p}
                            onClick={() => updatePersonality({ personality: p })}
                            className={`p-5 rounded-[1.5rem] border transition-all text-left capitalize group relative overflow-hidden ${
                              personality.personality === p 
                                ? 'bg-cyan-600 border-cyan-500 text-white shadow-2xl shadow-cyan-500/30' 
                                : 'bg-slate-800/50 border-white/5 text-slate-400 hover:border-cyan-500/30 hover:bg-slate-800'
                            }`}
                          >
                            <span className="block font-black text-lg tracking-tight relative z-10">{p}</span>
                            <span className="text-[10px] opacity-70 font-medium relative z-10">
                              {p === 'friendly' && 'Warm and approachable'}
                              {p === 'strict' && 'Formal and precise'}
                              {p === 'teacher' && 'Educational and patient'}
                              {p === 'motivator' && 'Encouraging and high-energy'}
                            </span>
                            {personality.personality === p && (
                              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Response Style */}
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                          <Zap className="text-purple-400" size={20} />
                        </div>
                        <h4 className="font-bold text-white">Response Style</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {(['concise', 'detailed', 'socratic', 'creative'] as const).map((s) => (
                          <button
                            key={s}
                            onClick={() => updatePersonality({ style: s })}
                            className={`p-4 rounded-2xl border transition-all text-left capitalize ${
                              personality.style === s 
                                ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-500/20' 
                                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                            }`}
                          >
                            <span className="block font-bold">{s}</span>
                            <span className="text-[10px] opacity-60">
                              {s === 'concise' && 'Short and to the point'}
                              {s === 'detailed' && 'Comprehensive answers'}
                              {s === 'socratic' && 'Asks guiding questions'}
                              {s === 'creative' && 'Unconventional thinking'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Robot Model */}
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-cyan-500/10 rounded-lg">
                          <Layers className="text-cyan-400" size={20} />
                        </div>
                        <h4 className="font-bold text-white">Robot Model</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {(['classic', 'futuristic'] as const).map((t) => (
                          <button
                            key={t}
                            onClick={() => updatePersonality({ robotType: t })}
                            className={`p-4 rounded-2xl border transition-all text-left capitalize flex flex-col items-center gap-3 ${
                              personality.robotType === t 
                                ? 'bg-cyan-600 border-cyan-500 text-white shadow-lg shadow-cyan-500/20' 
                                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                            }`}
                          >
                            <Robot size={40} type={t} mood="happy" isFloating={false} primaryColor={personality.robotColor} accessory={personality.robotAccessory} />
                            <div className="text-center">
                              <span className="block font-bold">{t}</span>
                              <span className="text-[10px] opacity-60">
                                {t === 'classic' && 'Minimal & Friendly'}
                                {t === 'futuristic' && 'Advanced & Sleek'}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Robot Appearance */}
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 md:col-span-2">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-500/10 rounded-lg">
                          <Smile className="text-indigo-400" size={20} />
                        </div>
                        <h4 className="font-bold text-white">Robot Appearance</h4>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Color Picker */}
                        <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Primary Color</label>
                          <div className="flex items-center gap-4">
                            <input 
                              type="color" 
                              value={personality.robotColor || '#1E293B'}
                              onChange={(e) => updatePersonality({ robotColor: e.target.value })}
                              className="w-12 h-12 bg-transparent border-none cursor-pointer rounded-lg overflow-hidden"
                            />
                            <div className="flex-1">
                              <input 
                                type="text"
                                value={personality.robotColor || '#1E293B'}
                                onChange={(e) => updatePersonality({ robotColor: e.target.value })}
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {['#1E293B', '#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'].map(color => (
                              <button
                                key={color}
                                onClick={() => updatePersonality({ robotColor: color })}
                                className="w-8 h-8 rounded-full border border-white/10 transition-transform hover:scale-110"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Accessories */}
                        <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Accessories</label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['none', 'headphones', 'glasses', 'tie', 'hat'] as const).map((acc) => (
                              <button
                                key={acc}
                                onClick={() => updatePersonality({ robotAccessory: acc })}
                                className={`px-3 py-2 rounded-xl border text-xs capitalize transition-all ${
                                  personality.robotAccessory === acc
                                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg'
                                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                                }`}
                              >
                                {acc}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Tone Control */}
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 md:col-span-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-amber-500/10 rounded-lg">
                            <Sliders className="text-amber-400" size={20} />
                          </div>
                          <h4 className="font-bold text-white">Tone Control</h4>
                        </div>
                        <span className="text-sm font-mono text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full">
                          {personality.tone}% Casual
                        </span>
                      </div>
                      
                      <div className="space-y-4">
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={personality.tone}
                          onChange={(e) => updatePersonality({ tone: parseInt(e.target.value) })}
                          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                        />
                        <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                          <span>Extremely Formal</span>
                          <span>Balanced</span>
                          <span>Extremely Casual</span>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                        <p className="text-xs text-slate-400 leading-relaxed italic">
                          "Adjusting the tone slider will influence the vocabulary and sentence structure. 
                          Low values use professional terminology, while high values incorporate more 
                          conversational language and emojis."
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Preview Section */}
                  <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-3xl p-8 text-center space-y-4">
                    <Robot size={48} mood="happy" isFloating={true} type={personality.robotType} primaryColor={personality.robotColor} accessory={personality.robotAccessory} />
                    <h4 className="text-xl font-bold text-white">Previewing: {personality.personality}</h4>
                    <p className="text-slate-400 max-w-lg mx-auto">
                      VYOMA AI is currently set to be a <span className="text-indigo-400 font-bold">{personality.personality}</span> companion 
                      with a <span className="text-purple-400 font-bold">{personality.style}</span> style. 
                      Your tone is <span className="text-amber-400 font-bold">{personality.tone > 50 ? 'Casual' : 'Formal'}</span>.
                    </p>
                  </div>
                </motion.div>
              )}
              {activeTab === 'memory' && (
                <motion.div 
                  key="memory"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="max-w-4xl mx-auto h-full flex flex-col gap-8"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-3xl font-bold text-white tracking-tight">Memory Timeline</h2>
                      <p className="text-slate-500 text-sm mt-1">VYOMA AI's long-term context of your interactions.</p>
                    </div>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                      <input 
                        type="text"
                        placeholder="Search memories..."
                        value={memorySearchQuery}
                        onChange={(e) => setMemorySearchQuery(e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all w-full md:w-64"
                      />
                    </div>
                  </div>

                  {/* Learning Progress Section */}
                  <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-3xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                        <Zap size={16} className="text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-white">Learning Progress</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {masteredTopics.length === 0 ? (
                        <p className="text-slate-500 text-sm italic">No topics mastered yet. Keep learning!</p>
                      ) : (
                        masteredTopics.map(topic => (
                          <span key={topic} className="px-3 py-1 bg-indigo-600/20 text-indigo-400 rounded-full text-[10px] uppercase tracking-widest font-bold border border-indigo-500/30">
                            {topic}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto pr-2 space-y-8 relative before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-800/50">
                    {filteredMemories.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-64 text-slate-600 bg-slate-900/30 rounded-3xl border border-slate-800 border-dashed">
                        <History size={48} className="mb-4 opacity-20" />
                        <p className="font-medium">No memories found.</p>
                      </div>
                    ) : (
                      filteredMemories.map((memory, idx) => (
                        <motion.div 
                          key={memory.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="relative pl-12"
                        >
                          <div className={`absolute left-0 top-1 w-10 h-10 rounded-full bg-slate-900 border-2 ${pinnedMemories.includes(memory.id) ? 'border-emerald-500' : 'border-indigo-500'} flex items-center justify-center z-10 shadow-lg ${pinnedMemories.includes(memory.id) ? 'shadow-emerald-500/20' : 'shadow-indigo-500/20'}`}>
                            {pinnedMemories.includes(memory.id) ? <Pin size={16} className="text-emerald-400" /> : <Clock size={16} className="text-indigo-400" />}
                          </div>
                          
                          <div className={`bg-slate-900/50 border ${pinnedMemories.includes(memory.id) ? 'border-emerald-500/30' : 'border-slate-800'} p-6 rounded-3xl hover:border-indigo-500/50 transition-all group hover:bg-slate-900`}>
                            <div className="flex items-center justify-between mb-4">
                              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{new Date(memory.timestamp).toLocaleString()}</span>
                              <div className="flex items-center gap-3">
                                <button 
                                  onClick={() => togglePinMemory(memory.id)}
                                  className={`p-1.5 rounded-lg transition-all ${pinnedMemories.includes(memory.id) ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-600 hover:bg-slate-800 hover:text-slate-400'}`}
                                  title={pinnedMemories.includes(memory.id) ? "Unpin from context" : "Pin to context"}
                                >
                                  <Pin size={14} className={pinnedMemories.includes(memory.id) ? 'fill-emerald-400' : ''} />
                                </button>
                                <div className="flex items-center gap-1">
                                  {[...Array(5)].map((_, i) => (
                                    <Star 
                                      key={i} 
                                      size={10} 
                                      className={i < Math.round(memory.importance / 2) ? 'text-amber-400 fill-amber-400' : 'text-slate-700'} 
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>
                            
                            <p className="text-slate-200 leading-relaxed mb-6 text-sm italic">"{memory.summary}"</p>
                            
                            <div className="flex flex-wrap gap-2">
                              {memory.topics.map(topic => (
                                <span key={topic} className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-full text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                                  #{topic}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'marketplace' && (
                <motion.div 
                  key="marketplace"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="h-full"
                >
                  <Marketplace 
                    user={user} 
                    currentPersonality={personality}
                    currentLogicFlow={logicFlow}
                    onImport={handleImportModel}
                    onClose={() => setActiveTab('chat')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {activeTab === 'chat' && (
            <SystemSidebar robotType={personality.robotType} isTyping={isTyping} />
          )}
        </div>
      </main>
      <FloatingAssistant 
        robotType={personality.robotType} 
        robotColor={personality.robotColor}
        robotAccessory={personality.robotAccessory}
      />
      </div>
      </AIBackground>
    </ErrorBoundary>
  );
}

function SidebarItem({ icon, label, active, onClick, badge }: { 
  icon: React.ReactNode, 
  label: string, 
  active: boolean, 
  onClick: () => void,
  badge?: number
}) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 group relative overflow-hidden ${
        active 
          ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_20px_rgba(34,211,238,0.1)]' 
          : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
      }`}
    >
      {active && (
        <motion.div 
          layoutId="sidebar-active-glow"
          className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-transparent pointer-events-none"
        />
      )}
      <div className={`shrink-0 transition-transform duration-500 group-hover:scale-110 ${active ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]' : ''}`}>
        {icon}
      </div>
      <span className={`hidden md:block font-black text-[10px] uppercase tracking-[0.2em] transition-all duration-300 ${active ? 'text-cyan-400' : 'opacity-70 group-hover:opacity-100'}`}>
        {label}
      </span>
      {badge ? (
        <span className="absolute top-2 right-2 md:static md:ml-auto w-5 h-5 bg-red-500/80 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-lg shadow-red-500/20 animate-pulse">
          {badge}
        </span>
      ) : null}
      {active && (
        <motion.div 
          layoutId="sidebar-active-indicator"
          className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-cyan-400 rounded-r-full shadow-[0_0_10px_rgba(34,211,238,0.8)]"
        />
      )}
    </button>
  );
}
