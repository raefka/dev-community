import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service.js";
import { PrismaService } from "./prisma.service.js"; 
import { UserService } from "./users/users.service.js"; 
import { PostService } from "./posts/posts.service.js"; 

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService, PrismaService, UserService, PostService], 
})
export class AppModule {}