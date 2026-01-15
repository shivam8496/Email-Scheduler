import Papa from "papaparse";
import { use, useState } from "react";
import { scheduleEmails } from "../api/email.api";
import { useAuth } from "../auth/AuthContext";


export default function Compose() {
  const { user } = useAuth();
  const senderEmail = user?.email;
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [recipients, setRecipients] = useState<string[]>([]);
  const [startTime, setStartTime] = useState("");
  const [delay, setDelay] = useState(2);
  const [hourlyLimit, setHourlyLimit] = useState(200);
  const [loading, setLoading] = useState(false);

  function handleCSV(file: File) {
    Papa.parse<string[]>(file, {
      skipEmptyLines: true,
      complete: (result:any) => {
        const emails = result.data
          .flat()
          .map((e:any) => String(e).trim().toLowerCase())
          .filter((e:any) => /\S+@\S+\.\S+/.test(e));

        setRecipients(emails);
      },
      error: () => {
        alert("Failed to parse CSV file");
      },
    });
  }

  async function submit() {
    if (!senderEmail) {
    alert("You must be logged in to send emails");
    return;
  }
    if (!subject || !body || !recipients.length || !startTime) {
      alert("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      await scheduleEmails({
        subject,
        body,
        senderEmail,
        recipients,
        startTime,
        delayBetweenEmails: delay,
        hourlyLimit,
      });

      alert("Emails scheduled successfully");
      setRecipients([]);
      setSubject("");
      setBody("");
    } catch (err) {
      alert("Failed to schedule emails");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-3xl">
      <h2 className="text-lg font-semibold mb-6">
        Compose New Email
      </h2>

      {/* Subject */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">
          Subject
        </label>
        <input
          className="w-full border rounded-lg px-3 py-2"
          placeholder="Enter email subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </div>

      {/* Body */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">
          Body
        </label>
        <textarea
          className="w-full border rounded-lg px-3 py-2 h-32"
          placeholder="Enter email body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </div>

      {/* CSV Upload */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">
          Upload Email List (CSV / TXT)
        </label>
        <input
          type="file"
          accept=".csv,.txt"
          onChange={(e) =>
            e.target.files && handleCSV(e.target.files[0])
          }
        />
        <p className="text-sm text-gray-500 mt-1">
          {recipients.length} email(s) detected
        </p>
      </div>

      {/* Scheduling Options */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">
            Start Time
          </label>
          <input
            type="datetime-local"
            className="w-full border rounded-lg px-3 py-2"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Delay (minutes)
          </label>
          <input
            type="number"
            min={1}
            className="w-full border rounded-lg px-3 py-2"
            value={delay}
            onChange={(e) => setDelay(Number(e.target.value))}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Hourly Limit
          </label>
          <input
            type="number"
            min={1}
            className="w-full border rounded-lg px-3 py-2"
            value={hourlyLimit}
            onChange={(e) => setHourlyLimit(Number(e.target.value))}
          />
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={submit}
        disabled={loading || !recipients.length}
        className="bg-black text-white px-6 py-2 rounded-lg disabled:opacity-50"
      >
        {loading ? "Scheduling..." : "Schedule Emails"}
      </button>
    </div>
  );
}
