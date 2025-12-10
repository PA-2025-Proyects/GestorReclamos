import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClaimsService } from './claims.service';
import { ClaimsController } from './claims.controller';
import { Claim, ClaimSchema } from './entities/claim.entity';
import { ClaimHistory, ClaimHistorySchema } from './entities/claim-history.entity';
import { ClaimsRepository } from './repositories/claims.repository';
import { ClaimHistoryRepository } from './repositories/claim-history.repository';
import { ClientsModule } from '../clients/clients.module';
import { AreasModule } from '../areas/areas.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Claim.name, schema: ClaimSchema },
      { name: ClaimHistory.name, schema: ClaimHistorySchema },
    ]),
    ClientsModule,
    AreasModule,
    UsersModule,
  ],
  controllers: [ClaimsController],
  providers: [ClaimsService, ClaimsRepository, ClaimHistoryRepository],
  exports: [ClaimsService, ClaimsRepository],
})
export class ClaimsModule {}
