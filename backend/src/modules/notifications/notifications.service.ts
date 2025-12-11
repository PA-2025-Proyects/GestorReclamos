import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationDocument } from './entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
  ) {}

  async create(createNotificationDto: CreateNotificationDto): Promise<Notification> {
    const notification = new this.notificationModel(createNotificationDto);
    return notification.save();
  }

  async findAllByUser(userId: string): Promise<Notification[]> {
    return this.notificationModel.find({ userId }).sort({ createdAt: -1 }).exec();
  }

  async markAsRead(id: string, userId: string): Promise<Notification> {
    const notification = await this.notificationModel.findOneAndUpdate(
      { _id: id, userId },
      { isRead: true },
      { new: true }
    );
    
    if (!notification) {
      throw new NotFoundException(`Notification #${id} not found`);
    }
    return notification;
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationModel.updateMany(
      { userId, isRead: false },
      { isRead: true }
    );
  }

  async sendEmail(to: string, subject: string, content: string) {
    // Simulation of email sending
    this.logger.log(`📧 SENDING EMAIL TO: ${to}`);
    this.logger.log(`📝 SUBJECT: ${subject}`);
    this.logger.log(`📄 CONTENT: ${content}`);
    // Here we would integrate with SendGrid, Nodemailer, etc.
  }

  async notifyAreaChange(claimId: string, oldArea: string, newArea: string, responsibleEmail?: string, responsibleId?: string) {
      const subject = `Claim ${claimId} moved to ${newArea}`;
      const message = `The claim ${claimId} has been transferred from ${oldArea} to ${newArea}.`;
      
      // Notify via Email
      if (responsibleEmail) {
          await this.sendEmail(responsibleEmail, subject, message);
      } else {
          this.logger.warn(`No responsible email found for area ${newArea}`);
      }

      // Notify via App (if we have a responsible user ID)
      if (responsibleId) {
          await this.create({
              userId: responsibleId,
              title: 'Reclamo Transferido',
              message: `El reclamo se ha transferido al área ${newArea}`,
              type: 'INFO',
              relatedEntityId: claimId
          });
      }
  }

  async notifyAssigneeChange(claimId: string, newAssigneeName: string, newAssigneeEmail: string, newAssigneeId: string) {
      const subject = `You have been assigned to Claim ${claimId}`;
      const message = `Hello ${newAssigneeName}, you are now responsible for claim ${claimId}.`;
      
      await this.sendEmail(newAssigneeEmail, subject, message);

      await this.create({
          userId: newAssigneeId,
          title: 'Nuevo Reclamo Asignado',
          message: `Se te ha asignado el reclamo ${claimId}`,
          type: 'INFO',
          relatedEntityId: claimId
      });
  }
}

