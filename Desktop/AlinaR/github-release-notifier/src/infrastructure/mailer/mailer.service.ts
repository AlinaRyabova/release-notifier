import nodemailer from "nodemailer";
import { logger } from "../../shared/logger.js";

export class MailerService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendReleaseNotification(email: string, repo: string, tag: string) {
    try {
      await this.transporter.sendMail({
        from: '"GitHub Notifier" <noreply@example.com>',
        to: email,
        subject: `New Release: ${repo} ${tag}`,
        html: `<h3>New version detected!</h3><p>Repository <b>${repo}</b> has a new release: <b>${tag}</b></p>`,
      });
      logger.info(`Notification sent to ${email} for ${repo}`);
    } catch (err) {
      logger.error(`Failed to send email: ${err}`);
    }
  }
}
