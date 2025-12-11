import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  async sendEmail(to: string, subject: string, content: string) {
    // Simulation of email sending
    this.logger.log(`📧 SENDING EMAIL TO: ${to}`);
    this.logger.log(`📝 SUBJECT: ${subject}`);
    this.logger.log(`📄 CONTENT: ${content}`);
    // Here we would integrate with SendGrid, Nodemailer, etc.
  }

  async notifyAreaChange(claimId: string, oldArea: string, newArea: string, responsibleEmail?: string) {
      const subject = `Claim ${claimId} moved to ${newArea}`;
      const message = `The claim ${claimId} has been transferred from ${oldArea} to ${newArea}.`;
      
      // Notify the new area responsible (simulated logic)
      if (responsibleEmail) {
          await this.sendEmail(responsibleEmail, subject, message);
      } else {
          this.logger.warn(`No responsible email found for area ${newArea}`);
      }
  }

  async notifyAssigneeChange(claimId: string, newAssigneeName: string, newAssigneeEmail: string) {
      const subject = `You have been assigned to Claim ${claimId}`;
      const message = `Hello ${newAssigneeName}, you are now responsible for claim ${claimId}.`;
      await this.sendEmail(newAssigneeEmail, subject, message);
  }
}
