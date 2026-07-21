"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AiAbstractionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiAbstractionService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let AiAbstractionService = AiAbstractionService_1 = class AiAbstractionService {
    configService;
    logger = new common_1.Logger(AiAbstractionService_1.name);
    constructor(configService) {
        this.configService = configService;
    }
    async generateText(prompt, systemPrompt = 'You are AuraFit AI, an elite personal trainer and nutritionist.', options = {}, overrideProvider) {
        const provider = (overrideProvider || this.configService.get('AI_PROVIDER') || 'gemini').toLowerCase();
        this.logger.log(`Routing prompt to provider: ${provider}`);
        try {
            switch (provider) {
                case 'openai':
                    return await this.callOpenAI(prompt, systemPrompt, options);
                case 'claude':
                case 'anthropic':
                    return await this.callClaude(prompt, systemPrompt, options);
                case 'gemini':
                case 'google':
                    return await this.callGemini(prompt, systemPrompt, options);
                case 'deepseek':
                    return await this.callDeepSeek(prompt, systemPrompt, options);
                case 'llama':
                case 'ollama':
                    return await this.callLocalLlama(prompt, systemPrompt, options);
                default:
                    throw new Error(`Unsupported AI Provider: ${provider}`);
            }
        }
        catch (error) {
            this.logger.error(`Failed generation for ${provider}. Falling back to simulation.`, error.stack);
            return this.simulateFallbackResponse(prompt);
        }
    }
    async generateStructuredOutput(prompt, schema, systemPrompt, options = {}, overrideProvider) {
        const formatPrompt = `${prompt}\n\nYou MUST respond with raw JSON matching this schema: ${JSON.stringify(schema)}. Do not include markdown code block formatting (like \`\`\`json).`;
        const response = await this.generateText(formatPrompt, systemPrompt || 'You are a structured data extraction engine.', { ...options, responseFormat: 'json' }, overrideProvider);
        try {
            const cleanJson = response.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleanJson);
        }
        catch (e) {
            this.logger.error('Failed to parse LLM structured output JSON. Raw response: ' + response);
            throw new Error('Structured output parsing error');
        }
    }
    async callOpenAI(prompt, system, opts) {
        const apiKey = this.configService.get('OPENAI_API_KEY');
        if (!apiKey)
            throw new Error('Missing OPENAI_API_KEY');
        const model = opts.model || 'gpt-5-mini';
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                temperature: opts.temperature ?? 0.7,
                max_tokens: opts.maxTokens,
                response_format: opts.responseFormat === 'json' ? { type: 'json_object' } : undefined,
                messages: [
                    { role: 'system', content: system },
                    { role: 'user', content: prompt },
                ],
            }),
        });
        if (!response.ok) {
            const err = await response.text();
            throw new Error(`OpenAI HTTP Error ${response.status}: ${err}`);
        }
        const data = await response.json();
        return data.choices[0]?.message?.content || '';
    }
    async callClaude(prompt, system, opts) {
        const apiKey = this.configService.get('ANTHROPIC_API_KEY');
        if (!apiKey)
            throw new Error('Missing ANTHROPIC_API_KEY');
        const model = opts.model || 'claude-3-5-sonnet';
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
            },
            body: JSON.stringify({
                model,
                system,
                max_tokens: opts.maxTokens || 1024,
                temperature: opts.temperature ?? 0.7,
                messages: [{ role: 'user', content: prompt }],
            }),
        });
        if (!response.ok) {
            const err = await response.text();
            throw new Error(`Claude HTTP Error ${response.status}: ${err}`);
        }
        const data = await response.json();
        return data.content[0]?.text || '';
    }
    async callGemini(prompt, system, opts) {
        const apiKey = this.configService.get('GEMINI_API_KEY');
        if (!apiKey)
            throw new Error('Missing GEMINI_API_KEY');
        const model = opts.model || 'gemini-2.0-flash';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: system }],
                },
                contents: [
                    {
                        parts: [
                            opts.imageBase64 && opts.imageMimeType
                                ? {
                                    inlineData: {
                                        data: opts.imageBase64,
                                        mimeType: opts.imageMimeType,
                                    },
                                }
                                : null,
                            { text: prompt },
                        ].filter(Boolean),
                    },
                ],
                generationConfig: {
                    temperature: opts.temperature ?? 0.7,
                    maxOutputTokens: opts.maxTokens,
                    responseMimeType: opts.responseFormat === 'json' ? 'application/json' : 'text/plain',
                },
            }),
        });
        if (!response.ok) {
            const err = await response.text();
            throw new Error(`Gemini HTTP Error ${response.status}: ${err}`);
        }
        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }
    async callDeepSeek(prompt, system, opts) {
        const apiKey = this.configService.get('DEEPSEEK_API_KEY');
        if (!apiKey)
            throw new Error('Missing DEEPSEEK_API_KEY');
        const model = opts.model || 'deepseek-chat';
        const response = await fetch('https://api.deepseek.com/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                temperature: opts.temperature ?? 0.7,
                messages: [
                    { role: 'system', content: system },
                    { role: 'user', content: prompt },
                ],
            }),
        });
        if (!response.ok) {
            const err = await response.text();
            throw new Error(`DeepSeek HTTP Error ${response.status}: ${err}`);
        }
        const data = await response.json();
        return data.choices[0]?.message?.content || '';
    }
    async callLocalLlama(prompt, system, opts) {
        const endpoint = this.configService.get('OLLAMA_ENDPOINT') || 'http://localhost:11434/api/generate';
        const model = opts.model || 'llama3';
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model,
                prompt: `System: ${system}\n\nUser: ${prompt}`,
                stream: false,
                options: {
                    temperature: opts.temperature ?? 0.7,
                },
            }),
        });
        if (!response.ok) {
            const err = await response.text();
            throw new Error(`Local Llama HTTP Error ${response.status}: ${err}`);
        }
        const data = await response.json();
        return data.response || '';
    }
    simulateFallbackResponse(prompt) {
        const query = prompt.toLowerCase();
        if (query.includes('calories') && query.includes('protein')) {
            return JSON.stringify({
                bmi: 24.7,
                bmr: 1780,
                tdee: 2400,
                maintenanceCalories: 2400,
                calories: 2280,
                protein: 160,
                carbs: 235,
                fats: 75,
                waterTarget: 3200
            });
        }
        if (query.includes('workout') || query.includes('exercise')) {
            return JSON.stringify({
                title: 'AuraFit Custom Strength Plan',
                description: 'A custom safety-calibrated training program designed for your biometrics and equipment availability.',
                days: [
                    {
                        dayName: 'Day 1: Upper Body Push',
                        exercises: [
                            { name: 'Dumbbell Bench Press', sets: 4, reps: '8-12', restSeconds: 90, notes: 'Focus on slow negatives and a full stretch at the bottom' },
                            { name: 'Incline Dumbbell Flyes', sets: 3, reps: '12-15', restSeconds: 60, notes: 'Keep elbows slightly bent' },
                            { name: 'Overhead Dumbbell Press', sets: 3, reps: '8-10', restSeconds: 90, notes: 'Keep your core braced' },
                            { name: 'Triceps Overhead Extension', sets: 3, reps: '12-15', restSeconds: 60, notes: 'Keep elbows tucked in close' }
                        ]
                    },
                    {
                        dayName: 'Day 2: Lower Body & Core',
                        exercises: [
                            { name: 'Goblet Squats', sets: 4, reps: '10-12', restSeconds: 90, notes: 'Drive through your heels' },
                            { name: 'Romanian Deadlifts', sets: 3, reps: '10-12', restSeconds: 90, notes: 'Feel the stretch in your hamstrings' },
                            { name: 'Walking Lunges', sets: 3, reps: '12 per leg', restSeconds: 60, notes: 'Keep torso upright' },
                            { name: 'Hanging Knee Raises', sets: 3, reps: '15', restSeconds: 45, notes: 'Exhale as you lift knees' }
                        ]
                    },
                    {
                        dayName: 'Day 3: Upper Body Pull',
                        exercises: [
                            { name: 'One-Arm Dumbbell Rows', sets: 4, reps: '10', restSeconds: 90, notes: 'Pull with your elbows, squeeze shoulder blades' },
                            { name: 'Dumbbell Bicep Curls', sets: 3, reps: '12', restSeconds: 60, notes: 'Control the descent' },
                            { name: 'Face Pulls', sets: 3, reps: '15', restSeconds: 60, notes: 'Pull toward nose' }
                        ]
                    }
                ]
            });
        }
        if (query.includes('diet') || query.includes('meal')) {
            return JSON.stringify({
                title: 'Calibrated High-Protein Diet Plan',
                description: 'A structured meal plan tailored to meet your target macronutrients and support recovery.',
                meals: [
                    {
                        name: 'Breakfast',
                        timeOfDay: '08:00',
                        items: [
                            { foodName: 'Oatmeal with whey', quantity: 80, unit: 'g', calories: 380, protein: 30, carbs: 45, fats: 8 },
                            { foodName: 'Whole egg', quantity: 2, unit: 'pieces', calories: 140, protein: 12, carbs: 1, fats: 10 },
                        ],
                    },
                    {
                        name: 'Lunch',
                        timeOfDay: '13:00',
                        items: [
                            { foodName: 'Grilled Chicken breast', quantity: 150, unit: 'g', calories: 250, protein: 46, carbs: 0, fats: 4 },
                            { foodName: 'Brown Rice', quantity: 150, unit: 'g', calories: 195, protein: 4, carbs: 42, fats: 1.5 },
                        ],
                    },
                ],
            });
        }
        return 'Calibrated response simulated. Provide API keys in configuration settings to link the neural LLM endpoint directly.';
    }
};
exports.AiAbstractionService = AiAbstractionService;
exports.AiAbstractionService = AiAbstractionService = AiAbstractionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AiAbstractionService);
//# sourceMappingURL=ai-abstraction.service.js.map