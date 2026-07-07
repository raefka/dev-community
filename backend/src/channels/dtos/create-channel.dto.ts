import { IsInt, IsOptional, IsString } from 'class-validator';

export class CreateChannelDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsInt()
  userId!: number;
}
