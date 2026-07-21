import { ConfigService } from '@nestjs/config';
export interface ChatCompletionOptions {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    responseFormat?: 'text' | 'json';
    imageBase64?: string;
    imageMimeType?: string;
}
export declare class AiAbstractionService {
    private readonly configService;
    private readonly logger;
    constructor(configService: ConfigService);
    generateText(prompt: string, systemPrompt?: string, options?: ChatCompletionOptions, overrideProvider?: string): Promise<string>;
    generateStructuredOutput<T>(prompt: string, schema: Record<string, any>, systemPrompt?: string, options?: ChatCompletionOptions, overrideProvider?: string): Promise<T>;
    private callOpenAI;
    private callClaude;
    private callGemini;
    private callDeepSeek;
    private callLocalLlama;
    private simulateFallbackResponse;
}
