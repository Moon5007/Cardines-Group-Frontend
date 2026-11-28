import { useState } from "react";
import {
  Avatar,
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import { useColorMode } from "../context/ColorModeContext";

const initialsOf = (name) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

export default function ProfileMenu({ user, onLogout, accentColor = "#0b5d57" }) {
  const { mode, toggleColorMode } = useColorMode();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  if (!user) return null;

  return (
    <>
      <Tooltip title="Account">
        <IconButton
          onClick={(e) => setAnchorEl(e.currentTarget)}
          size="small"
          aria-label="Account menu"
          sx={{ p: 0.25 }}
        >
          <Avatar sx={{ width: 36, height: 36, bgcolor: accentColor, fontWeight: 700, fontSize: 14 }}>
            {initialsOf(user.name)}
          </Avatar>
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        onClick={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        PaperProps={{ sx: { minWidth: 240, mt: 1 } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography sx={{ fontWeight: 700 }} noWrap>
            {user.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {user.email}
          </Typography>
        </Box>

        <Divider />

        <MenuItem component={RouterLink} to="/profile">
          <ListItemIcon>
            <PersonRoundedIcon fontSize="small" sx={{ color: accentColor }} />
          </ListItemIcon>
          <ListItemText>My Profile</ListItemText>
        </MenuItem>

        <MenuItem component={RouterLink} to="/profile?tab=settings">
          <ListItemIcon>
            <SettingsRoundedIcon fontSize="small" sx={{ color: accentColor }} />
          </ListItemIcon>
          <ListItemText>Settings</ListItemText>
        </MenuItem>

        {/* The switch stops its own click from bubbling, so toggling doesn't close the menu */}
        <MenuItem onClick={(e) => e.stopPropagation()} disableRipple sx={{ cursor: "default" }}>
          <ListItemIcon>
            <DarkModeRoundedIcon fontSize="small" sx={{ color: accentColor }} />
          </ListItemIcon>
          <ListItemText>Dark mode</ListItemText>
          <Switch
            edge="end"
            size="small"
            checked={mode === "dark"}
            onChange={toggleColorMode}
            onClick={(e) => e.stopPropagation()}
          />
        </MenuItem>

        <Divider />

        <MenuItem onClick={onLogout}>
          <ListItemIcon>
            <LogoutRoundedIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText sx={{ color: "error.main" }}>Logout</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}