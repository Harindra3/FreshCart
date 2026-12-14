
import { useEffect, useState, useRef } from "react";
import {
  ShoppingCart,
  Search,
  Menu,
  ArrowRight,
  Leaf,
  Truck,
  ShieldCheck,
  Clock,
  Plus,
} from "lucide-react";

import "./App.css";
import Login from "./Login";
import Register from "./Register";
import Cart from "./Cart";
import MyOrders from "./MyOrders";
import VendorDashboard from "./VendorDashboard";
import ProductReviews from "./ProductReviews";

import {
  apiFetch,
  getAccessToken,
  clearTokens,
  blacklistRefreshToken,
} from "./api";

const categories = [
  { name: "Fruits & Vegetables", emoji: "🥦", color: "#E4F2DF" },
  { name: "Dairy & Bakery", emoji: "🥛", color: "#E5EDFA" },
  { name: "Snacks & Packaged Food", emoji: "🍿", color: "#FCE8E3" },
  { name: "Beverages", emoji: "🧃", color: "#F4E8F8" },
  { name: "Household Care", emoji: "🧼", color: "#FFF0D9" },
];

// PRODUCT IMAGES
const productImages = {
  "kashmiri apple": "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600",
  "robusta banana": "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600",
  "nagpur orange": "https://images.unsplash.com/photo-1547514701-42782101795e?w=600",
  "alphonso mango": "https://images.unsplash.com/photo-1553279768-865429fa0078?w=600",
  "green grapes": "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=600",
  "pomegranate": "https://images.unsplash.com/photo-1541344999736-83eca272f6fc?w=600",
  "watermelon": "https://images.unsplash.com/photo-1563114773-84221bd62daa?w=600",
  "papaya": "https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=600",
  "tomato": "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600",
  "potato": "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600",
  "onion": "https://images.unsplash.com/photo-1508747703725-719777637510?w=600",
  "carrot": "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=600",
  "broccoli": "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600",
  "spinach": "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600",
  "cucumber": "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=600",
  "capsicum": "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600",

  "amul toned milk": "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600",
  "farm eggs": "https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=600",
  "whole wheat bread": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
  "brown bread": "https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=600",
  "fresh paneer": "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600",
  "salted butter": "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600",
  "plain curd": "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600",
  "cheddar cheese": "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=600",
  "greek yogurt": "https://images.unsplash.com/photo-1571212515416-fef01fc43637?w=600",
  "chocolate muffin": "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=600",

  "potato chips": "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600",
  "masala peanuts": "https://images.unsplash.com/photo-1567892737950-30c4db37cd89?w=600",
  "digestive biscuits": "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600",
  "oats cookies": "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600",
  "instant noodles": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600",
  "trail mix": "https://images.unsplash.com/photo-1517093157656-b9eccef91cb1?w=600",
  "popcorn": "https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=600",
  "granola bar": "https://images.unsplash.com/photo-1590080877777-1f6f9b4b4f7c?w=600",
  "dark chocolate": "https://images.unsplash.com/photo-1511381939415-e44015466834?w=600",
  "roasted makhana": "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600",

  "orange juice": "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600",
  "mango drink": "https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=600",
  "green tea": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600",
  "ground coffee": "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600",
  "mineral water": "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600",
  "coconut water": "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=600",
  "cola": "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=600",
  "lemon iced tea": "https://images.unsplash.com/photo-1498804103079-a6351b050096?w=600",
  "apple juice": "https://images.unsplash.com/photo-1576673442511-7e39b6545c87?w=600",
  "cold coffee": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",

  "sweet lime": "https://images.unsplash.com/photo-1519996529931-28324d7a630e?w=600",
  "guava": "https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?w=600",
  "sweet corn": "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600",
  "strawberries": "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=600",
  "mozzarella cheese": "https://images.unsplash.com/photo-1559561853-08451507cbe7?w=600",
  "multigrain bread": "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=600",
  "protein bar": "https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=600",
  "sparkling water": "https://images.unsplash.com/photo-1532634896-26909d0d4b4b?w=600",
};

const fallbackImage =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600";

function App() {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);

  const [search, setSearch] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [catalogPage, setCatalogPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [ordering, setOrdering] = useState("name");
  const [brand, setBrand] = useState("");
  const [minimumRating, setMinimumRating] = useState("");
  const [deals, setDeals] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // PAGINATION TRANSITION
  const [isCatalogFading, setIsCatalogFading] = useState(false);
  const pageChangeTimer = useRef(null);
  const isPageChangePending = useRef(false);

  const [accessToken, setAccessToken] = useState(
    () => getAccessToken() || ""
  );

  const [userRole, setUserRole] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [addingProduct, setAddingProduct] = useState(null);

  const [currentPage, setCurrentPage] = useState("home");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);

  // CLEAR SUCCESS OR ERROR MESSAGE
  useEffect(() => {
    if (!cartMessage) return;

    const timer = setTimeout(() => {
      setCartMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [cartMessage]);

  // CLEAN UP PAGINATION TIMER
  useEffect(() => {
    return () => {
      if (pageChangeTimer.current) {
        clearTimeout(pageChangeTimer.current);
      }
    };
  }, []);

  // FETCH THE CURRENT CATALOG PAGE AND SERVER-SIDE FILTERS
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(catalogPage),
          page_size: "5",
          ordering,
        });

        if (selectedCategory !== "All") {
          params.set("category", selectedCategory);
        }

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (brand) {
          params.set("brand", brand);
        }

        if (minimumRating) {
          params.set("rating", minimumRating);
        }

        const response = await apiFetch(
          `/api/products/?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error("Could not load products from Django.");
        }

        const data = await response.json();
        const productList = Array.isArray(data)
          ? data
          : data.results || [];

        setTotalPages(data.total_pages || 1);

        setProducts(
          productList.map((item) => {
            const productName = (
              item.name ||
              item.title ||
              ""
            )
              .toLowerCase()
              .trim();

            return {
              id: item.id,
              name: item.title || item.name,
              brand: item.brand || "",
              unit: item.unit || "",
              category:
                item.category_name ||
                item.category?.name ||
                "Other",
              price: Number(item.price),
              mrp:
                item.mrp == null
                  ? null
                  : Number(item.mrp),
              availability: item.availability || "In Stock",
              isDeal: Boolean(item.is_deal),

              image:
                productImages[productName] ||
                item.imageUrl ||
                item.image ||
                fallbackImage,

              averageRating: Number(
                item.average_rating || item.rating || 0
              ),
              reviewCount: Number(
                item.review_count || item.total_reviews || 0
              ),
              color: "#F1F5E9",
              tag: item.is_deal ? "DEAL" : "FRESH",
            };
          })
        );
      } catch (error) {
        console.error("Product loading error:", error);
        setError(error.message);
      } finally {
        setLoading(false);

        // SHOW NEW PRODUCTS AFTER THE REQUEST FINISHES
        if (isPageChangePending.current) {
          isPageChangePending.current = false;

          setTimeout(() => {
            setIsCatalogFading(false);
          }, 60);
        }
      }
    };

    loadProducts();
  }, [
    catalogPage,
    selectedCategory,
    search,
    ordering,
    brand,
    minimumRating,
  ]);

  // DEALS ARE AVAILABLE ONLY TO AUTHENTICATED CUSTOMERS/VENDORS.
  useEffect(() => {
    let cancelled = false;

    const loadDeals = async () => {
      if (!accessToken) {
        setDeals([]);
        return;
      }

      try {
        const response = await apiFetch(
          "/api/products/?is_deal=true&page_size=6"
        );

        if (!response.ok) return;

        const data = await response.json();

        if (!cancelled) {
          setDeals(
            (data.results || []).map((item) => ({
              id: item.id,
              name: item.title || item.name,
              price: Number(item.price),
              mrp:
                item.mrp == null
                  ? null
                  : Number(item.mrp),
            }))
          );
        }
      } catch (error) {
        console.error("Deals loading error:", error);
      }
    };

    loadDeals();

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  // CENTRALIZED AUTHENTICATED REQUEST
  const authorizedRequest = async (url, options = {}) => {
    if (!getAccessToken()) {
      throw new Error("SESSION_EXPIRED");
    }

    const response = await apiFetch(url, options);

    if (response.status === 401) {
      throw new Error("SESSION_EXPIRED");
    }

    setAccessToken(getAccessToken() || "");

    return response;
  };

  // UPDATE PRODUCT RATING AFTER REVIEW CHANGES
  const handleReviewChange = (productId, ratingData) => {
    setProducts((previousProducts) =>
      previousProducts.map((product) =>
        product.id === productId
          ? {
              ...product,
              averageRating: ratingData.averageRating,
              reviewCount: ratingData.reviewCount,
            }
          : product
      )
    );

    setSelectedProduct((previousProduct) =>
      previousProduct && previousProduct.id === productId
        ? {
            ...previousProduct,
            averageRating: ratingData.averageRating,
            reviewCount: ratingData.reviewCount,
          }
        : previousProduct
    );
  };

  // HANDLE EXPIRED SESSION
  const handleSessionExpired = () => {
    clearTokens();

    setAccessToken("");
    setUserRole("");
    setCartItems([]);
    setCartCount(0);
    setCurrentPage("home");
    setSelectedProduct(null);

    setCartMessage(
      "Your login session has expired. Please log in again."
    );
  };

  // FETCH USER ROLE
  useEffect(() => {
    if (!accessToken) {
      setUserRole("");
      return;
    }

    let cancelled = false;

    const loadUserProfile = async () => {
      try {
        const response = await authorizedRequest(
          "/api/users/profile/",
          { method: "GET" }
        );

        if (!response.ok) {
          throw new Error("Could not load your user profile.");
        }

        const profile = await response.json();

        if (!cancelled) {
          setUserRole(profile.role || "customer");

          if (
            profile.role !== "vendor" &&
            currentPage === "vendor"
          ) {
            setCurrentPage("home");
          }
        }
      } catch (error) {
        console.error("Profile loading error:", error);

        if (cancelled) return;

        if (error.message === "SESSION_EXPIRED") {
          handleSessionExpired();
        } else {
          setCartMessage(error.message);
        }
      }
    };

    loadUserProfile();

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  // LOAD CART
  // LOAD CART
const loadCart = async () => {
  const response = await authorizedRequest("/api/cart/", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error("Could not load your saved cart.");
  }

  const cartData = await response.json();
  const items = cartData.items || [];

  const updatedItems = items.map((item) => {
    const productName = (
      item.product_name ||
      item.product_title ||
      ""
    ).toLowerCase().trim();

    return {
      ...item,
      product_image: productImages[productName] || fallbackImage,
    };
  });

  setCartItems(updatedItems);

  setCartCount(
    updatedItems.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0
    )
  );
};
  // LOAD CART WHEN USER LOGS IN
  useEffect(() => {
    if (!accessToken) {
      setCartItems([]);
      setCartCount(0);
      return;
    }

    const getCart = async () => {
      try {
        await loadCart();
      } catch (error) {
        console.error("Cart loading error:", error);

        if (error.message === "SESSION_EXPIRED") {
          handleSessionExpired();
        } else {
          setCartMessage(error.message);
        }
      }
    };

    getCart();
  }, [accessToken]);

  const filteredProducts = products;

  // CHANGE CATALOG PAGE WITH A SMOOTH FADE
  const changeCatalogPage = (nextPage) => {
    if (
      loading ||
      isCatalogFading ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === catalogPage
    ) {
      return;
    }

    setIsCatalogFading(true);
    isPageChangePending.current = true;

    pageChangeTimer.current = setTimeout(() => {
      setCatalogPage(nextPage);
      pageChangeTimer.current = null;
    }, 280);
  };

  // CLEAR ALL PRODUCT FILTERS
  const handleClearFilters = () => {
    setSelectedCategory("All");
    setSearch("");
    setSearchDraft("");
    setOrdering("name");
    setBrand("");
    setMinimumRating("");
    setCatalogPage(1);
  };

  // ADD TO CART
  const addToCart = async (product) => {
    setCartMessage("");

    if (!accessToken) {
      setCartMessage(
        "Please log in before adding products to your cart."
      );

      setShowLogin(true);
      return;
    }

    setAddingProduct(product.id);

    try {
      const response = await authorizedRequest("/api/cart/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: product.id,
          quantity: 1,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.error ||
            "Could not add this product to your cart."
        );
      }

      await loadCart();

      setCartMessage(`${product.name} added to your cart!`);
    } catch (error) {
      if (error.message === "SESSION_EXPIRED") {
        handleSessionExpired();
      } else {
        setCartMessage(error.message);
      }
    } finally {
      setAddingProduct(null);
    }
  };

  // UPDATE CART QUANTITY
  const handleUpdateQuantity = async (cartItemId, newQuantity) => {
    const cartItem = cartItems.find(
      (item) => item.id === cartItemId
    );

    if (!cartItem) {
      setCartMessage("Cart item not found.");
      return;
    }

    if (newQuantity <= 0) {
      await handleRemoveItem(cartItemId);
      return;
    }

    try {
      const response = await authorizedRequest("/api/cart/", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: cartItem.product,
          quantity: newQuantity,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error || "Could not update product quantity."
        );
      }

      await loadCart();

      setCartMessage("Cart quantity updated successfully.");
    } catch (error) {
      if (error.message === "SESSION_EXPIRED") {
        handleSessionExpired();
      } else {
        setCartMessage(error.message);
      }
    }
  };

  // REMOVE FROM CART
  const handleRemoveItem = async (cartItemId) => {
    const cartItem = cartItems.find(
      (item) => item.id === cartItemId
    );

    if (!cartItem) {
      setCartMessage("Cart item not found.");
      return;
    }

    try {
      const response = await authorizedRequest("/api/cart/", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: cartItem.product,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error || "Could not remove this product."
        );
      }

      await loadCart();

      setCartMessage("Product removed from your cart.");
    } catch (error) {
      if (error.message === "SESSION_EXPIRED") {
        handleSessionExpired();
      } else {
        setCartMessage(error.message);
      }
    }
  };

  // PLACE ORDER
  const handlePlaceOrder = async (checkout) => {
    const deliveryAddress = checkout?.address;

    if (!accessToken) {
      setCartMessage("Please log in before placing your order.");
      setShowLogin(true);
      return;
    }

    if (
      !deliveryAddress ||
      Object.values(deliveryAddress).some(
        (value) => !String(value).trim()
      )
    ) {
      setCartMessage("Please enter your delivery address.");
      return;
    }

    if (cartItems.length === 0) {
      setCartMessage("Your cart is empty. Add products first.");
      return;
    }

    setIsPlacingOrder(true);
    setCartMessage("");

    try {
      const response = await authorizedRequest("/api/orders/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address: deliveryAddress,
          payment_method: checkout.payment_method,
          delivery_slot: checkout.delivery_slot,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.error ||
            data.message ||
            "Could not place your order."
        );
      }

      try {
        await loadCart();
      } catch (cartError) {
        console.error(
          "Could not refresh cart after ordering:",
          cartError
        );
      }

      const orderId = data.order?.id || data.id;

      setCartMessage(
        orderId
          ? `Order placed successfully! Order ID: ${orderId}`
          : "Order placed successfully!"
      );
    } catch (error) {
      console.error("Order placement error:", error);

      if (error.message === "SESSION_EXPIRED") {
        handleSessionExpired();
      } else {
        setCartMessage(error.message);
      }
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // MY ORDERS
  const handleOpenOrders = () => {
    setMenuOpen(false);

    if (!accessToken) {
      setCartMessage("Please log in to view your orders.");
      setShowLogin(true);
      return;
    }

    setCurrentPage("orders");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // VENDOR DASHBOARD
  const handleOpenVendorDashboard = () => {
    setMenuOpen(false);

    if (!accessToken) {
      setCartMessage(
        "Please log in to access the vendor dashboard."
      );

      setShowLogin(true);
      return;
    }

    if (userRole !== "vendor") {
      setCartMessage(
        "Only registered vendors can access the vendor dashboard."
      );

      return;
    }

    setCurrentPage("vendor");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // LOGOUT
  const handleLogout = async () => {
    try {
      await blacklistRefreshToken();
    } catch (error) {
      console.error("Logout request failed:", error);
      clearTokens();
    }

    setAccessToken("");
    setUserRole("");
    setCartItems([]);
    setCartCount(0);
    setCurrentPage("home");
    setMenuOpen(false);
    setShowLogin(false);
    setShowRegister(false);
    setSelectedProduct(null);

    setCartMessage("You have logged out.");
  };

  const isSuccessMessage =
    cartMessage.includes("added") ||
    cartMessage.includes("successful") ||
    cartMessage.includes("logged out") ||
    cartMessage.includes("updated") ||
    cartMessage.includes("removed") ||
    cartMessage.includes("Order placed");

  return (
    <div className="app">
      {cartMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            top: "90px",
            right: "24px",
            zIndex: 2000,
            maxWidth: "min(360px, calc(100vw - 32px))",
            padding: "16px 22px",
            borderRadius: "12px",
            background: isSuccessMessage ? "#247447" : "#c0392b",
            color: "#ffffff",
            fontSize: "15px",
            fontWeight: 600,
            boxShadow: "0 8px 25px rgba(0, 0, 0, 0.18)",
          }}
        >
          {isSuccessMessage ? "✓ " : "⚠ "}
          {cartMessage}
        </div>
      )}

      <div className="top-strip">
        <Leaf size={15} />
        <span>
          Fresh groceries, delivered with love.
          Free delivery on orders above ₹499!
        </span>
      </div>

      {/* NAVIGATION */}
      <header className="navbar">
        <a
          className="logo"
          href="#home"
          onClick={() => {
            setCurrentPage("home");
            setMenuOpen(false);
          }}
        >
          <span className="logo-icon">
            <Leaf size={25} />
          </span>
          Fresh<span>Cart.</span>
        </a>

        <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a
            className={currentPage === "home" ? "active" : ""}
            href="#home"
            onClick={() => {
              setCurrentPage("home");
              setMenuOpen(false);
            }}
          >
            Home
          </a>

          <a
            href="#categories"
            onClick={() => {
              setCurrentPage("home");
              setMenuOpen(false);
            }}
          >
            Categories
          </a>

          <a
            href="#products"
            onClick={() => {
              setCurrentPage("home");
              setMenuOpen(false);
            }}
          >
            Shop
          </a>

          <a
            href="#about"
            onClick={() => {
              setCurrentPage("home");
              setMenuOpen(false);
            }}
          >
            About
          </a>

          {accessToken && (
            <button
              className="my-orders-nav-button"
              onClick={handleOpenOrders}
            >
              My Orders
            </button>
          )}

          {accessToken && userRole === "vendor" && (
            <button
              className="my-orders-nav-button"
              onClick={handleOpenVendorDashboard}
            >
              Vendor Dashboard
            </button>
          )}
        </nav>

        <div className="nav-actions">
          <button
            className="cart-button"
            onClick={() => {
              setCurrentPage("cart");
              setMenuOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <ShoppingCart size={20} />
            <span>Cart</span>
            <b>{cartCount}</b>
          </button>

          {accessToken ? (
            <button className="login-button" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <button
              className="login-button"
              onClick={() => setShowLogin(true)}
            >
              Login
            </button>
          )}

          <button
            className="mobile-menu"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu />
          </button>
        </div>
      </header>

      {/* CART PAGE */}
      {currentPage === "cart" ? (
        <Cart
          cartItems={cartItems}
          onContinueShopping={() => {
            setCurrentPage("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onPlaceOrder={handlePlaceOrder}
          isPlacingOrder={isPlacingOrder}
        />
      ) : currentPage === "vendor" && userRole === "vendor" ? (
        <VendorDashboard
          authorizedRequest={authorizedRequest}
          onBack={() => {
            setCurrentPage("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      ) : currentPage === "orders" && accessToken ? (
        <MyOrders
          accessToken={accessToken}
          authorizedRequest={authorizedRequest}
          onContinueShopping={() => {
            setCurrentPage("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      ) : (
        <>
          <main>
            {/* HERO */}
            <section className="hero" id="home">
              <div className="hero-content">
                <div className="eyebrow">
                  <Leaf size={15} />
                  100% FRESH & NATURAL
                </div>

                <h1>
                  Good food.
                  <br />
                  Good mood.
                  <br />
                  <span>Delivered fresh.</span>
                </h1>

                <p>
                  Bring home the goodness of nature.
                  Shop fresh fruits, vegetables and everyday
                  essentials at your convenience.
                </p>

                <div className="hero-actions">
                  <a href="#products" className="primary-button">
                    Shop Now <ArrowRight size={18} />
                  </a>

                  <a href="#categories" className="secondary-button">
                    Explore Categories
                  </a>
                </div>

                <div className="hero-stats">
                  <div>
                    <strong>500+</strong>
                    <small>Fresh Products</small>
                  </div>

                  <div>
                    <strong>10k+</strong>
                    <small>Happy Customers</small>
                  </div>

                  <div>
                    <strong>30 min</strong>
                    <small>Quick Delivery</small>
                  </div>
                </div>
              </div>

              <div className="hero-visual">
                <div className="hero-circle">
                  <span className="hero-fruit">🥑</span>
                  <span className="fruit fruit-one">🍊</span>
                  <span className="fruit fruit-two">🍓</span>
                  <span className="fruit fruit-three">🥬</span>
                  <span className="fruit fruit-four">🍋</span>
                </div>

                <div className="floating-card">
                  <span>🌱</span>
                  <div>
                    <strong>100% Organic</strong>
                    <small>Fresh from farms</small>
                  </div>
                </div>

                <div className="floating-badge">
                  FRESH
                  <br />
                  DAILY
                </div>
              </div>
            </section>

            {accessToken && deals.length > 0 && (
              <section className="deals-strip section">
                <div className="section-heading">
                  <div>
                    <span className="section-label">MEMBER OFFERS</span>
                    <h2>
                      Fresh <span>Deals</span>
                    </h2>
                  </div>
                </div>

                <div className="deals-grid">
                  {deals.map((deal) => (
                    <div className="deal-chip" key={deal.id}>
                      <strong>{deal.name}</strong>
                      <span>₹{deal.price.toFixed(2)}</span>
                      {deal.mrp && deal.mrp > deal.price && (
                        <del>₹{deal.mrp.toFixed(2)}</del>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* FEATURES */}
            <section className="features" id="about">
              <div>
                <Truck />
                <span>
                  <strong>Free Delivery</strong>
                  <small>On orders above ₹499</small>
                </span>
              </div>

              <div>
                <Leaf />
                <span>
                  <strong>Fresh Products</strong>
                  <small>Direct from farms</small>
                </span>
              </div>

              <div>
                <ShieldCheck />
                <span>
                  <strong>Secure Payment</strong>
                  <small>100% safe checkout</small>
                </span>
              </div>

              <div>
                <Clock />
                <span>
                  <strong>Quick Delivery</strong>
                  <small>At your doorstep</small>
                </span>
              </div>
            </section>

            {/* CATEGORIES */}
            <section
              className="section categories-section"
              id="categories"
            >
              <div className="section-heading">
                <div>
                  <span className="section-label">
                    EXPLORE OUR STORE
                  </span>

                  <h2>
                    Shop by <span>Category</span>
                  </h2>
                </div>

                <button
                  className="category-view-all"
                  onClick={() => {
                    setSelectedCategory("All");
                    setCatalogPage(1);
                  }}
                >
                  View all <ArrowRight size={17} />
                </button>
              </div>

              <div className="category-grid">
                {categories.map((category) => (
                  <button
                    className={`category-card ${
                      selectedCategory === category.name
                        ? "selected-category"
                        : ""
                    }`}
                    key={category.name}
                    style={{ "--category-color": category.color }}
                    onClick={() => {
                      setSelectedCategory(category.name);
                      setCatalogPage(1);

                      document
                        .getElementById("products")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <span className="category-emoji">
                      {category.emoji}
                    </span>

                    <strong>{category.name}</strong>

                    <small>
                      Explore now <ArrowRight size={13} />
                    </small>
                  </button>
                ))}
              </div>
            </section>

            {/* PRODUCTS */}
            <section
              className="section products-section"
              id="products"
            >
              <div className="section-heading">
                <div>
                  <span className="section-label">
                    HANDPICKED FOR YOU
                  </span>

                  <h2>
                    Fresh <span>Arrivals</span>
                  </h2>

                  {selectedCategory !== "All" && (
                    <p className="filter-message">
                      Showing {selectedCategory}

                      <button onClick={handleClearFilters}>
                        Clear filter
                      </button>
                    </p>
                  )}
                </div>

                <div className="product-search">
                  <Search size={17} />

                  <input
                    type="text"
                    value={searchDraft}
                    onChange={(e) => setSearchDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setSearch(searchDraft);
                        setCatalogPage(1);
                      }
                    }}
                    placeholder="Search products and press Enter..."
                  />
                </div>
              </div>

              <div className="catalog-filters">
                <select
                  value={ordering}
                  onChange={(e) => {
                    setOrdering(e.target.value);
                    setCatalogPage(1);
                  }}
                  aria-label="Sort products"
                >
                  <option value="name">Name: A to Z</option>
                  <option value="-name">Name: Z to A</option>
                  <option value="price">Price: Low to High</option>
                  <option value="-price">Price: High to Low</option>
                </select>

                <select
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    setCatalogPage(1);
                  }}
                  aria-label="Filter by brand"
                >
                  <option value="">All brands on this page</option>
                  {Array.from(
                    new Set(products.map((p) => p.brand).filter(Boolean))
                  )
                    .sort()
                    .map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                </select>

                <select
                  value={minimumRating}
                  onChange={(e) => {
                    setMinimumRating(e.target.value);
                    setCatalogPage(1);
                  }}
                  aria-label="Minimum rating"
                >
                  <option value="">Any rating</option>
                  <option value="3">3★ and above</option>
                  <option value="4">4★ and above</option>
                  <option value="4.5">4.5★ and above</option>
                </select>

                <button
                  type="button"
                  onClick={handleClearFilters}
                  style={{
                    padding: "12px 20px",
                    border: "1px solid #247447",
                    borderRadius: "9px",
                    background: "#ffffff",
                    color: "#247447",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Clear Filters
                </button>
              </div>

              <div
                className={`product-grid ${
                  isCatalogFading ? "catalog-fading" : ""
                }`}
              >
                {loading && (
                  <p>Loading products from FreshCart...</p>
                )}

                {error && (
                  <p className="empty-products">
                    {error} Please check that Django is running.
                  </p>
                )}

                {!loading &&
                  !error &&
                  filteredProducts.map((product) => (
                    <article
                      className="product-card"
                      key={product.id}
                    >
                      <div
                        className="product-image"
                        style={{
                          "--product-color": product.color,
                        }}
                      >
                        <span className="product-tag">
                          {product.tag}
                        </span>

                        <img
                          className="product-photo"
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = fallbackImage;
                          }}
                        />
                      </div>

                      <div className="product-info">
                        <small>{product.category}</small>

                        <h3>{product.name}</h3>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            margin: "8px 0",
                            fontSize: "14px",
                          }}
                        >
                          <span style={{ color: "#e5a000" }}>
                            ★
                          </span>

                          <strong>
                            {product.averageRating.toFixed(1)}
                          </strong>

                          <span style={{ color: "#777" }}>
                            ({product.reviewCount} reviews)
                          </span>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedProduct(product);

                            window.scrollTo({
                              top: 0,
                              behavior: "smooth",
                            });
                          }}
                          style={{
                            border: "none",
                            background: "transparent",
                            color: "#247447",
                            cursor: "pointer",
                            padding: "5px 0",
                            fontWeight: 600,
                          }}
                        >
                          View Details & Reviews
                        </button>

                        <div className="product-bottom">
                          <div>
                            <strong>
                              ₹{product.price.toFixed(2)}
                            </strong>

                            {product.mrp &&
                              product.mrp > product.price && (
                                <del
                                  style={{
                                    color: "#89948d",
                                    marginLeft: 7,
                                    fontSize: 13,
                                  }}
                                >
                                  ₹{product.mrp.toFixed(2)}
                                </del>
                              )}

                            {product.unit && (
                              <small
                                style={{
                                  display: "block",
                                  color: "#7b887f",
                                  marginTop: 3,
                                }}
                              >
                                {product.unit}
                              </small>
                            )}
                          </div>

                          <button
                            className="add-button"
                            onClick={() => addToCart(product)}
                            disabled={addingProduct === product.id}
                          >
                            <Plus size={18} />

                            {addingProduct === product.id
                              ? "Adding..."
                              : "Add"}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}

                {!loading &&
                  !error &&
                  filteredProducts.length === 0 && (
                    <p className="empty-products">
                      No matching products found.
                      Try another search or category.
                    </p>
                  )}
              </div>

              {totalPages > 1 && (
                <div className="catalog-pagination">
                  <button
                    disabled={catalogPage <= 1 || loading || isCatalogFading}
                    onClick={() => changeCatalogPage(catalogPage - 1)}
                  >
                    Previous
                  </button>

                  <span>
                    Page {catalogPage} of {totalPages}
                  </span>

                  <button
                    disabled={
                      catalogPage >= totalPages ||
                      loading ||
                      isCatalogFading
                    }
                    onClick={() => changeCatalogPage(catalogPage + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </section>

            {/* PRODUCT REVIEWS */}
            {selectedProduct && (
              <section
                className="section"
                id="product-reviews"
                style={{ scrollMarginTop: "100px" }}
              >
                <div className="selected-product-detail">
                  <img
                    src={selectedProduct.image || fallbackImage}
                    alt={selectedProduct.name}
                  />

                  <div>
                    <span>{selectedProduct.category}</span>
                    <h2>{selectedProduct.name}</h2>

                    <p>
                      {selectedProduct.brand}{" "}
                      {selectedProduct.unit
                        ? `· ${selectedProduct.unit}`
                        : ""}
                    </p>

                    <strong>
                      ₹{selectedProduct.price.toFixed(2)}
                    </strong>

                    {selectedProduct.mrp &&
                      selectedProduct.mrp > selectedProduct.price && (
                        <del> ₹{selectedProduct.mrp.toFixed(2)}</del>
                      )}

                    <p>
                      {selectedProduct.availability || "In Stock"}
                    </p>
                  </div>
                </div>

                <ProductReviews
                  product={selectedProduct}
                  accessToken={accessToken}
                  authorizedRequest={authorizedRequest}
                  onClose={() => setSelectedProduct(null)}
                  onReviewChange={handleReviewChange}
                />
              </section>
            )}

            {/* OFFER */}
            <section className="offer-banner">
              <div>
                <span>LIMITED TIME OFFER</span>

                <h2>
                  Fresh deals.
                  <br />
                  Better savings.
                </h2>

                <p>
                  Get 20% off on your first order with FreshCart.
                </p>

                <a href="#products">
                  Shop the offer <ArrowRight size={17} />
                </a>
              </div>

              <div className="offer-emoji">🛍️</div>

              <div className="offer-discount">
                20%
                <small>OFF</small>
              </div>
            </section>
          </main>

          {/* FOOTER */}
          <footer className="footer">
            <a className="logo" href="#home">
              <span className="logo-icon">
                <Leaf size={23} />
              </span>
              Fresh<span>Cart.</span>
            </a>

            <p>Freshness delivered to your doorstep.</p>

            <small>
              © 2026 FreshCart. All rights reserved.
            </small>
          </footer>
        </>
      )}

      {/* LOGIN */}
      {showLogin && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "#f4f8f1",
            overflowY: "auto",
          }}
        >
          <button
            onClick={() => setShowLogin(false)}
            style={{
              position: "absolute",
              top: "20px",
              left: "20px",
              zIndex: 1001,
              padding: "10px 16px",
              border: "none",
              borderRadius: "8px",
              background: "#247447",
              color: "white",
              cursor: "pointer",
            }}
          >
            ← Back to Store
          </button>

          <Login
            onRegister={() => {
              setShowLogin(false);
              setShowRegister(true);
            }}
            onLogin={(token, profile) => {
              setAccessToken(token);
              setUserRole(profile.role || "customer");
              setShowLogin(false);

              setCartMessage(
                `Login successful! Welcome, ${profile.username}.`
              );
            }}
          />
        </div>
      )}

      {/* REGISTER */}
      {showRegister && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1100,
            background: "#f4f8f1",
            overflowY: "auto",
          }}
        >
          <button
            onClick={() => setShowRegister(false)}
            style={{
              position: "absolute",
              top: 20,
              left: 20,
              zIndex: 1101,
              padding: "10px 16px",
              border: 0,
              borderRadius: 8,
              background: "#247447",
              color: "white",
              cursor: "pointer",
            }}
          >
            ← Back to Store
          </button>

          <Register
            onRegistered={() => {
              setShowRegister(false);
              setShowLogin(true);
            }}
            onBackToLogin={() => {
              setShowRegister(false);
              setShowLogin(true);
            }}
          />
        </div>
      )}
    </div>
  );
}

export default App;
