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
import config from './config/config';


@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, cache:true, load: [config] }),JwtModule.registerAsync({
    imports: [ConfigModule],
    useFactory: async (config) =>({
      secret: config.get('JWT_SECRET')
    }),
    global: true,
    inject: [ConfigService]
  }),PrismaModule, UsersModule],
  controllers: [AppController, UsersController],
  providers: [AppService, PrismaService, UsersService],
})
export class AppModule {}
