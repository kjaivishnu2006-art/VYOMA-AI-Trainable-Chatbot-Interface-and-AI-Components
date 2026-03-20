import React, { useState, useEffect } from 'react';
import { 
  db, 
  auth, 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  orderBy, 
  Timestamp,
  handleFirestoreError,
  OperationType,
  where,
  getDocs,
  deleteDoc
} from '../firebase';
import { 
  ShoppingBag, 
  Download, 
  Star, 
  User, 
  Search, 
  Plus, 
  ArrowLeft, 
  Check, 
  Trash2,
  Tag,
  ExternalLink,
  MessageSquare,
  XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Robot } from './Robot';

interface SharedModel {
  id: string;
  authorId: string;
  authorName: string;
  name: string;
  description: string;
  personality: any;
  logicFlow: any;
  downloads: number;
  avgRating: number;
  ratingCount: number;
  createdAt: any;
  tags: string[];
}

interface MarketplaceProps {
  user: any;
  currentPersonality: any;
  currentLogicFlow: any;
  onImport: (model: any) => void;
  onClose: () => void;
}

export const Marketplace: React.FC<MarketplaceProps> = ({ 
  user,
  currentPersonality, 
  currentLogicFlow, 
  onImport,
  onClose 
}) => {
  const [models, setModels] = useState<SharedModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishForm, setPublishForm] = useState({
    name: '',
    description: '',
    tags: ''
  });
  const [selectedModel, setSelectedModel] = useState<SharedModel | null>(null);
  const [userRating, setUserRating] = useState<number>(0);
  const [ratingComment, setRatingComment] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'marketplace'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SharedModel));
      setModels(data);
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'marketplace'));

    return () => unsubscribe();
  }, []);

  const handlePublish = async () => {
    if (!auth.currentUser) return;
    if (!publishForm.name.trim()) return;

    try {
      const tags = publishForm.tags.split(',').map(t => t.trim()).filter(t => t !== '');
      await addDoc(collection(db, 'marketplace'), {
        authorId: auth.currentUser.uid,
        authorName: auth.currentUser.displayName || 'Anonymous',
        name: publishForm.name,
        description: publishForm.description,
        personality: currentPersonality,
        logicFlow: currentLogicFlow,
        downloads: 0,
        avgRating: 0,
        ratingCount: 0,
        createdAt: Timestamp.now(),
        tags
      });
      setShowPublishModal(false);
      setPublishForm({ name: '', description: '', tags: '' });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'marketplace');
    }
  };

  const handleDownload = async (model: SharedModel) => {
    try {
      await updateDoc(doc(db, 'marketplace', model.id), {
        downloads: (model.downloads || 0) + 1
      });
      onImport(model);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'marketplace');
    }
  };

  const handleRate = async (modelId: string) => {
    if (!auth.currentUser || userRating === 0) return;

    try {
      // Add rating to subcollection
      await addDoc(collection(db, 'marketplace', modelId, 'ratings'), {
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous',
        score: userRating,
        comment: ratingComment,
        createdAt: Timestamp.now()
      });

      // Update model stats (simplified)
      const model = models.find(m => m.id === modelId);
      if (model) {
        const newCount = (model.ratingCount || 0) + 1;
        const newAvg = ((model.avgRating || 0) * (model.ratingCount || 0) + userRating) / newCount;
        await updateDoc(doc(db, 'marketplace', modelId), {
          avgRating: newAvg,
          ratingCount: newCount
        });
      }

      setUserRating(0);
      setRatingComment('');
      setSelectedModel(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'marketplace');
    }
  };

  const filteredModels = models.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="absolute inset-0 z-50 bg-slate-950 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-white"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <ShoppingBag className="text-indigo-400" size={24} />
              Model Marketplace
            </h1>
            <p className="text-sm text-slate-400">Discover and share chatbot personalities & logic</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text"
              placeholder="Search models..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64"
            />
          </div>
          <button 
            onClick={() => setShowPublishModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-lg shadow-indigo-500/20"
          >
            <Plus size={18} />
            Publish Current
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-slate-900/20 via-slate-950 to-slate-950">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
          </div>
        ) : filteredModels.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <ShoppingBag size={64} className="mb-4 opacity-20" />
            <p className="text-xl">No models found</p>
            <p className="text-sm">Try a different search or be the first to publish!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {filteredModels.map(model => (
              <motion.div 
                key={model.id}
                layoutId={model.id}
                className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:border-indigo-500/50 transition-all group cursor-pointer"
                onClick={() => setSelectedModel(model)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-slate-800 rounded-xl group-hover:bg-indigo-600/20 transition-colors">
                    <Robot size={32} mood="happy" isFloating={false} type={model.personality?.robotType || 'classic'} />
                  </div>
                  <div className="flex items-center gap-1 text-amber-400 bg-amber-400/10 px-2 py-1 rounded-lg text-xs font-bold">
                    <Star size={12} fill="currentColor" />
                    {model.avgRating?.toFixed(1) || '0.0'}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">{model.name}</h3>
                <p className="text-sm text-slate-400 line-clamp-2 mb-4 h-10">{model.description}</p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {model.tags?.map(tag => (
                    <span key={tag} className="text-[10px] uppercase tracking-wider font-bold text-slate-500 bg-slate-800 px-2 py-1 rounded-md">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <User size={14} />
                    {model.authorName}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Download size={14} />
                      {model.downloads || 0}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Selected Model Detail Modal */}
      <AnimatePresence>
        {selectedModel && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedModel(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div 
              layoutId={selectedModel.id}
              className="relative bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl"
            >
              <div className="p-8">
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-slate-950 rounded-2xl shadow-lg shadow-indigo-500/20 border border-white/5">
                      <Robot size={48} mood="excited" isFloating={false} type={selectedModel.personality?.robotType || 'classic'} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">{selectedModel.name}</h2>
                      <p className="text-slate-400 flex items-center gap-2">
                        by {selectedModel.authorName}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedModel(null)}
                    className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400"
                  >
                    <XCircle size={24} />
                  </button>
                </div>

                <div className="space-y-6 mb-8">
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Description</h4>
                    <p className="text-slate-300 leading-relaxed">{selectedModel.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Downloads</h4>
                      <p className="text-xl font-bold text-white">{selectedModel.downloads || 0}</p>
                    </div>
                    <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Rating</h4>
                      <p className="text-xl font-bold text-amber-400 flex items-center gap-2">
                        <Star size={20} fill="currentColor" />
                        {selectedModel.avgRating?.toFixed(1) || '0.0'} ({selectedModel.ratingCount || 0})
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Personality Preview</h4>
                    <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-indigo-300">
                      {selectedModel.personality.systemInstruction?.substring(0, 150)}...
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => handleDownload(selectedModel)}
                    className="flex-1 flex items-center justify-center gap-2 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-500/20"
                  >
                    <Download size={20} />
                    Import & Use Model
                  </button>
                  
                  {/* Rating UI */}
                  <div className="flex items-center gap-1 bg-slate-800 p-2 rounded-2xl">
                    {[1, 2, 3, 4, 5].map(s => (
                      <button 
                        key={s}
                        onClick={() => setUserRating(s)}
                        className={`p-2 rounded-lg transition-colors ${userRating >= s ? 'text-amber-400' : 'text-slate-600 hover:text-slate-400'}`}
                      >
                        <Star size={20} fill={userRating >= s ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                    {userRating > 0 && (
                      <button 
                        onClick={() => handleRate(selectedModel.id)}
                        className="ml-2 p-2 bg-amber-500 text-white rounded-xl hover:bg-amber-400 transition-colors"
                      >
                        <Check size={18} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Publish Modal */}
      <AnimatePresence>
        {showPublishModal && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPublishModal(false)}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="p-8">
                <h2 className="text-2xl font-bold text-white mb-2">Publish Your Model</h2>
                <p className="text-slate-400 mb-8 text-sm">Share your current personality and logic flow with the community.</p>

                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Model Name</label>
                    <input 
                      type="text"
                      value={publishForm.name}
                      onChange={(e) => setPublishForm({...publishForm, name: e.target.value})}
                      placeholder="e.g., Creative Storyteller"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Description</label>
                    <textarea 
                      value={publishForm.description}
                      onChange={(e) => setPublishForm({...publishForm, description: e.target.value})}
                      placeholder="What makes this model special?"
                      rows={3}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Tags (comma separated)</label>
                    <input 
                      type="text"
                      value={publishForm.tags}
                      onChange={(e) => setPublishForm({...publishForm, tags: e.target.value})}
                      placeholder="e.g., creative, logic, friendly"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button 
                      onClick={() => setShowPublishModal(false)}
                      className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handlePublish}
                      disabled={!publishForm.name.trim()}
                      className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20"
                    >
                      Publish Now
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

