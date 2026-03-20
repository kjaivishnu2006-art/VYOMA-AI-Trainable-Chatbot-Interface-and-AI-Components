import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const generateSpeech = async (text: string, voice: string = 'Kore'): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return `data:audio/mp3;base64,${base64Audio}`;
    }
    return null;
  } catch (error) {
    console.error("Speech generation failed", error);
    return null;
  }
};

export interface KnowledgeBaseEntry {
  id?: string;
  topic: string;
  content: string;
  source: string;
  lastUpdated: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  flagged?: boolean;
  isLogic?: boolean;
  emotion?: string;
  brain?: string;
  sources?: string[];
  confidence?: number;
  reasoning?: string;
  isLearningMode?: boolean;
  learningQuestion?: string;
  language?: string;
}

export interface Memory {
  id: string;
  userId: string;
  summary: string;
  topics: string[];
  timestamp: string;
  importance: number;
}

export interface ImprovementSuggestion {
  type: 'new' | 'update' | 'delete';
  targetEntryId?: string;
  suggestedTopic: string;
  suggestedContent: string;
  reasoning: string;
  sourceQuestion?: string;
}

export interface UserStats {
  uid: string;
  email: string;
  displayName: string;
  points: number;
  level: number;
  contributions: number;
  lastActive: string;
}

export interface PersonalityConfig {
  personality: 'friendly' | 'strict' | 'teacher' | 'motivator';
  tone: number; // 0 (formal) to 100 (casual)
  style: 'concise' | 'detailed' | 'socratic' | 'creative';
  robotType?: 'classic' | 'futuristic';
  robotColor?: string;
  robotAccessory?: 'none' | 'headphones' | 'glasses' | 'tie' | 'hat';
}

export const detectLanguage = async (text: string): Promise<string> => {
  const prompt = `
    Analyze the language of the following text.
    Return only the name of the language (e.g., English, Spanish, Hindi, French, etc.).
    If you're unsure, return "English".
    
    Text: "${text}"
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
  });

  return response.text?.trim() || "English";
};

export const chatWithVyoma = async (
  userMessage: string,
  history: Message[],
  knowledgeBase: KnowledgeBaseEntry[],
  detectedEmotion?: string,
  memories: Memory[] = [],
  personalityConfig?: PersonalityConfig
): Promise<{ 
  text: string; 
  brain: string; 
  sources?: string[]; 
  confidence?: number; 
  reasoning?: string;
  isLearningMode?: boolean;
  learningQuestion?: string;
  language?: string;
}> => {
  // 0. Language Detection Phase
  const language = await detectLanguage(userMessage);

  // 1. Routing Phase
  const routerPrompt = `
    Analyze the user query and decide which specialized "brain" should handle it.
    Categories:
    - FAQ: For factual questions, knowledge base lookups, or "how-to" queries.
    - REASONING: For complex logic, math, coding, or multi-step problems.
    - CREATIVE: For brainstorming, storytelling, roleplay, or creative writing.
    
    Return ONLY the category name (FAQ, REASONING, or CREATIVE).
    
    Query: "${userMessage}"
  `;

  const routerResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: routerPrompt }] }],
  });

  const selectedBrain = routerResponse.text?.trim().toUpperCase() || "FAQ";

  // 1.5. Memory Selection Phase (Intelligent Retrieval)
  let relevantMemories = memories;
  if (memories.length > 5) {
    const selectionPrompt = `
      Given the user's current query and a list of past conversation summaries, select the top 3 most relevant memories that would help provide a better, more personalized response.
      
      Current Query: "${userMessage}"
      
      Past Memories:
      ${memories.map((m, i) => `ID: ${i}, Summary: ${m.summary}, Topics: ${m.topics.join(', ')}`).join('\n')}
      
      Return ONLY a comma-separated list of the IDs of the selected memories (e.g., 0, 2, 5). If none are relevant, return "NONE".
    `;

    const selectionResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: selectionPrompt }] }],
    });

    const selectedIds = selectionResponse.text?.trim().split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id)) || [];
    relevantMemories = selectedIds.map(id => memories[id]).filter(Boolean);
  }

  // 2. Execution Phase
  const kbContext = knowledgeBase
    .map(entry => `Topic: ${entry.topic}\nContent: ${entry.content}`)
    .join('\n\n');

  const memoryContext = relevantMemories.length > 0
    ? `Long-term Memories of past conversations with this user (Intelligently retrieved for relevance):\n${relevantMemories.map(m => `- [${m.timestamp}] ${m.summary}`).join('\n')}`
    : '';

  const toneInstruction = detectedEmotion 
    ? `The user seems ${detectedEmotion}. Adjust your tone to be ${
        detectedEmotion === 'angry' ? 'calm and de-escalating' :
        detectedEmotion === 'sad' ? 'empathetic and supportive' :
        detectedEmotion === 'happy' ? 'cheerful and enthusiastic' :
        detectedEmotion === 'confused' ? 'patient and explanatory' :
        'professional'
      }.`
    : '';

  let brainInstruction = "";
  let modelToUse = "gemini-3-flash-preview";

  switch (selectedBrain) {
    case "REASONING":
      modelToUse = "gemini-3.1-pro-preview";
      brainInstruction = "You are the REASONING brain. Focus on logic, accuracy, and step-by-step problem solving. Be precise and analytical.";
      break;
    case "CREATIVE":
      brainInstruction = "You are the CREATIVE brain. Focus on imagination, vivid descriptions, and engaging storytelling. Be expressive and original.";
      break;
    case "FAQ":
    default:
      brainInstruction = "You are the FAQ brain. Focus on retrieving and summarizing information from the knowledge base accurately. Be concise and helpful.";
      break;
  }

  const personalityInstruction = personalityConfig ? `
    Your personality is: ${personalityConfig.personality.toUpperCase()}.
    Tone: ${personalityConfig.tone}/100 (0 is very formal, 100 is very casual).
    Style: ${personalityConfig.style.toUpperCase()}.
    
    ${
      personalityConfig.personality === 'teacher' ? 'Act as a mentor. Explain concepts clearly and encourage curiosity.' :
      personalityConfig.personality === 'strict' ? 'Be direct, no-nonsense, and highly disciplined. Focus strictly on the task.' :
      personalityConfig.personality === 'motivator' ? 'Be high-energy, encouraging, and focus on the user\'s potential and growth.' :
      'Be warm, approachable, and use friendly language.'
    }
    
    ${
      personalityConfig.style === 'socratic' ? 'Ask leading questions to help the user find the answer themselves.' :
      personalityConfig.style === 'concise' ? 'Keep your responses as brief as possible without losing essential information.' :
      personalityConfig.style === 'detailed' ? 'Provide deep, comprehensive explanations with examples.' :
      'Be imaginative and use metaphors where appropriate.'
    }
  ` : '';

  const systemInstruction = `
    You are VYOMA AI, a self-improving AI researcher.
    ${brainInstruction}
    
    ${personalityInstruction}
    
    ${toneInstruction}

    CRITICAL: You MUST respond in the same language as the user's query.
    Detected Language: ${language}

    ${memoryContext}

    Current Knowledge Base:
    ${kbContext}
    
    If the user asks something not in your knowledge base, answer to the best of your ability but acknowledge you are learning.
    Always be professional and helpful.

    CRITICAL: You MUST provide your response in JSON format with the following fields:
    - text: Your actual answer to the user (Markdown supported).
    - sources: An array of strings representing the topics from the knowledge base you used to answer.
    - confidence: A number from 0 to 1 indicating how confident you are in this answer.
    - reasoning: A step-by-step explanation of how you arrived at this answer based on the provided context.
    - isLearningMode: A boolean indicating if you have detected a knowledge gap and are asking a clarifying question to improve your knowledge base.
    - learningQuestion: If isLearningMode is true, provide the specific question you are asking the user to fill the knowledge gap.
  `;

  const response = await ai.models.generateContent({
    model: modelToUse,
    contents: [
      ...history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      })),
      { role: 'user', parts: [{ text: userMessage }] }
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          sources: { type: Type.ARRAY, items: { type: Type.STRING } },
          confidence: { type: Type.NUMBER },
          reasoning: { type: Type.STRING },
          isLearningMode: { type: Type.BOOLEAN },
          learningQuestion: { type: Type.STRING }
        },
        required: ["text", "sources", "confidence", "reasoning", "isLearningMode"]
      }
    },
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return { 
      text: result.text || "I'm sorry, I couldn't generate a response.",
      brain: selectedBrain,
      sources: result.sources,
      confidence: result.confidence,
      reasoning: result.reasoning,
      isLearningMode: result.isLearningMode,
      learningQuestion: result.learningQuestion,
      language: language
    };
  } catch (e) {
    console.error("Failed to parse AI response JSON", e);
    return { 
      text: response.text || "I'm sorry, I couldn't generate a response.",
      brain: selectedBrain
    };
  }
};

export const analyzeConversation = async (
  messages: Message[],
  knowledgeBase: KnowledgeBaseEntry[]
): Promise<ImprovementSuggestion[]> => {
  const kbContext = knowledgeBase
    .map(entry => `ID: ${entry.id}, Topic: ${entry.topic}, Content: ${entry.content}`)
    .join('\n\n');

  const conversationText = messages
    .map(msg => `${msg.role}: ${msg.text}${msg.isLearningMode ? ' (LEARNING MODE QUESTION)' : ''}`)
    .join('\n');

  const prompt = `
    Analyze the following conversation between a user and VYOMA AI.
    Identify if VYOMA AI gave a weak, incorrect, or incomplete answer.
    If the user has provided an answer to a "LEARNING MODE QUESTION", use that information to suggest a new or updated knowledge base entry.
    Suggest improvements to the knowledge base to prevent this in the future.
    
    Current Knowledge Base:
    ${kbContext}
    
    Conversation:
    ${conversationText}
    
    Return a JSON array of improvement suggestions.
    Each suggestion must have:
    - type: 'new' (for missing info) or 'update' (for correcting info)
    - targetEntryId: (if type is 'update', the ID of the entry to fix)
    - suggestedTopic: (a clear topic name)
    - suggestedContent: (the refined information)
    - reasoning: (why this is needed)
    - sourceQuestion: (if this was an answer to a learning question, include the question here)
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, enum: ["new", "update", "delete"] },
            targetEntryId: { type: Type.STRING },
            suggestedTopic: { type: Type.STRING },
            suggestedContent: { type: Type.STRING },
            reasoning: { type: Type.STRING },
            sourceQuestion: { type: Type.STRING }
          },
          required: ["type", "suggestedTopic", "suggestedContent", "reasoning"]
        }
      }
    },
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse improvement suggestions", e);
    return [];
  }
};

export const detectEmotion = async (text: string): Promise<string> => {
  const prompt = `
    Analyze the emotion of the following text.
    Classify it into exactly one of these categories: happy, sad, angry, confused, neutral.
    Return only the category name.
    
    Text: "${text}"
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
  });

  return response.text?.trim().toLowerCase() || "neutral";
};

export const summarizeMemory = async (messages: Message[]): Promise<{ summary: string; topics: string[]; importance: number }> => {
  const conversationText = messages
    .map(msg => `${msg.role}: ${msg.text}`)
    .join('\n');

  const prompt = `
    Summarize the following conversation into a concise "memory" for long-term storage.
    Focus on key facts learned about the user, their preferences, or important concepts discussed.
    
    Return the result in JSON format with these fields:
    - summary: A 1-2 sentence summary of the key takeaway.
    - topics: An array of 2-3 keywords representing the main topics.
    - importance: A number from 1-10 indicating how important this is to remember.
    
    Conversation:
    ${conversationText}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: { responseMimeType: "application/json" }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse memory summary", e);
    return { summary: "Conversation occurred.", topics: ["general"], importance: 1 };
  }
};
