import React, { useCallback, useState, useEffect } from 'react';
import ReactFlow, { 
  addEdge, 
  Background, 
  Controls, 
  Connection, 
  Edge, 
  Node, 
  useNodesState, 
  useEdgesState,
  Handle,
  Position,
  NodeProps
} from 'reactflow';
import 'reactflow/dist/style.css';
import { 
  MessageSquare, 
  Zap, 
  Trash2, 
  Play, 
  Save,
  Plus,
  Download,
  BrainCircuit
} from 'lucide-react';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, onSnapshot, query, where, updateDoc, doc, setDoc } from 'firebase/firestore';
import { Robot } from './Robot';

// --- Custom Node Types ---

const TriggerNode = ({ data }: NodeProps) => (
  <div className="bg-slate-900 border-2 border-indigo-500 rounded-xl p-4 shadow-xl min-w-[200px]">
    <div className="flex items-center gap-2 mb-3 text-indigo-400 font-bold text-xs uppercase tracking-wider">
      <Zap size={14} /> Trigger
    </div>
    <div className="space-y-2">
      <label className="text-[10px] text-slate-500 uppercase font-bold">When user says:</label>
      <input 
        type="text" 
        value={data.keyword || ''} 
        onChange={(e) => data.onChange('keyword', e.target.value)}
        placeholder="e.g. hello, price, help"
        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
      />
    </div>
    <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-indigo-500 border-2 border-slate-900" />
  </div>
);

const ResponseNode = ({ data }: NodeProps) => (
  <div className="bg-slate-900 border-2 border-emerald-500 rounded-xl p-4 shadow-xl min-w-[200px]">
    <Handle type="target" position={Position.Top} className="w-3 h-3 bg-emerald-500 border-2 border-slate-900" />
    <div className="flex items-center gap-2 mb-3 text-emerald-400 font-bold text-xs uppercase tracking-wider">
      <MessageSquare size={14} /> Response
    </div>
    <div className="space-y-2">
      <label className="text-[10px] text-slate-500 uppercase font-bold">Respond with:</label>
      <textarea 
        value={data.text || ''} 
        onChange={(e) => data.onChange('text', e.target.value)}
        placeholder="Type response..."
        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 min-h-[60px] resize-none"
      />
    </div>
    <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-emerald-500 border-2 border-slate-900" />
  </div>
);

const AINode = ({ data }: NodeProps) => (
  <div className="bg-slate-900 border-2 border-purple-500 rounded-xl p-4 shadow-xl min-w-[200px]">
    <Handle type="target" position={Position.Top} className="w-3 h-3 bg-purple-500 border-2 border-slate-900" />
    <div className="flex items-center gap-2 mb-3 text-purple-400 font-bold text-xs uppercase tracking-wider">
      <BrainCircuit size={14} /> AI / RAG
    </div>
    <div className="space-y-2">
      <label className="text-[10px] text-slate-500 uppercase font-bold">AI Context / Prompt:</label>
      <textarea 
        value={data.prompt || ''} 
        onChange={(e) => data.onChange('prompt', e.target.value)}
        placeholder="e.g. Answer using knowledge base..."
        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 min-h-[60px] resize-none"
      />
    </div>
    <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-purple-500 border-2 border-slate-900" />
  </div>
);

const nodeTypes = {
  trigger: TriggerNode,
  response: ResponseNode,
  ai: AINode,
};

// --- Main Component ---

export function LogicDesigner({ robotType = 'classic' }: { robotType?: 'classic' | 'futuristic' }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isSaving, setIsSaving] = useState(false);

  // Load logic from Firestore
  useEffect(() => {
    if (!auth.currentUser) return;
    const unsubscribe = onSnapshot(doc(db, 'logic_flows', 'current'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        // Re-inject onChange handlers into nodes
        const restoredNodes = (data.nodes || []).map((n: any) => ({
          ...n,
          data: { ...n.data, onChange: handleNodeDataChange }
        }));
        setNodes(restoredNodes);
        setEdges(data.edges || []);
      } else {
        // Default nodes for beginners
        const triggerId = 'trigger_default';
        const responseId = 'response_default';
        setNodes([
          {
            id: triggerId,
            type: 'trigger',
            position: { x: 250, y: 50 },
            data: { 
              onChange: (key: string, val: any) => handleNodeDataChange(triggerId, key, val),
              keyword: 'hello',
            },
          },
          {
            id: responseId,
            type: 'response',
            position: { x: 250, y: 250 },
            data: { 
              onChange: (key: string, val: any) => handleNodeDataChange(responseId, key, val),
              text: 'Hello! How can I help you today?',
            },
          }
        ]);
        setEdges([
          { id: 'e1-2', source: triggerId, target: responseId }
        ]);
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'logic_flows/current'));
    return () => unsubscribe();
  }, []);

  const handleNodeDataChange = (id: string, key: string, value: any) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, [key]: value } };
        }
        return node;
      })
    );
  };

  const onConnect = useCallback((params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const addNode = (type: 'trigger' | 'response' | 'ai') => {
    const id = `${type}_${Date.now()}`;
    const newNode: Node = {
      id,
      type,
      position: { x: 100, y: 100 },
      data: { 
        onChange: (key: string, val: any) => handleNodeDataChange(id, key, val),
        keyword: '',
        text: '',
        prompt: ''
      },
    };
    setNodes((nds) => nds.concat(newNode));
  };

  const saveFlow = async () => {
    setIsSaving(true);
    try {
      // Strip onChange handlers before saving
      const nodesToSave = nodes.map(({ data, ...rest }) => {
        const { onChange, ...cleanData } = data;
        return { ...rest, data: cleanData };
      });
      await setDoc(doc(db, 'logic_flows', 'current'), {
        nodes: nodesToSave,
        edges,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'logic_flows');
    } finally {
      setIsSaving(false);
    }
  };

  const exportModel = () => {
    const model = {
      nodes: nodes.map(n => ({ id: n.id, type: n.type, data: n.data })),
      edges: edges.map(e => ({ source: e.source, target: e.target })),
    };
    const blob = new Blob([JSON.stringify(model, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vyoma-logic-model.json';
    a.click();
  };

  return (
    <div className="h-full flex flex-col bg-slate-950">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => addNode('trigger')}
            className="flex items-center gap-2 px-3 py-2 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-xl hover:bg-indigo-600/20 transition-all text-xs font-bold"
          >
            <Zap size={14} /> + Trigger
          </button>
          <button 
            onClick={() => addNode('response')}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-600/10 text-emerald-400 border border-emerald-500/20 rounded-xl hover:bg-emerald-600/20 transition-all text-xs font-bold"
          >
            <MessageSquare size={14} /> + Response
          </button>
          <button 
            onClick={() => addNode('ai')}
            className="flex items-center gap-2 px-3 py-2 bg-purple-600/10 text-purple-400 border border-purple-500/20 rounded-xl hover:bg-purple-600/20 transition-all text-xs font-bold"
          >
            <BrainCircuit size={14} /> + AI
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={saveFlow}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all text-sm font-bold disabled:opacity-50"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save Flow
          </button>
          <button 
            onClick={exportModel}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-all text-sm font-bold"
          >
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          className="bg-slate-950"
        >
          <Background color="#1e293b" gap={20} />
          <Controls className="bg-slate-900 border-slate-800 fill-white" />
        </ReactFlow>
        
        <div className="absolute bottom-6 right-6 bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl max-w-xs shadow-2xl flex gap-4 items-start">
          <div className="shrink-0 pt-1">
            <Robot size={40} mood="happy" isFloating={true} type={robotType} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white mb-2 flex items-center gap-2">
              <Zap size={14} className="text-indigo-400" /> Designer Tips
            </h4>
            <ul className="text-[10px] text-slate-400 space-y-1 list-disc pl-4">
              <li>Connect a <b>Trigger</b> to a <b>Response</b> for direct replies.</li>
              <li>Use <b>AI</b> nodes for complex reasoning.</li>
              <li>Drag nodes to organize your logic flow.</li>
              <li>Don't forget to <b>Save</b> your changes!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

const Loader2 = ({ size, className }: { size: number, className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
