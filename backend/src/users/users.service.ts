import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService,private jwtService: JwtService) {}

  findAll() {
    return this.prisma.user.findMany();
  }

  findOne(id: number) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async create(signupData) {
    const emailInUse = await this.prisma.user.findUnique({where: { email: signupData.email } });
    if(emailInUse){
      throw new BadRequestException('Email already in use');
    }
    const hashedPassword = await bcrypt.hash(signupData.password, 10);
    return this.prisma.user.create({ data: { ...signupData, password: hashedPassword } });
  }

  async login(loginData){
    const user = await this.prisma.user.findUnique({ where: { email: loginData.email } });
    if(!user){
      throw new UnauthorizedException('Invalid credentials');
    }
    const isMatch = await bcrypt.compare(loginData.password, user.password);
    if(!isMatch){
      throw new UnauthorizedException('Invalid credentials');
    }
    
    return this.generateUserTokens(user.id);

  }

  async generateUserTokens(userId){
    const accessToken = this.jwtService.sign({ userId }, { expiresIn: '1h' });
    return {
      accessToken
    }
  }

  async storeRefreshToken(token,userId) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);
    
    await this.prisma.refreshToken.create({data:{ token, userId ,expiryDate}})
  }

  remove(id: number) {
    return this.prisma.user.delete({ where: { id } });
  }
}