export const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

/**
 * Active OpenAI GPT-OSS model hosted on GroqCloud.
 * Overridable at build time via VITE_GROQ_MODEL.
 */
export const GROQ_MODEL = import.meta.env.VITE_GROQ_MODEL?.trim() || "openai/gpt-oss-120b";

export interface GroqMessage {
    role: string;
    content: string;
}

export interface GroqChatOptions {
    apiKey: string;
    messages: GroqMessage[];
    model?: string;
    temperature?: number;
    maxCompletionTokens?: number;
    jsonMode?: boolean;
    reasoningEffort?: "low" | "medium" | "high";
}

export interface GroqChatResult {
    ok: boolean;
    status: number;
    statusText: string;
    content: string | null;
    errorMessage?: string;
}

/**
 * Send a chat completion request to GroqCloud using parameters compatible with
 * OpenAI GPT-OSS reasoning models (`max_completion_tokens`, `reasoning_effort`,
 * and `include_reasoning: false` so `choices[0].message.content` stays clean).
 */
export async function requestGroqChat({
    apiKey,
    messages,
    model = GROQ_MODEL,
    temperature,
    maxCompletionTokens,
    jsonMode = false,
    reasoningEffort = "low",
}: GroqChatOptions): Promise<GroqChatResult> {
    const body: Record<string, unknown> = {
        model,
        messages,
        reasoning_effort: reasoningEffort,
        include_reasoning: false,
    };

    if (temperature !== undefined) {
        body.temperature = temperature;
    }
    if (maxCompletionTokens !== undefined) {
        body.max_completion_tokens = maxCompletionTokens;
    }
    if (jsonMode) {
        body.response_format = { type: "json_object" };
    }

    const res = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    let data: {
        choices?: Array<{ message?: { content?: string | null } }>;
        error?: { message?: string };
    } | null = null;

    try {
        data = await res.json();
    } catch {
        data = null;
    }

    if (!res.ok) {
        return {
            ok: false,
            status: res.status,
            statusText: res.statusText,
            content: null,
            errorMessage: data?.error?.message || `API error: ${res.status}`,
        };
    }

    return {
        ok: true,
        status: res.status,
        statusText: res.statusText,
        content: data?.choices?.[0]?.message?.content ?? null,
    };
}
