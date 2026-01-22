import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { CityService } from '../modules/city/city.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3001',
    credentials: true,
  },
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private cityService: CityService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-city')
  async handleJoinCity(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { cityId: string },
  ) {
    client.join(`city:${data.cityId}`);
    return { status: 'joined', cityId: data.cityId };
  }

  @SubscribeMessage('leave-city')
  async handleLeaveCity(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { cityId: string },
  ) {
    client.leave(`city:${data.cityId}`);
    return { status: 'left', cityId: data.cityId };
  }

  // Broadcast city updates to all clients in the city room
  broadcastCityUpdate(cityId: string, data: any) {
    this.server.to(`city:${cityId}`).emit('city-update', data);
  }

  // Broadcast global events
  broadcastGlobalEvent(event: string, data: any) {
    this.server.emit(event, data);
  }
}
