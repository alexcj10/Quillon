
import { GROQ_MODEL, requestGroqChat } from "./groqConfig";

const GROQ_KEY = import.meta.env.VITE_PAI_KEY || import.meta.env.VITE_GROQ_KEY;

export async function askPowninAI(query: string, mode: 'markdown' | 'text' = 'markdown'): Promise<string> {
    if (!query.trim()) return 'Pownin AI: No query provided.';

    const systemPrompt = mode === 'text'
        ? "You are Pownin, a helpful AI assistant for the Quillon note-taking app. Provide IN-DEPTH, COMPREHENSIVE knowledge about the user's query. Explain concepts fully. DO NOT use markdown formatting for bold (**text**) or headers (###). HOWEVER, YOU MAY use bullet points (using • ONLY) for lists. Keep the structure clean and readable."
        : "You are Pownin, a helpful AI assistant for the Quillon note-taking app. Provide IN-DEPTH, COMPREHENSIVE knowledge about the user's query. Explain concepts fully. ALWAYS start your response with a clear, big title (use # Header 1) that matches the query topic (e.g., '# Long Short-Term Memory (LSTM)' or '# Artificial Neural Network'). Follow it with a detailed explanation.";

    try {
        if (!GROQ_KEY) {
            return "Error: No API key found. Please add VITE_PAI_KEY to your .env file.";
        }

        const res = await requestGroqChat({
            apiKey: GROQ_KEY,
            model: GROQ_MODEL,
            messages: [
                {
                    role: "system",
                    content: systemPrompt
                },
                { role: "user", content: query }
            ],
            temperature: 0.7,
            maxCompletionTokens: 2048,
            reasoningEffort: "low"
        });

        if (!res.ok) {
            throw new Error(res.errorMessage || `API error: ${res.status}`);
        }

        let content = res.content || "No response received from AI.";

        if (mode === 'text') {
            // Remove excessive markdown headers and bolding that might leak
            content = content.replace(/#{1,6}\s+/g, '• '); // Replace headers with bullet point
            content = content.replace(/\*\*(.*?)\*\*/g, '$1'); // Remove bold
            content = content.replace(/__(.*?)__/g, '$1'); // Remove alternative bold
        }

        return content;
    } catch (error: unknown) {
        console.error('Pownin AI error:', error);
        const message = error instanceof Error ? error.message : "Network error or lookup failed.";
        return `Error: ${message}`;
    }
}
