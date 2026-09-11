import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';

@Injectable()
export class AiService implements OnModuleInit {
  private readonly logger = new Logger(AiService.name);
  private chatModel: BaseChatModel;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('ai.googleApiKey') ?? '';
    const model =
      this.configService.get<string>('ai.googleModel') ?? 'gemini-2.0-flash';

    this.chatModel = new ChatGoogleGenerativeAI({
      model,
      apiKey,
      temperature: 0.1,
      maxOutputTokens: 8192,
    });

    this.logger.log(`AI service initialized with model "${model}"`);
  }

  getChatModel(): BaseChatModel {
    return this.chatModel;
  }
}
