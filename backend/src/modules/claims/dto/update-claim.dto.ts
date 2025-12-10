import { PartialType } from '@nestjs/mapped-types';
import { CreateClaimDto } from './create-claim.dto';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ClaimStatus } from '../entities/claim.entity';

export class UpdateClaimDto extends PartialType(CreateClaimDto) {
    @IsEnum(ClaimStatus)
    @IsOptional()
    status?: ClaimStatus;

    @IsString()
    @IsOptional()
    assignedTo?: string;

    @IsString()
    @IsOptional()
    resolutionSummary?: string;
    
    @IsString()
    @IsOptional()
    userId?: string; // ID of the user performing the update (for history)
}
