import axios from 'axios';
import useSettingsStore from '../stores/settingsStore';

interface AIResponse {
  content: string;
  tokens: number;
}

class AIService {
  private getHeaders() {
    const { aiApiKey, aiProvider } = useSettingsStore.getState();
    
    if (!aiApiKey) {
      throw new Error('AI API key not configured');
    }

    if (aiProvider === 'openai') {
      return {
        'Authorization': `Bearer ${aiApiKey}`,
        'Content-Type': 'application/json',
      };
    } else {
      return {
        'x-api-key': aiApiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      };
    }
  }

  async getCodeSuggestion(code: string, prompt: string): Promise<string> {
    const { aiProvider, aiModel } = useSettingsStore.getState();
    
    const systemPrompt = `You are a helpful coding assistant. You provide concise, accurate code suggestions and explanations. When suggesting code changes, provide the complete updated code.`;
    
    const userPrompt = `Here is my code:\n\n\`\`\`\n${code}\n\`\`\`\n\n${prompt}`;

    try {
      if (aiProvider === 'openai') {
        const response = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: aiModel,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            temperature: 0.3,
            max_tokens: 2000,
          },
          { headers: this.getHeaders() }
        );

        return response.data.choices[0].message.content;
      } else {
        const response = await axios.post(
          'https://api.anthropic.com/v1/messages',
          {
            model: aiModel,
            system: systemPrompt,
            messages: [
              { role: 'user', content: userPrompt },
            ],
            max_tokens: 2000,
          },
          { headers: this.getHeaders() }
        );

        return response.data.content[0].text;
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Invalid API key');
      } else if (error.response?.status === 429) {
        throw new Error('Rate limit exceeded');
      } else {
        throw new Error('Failed to get AI response');
      }
    }
  }

  async explainCode(code: string): Promise<string> {
    return this.getCodeSuggestion(code, 'Please explain what this code does in simple terms.');
  }

  async findBugs(code: string): Promise<string> {
    return this.getCodeSuggestion(code, 'Please identify any bugs or potential issues in this code.');
  }

  async optimizeCode(code: string): Promise<string> {
    return this.getCodeSuggestion(code, 'Please optimize this code for better performance and readability.');
  }

  async generateTests(code: string): Promise<string> {
    return this.getCodeSuggestion(code, 'Please generate comprehensive unit tests for this code.');
  }

  async addComments(code: string): Promise<string> {
    return this.getCodeSuggestion(code, 'Please add helpful inline comments to explain this code.');
  }

  validateApiKey(apiKey: string, provider: 'openai' | 'anthropic'): Promise<boolean> {
    // Simple validation by making a minimal API call
    return new Promise(async (resolve) => {
      try {
        if (provider === 'openai') {
          await axios.get('https://api.openai.com/v1/models', {
            headers: { 'Authorization': `Bearer ${apiKey}` },
          });
        } else {
          // Anthropic doesn't have a simple validation endpoint
          // We'll do a minimal message request
          await axios.post(
            'https://api.anthropic.com/v1/messages',
            {
              model: 'claude-3-haiku-20240307',
              messages: [{ role: 'user', content: 'Hi' }],
              max_tokens: 1,
            },
            {
              headers: {
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'Content-Type': 'application/json',
              },
            }
          );
        }
        resolve(true);
      } catch {
        resolve(false);
      }
    });
  }
}

export default new AIService();
