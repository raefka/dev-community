import { Module } from '@nestjs/common';
import { ChatGetway } from './chat-gateway';

@Module({
    providers:[ChatGetway]
})
export class ChatModule {}
