import { useState } from "react";
import Papa from "papaparse";
import { scheduleEmails } from "../api/email.api";
import { useAuth } from "../auth/AuthContext";

// MUI Imports
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  InputAdornment,
  CircularProgress,
  Stack,
  Chip,
  Alert,
  IconButton,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItemButton,
  ListItemText
} from "@mui/material";

// MUI Icons
import {
  CloudUpload as UploadIcon,
  Send as SendIcon,
  AccessTime as TimeIcon,
  Speed as SpeedIcon,
  Timer as DelayIcon,
  AddCircle as AddIcon,
  CalendarMonth as CalendarIcon
} from "@mui/icons-material";

export default function Compose() {
  const { user } = useAuth();
  const senderEmail = user?.email;
  
  // State
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [recipients, setRecipients] = useState<string[]>([]);
  const [manualEmail, setManualEmail] = useState("");
  
  // Scheduling State
  const [startTime, setStartTime] = useState("");
  const [delay, setDelay] = useState(2);
  const [hourlyLimit, setHourlyLimit] = useState(200);
  
  // UI State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isScheduleOpen, setIsScheduleOpen] = useState(false); // Controls the popup

  // --- Date Logic for Quick Select Options ---
  const getTomorrowDate = (hour: number, minute: number = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(hour, minute, 0, 0);
    // Format to datetime-local string (YYYY-MM-DDTHH:mm)
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  };

  const handleQuickSelect = (type: string) => {
    let newTime = "";
    switch (type) {
      case "tomorrow_9am": newTime = getTomorrowDate(9, 0); break;
      case "tomorrow_10am": newTime = getTomorrowDate(10, 0); break;
      case "tomorrow_11am": newTime = getTomorrowDate(11, 0); break;
      case "tomorrow_3pm": newTime = getTomorrowDate(15, 0); break;
      default: break;
    }
    setStartTime(newTime);
  };

  // --- Form Logic ---
  function handleAddManualEmail() {
    const email = manualEmail.trim().toLowerCase();
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (recipients.includes(email)) return;
    setRecipients([...recipients, email]);
    setManualEmail("");
    setError("");
  }

  function handleRemoveRecipient(emailToRemove: string) {
    setRecipients(recipients.filter((e) => e !== emailToRemove));
  }

  function handleCSV(file: File) {
    if (!file) return;
    Papa.parse<string[]>(file, {
      skipEmptyLines: true,
      complete: (result: any) => {
        const newEmails = result.data.flat().map((e: any) => String(e).trim().toLowerCase()).filter((e: any) => /\S+@\S+\.\S+/.test(e));
        setRecipients((prev) => Array.from(new Set([...prev, ...newEmails])));
        setError(""); 
      },
      error: () => setError("Failed to parse CSV file."),
    });
  }

  async function submit() {
    if (!senderEmail) {
      setError("You must be logged in to send emails.");
      return;
    }
    if (!subject || !body || !recipients.length || !startTime) {
      setError("Please fill all fields and select a schedule time.");
      return;
    }
    setLoading(true);
    try {
      await scheduleEmails({
        subject, body, senderEmail, recipients, startTime, delayBetweenEmails: delay, hourlyLimit,
      });
      alert("Emails scheduled successfully!");
      setRecipients([]); setSubject(""); setBody(""); setStartTime("");
    } catch (err) {
      console.error(err);
      setError("Failed to schedule emails.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{ p: 4, maxWidth: '900px', margin: '0 auto' }}>
      
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#111827', mb: 1 }}>Compose Campaign</Typography>
      </Box>

      {/* Main Form Card */}
      <Paper elevation={0} sx={{ p: 4, border: '1px solid #e5e7eb', borderRadius: 3 }}>
        <Stack spacing={4}>
          {error && <Alert severity="error" onClose={() => setError("")}>{error}</Alert>}

          <TextField label="Subject Line" fullWidth value={subject} onChange={(e) => setSubject(e.target.value)} InputLabelProps={{ shrink: true }} />
          <TextField label="Email Body" fullWidth multiline rows={6} value={body} onChange={(e) => setBody(e.target.value)} InputLabelProps={{ shrink: true }} />

          {/* Recipient Section (Simplified for brevity, logic same as before) */}
          <Box sx={{ p: 3, bgcolor: '#f9fafb', borderRadius: 2, border: '1px solid #e5e7eb' }}>
            <Grid container spacing={2}>
               <Grid item xs={12} md={8}>
                  <TextField 
                    label="Add Recipient" fullWidth size="small" value={manualEmail} 
                    onChange={(e) => setManualEmail(e.target.value)} 
                    onKeyPress={(e) => e.key === 'Enter' && handleAddManualEmail()}
                    InputProps={{ endAdornment: (<InputAdornment position="end"><IconButton onClick={handleAddManualEmail}><AddIcon/></IconButton></InputAdornment>) }}
                  />
               </Grid>
               <Grid item xs={12} md={4}>
                  <Button component="label" variant="outlined" fullWidth startIcon={<UploadIcon />}>
                    Upload CSV <input type="file" hidden accept=".csv,.txt" onChange={(e) => e.target.files && handleCSV(e.target.files[0])} />
                  </Button>
               </Grid>
            </Grid>
            {recipients.length > 0 && (
              <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {recipients.map((email, i) => <Chip key={i} label={email} onDelete={() => handleRemoveRecipient(email)} size="small" sx={{ bgcolor: 'white' }} />)}
              </Box>
            )}
          </Box>

          {/* === SCHEDULING GRID === */}
          <Grid container spacing={3}>
            
            {/* 1. START TIME (Triggers Popup) */}
            <Grid item xs={12} md={4}>
              <div onClick={() => setIsScheduleOpen(true)}>
                <TextField
                  label="Start Time"
                  fullWidth
                  value={startTime ? new Date(startTime).toLocaleString() : ""}
                  placeholder="Pick date & time"
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    readOnly: true, // Prevents typing, forces click
                    startAdornment: (<InputAdornment position="start"><CalendarIcon fontSize="small" /></InputAdornment>),
                    sx: { cursor: 'pointer', caretColor: 'transparent' } // Visual cues
                  }}
                />
              </div>
            </Grid>

            {/* 2. Delay */}
            <Grid item xs={12} md={4}>
              <TextField label="Delay (min)" type="number" fullWidth value={delay} onChange={(e) => setDelay(Number(e.target.value))} InputProps={{ startAdornment: (<InputAdornment position="start"><DelayIcon fontSize="small" /></InputAdornment>) }} />
            </Grid>

            {/* 3. Hourly Limit */}
            <Grid item xs={12} md={4}>
              <TextField label="Limit (/hr)" type="number" fullWidth value={hourlyLimit} onChange={(e) => setHourlyLimit(Number(e.target.value))} InputProps={{ startAdornment: (<InputAdornment position="start"><SpeedIcon fontSize="small" /></InputAdornment>) }} />
            </Grid>
          </Grid>

          {/* Submit Button */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Button onClick={submit} disabled={loading || recipients.length === 0} variant="contained" size="large" startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />} sx={{ bgcolor: '#16a34a', color: 'white', px: 5, '&:hover': { bgcolor: '#15803d' } }}>
              {loading ? "Scheduling..." : "Schedule Campaign"}
            </Button>
          </Box>
        </Stack>
      </Paper>

      {/* ==================================== */}
      {/* SEND LATER POPUP DIALOG       */}
      {/* ==================================== */}
      <Dialog 
        open={isScheduleOpen} 
        onClose={() => setIsScheduleOpen(false)}
        PaperProps={{ sx: { borderRadius: 3, width: '400px', maxWidth: '95%' } }}
      >
        <DialogTitle sx={{ fontWeight: 800, fontSize: '1.25rem', pb: 1 }}>
          Send Later
        </DialogTitle>
        
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            
            {/* Native Date Picker */}
            <TextField
              type="datetime-local"
              fullWidth
              variant="standard" // Looks cleaner like the image
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              InputProps={{ disableUnderline: false }} // Keep a simple line or remove it
            />

            {/* Quick Select List */}
            <List sx={{ pt: 2 }}>
              <ListItemButton onClick={() => handleQuickSelect("tomorrow_9am")} sx={{ borderRadius: 2 }}>
                <ListItemText primary="Tomorrow" secondary="9:00 AM" primaryTypographyProps={{ fontWeight: 500 }} />
              </ListItemButton>
              <ListItemButton onClick={() => handleQuickSelect("tomorrow_10am")} sx={{ borderRadius: 2 }}>
                <ListItemText primary="Tomorrow" secondary="10:00 AM" primaryTypographyProps={{ fontWeight: 500 }} />
              </ListItemButton>
              <ListItemButton onClick={() => handleQuickSelect("tomorrow_11am")} sx={{ borderRadius: 2 }}>
                <ListItemText primary="Tomorrow" secondary="11:00 AM" primaryTypographyProps={{ fontWeight: 500 }} />
              </ListItemButton>
              <ListItemButton onClick={() => handleQuickSelect("tomorrow_3pm")} sx={{ borderRadius: 2 }}>
                <ListItemText primary="Tomorrow" secondary="3:00 PM" primaryTypographyProps={{ fontWeight: 500 }} />
              </ListItemButton>
            </List>

          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 0, justifyContent: 'space-between' }}>
          <Button 
            onClick={() => setIsScheduleOpen(false)}
            sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'none' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={() => setIsScheduleOpen(false)}
            variant="outlined"
            sx={{ 
              borderRadius: '99px', // Pill shape
              borderColor: '#16a34a',
              color: '#16a34a',
              fontWeight: 700,
              px: 4,
              textTransform: 'none',
              '&:hover': {
                borderColor: '#15803d',
                bgcolor: '#f0fdf4'
              }
            }}
          >
            Done
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
}