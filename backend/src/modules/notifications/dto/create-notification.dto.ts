import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsBoolean,
  IsMongoId,
} from 'class-validator';

export class CreateNotificationDto {
  @IsNotEmpty()
  @IsMongoId()
  userId: string;

  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  message: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  relatedEntityId?: string;
}
