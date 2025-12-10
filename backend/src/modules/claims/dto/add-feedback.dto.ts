import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class AddFeedbackDto {
    @IsString()
    @IsNotEmpty()
    feedback: string;

    @IsInt()
    @Min(1)
    @Max(5)
    @IsNotEmpty()
    rating: number;
}
