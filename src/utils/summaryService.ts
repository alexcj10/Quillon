
import { GROQ_MODEL, requestGroqChat } from "./groqConfig";

// Initialize keys with strict priority for the "New" Summary Key
const getApiKey = () => {
    const summaryKey = import.meta.env.VITE_SUMMARY_KEY;
    const mainKey = import.meta.env.VITE_GROQ_KEY;

    // Use summaryKey if it exists and is not just an empty string
    const apiKey = (summaryKey && summaryKey.trim() !== "") ? summaryKey : mainKey;

    if (!apiKey) {
        throw new Error('Missing API Key: Please add VITE_SUMMARY_KEY or VITE_GROQ_KEY to your .env');
    }

    return apiKey;
};

async function callGroq(messages: { role: string, content: string }[], maxTokens: number, temperature: number): Promise<string> {
    const apiKey = getApiKey();

    try {
        const res = await requestGroqChat({
            apiKey,
            model: GROQ_MODEL,
            messages,
            temperature,
            maxCompletionTokens: Math.max(maxTokens, 1536),
            reasoningEffort: "low"
        });

        if (!res.ok) {
            if (res.status === 429) {
                return "ERROR: Busy. Try in 1m.";
            }
            return "ERROR: System error.";
        }

        const content = res.content;

        if (!content || content.toLowerCase().includes("error:")) {
            return "ERROR: Failed. Try again.";
        }

        return content;
    } catch {
        return "ERROR: Connection failed.";
    }
}

export async function fetchSummary(content: string): Promise<string> {
    return callGroq([
        {
            role: "system",
            content: "You are a helpful assistant that summarizes text. Provide a concise, bullet-point summary. Do NOT use Markdown formatting (no bold **, no headers ##). Use simple text features like dashes (-) for bullets. Keep it clear and professional."
        },
        {
            role: "user",
            content: content
        }
    ], 1024, 0.5);
}

export async function fetchElaboration(content: string): Promise<string> {
    return callGroq([
        {
            role: "system",
            content: "You are a helpful assistant that explains complex topics in simple words. Elaborate on the following content in plain text. Do NOT use Markdown formatting (no bold **, no headers ##). Break down difficult concepts into easy-to-understand language using simple paragraphs or dashes (-)."
        },
        {
            role: "user",
            content: content
        }
    ], 2048, 0.7);
}
