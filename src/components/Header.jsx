import { useState } from "react";
import {
  AppBar, Box, Button, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText,
  Switch, Toolbar, Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import logo from "../assets/images/myLogo.png";
import ProfileMenu from "./ProfileMenu";
import { useColorMode } from "../context/ColorModeContext";
import { getUser, clearAuth } from "../utils/authStorage";

const TEAL_DARK = "#0b5d57";

const navItems = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Users", to: "/users" },
  { label: "Products", to: "/admin/products" },
  { label: "Orders", to: "/orders" },
  { label: "Inventory", to: "/inventory" },
  { label: "Reviews", to: "/reviews" },
  { label: "Reports", to: "/reports" },
];

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { mode, toggleColorMode } = useColorMode();

  const user = getUser();
  if (user?.role !== "admin") return null;

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch {
      // token may already be invalid; log out locally anyway
    } finally {
      clearAuth();
      window.dispatchEvent(new Event("storage"));
      navigate("/login", { replace: true });
    }
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.7), rgba(105,228,218,0.35))",
          backdropFilter: "blur(16px) saturate(160%)",
          WebkitBackdropFilter: "blur(16px) saturate(160%)",
          borderBottom: "1px solid rgba(255,255,255,0.6)",
          color: TEAL_DARK,
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between", pl: 2, pr: { xs: 0.5, md: 1 } }}>
          {/* Logo */}
          <Box
            component={RouterLink}
            to="/dashboard"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              color: "inherit",
              textDecoration: "none",
              transition: "transform .15s ease",
              "&:active": { transform: "scale(0.96)" },
            }}
          >
            <Box
              component="img"
              src={logo}
              alt="GoCart logo"
              sx={{ height: { xs: 32, sm: 40 }, width: { xs: 32, sm: 40 }, objectFit: "contain" }}
            />
            <Typography variant="h6" component="span" sx={{ fontWeight: 800, letterSpacing: 0.5 }}>
              GoCart
            </Typography>
          </Box>

          {/* Right edge: nav links (desktop), profile, burger (mobile) */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box sx={{ display: { xs: "none", md: "flex" }, gap: 0.5, alignItems: "center" }}>
              {navItems.map((item) => {
                const active = pathname === item.to;
                return (
                  <Button
                    key={item.label}
                    component={RouterLink}
                    to={item.to}
                    color="inherit"
                    sx={{
                      fontWeight: 700,
                      borderRadius: 2,
                      px: 1.5,
                      background: active ? "rgba(255,255,255,0.6)" : "transparent",
                      "&:hover": { background: "rgba(105,228,218,0.35)" },
                      "&:active": { transform: "scale(0.97)" },
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>

            <ProfileMenu user={user} onLogout={logout} accentColor={TEAL_DARK} />

            {/* Phone: burger on the far right edge */}
            <IconButton
              color="inherit"
              edge="end"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              sx={{ display: { xs: "inline-flex", md: "none" } }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Phone: the same links inside the drawer, opening from the right */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{ display: { xs: "block", md: "none" } }}
        PaperProps={{
          sx: {
            background: "linear-gradient(160deg, rgba(255,255,255,0.8), rgba(105,228,218,0.35))",
            backdropFilter: "blur(16px) saturate(160%)",
            WebkitBackdropFilter: "blur(16px) saturate(160%)",
            borderLeft: "1px solid rgba(74, 167, 220, 0.6)",
          },
        }}
      >
        <Box sx={{ width: 250 }} role="navigation" onClick={() => setDrawerOpen(false)}>
          <List>
            {navItems.map((item) => (
              <ListItemButton
                key={item.label}
                component={RouterLink}
                to={item.to}
                selected={pathname === item.to}
                sx={{
                  mx: 1,
                  borderRadius: 2,
                  color: TEAL_DARK,
                  "&.Mui-selected": { background: "linear-gradient(160deg, rgba(255,255,255,0.8), rgba(105,228,218,0.35))" },
                  "&:hover": { background: "rgba(105,228,218,0.35)" },
                  "&:active": { transform: "scale(0.97)" },
                  "& .MuiTouchRipple-child": { backgroundColor: "#69E4DA" },
                }}
              >
                <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
              </ListItemButton>
            ))}

            <Divider sx={{ my: 1 }} />

            <ListItemButton
              component={RouterLink}
              to="/profile"
              sx={{ mx: 1, borderRadius: 2, color: TEAL_DARK, "&:hover": { background: "rgba(105,228,218,0.35)" } }}
            >
              <ListItemIcon><PersonRoundedIcon sx={{ color: TEAL_DARK }} /></ListItemIcon>
              <ListItemText primary="My Profile" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>

            <ListItemButton
              component={RouterLink}
              to="/profile?tab=settings"
              sx={{ mx: 1, borderRadius: 2, color: TEAL_DARK, "&:hover": { background: "rgba(105,228,218,0.35)" } }}
            >
              <ListItemIcon><SettingsRoundedIcon sx={{ color: TEAL_DARK }} /></ListItemIcon>
              <ListItemText primary="Settings" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>

            <ListItemButton
              onClick={toggleColorMode}
              sx={{ mx: 1, borderRadius: 2, color: TEAL_DARK, "&:hover": { background: "rgba(105,228,218,0.35)" } }}
            >
              <ListItemIcon><DarkModeRoundedIcon sx={{ color: TEAL_DARK }} /></ListItemIcon>
              <ListItemText primary="Dark mode" primaryTypographyProps={{ fontWeight: 600 }} />
              <Switch
                checked={mode === "dark"}
                onChange={toggleColorMode}
                onClick={(e) => e.stopPropagation()}
              />
            </ListItemButton>

            <Divider sx={{ my: 1 }} />

            <ListItemButton
              onClick={logout}
              sx={{
                mx: 1,
                borderRadius: 2,
                color: TEAL_DARK,
                "&:hover": { background: "rgba(105,228,218,0.35)" },
              }}
            >
              <ListItemIcon><LogoutRoundedIcon sx={{ color: TEAL_DARK }} /></ListItemIcon>
              <ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 700 }} />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>
    </>
  );
}