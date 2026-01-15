import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useState, useEffect } from "react";

// MUI Imports
import {
  Box,
  Drawer,
  Typography,
  Button,
  Avatar,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  ClickAwayListener,
  Divider
} from "@mui/material";

// MUI Icons
import {
  AccessTime as ClockIcon,
  Send as SendIcon,
  ExpandMore as ChevronDownIcon,
  Logout as LogoutIcon
} from "@mui/icons-material";

// Define drawer width
const DRAWER_WIDTH = 280;

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [counts, setCounts] = useState({
    scheduled: 0,
    sent: 0
  });

  // === LOCAL STORAGE LOGIC (Kept exactly the same) ===
  useEffect(() => {
    updateCounts(); 
    window.addEventListener("storage", updateCounts);
    return () => window.removeEventListener("storage", updateCounts);
  }, []);

  const updateCounts = () => {
    const scheduled = localStorage.getItem("scheduled_count");
    const sent = localStorage.getItem("sent_count"); 

    setCounts({
      scheduled: scheduled ? parseInt(scheduled) : 0,
      sent: sent ? parseInt(sent) : 0,
    });
  };

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  // Navigation Config
  const navItems = [
    { 
      to: "/dashboard/scheduled", 
      label: "Scheduled", 
      count: counts.scheduled,
      icon: <ClockIcon fontSize="small" />
    },
    { 
      to: "/dashboard/sent", 
      label: "Sent", 
      count: counts.sent,
      icon: <SendIcon fontSize="small" />
    },
  ];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          borderRight: '1px solid #e5e7eb', // subtle gray border
        },
      }}
    >
      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
        
        {/* 1. LOGO */}
        <Typography 
          variant="h4" 
          component="h1" 
          sx={{ 
            fontFamily: 'monospace', 
            fontWeight: 900, 
            letterSpacing: '-2px',
            color: '#111827' // gray-900
          }}
        >
          ONG
        </Typography>

        {/* 2. USER CARD (Custom Button styling) */}
        <Box sx={{ position: 'relative' }}>
          <ClickAwayListener onClickAway={() => setShowLogout(false)}>
            <Box>
              <Button
                onClick={() => setShowLogout(!showLogout)}
                fullWidth
                sx={{
                  justifyContent: 'space-between',
                  textTransform: 'none',
                  bgcolor: '#f3f4f6', // gray-100
                  borderRadius: '20px', // heavily rounded
                  p: 1.5,
                  color: 'text.primary',
                  '&:hover': { bgcolor: '#e5e7eb' }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, overflow: 'hidden' }}>
                  <Avatar 
                    src={user?.picture} 
                    alt={user?.name}
                    sx={{ width: 45, height: 45, border: '1px solid #e5e7eb' }} 
                  />
                  <Box sx={{ textAlign: 'left', minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                      {user?.name || "Oliver Brown"}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }} noWrap>
                      {user?.email || "oliver@example.com"}
                    </Typography>
                  </Box>
                </Box>
                <ChevronDownIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
              </Button>

              {/* LOGOUT DROPDOWN */}
              {showLogout && (
                <Paper 
                  elevation={4} 
                  sx={{ 
                    position: 'absolute', 
                    top: '110%', 
                    left: 0, 
                    right: 0, 
                    zIndex: 10, 
                    borderRadius: 2, 
                    overflow: 'hidden',
                    border: '1px solid #f3f4f6'
                  }}
                >
                  <ListItemButton onClick={handleLogout} sx={{ color: 'error.main', p: 1.5 }}>
                    <ListItemIcon sx={{ minWidth: 32, color: 'error.main' }}>
                      <LogoutIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Logout" primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }} />
                  </ListItemButton>
                </Paper>
              )}
            </Box>
          </ClickAwayListener>
        </Box>

        {/* 3. COMPOSE BUTTON */}
        <Button
          onClick={() => navigate("/dashboard/Compose")}
          fullWidth
          variant="outlined"
          sx={{
            borderRadius: '999px', // Pill shape
            py: 1.5,
            fontSize: '1rem',
            fontWeight: 700,
            textTransform: 'none',
            color: '#16a34a',       // green-600
            borderColor: '#16a34a',
            borderWidth: 2,
            '&:hover': {
              borderWidth: 2,
              borderColor: '#15803d', // darker green
              bgcolor: '#f0fdf4'      // green-50
            }
          }}
        >
          Compose
        </Button>
      </Box>

      {/* === NAVIGATION === */}
      <Box sx={{ px: 3, mb: 1 }}>
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 1 }}>
          Core
        </Typography>
      </Box>

      <List sx={{ px: 0 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.to}
            component={NavLink}
            to={item.to}
            // Logic for styling active state
            sx={{
              pl: 3, 
              pr: 3,
              mb: 0.5,
              borderTopRightRadius: 24, // Round only right side
              borderBottomRightRadius: 24,
              borderLeft: '4px solid transparent', // Invisible border by default
              color: 'text.secondary',
              
              // Active State Styles (applied when class is 'active')
              '&.active': {
                bgcolor: '#f0fdf4', // green-50
                color: '#15803d',   // green-700
                borderLeftColor: '#16a34a', // green-600
                fontWeight: 600,
                '& .MuiListItemIcon-root': {
                  color: '#16a34a',
                },
                '& .count-badge': {
                  color: '#16a34a',
                  fontWeight: 700
                }
              },
              '&:hover': {
                bgcolor: '#f9fafb'
              }
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.label} 
              primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 'inherit' }} 
            />
            {/* Count Badge */}
            <Typography 
              className="count-badge" 
              variant="caption" 
              sx={{ fontWeight: 600, color: 'text.disabled' }}
            >
              {item.count}
            </Typography>
          </ListItemButton>
        ))}
      </List>

    </Drawer>
  );
}