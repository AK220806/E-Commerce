(function () {
  const h = React.createElement;
  const { useState, useEffect, useMemo } = React;

  function loadStored(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function App() {
    const {
      Header,
      HeroCarousel,
      BentoDiscovery,
      DealsStrip,
      FilterSidebar,
      ProductCard,
      RecentlyViewedStrip,
      Footer
    } = window.SHOPHUNT_COMPONENTS;

    const {
      ProductDetailModal,
      CartDrawer,
      CheckoutModal,
      OrdersModal,
      WishlistModal,
      LocationModal,
      AccountModal,
      DepartmentDrawer
    } = window.SHOPHUNT_MODALS;

    const { FilterIcon, CloseIcon, CheckCircleIcon } = window.AMAZORA_ICONS;

    const [products, setProducts] = useState(() => window.SHOPHUNT_DATA.PRODUCTS);

    const [cart, setCart] = useState(() => loadStored("shophunt_bag", []));
    const [wishlistIds, setWishlistIds] = useState(() => loadStored("shophunt_saved", ["p1", "p7"]));
    const [orders, setOrders] = useState(() => loadStored("shophunt_orders", []));
    const [recentIds, setRecentIds] = useState(() => loadStored("shophunt_recent", []));
    const [location, setLocation] = useState(() =>
      loadStored("shophunt_location_in", window.SHOPHUNT_DATA.DELIVERY_LOCATIONS[0])
    );
    const [userProfile, setUserProfile] = useState(() =>
      loadStored("shophunt_profile", { name: "Alex Morgan", email: "alex@shophunt.co", isPrime: true })
    );
    const [appliedPromo, setAppliedPromo] = useState(() => loadStored("shophunt_promo", ""));

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [priceRange, setPriceRange] = useState("all");
    const [minRating, setMinRating] = useState(0);
    const [primeOnly, setPrimeOnly] = useState(false);
    const [dealsOnly, setDealsOnly] = useState(false);
    const [sortBy, setSortBy] = useState("featured");
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    const [activeProductModal, setActiveProductModal] = useState(null);
    const [cartOpen, setCartOpen] = useState(false);
    const [checkoutTotals, setCheckoutTotals] = useState(null);
    const [ordersOpen, setOrdersOpen] = useState(false);
    const [wishlistOpen, setWishlistOpen] = useState(false);
    const [locationOpen, setLocationOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [deptDrawerOpen, setDeptDrawerOpen] = useState(false);
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
      try {
        localStorage.setItem("shophunt_bag", JSON.stringify(cart));
        localStorage.setItem("shophunt_saved", JSON.stringify(wishlistIds));
        localStorage.setItem("shophunt_orders", JSON.stringify(orders));
        localStorage.setItem("shophunt_recent", JSON.stringify(recentIds));
        localStorage.setItem("shophunt_location_in", JSON.stringify(location));
        localStorage.setItem("shophunt_profile", JSON.stringify(userProfile));
        localStorage.setItem("shophunt_promo", JSON.stringify(appliedPromo));
      } catch (e) {
        // Ignore storage quota errors
      }
    }, [cart, wishlistIds, orders, recentIds, location, userProfile, appliedPromo]);

    useEffect(() => {
      function onKeyDown(e) {
        if (e.key !== "Escape") return;
        if (checkoutTotals) setCheckoutTotals(null);
        else if (activeProductModal) setActiveProductModal(null);
        else if (cartOpen) setCartOpen(false);
        else if (ordersOpen) setOrdersOpen(false);
        else if (wishlistOpen) setWishlistOpen(false);
        else if (locationOpen) setLocationOpen(false);
        else if (accountOpen) setAccountOpen(false);
        else if (deptDrawerOpen) setDeptDrawerOpen(false);
      }
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, [checkoutTotals, activeProductModal, cartOpen, ordersOpen, wishlistOpen, locationOpen, accountOpen, deptDrawerOpen]);

    function pushToast(message) {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-2), { id, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    }

    const productsMap = useMemo(() => {
      const map = {};
      products.forEach((p) => {
        map[p.id] = p;
      });
      return map;
    }, [products]);

    const filteredProducts = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      const list = products.filter((p) => {
        if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
        if (q) {
          const hay = `${p.title} ${p.brand} ${p.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (priceRange === "under4000" && p.price >= 4000) return false;
        if (priceRange === "under6000" && p.price >= 6000) return false;
        if (priceRange === "4000to12000" && (p.price < 4000 || p.price > 12000)) return false;
        if (priceRange === "12000to25000" && (p.price < 12000 || p.price > 25000)) return false;
        if (priceRange === "25000plus" && p.price < 25000) return false;
        if (minRating > 0 && p.rating < minRating) return false;
        if (primeOnly && !p.prime) return false;
        if (dealsOnly && p.dealClaimed === null) return false;
        return true;
      });

      const sorted = [...list];
      if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
      else if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
      else if (sortBy === "rating") sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      else if (sortBy === "discount") {
        sorted.sort(
          (a, b) =>
            (b.originalPrice - b.price) / b.originalPrice - (a.originalPrice - a.price) / a.originalPrice
        );
      }
      return sorted;
    }, [products, searchQuery, selectedCategory, priceRange, minRating, primeOnly, dealsOnly, sortBy]);

    function resetAllFilters() {
      setSearchQuery("");
      setSelectedCategory("All");
      setPriceRange("all");
      setMinRating(0);
      setPrimeOnly(false);
      setDealsOnly(false);
      setSortBy("featured");
    }

    function openProduct(product, colorIndex = 0) {
      setActiveProductModal({ productId: product.id, colorIndex });
      setRecentIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8));
    }

    function addToCart(product, colorName, qty = 1) {
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id && i.colorName === colorName);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: next[idx].qty + qty };
          return next;
        }
        return [...prev, { productId: product.id, colorName, qty }];
      });
      pushToast(`Added "${product.brand}" to your bag`);
    }

    function updateCartQty(productId, colorName, newQty) {
      if (newQty <= 0) {
        removeCartItem(productId, colorName);
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.colorName === colorName ? { ...i, qty: newQty } : i
        )
      );
    }

    function removeCartItem(productId, colorName) {
      setCart((prev) => prev.filter((i) => !(i.productId === productId && i.colorName === colorName)));
    }

    function getCartQtyForColor(productId, colorName) {
      const found = cart.find((i) => i.productId === productId && i.colorName === colorName);
      return found ? found.qty : 0;
    }

    function buyNow(product, colorName, qty = 1) {
      addToCart(product, colorName, qty);
      setActiveProductModal(null);
      const existingSubtotal = cart.reduce((s, item) => {
        const p = productsMap[item.productId];
        return p ? s + p.price * item.qty : s;
      }, 0);
      const subtotal = existingSubtotal + product.price * qty;
      const shipping = userProfile.isPrime || subtotal >= 2999 ? 0 : 199;
      const estimatedTax = subtotal * 0.18;
      setCheckoutTotals({
        subtotal,
        discount: 0,
        shipping,
        estimatedTax,
        total: subtotal + shipping + estimatedTax
      });
    }

    function toggleWishlist(productId) {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        pushToast(exists ? "Removed from Saved Finds" : "Saved to your finds");
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    }

    function addReview(productId, reviewObj) {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const nextCount = p.reviewCount + 1;
          const nextRating = Number(((p.rating * p.reviewCount + reviewObj.rating) / nextCount).toFixed(1));
          return {
            ...p,
            reviewCount: nextCount,
            rating: nextRating,
            reviews: [reviewObj, ...p.reviews]
          };
        })
      );
      pushToast("Thanks! Your review is live.");
    }

    function placeOrder(orderDetails) {
      const newOrder = {
        id: "SH-" + Math.floor(100000 + Math.random() * 900000),
        date: "Dec 15, 2026",
        status: "Confirmed • Preparing Dispatch",
        ...orderDetails
      };
      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      setAppliedPromo("");
      return newOrder;
    }

    function jumpToCatalogCategory(cat) {
      setSelectedCategory(cat);
      const el = document.getElementById("catalog-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }

    const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

    const activeChips = [];
    if (selectedCategory !== "All") {
      activeChips.push({ label: `Collection: ${selectedCategory}`, clear: () => setSelectedCategory("All") });
    }
    if (searchQuery.trim()) {
      activeChips.push({ label: `Search: "${searchQuery.trim()}"`, clear: () => setSearchQuery("") });
    }
    if (priceRange !== "all") {
      const labels = {
        under4000: "Under ₹4,000",
        under6000: "Under ₹6,000",
        "4000to12000": "₹4,000 – ₹12,000",
        "12000to25000": "₹12,000 – ₹25,000",
        "25000plus": "₹25,000+"
      };
      activeChips.push({ label: `Budget: ${labels[priceRange]}`, clear: () => setPriceRange("all") });
    }
    if (minRating > 0) {
      activeChips.push({ label: `${minRating}★ & Up`, clear: () => setMinRating(0) });
    }
    if (primeOnly) {
      activeChips.push({ label: "ShopHunt+ Express", clear: () => setPrimeOnly(false) });
    }
    if (dealsOnly) {
      activeChips.push({ label: "Flash Drops", clear: () => setDealsOnly(false) });
    }

    return h(
      "div",
      null,
      h(Header, {
        searchQuery,
        searchCategory: selectedCategory,
        onSearchQueryChange: setSearchQuery,
        onSearchCategoryChange: setSelectedCategory,
        allProducts: products,
        location,
        userProfile,
        cartCount,
        wishlistCount: wishlistIds.length,
        ordersCount: orders.length,
        onOpenLocation: () => setLocationOpen(true),
        onOpenAccount: () => setAccountOpen(true),
        onOpenOrders: () => setOrdersOpen(true),
        onOpenWishlist: () => setWishlistOpen(true),
        onOpenCart: () => setCartOpen(true),
        onOpenProduct: openProduct,
        onResetHome: () => {
          resetAllFilters();
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
        onOpenDepartments: () => setDeptDrawerOpen(true)
      }),

      h(
        "main",
        { className: "page-container" },
        h(HeroCarousel, {
          productsMap,
          onFilterCategory: jumpToCatalogCategory,
          onOpenProduct: openProduct,
          onJumpDeals: () => {
            const el = document.getElementById("deals-section");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }
        }),

        h(BentoDiscovery, {
          productsMap,
          userProfile,
          onOpenProduct: openProduct,
          onFilterCategory: jumpToCatalogCategory,
          onFilterUnder75: () => {
            setSelectedCategory("All");
            setPriceRange("under6000");
            const el = document.getElementById("catalog-section");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          },
          onOpenAccount: () => setAccountOpen(true)
        }),

        h(DealsStrip, {
          products,
          onOpenProduct: openProduct,
          onAddToCart: addToCart
        }),

        h(
          "section",
          { id: "catalog-section", className: "catalog-layout" },
          h(FilterSidebar, {
            allProducts: products,
            selectedCategory,
            priceRange,
            minRating,
            primeOnly,
            dealsOnly,
            mobileOpen: mobileFilterOpen,
            onSelectCategory: setSelectedCategory,
            onSelectPriceRange: setPriceRange,
            onSelectMinRating: setMinRating,
            onTogglePrimeOnly: () => setPrimeOnly((v) => !v),
            onToggleDealsOnly: () => setDealsOnly((v) => !v),
            onResetAll: resetAllFilters
          }),

          h(
            "div",
            { className: "catalog-main" },
            h(
              "div",
              { className: "results-toolbar" },
              h(
                "div",
                { className: "results-summary" },
                "Showing ",
                h("strong", null, filteredProducts.length),
                ` of ${products.length} curated finds`,
                selectedCategory !== "All" && h("span", null, " in ", h("strong", null, selectedCategory))
              ),
              h(
                "div",
                { className: "toolbar-controls" },
                h(
                  "button",
                  {
                    className: "mobile-filter-btn",
                    onClick: () => setMobileFilterOpen((v) => !v)
                  },
                  h(FilterIcon, { size: 14 }),
                  mobileFilterOpen ? "Hide Filters" : "Filters"
                ),
                h(
                  "select",
                  {
                    className: "sort-select",
                    "aria-label": "Sort products",
                    value: sortBy,
                    onChange: (e) => setSortBy(e.target.value)
                  },
                  h("option", { value: "featured" }, "Sort: Featured"),
                  h("option", { value: "price-asc" }, "Price: Low to High"),
                  h("option", { value: "price-desc" }, "Price: High to Low"),
                  h("option", { value: "rating" }, "Highest Rated"),
                  h("option", { value: "discount" }, "Biggest Savings")
                )
              )
            ),

            activeChips.length > 0 &&
              h(
                "div",
                { className: "active-chips" },
                activeChips.map((chip) =>
                  h(
                    "span",
                    { key: chip.label, className: "filter-chip" },
                    chip.label,
                    h("button", { onClick: chip.clear, "aria-label": `Remove ${chip.label}` }, h(CloseIcon, { size: 13 }))
                  )
                ),
                h(
                  "button",
                  { className: "filter-reset-btn", onClick: resetAllFilters },
                  "Clear all"
                )
              ),

            filteredProducts.length === 0
              ? h(
                  "div",
                  { className: "empty-state" },
                  h("h3", null, "No matching finds"),
                  h("p", null, "Try clearing filters or searching another keyword."),
                  h("button", { className: "btn-primary-cta", style: { width: "auto" }, onClick: resetAllFilters }, "Reset Filters")
                )
              : h(
                  "div",
                  { className: "product-grid" },
                  filteredProducts.map((product) =>
                    h(ProductCard, {
                      key: product.id,
                      product,
                      cartQtyForColor: getCartQtyForColor,
                      isWishlisted: wishlistIds.includes(product.id),
                      onToggleWishlist: toggleWishlist,
                      onOpenProduct: openProduct,
                      onAddToCart: addToCart,
                      onUpdateQty: updateCartQty
                    })
                  )
                )
          )
        ),

        h(RecentlyViewedStrip, {
          recentIds,
          productsMap,
          onOpenProduct: openProduct
        })
      ),

      h(Footer, {
        onFilterCategory: jumpToCatalogCategory,
        onOpenCart: () => setCartOpen(true),
        onOpenOrders: () => setOrdersOpen(true),
        onOpenAccount: () => setAccountOpen(true)
      }),

      activeProductModal &&
        productsMap[activeProductModal.productId] &&
        h(ProductDetailModal, {
          product: productsMap[activeProductModal.productId],
          initialColorIndex: activeProductModal.colorIndex,
          isWishlisted: wishlistIds.includes(activeProductModal.productId),
          onToggleWishlist: toggleWishlist,
          onAddToCart: (p, colorName, qty) => {
            addToCart(p, colorName, qty);
            setActiveProductModal(null);
          },
          onBuyNow: buyNow,
          onAddReview: addReview,
          onClose: () => setActiveProductModal(null)
        }),

      cartOpen &&
        h(CartDrawer, {
          cart,
          productsMap,
          appliedPromo,
          isPrimeMember: userProfile.isPrime,
          onUpdateQty: updateCartQty,
          onRemoveItem: removeCartItem,
          onApplyPromo: (code) => {
            setAppliedPromo(code);
            pushToast(`Promo ${code} applied!`);
          },
          onRemovePromo: () => setAppliedPromo(""),
          onProceedCheckout: (totals) => {
            setCartOpen(false);
            setCheckoutTotals(totals);
          },
          onClose: () => setCartOpen(false)
        }),

      checkoutTotals &&
        h(CheckoutModal, {
          cart,
          productsMap,
          totals: checkoutTotals,
          location,
          userProfile,
          onPlaceOrder: placeOrder,
          onViewOrders: () => {
            setCheckoutTotals(null);
            setOrdersOpen(true);
          },
          onClose: () => setCheckoutTotals(null)
        }),

      ordersOpen &&
        h(OrdersModal, {
          orders,
          onClose: () => setOrdersOpen(false)
        }),

      wishlistOpen &&
        h(WishlistModal, {
          wishlistIds,
          productsMap,
          onMoveToCart: (p) => addToCart(p, p.colors[0].name, 1),
          onRemoveWishlist: toggleWishlist,
          onOpenProduct: openProduct,
          onClose: () => setWishlistOpen(false)
        }),

      locationOpen &&
        h(LocationModal, {
          currentLocation: location,
          onSelectLocation: (loc) => {
            setLocation(loc);
            pushToast(`Shipping updated to ${loc.city} ${loc.zip}`);
          },
          onClose: () => setLocationOpen(false)
        }),

      accountOpen &&
        h(AccountModal, {
          userProfile,
          onSaveProfile: (next) => {
            setUserProfile(next);
            pushToast("Profile preferences saved");
          },
          onClose: () => setAccountOpen(false)
        }),

      deptDrawerOpen &&
        h(DepartmentDrawer, {
          userProfile,
          selectedCategory,
          onSelectCategory: jumpToCatalogCategory,
          onOpenOrders: () => setOrdersOpen(true),
          onOpenWishlist: () => setWishlistOpen(true),
          onClose: () => setDeptDrawerOpen(false)
        }),

      toasts.length > 0 &&
        h(
          "div",
          { className: "toast-stack", role: "status", "aria-live": "polite" },
          toasts.map((t) =>
            h("div", { key: t.id, className: "toast-pill" }, h(CheckCircleIcon, { size: 16, color: "#fb7185" }), t.message)
          )
        )
    );
  }

  const rootEl = document.getElementById("root");
  if (ReactDOM.createRoot) {
    ReactDOM.createRoot(rootEl).render(h(App));
  } else {
    ReactDOM.render(h(App), rootEl);
  }
})();
