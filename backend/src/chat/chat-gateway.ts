import { OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer} from '@nestjs/websockets'
import { Socket, Server } from 'socket.io'

@WebSocketGateway(3002,{})
export class ChatGetway implements OnGatewayConnection, OnGatewayDisconnect{
    @WebSocketServer()
    server!: Server;


    handleConnection(client:Socket){
        console.log('client connected',client.id);

        this.server.emit('user-joined',{
            message:`a new user joined the chat with clientID: ${client.id}`,
        })
    }

    handleDisconnect(client:Socket){
        console.log('client disconnected',client.id);

        this.server.emit('user-joined',{
            message:`a user left the chat with clientID:${client.id}`,
        })
    }
    
    @SubscribeMessage('new message')
    handleNewMessage(client: Socket, message: any){
         console.log(message)
         client.emit('reply','this is a reply')
         this.server.emit('reply','broadcasting')
    }

}