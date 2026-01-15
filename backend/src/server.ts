import express from "express";
import cors from "cors";
import { scheduleEmails , getScheduledEmails ,getSentEmails} from "./modules/emails/email.controller";
import { setupBullBoard } from "./bullboard";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/emails/schedule", scheduleEmails);
app.get("/api/emails/scheduled", getScheduledEmails);
app.get("/api/emails/sent",getSentEmails);

app.listen(4000, () => console.log("Backend running on 4000"));

setupBullBoard(app);