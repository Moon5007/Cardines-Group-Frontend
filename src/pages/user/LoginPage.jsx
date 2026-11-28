import { useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import api from "../../api/axios";
import { saveAuth } from "../../utils/authStorage";
import logo from "../../assets/images/myLogo.png";
import logoAnimation from "../../assets/videos/gocart-logo-animation.mp4";

const TEAL_DARK = "#0b5d57";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const infoMessage = location.state?.message;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/login", { email, password });
      const { user, token } = res.data;

      saveAuth(token, user, remember);

      if (user.role === "admin") {
        navigate(from ?? "/dashboard", { replace: true });
      } else {
        navigate(from ?? "/", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Left: brand panel (hidden on small screens) */}
      <Box
              component="video"
              src={logoAnimation}
              autoPlay
              muted
              loop
              playsInline
              aria-label="GoCart animated logo"
              sx={{
                 minHeight: { xs: 230, md: "auto" },
                objectFit: "contain",
                
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                overflow: "hidden",
                borderRadius: 1,
         
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" alignItems="center" gap={1}>
            <Box component="img" src={logo} alt="GoCart logo" sx={{ height: 36, width: 36 }} />
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              GoCart
            </Typography>
          </Stack>

          <Link
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              color: "#fff",
              fontWeight: 600,
              fontSize: 14,
              textDecoration: "none",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            Back to shop <ArrowForwardIcon sx={{ fontSize: 16 }} />
          </Link>
        </Stack>

        <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1.25, maxWidth: 320 }}>
          Shop Smarter, Save More
        </Typography>
      </Box>

      {/* Right: login form */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 3,
          py: 6,
          bgcolor: "background.default",
        }}
      >
        <Box component="form" onSubmit={handleSubmit} sx={{ width: "100%", maxWidth: 400 }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
            Welcome!
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Don't have an account?{" "}
            <Link component={RouterLink} to="/register" sx={{ fontWeight: 700, color: TEAL_DARK }}>
              Register
            </Link>
          </Typography>

          <Stack gap={2}>
            {infoMessage && <Alert severity="info">{infoMessage}</Alert>}
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              autoComplete="email"
            />

            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
              autoComplete="current-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((s) => !s)}
                      edge="end"
                      aria-label="toggle password visibility"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  sx={{ color: TEAL_DARK, "&.Mui-checked": { color: TEAL_DARK } }}
                />
              }
              label="Remember me"
              sx={{ userSelect: "none" }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                fontWeight: 700,
                borderRadius: 2,
                bgcolor: TEAL_DARK,
                "&:hover": { bgcolor: "#08463f" },
              }}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}