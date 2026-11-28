import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Paper,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import { useColorMode } from "../context/ColorModeContext";
import UserHeader from "../components/userheader/UserHeader";

const TEAL_DARK = "#0b5d57";
const TEAL_LIGHT = "rgba(105,228,218,0.35)";

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const initialsOf = (name) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const errorMessage = (err, fallback) => {
  const errors = err.response?.data?.errors;
  if (errors) return Object.values(errors).flat().join(" ");
  return err.response?.data?.message ?? fallback;
};

export default function ProfilePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "settings" ? "settings" : "profile";

  const user = useMemo(getUser, []);
  const { mode, toggleColorMode } = useColorMode();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const handleTabChange = (_e, value) => {
    setSearchParams(value === "settings" ? { tab: "settings" } : {});
  };

  useEffect(() => {
    setFormError("");
    setFormSuccess("");
  }, [tab]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (newPassword !== confirmPassword) {
      setFormError("New password and confirmation don't match.");
      return;
    }

    setSaving(true);
    try {
      await api.put("/profile/password", {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setFormSuccess("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error(err);
      setFormError(errorMessage(err, "Couldn't update your password."));
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Alert severity="warning">Please log in to view your profile.</Alert>
      </Container>
    );
  }

  return (
    <>
      {/* The admin header renders itself globally; customers need it here */}
      {user.role !== "admin" && <UserHeader />}

      <Box
        sx={{
          minHeight: "100%",
          py: { xs: 3, md: 5 },
          background: `linear-gradient(180deg, ${TEAL_LIGHT} 0%, rgba(255,255,255,0) 280px)`,
        }}
      >
        <Container maxWidth="sm">
          {/* Cover + avatar */}
          <Paper elevation={0} sx={{ borderRadius: 3, overflow: "hidden", mb: 2 }}>
            <Box
              sx={{
                height: 120,
                background: `linear-gradient(135deg, ${TEAL_DARK}, #69e4da)`,
              }}
            />
            <Box sx={{ px: 3, pb: 3 }}>
              <Avatar
                sx={{
                  width: 96,
                  height: 96,
                  bgcolor: TEAL_DARK,
                  fontSize: 32,
                  fontWeight: 800,
                  border: "4px solid",
                  borderColor: "background.paper",
                  mt: "-48px",
                  mb: 1,
                }}
              >
                {initialsOf(user.name)}
              </Avatar>

              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {user.name}
              </Typography>
              <Typography color="text.secondary">{user.email}</Typography>
              <Chip
                size="small"
                label={user.role === "admin" ? "Administrator" : "Customer"}
                sx={{
                  mt: 1,
                  fontWeight: 700,
                  textTransform: "capitalize",
                  bgcolor: user.role === "admin" ? TEAL_DARK : TEAL_LIGHT,
                  color: user.role === "admin" ? "#fff" : TEAL_DARK,
                }}
              />
            </Box>
          </Paper>

          <Paper elevation={0} sx={{ borderRadius: 3, overflow: "hidden" }}>
            <Tabs
              value={tab}
              onChange={handleTabChange}
              sx={{
                px: 1,
                borderBottom: "1px solid rgba(11,93,87,0.15)",
                "& .Mui-selected": { color: `${TEAL_DARK} !important` },
                "& .MuiTabs-indicator": { bgcolor: TEAL_DARK },
              }}
            >
              <Tab value="profile" label="Profile" />
              <Tab value="settings" label="Settings" />
            </Tabs>

            {tab === "profile" ? (
              <Box sx={{ p: 3 }}>
                <Typography sx={{ fontWeight: 700, mb: 1 }}>About</Typography>
                <Stack gap={1}>
                  <Typography color="text.secondary">
                    <strong>Name:</strong> {user.name}
                  </Typography>
                  <Typography color="text.secondary">
                    <strong>Email:</strong> {user.email}
                  </Typography>
                  <Typography color="text.secondary" sx={{ textTransform: "capitalize" }}>
                    <strong>Role:</strong> {user.role}
                  </Typography>
                </Stack>
              </Box>
            ) : (
              <Box sx={{ p: 3 }}>
                {/* Appearance */}
                <Typography sx={{ fontWeight: 700, mb: 1 }}>Appearance</Typography>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
                  <Typography color="text.secondary">Dark mode</Typography>
                  <Switch checked={mode === "dark"} onChange={toggleColorMode} />
                </Stack>

                <Divider sx={{ mb: 3 }} />

                {/* Change password */}
                <Typography sx={{ fontWeight: 700, mb: 1 }}>Change password</Typography>

                {formError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {formError}
                  </Alert>
                )}
                {formSuccess && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    {formSuccess}
                  </Alert>
                )}

                <Box component="form" onSubmit={handleChangePassword}>
                  <Stack gap={2} sx={{ maxWidth: 360 }}>
                    <TextField
                      label="Current password"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                    <TextField
                      label="New password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      helperText="At least 8 characters"
                      required
                    />
                    <TextField
                      label="Confirm new password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={saving}
                      sx={{
                        bgcolor: TEAL_DARK,
                        fontWeight: 700,
                        "&:hover": { bgcolor: "#08463f" },
                        alignSelf: "flex-start",
                      }}
                    >
                      {saving ? "Saving..." : "Update password"}
                    </Button>
                  </Stack>
                </Box>
              </Box>
            )}
          </Paper>
        </Container>
      </Box>
    </>
  );
} 