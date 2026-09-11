import { IsInt } from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  userId!: number;

  @IsInt()
  eventId!: number;
}
