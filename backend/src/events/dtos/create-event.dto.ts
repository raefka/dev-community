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

  @IsDateString()
  startTime!: Date;

  @IsDateString()
  endTime!: Date;

  @IsString()
  location!: string;

  @IsOptional()
  @IsUrl()
  url?: string;

  @IsArray()
  @IsString({ each: true })
  infosource!: string[];

  @IsInt()
  price!: number;

  @IsBoolean()
  isOnline!: boolean;

  @IsInt()
  nbrOfParticipants!: number;

  @IsInt()
  userId!: number;
}