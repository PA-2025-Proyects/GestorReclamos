import { IsNotEmpty, IsOptional, IsString, IsArray } from 'class-validator';

export class CreateInternalCommentDto {
  @IsString()
  @IsNotEmpty()
  message: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  attachments?: string[];
  
  // userId will be extracted from JWT
}
