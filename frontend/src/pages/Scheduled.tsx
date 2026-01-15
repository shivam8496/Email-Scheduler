import { useEffect, useState } from "react";
import { getScheduledEmails } from "../api/email.api";
import { useAuth } from "../auth/AuthContext";

export default function Scheduled() {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.email) return;

    getScheduledEmails({ senderEmail: user.email })
      .then(setEmails)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!emails.length) return <div className="p-6">No scheduled emails</div>;

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold mb-4">Scheduled Emails</h2>

      <table className="w-full bg-white border rounded-lg">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="p-3 text-left">Email</th>
            <th className="p-3 text-left">Subject</th>
            <th className="p-3 text-left">Scheduled Time</th>
            <th className="p-3 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          {emails.map((e:any) => (
            <tr key={e.id} className="border-b">
              <td className="p-3">{e.recipientEmail}</td>
              <td className="p-3">{e.subject}</td>
              <td className="p-3">
                {new Date(e.scheduledAt).toLocaleString()}
              </td>
              <td className="p-3">{e.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
