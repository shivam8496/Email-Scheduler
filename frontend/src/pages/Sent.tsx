import { useEffect, useState } from "react";
import { getSentEmails } from "../api/email.api";
import { useAuth } from "../auth/AuthContext";

type SentEmail = {
  id: string;
  recipientEmail: string;
  subject: string;
  sentAt: string;
  status: "sent" | "failed";
};

export default function Sent() {
  const [emails, setEmails] = useState<SentEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  useEffect(() => {
    if(!user?.email){
      console.log("dsvjbijnviuhvius siuvdn iuv isudvniun ")
       return} ;

  getSentEmails({ senderEmail: user.email })
    .then(setEmails)
    .finally(() => setLoading(false));
}, []);


  if (loading) {
    return (
      <div className="p-6 text-gray-500">Loading sent emails...</div>
    );
  }

  if (!emails.length) {
    return (
      <div className="p-6 text-gray-500">
        No sent emails yet.
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold mb-4">Sent Emails</h2>

      <div className="overflow-x-auto bg-white border rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left font-medium">
                Email
              </th>
              <th className="px-4 py-3 text-left font-medium">
                Subject
              </th>
              <th className="px-4 py-3 text-left font-medium">
                Sent Time
              </th>
              <th className="px-4 py-3 text-left font-medium">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {emails.map((email) => (
              <tr
                key={email.id}
                className="border-b last:border-none hover:bg-gray-50"
              >
                <td className="px-4 py-3">
                  {email.recipientEmail}
                </td>

                <td className="px-4 py-3">
                  {email.subject}
                </td>

                <td className="px-4 py-3 text-gray-500">
                  {new Date(email.sentAt).toLocaleString()}
                </td>

                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      email.status === "sent"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {email.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
