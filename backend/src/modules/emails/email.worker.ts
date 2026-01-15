import { Worker, Job } from "bullmq";
import { redis } from "../../config/redis";
import { prisma } from "../../config/db";
import { transporter } from "../../utils/smtp";
import { checkRateLimit } from "../../utils/rateLimiter";
import { env } from "../../config/env";
import nodemailer from "nodemailer";


export const emailWorker = new Worker(
  "email-queue",
  async (job: Job) => {
    console.log("Processing job:", job.id);

    const { emailId } = job.data;
    console.log("📧 Sending email with ID:", emailId);

    const email = await prisma.emailJob.findUnique({ where: { id: emailId } });
    if (!email || email.status !== "scheduled") return;

    const allowed = await checkRateLimit(email.senderEmail);
    if (!allowed) {
      const nextHour = new Date();
      nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);

      await job.moveToDelayed(nextHour.getTime());
      return;
    }

    const info = await transporter.sendMail({
      from: email.senderEmail,
      to: email.recipientEmail,
      subject: email.subject,
      text: email.body,
    });


    console.log("📧 Email sent to:", email.recipientEmail);
    console.log("🔗 Preview URL:", nodemailer.getTestMessageUrl(info));

    await prisma.emailJob.update({
      where: { id: email.id },
      data: { status: "sent", sentAt: new Date() },
    });
  },
  {
    connection: redis,
    concurrency: env.WORKER_CONCURRENCY,
    limiter: {
      max: 1,
      duration: env.MIN_DELAY_MS,
    },
  }
);
