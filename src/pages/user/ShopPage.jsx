import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardMedia,
  Chip,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import RefreshIcon from "@mui/icons-material/Refresh";
import StarIcon from "@mui/icons-material/Star";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../../api/axios";
import { useCart } from "../../context/CartContext";
import { getToken } from "../../utils/authStorage";
import UserHeader from "../../components/userheader/UserHeader";

const TEAL_DARK = "#0b5d57";
const TEAL_LIGHT = "rgba(105,228,218,0.35)";
const BORDER = "1px solid rgba(0,0,0,0.15)";

// Works with either [ ... ] or { data: [ ... ] } (Laravel paginate)
const toList = (response) => {
  const data = response.data;
  return Array.isArray(data) ? data : data?.data ?? [];
};

const getImage = (product) =>
  product.image_url ??
  product.image ??
  product.photos?.[0]?.url ??
  product.photos?.[0]?.photo_url ??
  null;

const formatPrice = (value) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(
    Number(value) || 0
  );

// 1,245 -> "1.2k sold"; 42 -> "42 sold"
const formatSold = (value) => {
  const n = Number(value) || 0;
  if (n >= 1000) {
    const k = (n / 1000).toFixed(1).replace(/\.0$/, "");
    return `${k}k sold`;
  }
  return `${n} sold`;
};

// Wishlist: saved locally on this device/browser, same as the dashboard's product cards
const WISHLIST_KEY = "wishlist";

const getWishlist = () => {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
  } catch {
    return [];
  }
};

const isWishlisted = (id) => getWishlist().includes(id);

const toggleWishlistId = (id) => {
  const current = getWishlist();
  const exists = current.includes(id);
  const next = exists ? current.filter((x) => x !== id) : [...current, id];
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  return !exists;
};

const chipSx = (active) => ({
  fontWeight: 700,
  bgcolor: active ? TEAL_DARK : "transparent",
  color: active ? "#fff" : TEAL_DARK,
  border: `1px solid ${TEAL_DARK}`,
  "&:hover": { bgcolor: active ? "#08463f" : TEAL_LIGHT },
});

export default function ShopPage() {
  const cart = useCart();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "all";

  const selectCategory = (id) => {
    setSearchParams(id === "all" ? {} : { category: id });
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    const [productsRes, categoriesRes] = await Promise.allSettled([
      api.get("/products", { params: { per_page: 100 } }),
      api.get("/categories"),
    ]);

    if (productsRes.status === "fulfilled") {
      setProducts(toList(productsRes.value));
    } else {
      console.error("Products failed:", productsRes.reason);
      setError("Couldn't load products. Check that the API is running, then try again.");
    }

    if (categoriesRes.status === "fulfilled") {
      setCategories(toList(categoriesRes.value));
    } else {
      console.error("Categories failed:", categoriesRes.reason);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    // Name of the selected category, so products still match if ids differ
    const selected = categories.find((c) => String(c.id) === String(activeCategory));
    const selectedName = selected?.name?.trim().toLowerCase();

    return products.filter((p) => {
      const categoryId = p.category_id ?? p.category?.id;
      const categoryName = (typeof p.category === "string" ? p.category : p.category?.name)
        ?.trim()
        .toLowerCase();

      const matchesCategory =
        activeCategory === "all" ||
        String(categoryId) === String(activeCategory) ||
        (Boolean(selectedName) && categoryName === selectedName);

      const matchesSearch = !term || p.name?.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [products, categories, search, activeCategory]);

   const requireLogin = () => {
    if (getToken()) return true;
    navigate("/login", { state: { from: "/shop", message: "Log in to order" } });
    return false;
  };

  const addProductToCart = (product) => {
    if (typeof cart?.addToCart !== "function") {
      setToast("Cart isn't available right now.");
      return false;
    }
    if (!(Number(product.stock) > 0)) {
      setToast("This item is out of stock.");
      return false;
    }
    cart.addToCart({ ...product, image: getImage(product) });
    return true;
  };

  const handleAdd = (product) => {
    if (!requireLogin()) return;
    if (addProductToCart(product)) setToast(`${product.name} added to cart`);
  };

  const handleOrder = (product) => {
    if (!requireLogin()) return;
    if (addProductToCart(product)) navigate("/cart");
  };

  return (
    <>
      <UserHeader />

      <Box sx={{ minHeight: "100%", py: { xs: 3, md: 5 }, bgcolor: "background.default" }}>
        <Container maxWidth="lg">
          <Typography variant="h4" sx={{ fontWeight: 800, color: TEAL_DARK, mb: 3 }}>
            Shop
          </Typography>

          {/* Search + refresh */}
          <Stack direction="row" gap={1} sx={{ mb: 2 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  sx: { bgcolor: "background.paper", borderRadius: "8px" },
                },
              }}
            />
            <Button
              onClick={load}
              disabled={loading}
              startIcon={<RefreshIcon />}
              sx={{ color: TEAL_DARK, fontWeight: 700 }}
            >
              Refresh
            </Button>
          </Stack>

          {/* Category filter */}
          {categories.length > 0 && (
            <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mb: 3 }}>
              <Chip
                label="All"
                clickable
                onClick={() => selectCategory("all")}
                sx={chipSx(activeCategory === "all")}
              />
              {categories.map((c) => (
                <Chip
                  key={c.id}
                  label={c.name}
                  clickable
                  onClick={() => selectCategory(c.id)}
                  sx={chipSx(String(activeCategory) === String(c.id))}
                />
              ))}
            </Stack>
          )}

          {/* States */}
          {error && (
            <Alert
              severity="error"
              action={<Button onClick={load}>Try again</Button>}
              sx={{ mb: 3 }}
            >
              {error}
            </Alert>
          )}

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress sx={{ color: TEAL_DARK }} />
            </Box>
          ) : !error && visibleProducts.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                No products found
              </Typography>
              <Typography color="text.secondary">
                Try a different search or pick another category.
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                display: "grid",
                gap: 2,
                gridTemplateColumns: {
                  xs: "repeat(2, 1fr)",
                  sm: "repeat(3, 1fr)",
                  md: "repeat(4, 1fr)",
                  lg: "repeat(5, 1fr)",
                },
              }}
            >
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpen={() => navigate(`/products/${product.id}`)}
                  onAdd={handleAdd}
                  onOrder={handleOrder}
                />
              ))}
            </Box>
          )}
        </Container>

        <Snackbar
          open={Boolean(toast)}
          autoHideDuration={2500}
          onClose={() => setToast("")}
          message={toast}
        />
      </Box>
    </>
  );
}

function ProductCard({ product, onOpen, onAdd, onOrder }) {
  const image = getImage(product);
  const outOfStock = product.stock !== undefined && Number(product.stock) <= 0;
  const hasRating = product.rating !== null && product.rating !== undefined;
  const [saved, setSaved] = useState(() => isWishlisted(product.id));

  const toggleWishlist = (e) => {
    e.stopPropagation();
    setSaved(toggleWishlistId(product.id));
  };

  return (
    <Card
      elevation={0}
      sx={{
        display: "flex",
        flexDirection: "column",
        border: BORDER,
        borderRadius: "8px",
        overflow: "hidden",
        "&:hover": { borderColor: TEAL_DARK },
      }}
    >
      {/* Image, sized to fill the card's width exactly */}
      <Box sx={{ position: "relative", cursor: "pointer" }} onClick={onOpen}>
        {image ? (
          <CardMedia
            component="img"
            image={image}
            alt={product.name}
            sx={{ width: "100%", aspectRatio: "1 / 1", objectFit: "cover", display: "block" }}
          />
        ) : (
          <Box
            sx={{
              width: "100%",
              aspectRatio: "1 / 1",
              display: "grid",
              placeItems: "center",
              bgcolor: TEAL_LIGHT,
              color: TEAL_DARK,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            No photo
          </Box>
        )}

        {outOfStock && (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              bgcolor: "rgba(0,0,0,0.45)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: 13, textTransform: "uppercase" }}>
              Out of stock
            </Typography>
          </Box>
        )}

        <IconButton
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          onClick={toggleWishlist}
          size="small"
          sx={{
            position: "absolute",
            top: 6,
            right: 6,
            bgcolor: "rgba(255,255,255,0.9)",
            "&:hover": { bgcolor: "#fff" },
          }}
        >
          {saved ? (
            <FavoriteIcon sx={{ fontSize: 18, color: "#e0245e" }} />
          ) : (
            <FavoriteBorderIcon sx={{ fontSize: 18, color: TEAL_DARK }} />
          )}
        </IconButton>
      </Box>

      <Box sx={{ p: 1.25, borderTop: BORDER, cursor: "pointer" }} onClick={onOpen}>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 600,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            minHeight: "2.6em",
          }}
        >
          {product.name}
        </Typography>

        {product.description && (
          <Typography
            sx={{
              fontSize: 11.5,
              color: "text.secondary",
              display: "-webkit-box",
              WebkitLineClamp: 1,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              mt: 0.25,
            }}
          >
            {product.description}
          </Typography>
        )}

        <Typography sx={{ color: TEAL_DARK, fontWeight: 800, fontSize: 15, mt: 0.5 }}>
          {formatPrice(product.price)}
        </Typography>

        {/* Boxed off from the rest of the card, like the image area */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mt: 0.75, pt: 0.75, borderTop: "1px solid rgba(0,0,0,0.08)" }}
        >
          {hasRating ? (
            <Stack direction="row" alignItems="center" gap={0.4}>
              <StarIcon sx={{ fontSize: 14, color: "#f5b301" }} />
              <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>{product.rating}</Typography>
              {product.reviews_count > 0 && (
                <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                  ({product.reviews_count})
                </Typography>
              )}
            </Stack>
          ) : (
            <Typography sx={{ fontSize: 11, color: "text.secondary" }}>No ratings yet</Typography>
          )}

          <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
            {formatSold(product.total_sold)}
          </Typography>
        </Stack>
      </Box>

      {/* Actions: boxed off in its own footer section */}
      <Stack direction="row" sx={{ gap: 1, p: 1, borderTop: BORDER, mt: "auto" }}>
        <Tooltip title={outOfStock ? "Out of stock" : "Add to cart"}>
          <span>
            <IconButton
              aria-label="Add to cart"
              disabled={outOfStock}
              onClick={() => onAdd(product)}
              sx={{
                border: `1px solid ${TEAL_DARK}`,
                borderRadius: "6px",
                color: TEAL_DARK,
                "&:hover": { bgcolor: TEAL_LIGHT },
              }}
            >
              <AddShoppingCartIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Button
          fullWidth
          size="small"
          variant="contained"
          disabled={outOfStock}
          onClick={() => onOrder(product)}
          sx={{
            bgcolor: TEAL_DARK,
            fontWeight: 700,
            borderRadius: "6px",
            "&:hover": { bgcolor: "#08463f" },
          }}
        >
          Order
        </Button>
      </Stack>
    </Card>
  );
}