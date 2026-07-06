import { SubscribeMessage, WebSocketGateway} from '@nestjs/websockets'
import { Socket } from 'socket.io'

@WebSocketGateway(3002,{})
export class ChatGetway{
    @SubscribeMessage('new message')
    handleNewMessage(client: Socket, message: any){
         console.log(message)
         client.emit('reply','this is a repmly from the server')
    }
}