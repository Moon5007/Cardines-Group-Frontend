import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Link,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import api from "../../api/axios";
import logo from "../../assets/images/myLogo.png";
import logoAnimation from "../../assets/videos/gocart-logo-animation.mp4";

const TEAL_DARK = "#0b5d57";

// Latest selectable birthday is today
const today = new Date().toISOString().split("T")[0];

const initialForm = {
  name: "",
  email: "",
  contact_number: "",
  birthday: "",
  gender: "",
  address: "",
  password: "",
  password_confirmation: "",
  admin_secret: "",
};

// Reusable password field with its own show/hide toggle
function PasswordField({ label, name, value, onChange, required, autoComplete, error, helperText }) {
  const [show, setShow] = useState(false);

  return (
    <TextField
      label={label}
      name={name}
      type={show ? "text" : "password"}
      value={value}
      onChange={onChange}
      required={required}
      fullWidth
      autoComplete={autoComplete}
      error={error}
      helperText={helperText}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              onClick={() => setShow((s) => !s)}
              edge="end"
              aria-label={`toggle ${label} visibility`}
            >
              {show ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const fieldError = (name) => fieldErrors[name];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    if (form.password !== form.password_confirmation) {
      setFieldErrors({ password_confirmation: "Passwords do not match." });
      return;
    }

    setLoading(true);

    try {
      const { admin_secret, ...rest } = form;
      const payload = { ...rest };

      // Optional: a correct secret makes the user an admin; blank or wrong
      // silently becomes a customer, so no error is ever shown for it
      if (admin_secret.trim()) payload.admin_secret = admin_secret;

      await api.post("/register", payload);

      // LoginPage already shows location.state.message as an info alert
      navigate("/login", {
        replace: true,
        state: { message: "Account created! Please log in." },
      });
    } catch (err) {
      const data = err.response?.data;

      // Laravel validation errors: { errors: { email: ["..."], ... } }
      if (data?.errors) {
        const mapped = {};
        Object.entries(data.errors).forEach(([key, messages]) => {
          mapped[key] = Array.isArray(messages) ? messages[0] : messages;
        });
        setFieldErrors(mapped);
      }

      setError(data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
<Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, minHeight: "100vh" }}>
      {/* Left: brand panel (hidden on small screens) */}
{/* Left: brand panel (same width as the form panel, stays in view while the form scrolls) */}
<Box
  sx={{
    flex: "1 1 0",
    minWidth: 0,
    height: { xs: 230, md: "100vh" },
    position: { md: "sticky" },
    top: 0,
  }}
>
  <Box
    component="video"
    src={logoAnimation}
    autoPlay
    muted
    loop
    playsInline
    aria-label="GoCart animated logo"
    sx={{
      display: "block",
      width: "100%",
      height: "100%",
      objectFit: "contain",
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
      Join GoCart Today
    </Typography>
  </Box>
</Box>

      {/* Right: register form */}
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
        <Box component="form" onSubmit={handleSubmit} sx={{ width: "100%", maxWidth: 440 }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
            Create account
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Already have an account?{" "}
            <Link component={RouterLink} to="/login" sx={{ fontWeight: 700, color: TEAL_DARK }}>
              Login
            </Link>
          </Typography>

          <Stack gap={2}>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Full name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              fullWidth
              autoComplete="name"
              error={Boolean(fieldError("name"))}
              helperText={fieldError("name")}
            />

            <TextField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              fullWidth
              autoComplete="email"
              error={Boolean(fieldError("email"))}
              helperText={fieldError("email")}
            />

            <TextField
              label="Contact number"
              name="contact_number"
              value={form.contact_number}
              onChange={handleChange}
              fullWidth
              autoComplete="tel"
              error={Boolean(fieldError("contact_number"))}
              helperText={fieldError("contact_number")}
            />

            <TextField
              label="Birthday"
              name="birthday"
              type="date"
              value={form.birthday}
              onChange={handleChange}
              fullWidth
              autoComplete="bday"
              InputLabelProps={{ shrink: true }}
              inputProps={{ max: today }}
              error={Boolean(fieldError("birthday"))}
              helperText={fieldError("birthday")}
              sx={{
                "& input": { textAlign: "center" },
                "& input::-webkit-datetime-edit": { display: "flex", justifyContent: "center" },
              }}
            />

            <TextField
              select
              label="Gender"
              name="gender"
              value={form.gender}
              onChange={handleChange}
              fullWidth
              error={Boolean(fieldError("gender"))}
              helperText={fieldError("gender")}
            >
              <MenuItem value="male">Male</MenuItem>
              <MenuItem value="female">Female</MenuItem>
              <MenuItem value="other">Other / Prefer not to say</MenuItem>
            </TextField>

            <TextField
              label="Address"
              name="address"
              value={form.address}
              onChange={handleChange}
              fullWidth
              multiline
              minRows={2}
              autoComplete="street-address"
              error={Boolean(fieldError("address"))}
              helperText={fieldError("address")}
            />

            <PasswordField
              label="Password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="new-password"
              error={Boolean(fieldError("password"))}
              helperText={fieldError("password")}
            />

            <PasswordField
              label="Confirm password"
              name="password_confirmation"
              value={form.password_confirmation}
              onChange={handleChange}
              required
              autoComplete="new-password"
              error={Boolean(fieldError("password_confirmation"))}
              helperText={fieldError("password_confirmation")}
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
              {loading ? "Creating account..." : "Register"}
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}