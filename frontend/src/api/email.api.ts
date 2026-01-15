import { api } from "./client";

type ScheduleEmailsPayload = {
  subject: string;
  body: string;
  senderEmail: string;
  recipients: string[];
  startTime: string;
  delayBetweenEmails: number;
  hourlyLimit: number;
};
export async function scheduleEmails(payload: ScheduleEmailsPayload) {
  const res = await api.post("/emails/schedule", payload);
  return res.data;
}

type GetEmailsPayload = {
  senderEmail: string;
};

export async function getScheduledEmails(payload: GetEmailsPayload) {
  const res = await api.get(
    `/emails/scheduled?senderEmail=${payload.senderEmail}`
  );
  return res.data;
}

export async function getSentEmails(payload: GetEmailsPayload) {
  const res = await api.get(
    `/emails/sent?senderEmail=${payload.senderEmail}`
  );
  return res.data;
}
