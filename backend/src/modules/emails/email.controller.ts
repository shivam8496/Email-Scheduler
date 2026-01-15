import { Request, Response } from "express";
import { prisma } from "../../config/db";
import { emailQueue } from "./email.queue";

export async function scheduleEmails(req: Request, res: Response) {
  const { senderEmail, subject, body, recipients, startTime } = req.body;

  for (let i = 0; i < recipients.length; i++) {
    const scheduledAt = new Date(new Date(startTime).getTime() + i * 2000);

    const email = await prisma.emailJob.create({
      data: {
        senderEmail,
        recipientEmail: recipients[i],
        subject,
        body,
        scheduledAt,
        status: "scheduled",
      },
    });

    await emailQueue.add(
      "send-email",
      { emailId: email.id },
      {
        // delay: 1 * 60 * 1000,
        delay: scheduledAt.getTime() - Date.now(),
        jobId: email.id,
      }
    );
  }

  res.json({ success: true });
}


/**
 * GET /api/emails/scheduled
 */
export async function getScheduledEmails(req: Request, res: Response) {
  const senderEmail = req.query.senderEmail as string;

  if (!senderEmail) {
    return res.status(400).json({ message: "senderEmail is required" });
  }

  const emails = await prisma.emailJob.findMany({
    where: {
      senderEmail,
      status: "scheduled",
    },
    orderBy: {
      scheduledAt: "asc",
    },
  });

  res.json(emails);
}


/**
 * GET /api/emails/sent
 */
export async function getSentEmails(req: Request, res: Response) {
  const senderEmail = req.query.senderEmail as string;

  if (!senderEmail) {
    return res.status(400).json({ message: "senderEmail is required" });
  }

  const emails = await prisma.emailJob.findMany({
    where: {
      senderEmail,
      status: "sent",
    },
    orderBy: {
      sentAt: "desc",
    },
  });

  res.json(emails);
}
