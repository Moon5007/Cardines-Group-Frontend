import { useEffect, useState } from "react";
import {
  AppBar, Badge, Box, Button, Container, IconButton, InputBase, MenuItem,
  Select, Toolbar, Tooltip, Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import api from "../../api/axios";
import { useCart } from "../../context/CartContext";
import logo from "../../assets/images/myLogo.png";
import ProfileMenu from "../ProfileMenu";

const hasToken = () => Boolean(sessionStorage.getItem("token"));

const getUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const guestRoutes = [{ label: "Home", to: "/" }];

const userRoutes = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Order History", to: "/order-history" },
];

export default function StoreHeader() {
  const theme = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { totalItems, clearCart } = useCart();

  const [, setTick] = useState(0);
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener("auth:unauthorized", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("auth:unauthorized", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data?.data ?? res.data ?? []))
      .catch(() => setCategories([]));
  }, []);

  const loggedIn = hasToken();
  const user = getUser();
  const routes = loggedIn ? userRoutes : guestRoutes;

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch {
      // token may already be invalid; log out locally anyway
    } finally {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      if (typeof clearCart === "function") clearCart();
      window.dispatchEvent(new Event("storage"));
      navigate("/login", { replace: true });
    }
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (categoryId) params.set("category", categoryId);
    navigate(`/shop?${params.toString()}`);
  };

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{ bgcolor: "background.paper", borderBottom: 1, borderColor: "divider" }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 2, minHeight: 72, flexWrap: "wrap", py: { xs: 1, md: 0 } }}>
          {/* Logo */}
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              color: "text.primary",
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

          {/* Search: centered on desktop, own row on mobile */}
          <Box
            component="form"
            onSubmit={submitSearch}
            sx={{
              order: { xs: 3, md: 0 },
              flex: { xs: "1 1 100%", md: 1 },
              display: "flex",
              alignItems: "stretch",
              border: 1,
              borderColor: "divider",
              borderRadius: 2,
              overflow: "hidden",
              bgcolor: "background.paper",
            }}
          >
            <InputBase
              placeholder="Search for..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={{ flex: 1, px: 2, fontSize: 14 }}
            />
            <Select
              variant="standard"
              disableUnderline
              displayEmpty
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              sx={{
                minWidth: { xs: 110, md: 150 },
                px: 2,
                fontSize: 14,
                borderLeft: 1,
                borderColor: "divider",
              }}
            >
              <MenuItem value="">All Categories</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </Select>
            <Button type="submit" variant="contained" disableElevation sx={{ borderRadius: 0, minWidth: 48 }}>
              <SearchIcon />
            </Button>
          </Box>

          {/* Your nav routes */}
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center", ml: { xs: "auto", md: 0 } }}>
            {routes.map((route) => (
              <Button
                key={route.to}
                component={RouterLink}
                to={route.to}
                color="inherit"
                size="small"
                sx={{
                  fontWeight: 700,
                  borderRadius: 2,
                  px: 1.5,
                  color: "text.primary",
                  bgcolor: pathname === route.to ? "action.selected" : "transparent",
                }}
              >
                {route.label}
              </Button>
            ))}
          </Box>

          {/* Cart + profile, or login/register */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {loggedIn ? (
              <>
                <Tooltip title="View Cart" arrow>
                  <IconButton component={RouterLink} to="/cart" aria-label="View Cart" size="small" sx={{ color: "text.primary" }}>
                    <Badge badgeContent={totalItems} color="primary" max={99}>
                      <ShoppingCartOutlinedIcon />
                    </Badge>
                  </IconButton>
                </Tooltip>
                <ProfileMenu user={user} onLogout={logout} accentColor={theme.palette.primary.main} />
              </>
            ) : (
              <>
                <Button component={RouterLink} to="/login" variant="outlined" size="small" sx={{ fontWeight: 700, borderRadius: 2, px: 1.5 }}>
                  Login
                </Button>
                <Button component={RouterLink} to="/register" variant="contained" disableElevation size="small" sx={{ fontWeight: 700, borderRadius: 2, px: 1.5 }}>
                  Register
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}     