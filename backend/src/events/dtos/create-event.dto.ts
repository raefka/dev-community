import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

export class CreateEventDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  organization?: string;

  @IsArray()
  @IsString({ each: true })
  gains!: string[];

  @IsArray()
  @IsString({ each: true })
  tags!: string[];

  @IsArray()
  @IsString({ each: true })
  speakers!: string[];

  @IsDateString()
  startTime!: Date;

  @IsDateString()
  endTime!: Date;

  @IsString()
  location!: string;

  @IsOptional()
  @IsUrl()
  url?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsInt()
  price!: number;

  @IsBoolean()
  isOnline!: boolean;

  @IsInt()
  nbrOfParticipants!: number;

  @IsInt()
  userId!: number;
}