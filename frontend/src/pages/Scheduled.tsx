import { useEffect, useState } from "react";
import { getScheduledEmails } from "../api/email.api";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";
// MUI Imports
import { 
  Box, 
  Paper, 
  Typography, 
  Chip, 
  IconButton, 
  CircularProgress,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Avatar
} from "@mui/material";

import { 
  AccessTime as ClockIcon, 
  StarBorder as StarIcon,
  Close as CloseIcon
} from "@mui/icons-material";

export default function Scheduled() {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  // 🔹 New State for the Popup
  const [selectedEmail, setSelectedEmail] = useState<any | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    if (!user?.email) return;

    getScheduledEmails({ senderEmail: user.email })
      .then((data) => {
        setEmails(data);
        localStorage.setItem("scheduled_count", data.length.toString());
        window.dispatchEvent(new Event("storage"));
      })
      .finally(() => setLoading(false));
  }, [user?.email]);

  // 🔹 Format Date Helper
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', 
      hour: 'numeric', minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 4, maxWidth: '1200px', margin: '0 auto' }}>
      
      <Paper elevation={0} sx={{ bgcolor: 'white', borderRadius: 2 }}>
        {emails.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">No scheduled emails</Typography>
          </Box>
        ) : (
          <Box>
            {emails.map((e: any, index: number) => (
              <Box key={e.id}>
                {/* === CLICKABLE ROW === */}
                <Box 
                  onClick={() => navigate(`/dashboard/email/${e.id}`, { state: { email: e } })} // 🔹 CLICK HANDLER
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    py: 2, px: 3, 
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                    '&:hover': { bgcolor: '#f9fafb' } 
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600, width: '200px', flexShrink: 0, color: '#1f2937' }}>
                    To: {e.recipientEmail.split('@')[0]}
                  </Typography>

                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 2, overflow: 'hidden' }}>
                    <Chip 
                      icon={<ClockIcon style={{ fontSize: 14, color: '#ea580c' }} />}
                      label={formatDate(e.scheduledAt)}
                      size="small"
                      sx={{ bgcolor: '#fff7ed', color: '#c2410c', fontWeight: 600, fontSize: '0.75rem', border: '1px solid #ffedd5' }}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#111827' }}>
                        {e.subject}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#9ca3af', ml: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                         - {e.body ? e.body.substring(0, 50) : "No preview available..."}
                      </Typography>
                    </Box>
                  </Box>

                  <IconButton size="small" sx={{ color: '#d1d5db', ml: 2, '&:hover': { color: '#facc15' } }}>
                    <StarIcon />
                  </IconButton>
                </Box>
                {index < emails.length - 1 && <Divider />}
              </Box>
            ))}
          </Box>
        )}
      </Paper>

      {/* ==================================== */}
      {/* 🔹 EMAIL DETAIL POPUP (DIALOG)     */}
      {/* ==================================== */}
      <Dialog 
        open={!!selectedEmail} 
        onClose={() => setSelectedEmail(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        {selectedEmail && (
          <>
            {/* Header / Actions */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, pb: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Scheduled Email
              </Typography>
              <IconButton onClick={() => setSelectedEmail(null)}>
                <CloseIcon />
              </IconButton>
            </Box>

            <DialogContent dividers sx={{ borderColor: '#f3f4f6' }}>
              
              {/* Subject */}
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#111827', mb: 3 }}>
                {selectedEmail.subject}
              </Typography>

              {/* Sender/Recipient Info Block */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Avatar sx={{ bgcolor: '#16a34a' }}>
                    {selectedEmail.recipientEmail[0].toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      To: {selectedEmail.recipientEmail}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      From: {user?.email}
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ textAlign: 'right' }}>
                   <Chip 
                      label="Scheduled" 
                      size="small" 
                      color="warning" 
                      variant="outlined" 
                      sx={{ mb: 1, fontWeight: 700 }}
                    />
                    <Typography variant="caption" display="block" color="text.secondary">
                      {formatDate(selectedEmail.scheduledAt)}
                    </Typography>
                </Box>
              </Box>

              {/* Email Body */}
              <Paper variant="outlined" sx={{ p: 3, bgcolor: '#f9fafb', minHeight: '200px', whiteSpace: 'pre-wrap' }}>
                <Typography variant="body1" sx={{ color: '#374151', lineHeight: 1.6 }}>
                  {selectedEmail.body || "(No content provided)"}
                </Typography>
              </Paper>

            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setSelectedEmail(null)} sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

    </Box>
  );
}