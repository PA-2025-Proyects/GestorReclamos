// Importaciones
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Notification,
  NotificationDocument,
} from './entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { buildAreaChangeEmail, buildAssigneeEmail } from './notification.messages';

// Prepara push
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectModel(Notification.name)
    private notificationModel: Model<NotificationDocument>,
  ) {}

  private async createInfoNotification(
    userId: string,
    title: string,
    message: string,
    claimId: string,
  ) {
    await this.create({
      userId,
      title,
      message,
      type: 'INFO',
      relatedEntityId: claimId,
    });
  }

  // Obtiene no leídas
  async create(
    createNotificationDto: CreateNotificationDto,
  ): Promise<Notification> {
    const notification = new this.notificationModel(createNotificationDto);
    return notification.save();
  }

  // Obtiene por usuario
  async findAllByUser(userId: string): Promise<Notification[]> {
    return this.notificationModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .exec();
  }

  // Marca como leída
  async markAsRead(id: string, userId: string): Promise<Notification> {
    const notification = await this.notificationModel.findOneAndUpdate(
      { _id: id, userId },
      { isRead: true },
      { new: true },
    );

    if (!notification) {
      throw new NotFoundException(`Notificación #${id} no encontrada`);
    }
    return notification;
  }

  // Marca todas como leídas
  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationModel.updateMany(
      { userId, isRead: false },
      { isRead: true },
    );
  }

  // Envía email
  async sendEmail(to: string, subject: string, content: string) {
    // Simulación de envío de correo
    this.logger.log(`ENVIANDO CORREO A: ${to}`);
    this.logger.log(`ASUNTO: ${subject}`);
    this.logger.log(`CONTENIDO: ${content}`);
    // Aquí se integraría con SendGrid, Nodemailer, etc.
  }

  // Notifica cambio de área
  async notifyAreaChange(
    claimId: string,
    oldArea: string,
    newArea: string,
    responsibleEmail?: string,
    responsibleId?: string,
  ) {
    const { subject, message } = buildAreaChangeEmail(
      claimId,
      oldArea,
      newArea,
    );

    // Notificar por correo electrónico
    // Prepara email
    if (responsibleEmail) {
      await this.sendEmail(responsibleEmail, subject, message);
    }

    // Notificar en la aplicación (si se proporciona ID de usuario responsable)
    if (responsibleId) {
      await this.createInfoNotification(
        responsibleId,
        'Reclamo Transferido',
        `Un reclamo ha sido transferido a tu area (${newArea}) desde ${oldArea}.`,
        claimId,
      );
    }
  }

  // Notifica asignación de reclamo
  async notifyAssigneeChange(
    claimId: string,
    newAssigneeName: string,
    newAssigneeEmail: string,
    newAssigneeId: string,
  ) {
    const { subject, message } = buildAssigneeEmail(
      claimId,
      newAssigneeName,
    );

    // Envía push
    // Envía correo
    await this.sendEmail(newAssigneeEmail, subject, message);

    await this.createInfoNotification(
      newAssigneeId,
      'Nuevo Reclamo Asignado',
      `Se te ha asignado el reclamo ${claimId}`,
      claimId,
    );
  }
}
