import { Queue } from "bullmq";
import { redis } from "../../config/redis";

export const emailQueue = new Queue("email-queue", {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    removeOnComplete: true,
    backoff: { type: "exponential", delay: 5000 }
  }
});
