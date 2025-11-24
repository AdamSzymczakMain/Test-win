import { GoogleGenAI, Type } from "@google/genai";
import { AwkwardAdvice, ReplySuggestion } from "../types";

// Initialize Gemini Client
// WARNING: In a real production app, never expose keys on the client side.
// This should be proxied through a backend.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// --- Conversation Generation ---
export const generateConversation = async (text: string, imageBase64: string | null, tone: string): Promise<string> => {
    try {
        const modelName = 'gemini-2.5-flash';
        
        let systemPrompt = `You are a social assistant helping to start conversations.
        TONE: ${tone}
        TASK: Generate a creative, natural conversation starter (2-4 sentences).
        RULES: Be authentic, match the tone, do not be robotic. Return ONLY the text of the conversation starter.`;

        if (imageBase64) {
             systemPrompt += `\nCONTEXT: Analyze the provided image to identify context (person, place, activity) and use it for the conversation starter.`;
             
             const response = await ai.models.generateContent({
                model: modelName,
                contents: {
                    role: 'user',
                    parts: [
                        { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
                        { text: `Generate a conversation starter in tone: ${tone}. Additional context: ${text}` }
                    ]
                },
                config: {
                    systemInstruction: systemPrompt,
                    temperature: 0.8,
                }
             });
             return response.text || "Could not generate text.";
        } else {
            const response = await ai.models.generateContent({
                model: modelName,
                contents: `Situation: ${text}\nGenerate a conversation starter in tone: ${tone}`,
                config: {
                    systemInstruction: systemPrompt,
                    temperature: 0.8,
                }
            });
            return response.text || "Could not generate text.";
        }

    } catch (error) {
        console.error("Gemini Conversation Error:", error);
        throw error;
    }
};

// --- Awkward Situation Advice ---
export const generateAdvice = async (situation: string, context: string, category: string, urgency: string): Promise<AwkwardAdvice> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Situation: ${situation}\nContext: ${context}\nCategory: ${category}\nUrgency: ${urgency}`,
            config: {
                systemInstruction: `You are an expert in social dynamics. Analyze the awkward situation and provide advice.
                Output JSON format:
                {
                    "mainAdvice": "Main advice (2-3 sentences)",
                    "steps": ["Step 1", "Step 2", "Step 3"],
                    "whatToSay": ["Option 1", "Option 2"],
                    "avoid": ["Avoid 1", "Avoid 2"],
                    "tips": "One extra tip"
                }`,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        mainAdvice: { type: Type.STRING },
                        steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                        whatToSay: { type: Type.ARRAY, items: { type: Type.STRING } },
                        avoid: { type: Type.ARRAY, items: { type: Type.STRING } },
                        tips: { type: Type.STRING }
                    }
                }
            }
        });

        const json = JSON.parse(response.text || '{}');
        // Map to our internal type if needed, but the schema ensures structure
        return {
            situation,
            category,
            urgency,
            ...json
        } as AwkwardAdvice;

    } catch (error) {
         console.error("Gemini Advice Error:", error);
         throw error;
    }
}

// --- Reply Suggestions ---
export const generateReplies = async (messageText: string, imageBase64: string | null, tone: string): Promise<ReplySuggestion> => {
    try {
        const modelName = imageBase64 ? 'gemini-2.5-flash' : 'gemini-2.5-flash';
        
        let systemPrompt = `You are a smart communication assistant.
        TASK: Generate exactly 3 distinct, personalized replies to the message.
        TONE: ${tone}
        OUTPUT JSON: { "detected_message": "string (only if image used)", "replies": [{ "text": "Reply text", "why": "Short reason" }] }`;

        if (imageBase64) {
            const response = await ai.models.generateContent({
                model: modelName,
                contents: {
                    parts: [
                        { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
                        { text: `Analyze this screenshot and generate 3 replies in ${tone} tone.` }
                    ]
                },
                config: {
                    systemInstruction: systemPrompt,
                    responseMimeType: 'application/json'
                }
            });
            const json = JSON.parse(response.text || '{}');
            return {
                originalMessage: json.detected_message || "Image Message",
                tone,
                replies: json.replies,
                fromImage: true
            };
        } else {
             const response = await ai.models.generateContent({
                model: modelName,
                contents: `Received message: "${messageText}"\nGenerate 3 replies in ${tone} tone.`,
                config: {
                    systemInstruction: systemPrompt,
                    responseMimeType: 'application/json',
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            replies: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        text: { type: Type.STRING },
                                        why: { type: Type.STRING }
                                    }
                                }
                            }
                        }
                    }
                }
            });
             const json = JSON.parse(response.text || '{}');
             return {
                 originalMessage: messageText,
                 tone,
                 replies: json.replies,
                 fromImage: false
             };
        }

    } catch (error) {
        console.error("Gemini Reply Error:", error);
        throw error;
    }
}
