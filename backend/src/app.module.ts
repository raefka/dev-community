import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersService } from './users/users.service';
import { UsersController } from './users/users.controller';
import { UsersModule } from './users/users.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { AuthModule } from './auth/auth.module';
import { EventsModule } from './events/events.module';
import { BookingModule } from './booking/booking.module';
import { ChatModule } from './chat/chat.module';
import { ChannelsModule } from './channels/channels.module';
import { NotificationsModule } from './notifications/notifications.module';
import config from './config/config';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [config],
    }),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      global: true,

      inject: [ConfigService],

      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('jwt.secret'),
        refreshSecret: configService.get<string>('jwt.refreshSecret'),
      }),
    }),

    PrismaModule,
    UsersModule,
    AuthModule,
    EventsModule,
    BookingModule,
    ChatModule,
    ChannelsModule,
    NotificationsModule,
  ],
  controllers: [AppController, UsersController, AuthController],
  providers: [AppService, PrismaService, UsersService, AuthService],
})
export class AppModule {}
