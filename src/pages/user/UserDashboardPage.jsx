import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardMedia,
  CircularProgress,
  Container,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { getToken } from "../../utils/authStorage";
import UserHeader from "../../components/userheader/UserHeader";

const TEAL_DARK = "#0b5d57";
const BORDER = "1px solid rgba(0,0,0,0.15)";

// Works with either [ ... ] or { data: [ ... ] }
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

// Wishlist: saved locally on this device/browser, since there's no account-level wishlist yet
const WISHLIST_KEY = "wishlist";

const getWishlist = () => {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
  } catch {
    return [];
  }
};

const isWishlisted = (id) => getWishlist().includes(id);

// Returns the new saved state (true if now wishlisted, false if removed)
const toggleWishlistId = (id) => {
  const current = getWishlist();
  const exists = current.includes(id);
  const next = exists ? current.filter((x) => x !== id) : [...current, id];
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  return !exists;
};

const features = [
  { icon: LocalShippingOutlinedIcon, title: "Free Shipping", caption: "On orders over ₱2,000" },
  { icon: ShieldOutlinedIcon, title: "Secure Payments", caption: "Your data stays protected" },
  { icon: AutorenewOutlinedIcon, title: "Easy Returns", caption: "Hassle-free exchanges" },
];

export default function UserDashboardPage() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Category filter: stored but not applied yet (for later use)
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    const load = async () => {
      const [categoriesRes, productsRes] = await Promise.allSettled([
        api.get("/categories"),
        api.get("/products", { params: { per_page: 20 } }),
      ]);

      if (categoriesRes.status === "fulfilled") {
        setCategories(toList(categoriesRes.value).filter((c) => c.status !== "inactive"));
      }
      if (productsRes.status === "fulfilled") setProducts(toList(productsRes.value));

      setLoading(false);
    };
    load();
  }, []);

  // TODO (later): filter by the selected category
  const handleCategoryClick = (category) => {
    navigate(`/shop?category=${category.id}`);
  };

  const handleShopClick = () => {
    console.log("token check:", getToken());
    if (!getToken()) {
      // The message travels with the navigation, since this page unmounts right away
      navigate("/login", { state: { from: "/shop", message: "Log in to browse products" } });
      return;
    }
    navigate("/shop");
  };

  const promoProducts = products.slice(0, 2);
  const latest = products.slice(0, 10);

  return (
    <>
      <UserHeader />

      <Box sx={{ minHeight: "100vh", bgcolor: "background.default", pb: 6 }}>
        <Container maxWidth="lg" sx={{ pt: 3 }}>
          {/* Category filter (placeholder) */}
          <Select
            size="small"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            sx={{ mb: 2, minWidth: 220, bgcolor: "background.paper", borderRadius: 3, fontSize: 13 }}
          >

          </Select>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              {/* Hero + two promo cards */}
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" },
                  mb: 4,
                }}
              >
                <Box
                  sx={{
                    borderRadius: "8px",
                    p: { xs: 3, md: 5 },
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    gap: 1.5,
                    minHeight: 220,
                    background: `linear-gradient(135deg, ${TEAL_DARK}, #1fb5a8)`,
                    color: "#fff",
                  }}
                >
                  <Typography variant="h4" sx={{ fontWeight: 800 }}>
                    Shop Our Full Products
                  </Typography>
                  <Typography sx={{ opacity: 0.9, maxWidth: 420 }}>
                    Quality picks across electronics, accessories and more, delivered to your door.
                  </Typography>
                  <Button
                    variant="contained"
                    endIcon={<ArrowForwardIcon />}
                    onClick={handleShopClick}
                    sx={{
                      alignSelf: "flex-start",
                      mt: 1,
                      bgcolor: "#fff",
                      color: TEAL_DARK,
                      fontWeight: 700,
                      "&:hover": { bgcolor: "#eafbf9" },
                    }}
                  >
                    Shop Now
                  </Button>
                </Box>

                <Stack gap={2}>
                  {promoProducts.map((p) => {
                    const image = getImage(p);
                    return (
                      <Card
                        key={p.id}
                        elevation={0}
                        onClick={() => navigate(`/products/${p.id}`)}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          p: 1.5,
                          border: BORDER,
                          borderRadius: "8px",
                          cursor: "pointer",
                          flex: 1,
                        }}
                      >
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Typography noWrap sx={{ fontWeight: 700 }}>
                            {p.name}
                          </Typography>
                          <Typography sx={{ color: TEAL_DARK, fontWeight: 800 }}>
                            {formatPrice(p.price)}
                          </Typography>
                        </Box>
                        {image ? (
                          <Box
                            component="img"
                            src={image}
                            alt={p.name}
                            sx={{ width: 72, height: 72, borderRadius: "6px", objectFit: "cover", flexShrink: 0 }}
                          />
                        ) : (
                          <Box
                            sx={{
                              width: 72,
                              height: 72,
                              borderRadius: "6px",
                              flexShrink: 0,
                              display: "grid",
                              placeItems: "center",
                              bgcolor: "rgba(11,93,87,0.08)",
                              color: TEAL_DARK,
                              fontSize: 11,
                            }}
                          >
                            No photo
                          </Box>
                        )}
                      </Card>
                    );
                  })}
                </Stack>
              </Box>

              {/* Features row */}
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                  mb: 5,
                }}
              >
                {features.map(({ icon: Icon, title, caption }) => (
                  <Stack key={title} direction="row" gap={1.5} alignItems="center">
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: "8px",
                        display: "grid",
                        placeItems: "center",
                        bgcolor: "rgba(11,93,87,0.08)",
                        color: TEAL_DARK,
                        flexShrink: 0,
                      }}
                    >
                      <Icon />
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {caption}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Box>

              {/* Shop by category */}
              {categories.length > 0 && (
                <>
                  <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Shop by category</Typography>
                  <Stack direction="row" gap={2} sx={{ mb: 5, overflowX: "auto", pb: 1 }}>
                    {categories.map((c) => (
                      <Card
                        key={c.id}
                        elevation={0}
                        onClick={() => handleCategoryClick(c)}
                        sx={{
                          flex: "0 0 auto",
                          width: 120,
                          border: BORDER,
                          borderRadius: "8px",
                          cursor: "pointer",
                          overflow: "hidden",
                        }}
                      >
                        {c.image_url ? (
                          <CardMedia
                            component="img"
                            image={c.image_url}
                            alt={c.name}
                            sx={{ height: 95, objectFit: "cover" }}
                          />
                        ) : (
                          <Box
                            sx={{
                              height: 95,
                              display: "grid",
                              placeItems: "center",
                              bgcolor: "rgba(11,93,87,0.08)",
                              color: TEAL_DARK,
                              fontSize: 12,
                            }}
                          >
                            No image
                          </Box>
                        )}
                        <Typography
                          noWrap
                          sx={{
                            py: 0.75,
                            px: 0.5,
                            textAlign: "center",
                            fontSize: 12,
                            fontWeight: 700,
                            borderTop: BORDER,
                          }}
                        >
                          {c.name}
                        </Typography>
                      </Card>
                    ))}
                  </Stack>
                </>
              )}

              {/* Latest arrivals */}
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  Latest Arrivals
                </Typography>
                <Button
                  onClick={() => navigate("/shop")}
                  endIcon={<ArrowForwardIcon fontSize="small" />}
                  sx={{ color: TEAL_DARK, fontWeight: 700 }}
                >
                  Browse All Products
                </Button>
              </Stack>

              {latest.length === 0 ? (
                <Typography color="text.secondary">No products yet.</Typography>
              ) : (
                <Box
                  sx={{
                    display: "grid",
                    gap: 2,
                    gridTemplateColumns: {
                      xs: "repeat(2, 1fr)",
                      sm: "repeat(3, 1fr)",
                      md: "repeat(5, 1fr)",
                    },
                  }}
                >
                  {latest.map((p) => (
                    <ProductCard key={p.id} product={p} onOpen={() => navigate(`/products/${p.id}`)} />
                  ))}
                </Box>
              )}
            </>
          )}
        </Container>
      </Box>
    </>
  );
}

function ProductCard({ product, onOpen }) {
  const image = getImage(product);
  const hasRating = product.rating !== null && product.rating !== undefined;
  const [saved, setSaved] = useState(() => isWishlisted(product.id));

  const toggleWishlist = (e) => {
    e.stopPropagation(); // don't open the product when tapping the heart
    setSaved(toggleWishlistId(product.id));
  };

  return (
    <Card
      elevation={0}
      onClick={onOpen}
      sx={{
        cursor: "pointer",
        border: BORDER,
        borderRadius: "8px",
        overflow: "hidden",
        "&:hover": { borderColor: TEAL_DARK },
      }}
    >
      {/* Image, sized to fill the card's width exactly */}
      <Box sx={{ position: "relative" }}>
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
              bgcolor: "rgba(11,93,87,0.08)",
              color: TEAL_DARK,
              fontSize: 12,
            }}
          >
            No photo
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

      <Box sx={{ p: 1.25, borderTop: BORDER }}>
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
    </Card>
  );
}