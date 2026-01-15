import { useLocation, useNavigate, useParams } from "react-router-dom";
import { 
  Box, 
  Typography, 
  Button, 
  Avatar, 
  IconButton, 
  Tooltip,
  Paper,
  Divider
} from "@mui/material";
import { 
  ArrowBack as ArrowBackIcon, 
  StarBorder as StarIcon,
  DeleteOutline as DeleteIcon,
  Reply as ReplyIcon,
  MoreVert as MoreVertIcon,
  ExpandMore as ExpandMoreIcon,
  Print as PrintIcon,
  OpenInNew as OpenInNewIcon,
  Bolt as BoltIcon // For the yellow box icon
} from "@mui/icons-material";

export default function Email() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();


  const email = location.state?.email;

  if (!email) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">Email details not found.</Typography>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mt: 2 }}>Go Back</Button>
      </Box>
    );
  }

  const dateObj = new Date(email.scheduledAt || email.sentAt);
  const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const timeStr = dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <Box sx={{ p: 3, maxWidth: '1200px', margin: '0 auto', bgcolor: 'white', minHeight: '100vh' }}>
      
    
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1 }}>
        <Tooltip title="Back">
          <IconButton onClick={() => navigate(-1)} sx={{ mr: 1 }}>
            <ArrowBackIcon sx={{ color: '#1f2937' }} />
          </IconButton>
        </Tooltip>
        
        <Typography variant="h5" sx={{ flex: 1, fontWeight: 400, color: '#1f2937' }}>
          {email.subject} <span style={{ color: '#9ca3af', fontWeight: 300, fontSize: '0.9em' }}>| {id?.substring(0, 8).toUpperCase()}</span>
        </Typography>

        {/* <StackDirectionIcons /> */}
      </Box>


      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 4, px: 1 }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {/* Avatar */}
          <Avatar sx={{ bgcolor: '#16a34a', width: 40, height: 40, fontSize: '1.2rem' }}>
            {email.senderEmail ? email.senderEmail[0].toUpperCase() : "A"}
          </Avatar>

          {/* Name & Details */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1f2937' }}>
                {email.senderEmail?.split('@')[0] || "Amanda Clark"}
              </Typography>
              <Typography variant="caption" sx={{ color: '#6b7280' }}>
                &lt;{email.senderEmail || "sender@example.com"}&gt;
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', mt: -0.5 }}>
              <Typography variant="caption" sx={{ color: '#6b7280' }}>to me</Typography>
              <ExpandMoreIcon sx={{ fontSize: 16, color: '#6b7280' }} />
            </Box>
          </Box>
        </Box>

        {/* Date & Action */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="caption" sx={{ color: '#6b7280', fontSize: '0.85rem' }}>
            {dateStr}, {timeStr}
          </Typography>
           <IconButton size="small" sx={{ border: '1px solid #e5e7eb', borderRadius: 1 }}>
              <StarIcon fontSize="small" sx={{ color: '#9ca3af' }} />
           </IconButton>
        </Box>
      </Box>

    
      <Box sx={{ pl: 7, pr: 4, mb: 6 }}>
        <Typography paragraph sx={{ color: '#374151', fontSize: '0.95rem' }}>
          Hey {email.recipientEmail?.split('@')[0] || "Oliver"},
        </Typography>
        
        <Typography paragraph sx={{ color: '#374151', fontSize: '0.95rem', mb: 3 }}>
          {email.body || "You've just RECEIVED something special."}
        </Typography>

        
      </Box>

    </Box>
  );
}

// --- SUB-COMPONENTS ---

// function StackDirectionIcons() {
//   return (
//     <Box sx={{ display: 'flex', gap: 1 }}>
//       <Tooltip title="Print"><IconButton size="small"><PrintIcon fontSize="small" /></IconButton></Tooltip>
//       <Tooltip title="Open in new window"><IconButton size="small"><OpenInNewIcon fontSize="small" /></IconButton></Tooltip>
//     </Box>
//   );
// }

