import { Module, Global } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Global() // Global so we don't have to import it everywhere
@Module({
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
