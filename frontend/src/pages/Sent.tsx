import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // 🔹 Import useNavigate
import { getSentEmails } from "../api/email.api";
import { useAuth } from "../auth/AuthContext";

// MUI Imports
import { 
  Box, 
  Paper, 
  Typography, 
  Chip, 
  IconButton, 
  CircularProgress,
  Divider,
  Tooltip
} from "@mui/material";

// MUI Icons
import { 
  StarBorder as StarIcon 
} from "@mui/icons-material";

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
  
  const navigate = useNavigate(); // 🔹 Initialize navigation
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.email) return;

    getSentEmails({ senderEmail: user.email })
      .then((data) => {
        setEmails(data);
        localStorage.setItem("sent_count", data.length.toString());
        window.dispatchEvent(new Event("storage"));
      })
      .finally(() => setLoading(false));
  }, [user?.email]);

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
            <Typography color="text.secondary">No sent emails yet.</Typography>
          </Box>
        ) : (
          <Box>
            {emails.map((email, index) => (
              <Box key={email.id}>
                
                {/* === EMAIL ROW === */}
                <Box 
                  // 🔹 CLICK HANDLER: Navigate to Email Detail Page
                  onClick={() => navigate(`/dashboard/email/${email.id}`, { state: { email: email } })}
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    py: 2, 
                    px: 3, 
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                    '&:hover': { bgcolor: '#f9fafb' } 
                  }}
                >
                  
                  {/* 1. Recipient */}
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontWeight: 600, 
                      width: '200px', 
                      flexShrink: 0, 
                      color: '#1f2937' 
                    }}
                  >
                    To: {email.recipientEmail.split('@')[0]}
                  </Typography>

                  {/* 2. Content Area */}
                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 2, overflow: 'hidden' }}>
                    
                    {/* Badge */}
                    <Chip 
                      label="Sent"
                      size="small"
                      sx={{ 
                        bgcolor: '#f3f4f6', 
                        color: '#374151',   
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        height: '24px',
                        borderRadius: '999px',
                        '& .MuiChip-label': { px: 1.5 }
                      }}
                    />

                    {/* Subject & Preview */}
                    <Box sx={{ display: 'flex', alignItems: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#111827' }}>
                        {email.subject}
                      </Typography>
                      
                      <Typography variant="body2" sx={{ color: '#9ca3af', ml: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                         - Sent on {new Date(email.sentAt).toLocaleDateString()} at {new Date(email.sentAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </Typography>
                    </Box>
                  </Box>

                  {/* 3. Star Icon (Stop Propagation prevents row click) */}
                  <Tooltip title="Star this email">
                    <IconButton 
                      size="small" 
                      onClick={(e) => e.stopPropagation()} // Prevent opening email when clicking star
                      sx={{ color: '#d1d5db', ml: 2, '&:hover': { color: '#facc15' } }}
                    >
                      <StarIcon />
                    </IconButton>
                  </Tooltip>

                </Box>
                
                {index < emails.length - 1 && <Divider />}
              </Box>
            ))}
          </Box>
        )}
      </Paper>
    </Box>
  );
}