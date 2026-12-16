(function () {
  const h = React.createElement;
  const { useState, useEffect } = React;

  function formatMoney(num) {
    return "₹" + Number(num || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
  }

  function renderStars(rating, size = 14) {
    const { StarIcon } = window.AMAZORA_ICONS;
    const rounded = Math.round(rating);
    return h(
      "span",
      { className: "stars-inline", "aria-label": `${rating} out of 5 stars` },
      [1, 2, 3, 4, 5].map((i) => h(StarIcon, { key: i, size, filled: i <= rounded }))
    );
  }

  /* ==================== PRODUCT DETAIL MODAL ==================== */
  function ProductDetailModal({
    product,
    initialColorIndex = 0,
    isWishlisted,
    onToggleWishlist,
    onAddToCart,
    onBuyNow,
    onAddReview,
    onClose
  }) {
    const { CloseIcon, HeartIcon, CheckCircleIcon, TruckIcon, ShieldIcon } = window.AMAZORA_ICONS;
    const [colorIdx, setColorIdx] = useState(initialColorIndex);
    const [qty, setQty] = useState(1);
    const [revAuthor, setRevAuthor] = useState("");
    const [revRating, setRevRating] = useState(5);
    const [revTitle, setRevTitle] = useState("");
    const [revBody, setRevBody] = useState("");

    useEffect(() => {
      setColorIdx(initialColorIndex);
      setQty(1);
    }, [product.id, initialColorIndex]);

    const activeColor = product.colors[colorIdx] || product.colors[0];
    const discountPct = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

    function handleReviewSubmit(e) {
      e.preventDefault();
      if (!revTitle.trim() || !revBody.trim()) return;
      onAddReview(product.id, {
        author: revAuthor.trim() || "Verified Hunter",
        rating: Number(revRating),
        date: "Dec 15, 2026",
        title: revTitle.trim(),
        body: revBody.trim()
      });
      setRevAuthor("");
      setRevTitle("");
      setRevBody("");
      setRevRating(5);
    }

    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card", onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, `${product.brand} • ${product.category}`),
          h(
            "button",
            { className: "icon-close-btn dark", onClick: onClose, "aria-label": "Close modal" },
            h(CloseIcon, { size: 18 })
          )
        ),
        h(
          "div",
          { className: "modal-body" },
          h(
            "div",
            { className: "pdp-grid" },
            h(
              "div",
              null,
              h(
                "div",
                { className: "pdp-gallery-main" },
                h(window.ProductArtwork, { type: product.artworkType, color: activeColor, size: 240 })
              ),
              h(
                "div",
                { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" } },
                product.colors.map((c, idx) =>
                  h(
                    "button",
                    {
                      key: c.name,
                      className: "btn-secondary",
                      onClick: () => setColorIdx(idx),
                      style: {
                        padding: "5px 11px",
                        fontSize: "0.76rem",
                        borderColor: idx === colorIdx ? "#6366f1" : "#e6e3ef",
                        background: idx === colorIdx ? "#eef2ff" : "#fff"
                      }
                    },
                    h("span", {
                      style: {
                        width: 12,
                        height: 12,
                        borderRadius: "999px",
                        background: c.hex,
                        display: "inline-block"
                      }
                    }),
                    c.name
                  )
                )
              ),
              h(
                "div",
                {
                  style: {
                    background: "#faf9fd",
                    border: "1px solid #efedf6",
                    borderRadius: "12px",
                    padding: "12px",
                    fontSize: "0.8rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "7px"
                  }
                },
                h("div", { style: { display: "flex", alignItems: "center", gap: "7px" } },
                  h(TruckIcon, { size: 16, color: "#059669" }),
                  h("span", null, "FREE Express delivery ", h("strong", null, product.deliveryText))
                ),
                h("div", { style: { display: "flex", alignItems: "center", gap: "7px" } },
                  h(CheckCircleIcon, { size: 16, color: "#059669" }),
                  h("span", { style: { color: "#059669", fontWeight: 700 } }, "In Stock — Dispatches today")
                ),
                h("div", { style: { display: "flex", alignItems: "center", gap: "7px" } },
                  h(ShieldIcon, { size: 16, color: "#4f46e5" }),
                  h("span", null, "30-day ShopHunt easy returns")
                )
              )
            ),

            h(
              "div",
              null,
              h("h3", { style: { margin: "0 0 8px", fontSize: "1.28rem", lineHeight: 1.28 } }, product.title),
              h(
                "div",
                { style: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" } },
                renderStars(product.rating, 15),
                h("strong", { style: { fontSize: "0.84rem" } }, product.rating.toFixed(1)),
                h("span", { style: { fontSize: "0.8rem", color: "#6b677e" } }, `(${product.reviewCount.toLocaleString()} reviews)`)
              ),
              h(
                "div",
                {
                  style: {
                    borderTop: "1px solid #efedf6",
                    borderBottom: "1px solid #efedf6",
                    padding: "12px 0",
                    marginBottom: "14px"
                  }
                },
                h(
                  "div",
                  { className: "price-block" },
                  h("span", { style: { fontSize: "1.78rem", fontWeight: 800 } }, formatMoney(product.price)),
                  product.originalPrice > product.price &&
                    h("span", { className: "price-original" }, formatMoney(product.originalPrice)),
                  discountPct > 0 && h("span", { className: "price-save" }, `Save ${discountPct}%`)
                ),
                product.prime &&
                  h("span", { className: "plus-badge", style: { marginTop: "4px" } }, "ShopHunt+ Express Eligible")
              ),
              h(
                "div",
                { style: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", flexWrap: "wrap" } },
                h(
                  "label",
                  { style: { fontSize: "0.84rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" } },
                  "Qty",
                  h(
                    "select",
                    {
                      className: "sort-select",
                      value: qty,
                      onChange: (e) => setQty(Number(e.target.value))
                    },
                    [1, 2, 3, 4, 5, 6, 7, 8].map((n) => h("option", { key: n, value: n }, n))
                  )
                ),
                h(
                  "button",
                  {
                    className: "btn-primary-cta",
                    style: { flex: 1, minWidth: "135px" },
                    onClick: () => onAddToCart(product, activeColor.name, qty)
                  },
                  "Add to Bag"
                ),
                h(
                  "button",
                  {
                    className: "btn-buy-now",
                    style: { flex: 1, minWidth: "135px" },
                    onClick: () => onBuyNow(product, activeColor.name, qty)
                  },
                  "Express Checkout"
                ),
                h(
                  "button",
                  {
                    className: `wishlist-icon-btn ${isWishlisted ? "saved" : ""}`,
                    style: { width: "38px", height: "38px" },
                    onClick: () => onToggleWishlist(product.id),
                    title: isWishlisted ? "Remove from Saved" : "Save item"
                  },
                  h(HeartIcon, { size: 18, filled: isWishlisted })
                )
              ),
              h("h4", { style: { margin: "12px 0 6px", fontSize: "0.94rem" } }, "Why we picked it"),
              h(
                "ul",
                { className: "pdp-highlights" },
                product.highlights.map((item, idx) => h("li", { key: idx }, item))
              ),
              h(
                "table",
                { className: "specs-table" },
                h(
                  "tbody",
                  null,
                  Object.entries(product.specs).map(([k, v]) =>
                    h("tr", { key: k }, h("th", null, k), h("td", null, v))
                  )
                )
              )
            )
          ),
          h(
            "div",
            { style: { marginTop: "20px", paddingTop: "16px", borderTop: "1px solid #efedf6" } },
            h("h4", { style: { margin: "0 0 12px", fontSize: "1rem" } }, `Community Reviews (${product.reviews.length})`),
            product.reviews.map((rev, idx) =>
              h(
                "div",
                { key: idx, className: "review-card" },
                h(
                  "div",
                  { style: { display: "flex", justifyContent: "space-between", marginBottom: "4px", fontSize: "0.8rem" } },
                  h("strong", null, rev.author),
                  h("span", { style: { color: "#6b677e" } }, rev.date)
                ),
                h(
                  "div",
                  { style: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" } },
                  renderStars(rev.rating, 13),
                  h("strong", { style: { fontSize: "0.86rem" } }, rev.title)
                ),
                h("p", { style: { margin: 0, fontSize: "0.84rem", color: "#373052" } }, rev.body)
              )
            ),
            h(
              "form",
              { className: "review-form", onSubmit: handleReviewSubmit },
              h("strong", { style: { fontSize: "0.88rem" } }, "Add your review"),
              h(
                "div",
                { className: "form-grid-2" },
                h("input", {
                  className: "form-input",
                  placeholder: "Your name (optional)",
                  value: revAuthor,
                  onChange: (e) => setRevAuthor(e.target.value)
                }),
                h(
                  "select",
                  {
                    className: "form-input",
                    value: revRating,
                    onChange: (e) => setRevRating(e.target.value)
                  },
                  [5, 4, 3, 2, 1].map((r) => h("option", { key: r, value: r }, `${r} Stars`))
                )
              ),
              h("input", {
                className: "form-input",
                placeholder: "Review headline",
                value: revTitle,
                required: true,
                onChange: (e) => setRevTitle(e.target.value)
              }),
              h("textarea", {
                className: "form-textarea",
                rows: 2,
                placeholder: "What stood out to you?",
                value: revBody,
                required: true,
                onChange: (e) => setRevBody(e.target.value)
              }),
              h("button", { type: "submit", className: "btn-secondary", style: { alignSelf: "flex-start" } }, "Post Review")
            )
          )
        )
      )
    );
  }

  /* ==================== SHOPPING BAG DRAWER ==================== */
  function CartDrawer({
    cart,
    productsMap,
    appliedPromo,
    isPrimeMember,
    onUpdateQty,
    onRemoveItem,
    onApplyPromo,
    onRemovePromo,
    onProceedCheckout,
    onClose
  }) {
    const { CloseIcon, CartIcon, TrashIcon, PlusIcon, MinusIcon, CheckCircleIcon } = window.AMAZORA_ICONS;
    const [promoInput, setPromoInput] = useState("");
    const [promoError, setPromoError] = useState("");

    const subtotal = cart.reduce((sum, item) => {
      const p = productsMap[item.productId];
      return p ? sum + p.price * item.qty : sum;
    }, 0);

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const freeShippingThreshold = 2999;
    const progress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
    const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);

    let discount = 0;
    if (appliedPromo && window.SHOPHUNT_DATA.PROMO_CODES[appliedPromo]) {
      const promo = window.SHOPHUNT_DATA.PROMO_CODES[appliedPromo];
      if (!promo.minSubtotal || subtotal >= promo.minSubtotal) {
        discount = promo.type === "percent" ? (subtotal * promo.value) / 100 : promo.value;
        discount = Math.min(discount, subtotal);
      }
    }

    const shipping = subtotal === 0 || isPrimeMember || subtotal >= freeShippingThreshold ? 0 : 199;
    const estimatedTax = Math.max(0, (subtotal - discount) * 0.18);
    const total = Math.max(0, subtotal - discount + shipping + estimatedTax);

    function handlePromoSubmit(e) {
      e.preventDefault();
      const code = promoInput.trim().toUpperCase();
      const promo = window.SHOPHUNT_DATA.PROMO_CODES[code];
      if (!promo) {
        setPromoError("Try HUNT10, WELCOME500, or VIP250");
        return;
      }
      if (promo.minSubtotal && subtotal < promo.minSubtotal) {
        setPromoError(`${code} requires subtotal over ${formatMoney(promo.minSubtotal)}`);
        return;
      }
      setPromoError("");
      onApplyPromo(code);
      setPromoInput("");
    }

    return h(
      "div",
      { className: "backdrop drawer-backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "aside",
        { className: "cart-drawer", onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "drawer-header" },
          h("h2", null, h(CartIcon, { size: 20 }), `Your Bag (${totalItems})`),
          h("button", { className: "icon-close-btn", onClick: onClose, "aria-label": "Close bag" }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "drawer-body" },
          cart.length > 0 &&
            h(
              "div",
              { className: "shipping-meter" },
              isPrimeMember || remainingForFree === 0
                ? h(
                    "div",
                    { style: { display: "flex", alignItems: "center", gap: "6px", color: "#059669", fontWeight: 700 } },
                    h(CheckCircleIcon, { size: 16 }),
                    isPrimeMember ? "ShopHunt+ FREE Next-Day Shipping unlocked!" : "You unlocked FREE Standard Shipping!"
                  )
                : h("div", null, "Add ", h("strong", null, formatMoney(remainingForFree)), " more for FREE shipping"),
              h("div", { className: "shipping-meter-bar" }, h("div", { className: "shipping-meter-fill", style: { width: `${isPrimeMember ? 100 : progress}%` } }))
            ),
          cart.length === 0
            ? h(
                "div",
                { style: { textAlign: "center", padding: "52px 16px" } },
                h(CartIcon, { size: 42, color: "#a5b4fc" }),
                h("h3", { style: { margin: "12px 0 6px" } }, "Your ShopHunt bag is empty"),
                h("p", { style: { color: "#6b677e", fontSize: "0.86rem", marginBottom: "18px" } }, "Explore today's curated drops to fill your bag."),
                h("button", { className: "btn-primary-cta", onClick: onClose }, "Discover Products")
              )
            : cart.map((item) => {
                const product = productsMap[item.productId];
                if (!product) return null;
                const colorObj = product.colors.find((c) => c.name === item.colorName) || product.colors[0];
                return h(
                  "div",
                  { key: `${item.productId}-${item.colorName}`, className: "cart-item-row" },
                  h(
                    "div",
                    { className: "cart-item-thumb" },
                    h(window.ProductArtwork, { type: product.artworkType, color: colorObj, size: 64 })
                  ),
                  h(
                    "div",
                    null,
                    h("p", { className: "cart-item-title" }, product.title),
                    h("div", { className: "cart-item-meta" }, `${item.colorName} • ${formatMoney(product.price)}`),
                    h(
                      "div",
                      { className: "cart-item-actions" },
                      h(
                        "div",
                        { className: "qty-stepper", style: { height: "30px", width: "102px" } },
                        h(
                          "button",
                          { onClick: () => onUpdateQty(item.productId, item.colorName, item.qty - 1), "aria-label": "Decrease quantity" },
                          h(MinusIcon, { size: 13 })
                        ),
                        h("span", null, item.qty),
                        h(
                          "button",
                          { onClick: () => onUpdateQty(item.productId, item.colorName, item.qty + 1), "aria-label": "Increase quantity" },
                          h(PlusIcon, { size: 13 })
                        )
                      ),
                      h(
                        "button",
                        {
                          className: "btn-secondary",
                          style: { padding: "4px 10px", fontSize: "0.75rem", color: "#e11d48" },
                          onClick: () => onRemoveItem(item.productId, item.colorName)
                        },
                        h(TrashIcon, { size: 13 }),
                        "Remove"
                      )
                    )
                  )
                );
              })
        ),
        cart.length > 0 &&
          h(
            "div",
            { className: "drawer-footer" },
            h(
              "form",
              { className: "promo-form", onSubmit: handlePromoSubmit },
              h("input", {
                placeholder: "Promo code (try HUNT10)",
                value: promoInput,
                onChange: (e) => setPromoInput(e.target.value)
              }),
              h("button", { type: "submit", className: "btn-secondary" }, "Apply")
            ),
            promoError && h("div", { style: { color: "#e11d48", fontSize: "0.76rem", marginBottom: "8px" } }, promoError),
            appliedPromo &&
              h(
                "div",
                {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    borderRadius: "999px",
                    padding: "5px 12px",
                    fontSize: "0.76rem",
                    marginBottom: "8px",
                    color: "#065f46"
                  }
                },
                h("span", null, `Promo active: ${appliedPromo}`),
                h(
                  "button",
                  {
                    type: "button",
                    onClick: onRemovePromo,
                    style: { background: "none", border: "none", color: "#065f46", fontWeight: 700 }
                  },
                  "Remove"
                )
              ),
            h("div", { className: "summary-line" }, h("span", null, "Subtotal"), h("span", null, formatMoney(subtotal))),
            discount > 0 &&
              h(
                "div",
                { className: "summary-line", style: { color: "#059669", fontWeight: 700 } },
                h("span", null, `Discount (${appliedPromo})`),
                h("span", null, `-${formatMoney(discount)}`)
              ),
            h("div", { className: "summary-line" }, h("span", null, "Shipping"), h("span", null, shipping === 0 ? "FREE" : formatMoney(shipping))),
            h("div", { className: "summary-line" }, h("span", null, "Estimated GST (18%)"), h("span", null, formatMoney(estimatedTax))),
            h("div", { className: "summary-line total" }, h("span", null, "Bag Total"), h("span", null, formatMoney(total))),
            h(
              "button",
              {
                className: "btn-buy-now",
                onClick: () => onProceedCheckout({ subtotal, discount, shipping, estimatedTax, total })
              },
              `Checkout (${totalItems} items)`
            )
          )
      )
    );
  }

  /* ==================== CHECKOUT MODAL ==================== */
  function CheckoutModal({
    cart,
    productsMap,
    totals,
    location,
    userProfile,
    onPlaceOrder,
    onViewOrders,
    onClose
  }) {
    const { CloseIcon, CheckCircleIcon, ShieldIcon } = window.AMAZORA_ICONS;
    const [step, setStep] = useState(1);
    const [fullName, setFullName] = useState(userProfile.name || "Alex Morgan");
    const [street, setStreet] = useState("42 Anna Salai, Teynampet");
    const [city, setCity] = useState(location.city);
    const [zip, setZip] = useState(location.zip);
    const [deliverySpeed, setDeliverySpeed] = useState("express");
    const [paymentMethod, setPaymentMethod] = useState("card");
    const [cardLast4, setCardLast4] = useState("4242");
    const [placedOrder, setPlacedOrder] = useState(null);

    const expressFee = deliverySpeed === "express" && !userProfile.isPrime ? 149 : 0;
    const finalTotal = totals.total + expressFee;

    function handleConfirmOrder() {
      const items = cart
        .filter((c) => productsMap[c.productId])
        .map((c) => {
          const p = productsMap[c.productId];
          return {
            productId: c.productId,
            title: p.title,
            price: p.price,
            qty: c.qty,
            colorName: c.colorName
          };
        });
      const order = onPlaceOrder({
        items,
        total: finalTotal,
        shippingTo: `${fullName}, ${street}, ${city}, Tamil Nadu, India - ${zip}`,
        deliverySpeed: deliverySpeed === "express" ? "ShopHunt+ Express (Tomorrow)" : "Standard (3-5 days)",
        paymentLabel:
          paymentMethod === "card"
            ? `Card ending in ${cardLast4}`
            : paymentMethod === "wallet"
            ? "UPI / ShopHunt Pay Wallet"
            : "Cash on Delivery"
      });
      setPlacedOrder(order);
      setStep(4);
    }

    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", style: { width: "min(620px, 100%)" }, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, step === 4 ? "Order Confirmed" : "ShopHunt Checkout"),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "modal-body" },
          step < 4 &&
            h(
              "div",
              { className: "checkout-steps" },
              [
                [1, "1. Shipping"],
                [2, "2. Payment"],
                [3, "3. Review"]
              ].map(([num, label]) =>
                h(
                  "div",
                  {
                    key: num,
                    className: `checkout-step-pill ${step === num ? "active" : step > num ? "done" : ""}`
                  },
                  label
                )
              )
            ),

          step === 1 &&
            h(
              "div",
              null,
              h("label", { className: "field-label" }, "Full Name"),
              h("input", { className: "form-input", style: { marginBottom: "10px" }, value: fullName, onChange: (e) => setFullName(e.target.value) }),
              h("label", { className: "field-label" }, "Street Address"),
              h("input", { className: "form-input", style: { marginBottom: "10px" }, value: street, onChange: (e) => setStreet(e.target.value) }),
              h(
                "div",
                { className: "form-grid-2", style: { marginBottom: "14px" } },
                h("div", null, h("label", { className: "field-label" }, "City (Tamil Nadu, India)"), h("input", { className: "form-input", value: city, onChange: (e) => setCity(e.target.value) })),
                h("div", null, h("label", { className: "field-label" }, "PIN Code"), h("input", { className: "form-input", value: zip, onChange: (e) => setZip(e.target.value) }))
              ),
              h("label", { className: "field-label" }, "Delivery Speed"),
              h(
                "label",
                { className: `radio-card ${deliverySpeed === "express" ? "selected" : ""}` },
                h("div", null, h("strong", null, "Tomorrow by 6 PM — ShopHunt+ Express"), h("div", { style: { fontSize: "0.76rem", color: "#6b677e" } }, userProfile.isPrime ? "FREE with ShopHunt+" : "₹149 Express Fee")),
                h("input", { type: "radio", checked: deliverySpeed === "express", onChange: () => setDeliverySpeed("express") })
              ),
              h(
                "label",
                { className: `radio-card ${deliverySpeed === "standard" ? "selected" : ""}` },
                h("div", null, h("strong", null, "Standard Delivery (3–5 business days)"), h("div", { style: { fontSize: "0.76rem", color: "#6b677e" } }, "FREE on orders ₹2,999+")),
                h("input", { type: "radio", checked: deliverySpeed === "standard", onChange: () => setDeliverySpeed("standard") })
              ),
              h("button", { className: "btn-primary-cta", onClick: () => setStep(2) }, "Continue to Payment")
            ),

          step === 2 &&
            h(
              "div",
              null,
              h(
                "label",
                { className: `radio-card ${paymentMethod === "card" ? "selected" : ""}` },
                h("div", null, h("strong", null, "Credit or Debit Card"), h("div", { style: { fontSize: "0.76rem", color: "#6b677e" } }, `Card ending in ${cardLast4}`)),
                h("input", { type: "radio", checked: paymentMethod === "card", onChange: () => setPaymentMethod("card") })
              ),
              paymentMethod === "card" &&
                h(
                  "div",
                  { style: { marginBottom: "12px", padding: "10px", background: "#faf9fd", borderRadius: "10px" } },
                  h("label", { className: "field-label" }, "Card Last 4 Digits (Demo)"),
                  h("input", {
                    className: "form-input",
                    maxLength: 4,
                    value: cardLast4,
                    onChange: (e) => setCardLast4(e.target.value.replace(/\D/g, ""))
                  })
                ),
              h(
                "label",
                { className: `radio-card ${paymentMethod === "wallet" ? "selected" : ""}` },
                h("div", null, h("strong", null, "UPI / ShopHunt Pay Wallet"), h("div", { style: { fontSize: "0.76rem", color: "#6b677e" } }, "Instant UPI & 1-tap balance")),
                h("input", { type: "radio", checked: paymentMethod === "wallet", onChange: () => setPaymentMethod("wallet") })
              ),
              h(
                "label",
                { className: `radio-card ${paymentMethod === "cod" ? "selected" : ""}` },
                h("div", null, h("strong", null, "Pay on Delivery"), h("div", { style: { fontSize: "0.76rem", color: "#6b677e" } }, "Contactless card or cash at door")),
                h("input", { type: "radio", checked: paymentMethod === "cod", onChange: () => setPaymentMethod("cod") })
              ),
              h(
                "div",
                { style: { display: "flex", gap: "10px", marginTop: "10px" } },
                h("button", { className: "btn-secondary", onClick: () => setStep(1) }, "Back"),
                h("button", { className: "btn-primary-cta", onClick: () => setStep(3) }, "Review Order")
              )
            ),

          step === 3 &&
            h(
              "div",
              null,
              h(
                "div",
                { style: { background: "#faf9fd", borderRadius: "12px", padding: "12px", marginBottom: "12px", fontSize: "0.84rem" } },
                h("div", { style: { marginBottom: "6px" } }, h("strong", null, "Ship to: "), `${fullName}, ${street}, ${city}, Tamil Nadu, India - ${zip}`),
                h("div", null, h("strong", null, "Speed: "), deliverySpeed === "express" ? "Tomorrow by 6 PM" : "3-5 Business Days")
              ),
              h(
                "div",
                { style: { maxHeight: "160px", overflowY: "auto", marginBottom: "12px", borderBottom: "1px solid #efedf6" } },
                cart.map((c) => {
                  const p = productsMap[c.productId];
                  if (!p) return null;
                  return h(
                    "div",
                    { key: `${c.productId}-${c.colorName}`, style: { display: "flex", justifyContent: "space-between", fontSize: "0.82rem", padding: "6px 0" } },
                    h("span", null, `${c.qty}x ${p.title.slice(0, 42)}... (${c.colorName})`),
                    h("strong", null, formatMoney(p.price * c.qty))
                  );
                })
              ),
              h("div", { className: "summary-line" }, h("span", null, "Bag + Tax + Shipping"), h("span", null, formatMoney(totals.total))),
              expressFee > 0 && h("div", { className: "summary-line" }, h("span", null, "Express Upgrade"), h("span", null, formatMoney(expressFee))),
              h("div", { className: "summary-line total" }, h("span", null, "Total Due"), h("span", { style: { color: "#e11d48" } }, formatMoney(finalTotal))),
              h(
                "div",
                { style: { display: "flex", alignItems: "center", gap: "6px", fontSize: "0.76rem", color: "#6b677e", marginBottom: "12px" } },
                h(ShieldIcon, { size: 15, color: "#059669" }),
                "Demo checkout — no real charge is made."
              ),
              h(
                "div",
                { style: { display: "flex", gap: "10px" } },
                h("button", { className: "btn-secondary", onClick: () => setStep(2) }, "Back"),
                h("button", { className: "btn-buy-now", onClick: handleConfirmOrder }, `Place Order • ${formatMoney(finalTotal)}`)
              )
            ),

          step === 4 &&
            placedOrder &&
            h(
              "div",
              { style: { textAlign: "center", padding: "14px 6px" } },
              h(CheckCircleIcon, { size: 52, color: "#059669" }),
              h("h3", { style: { margin: "12px 0 6px", color: "#059669" } }, "You're all set!"),
              h("p", { style: { fontSize: "0.88rem", color: "#373052", margin: "0 0 12px" } },
                "Order ", h("strong", null, placedOrder.id), " is confirmed and queued for dispatch."
              ),
              h(
                "div",
                { style: { background: "#faf9fd", borderRadius: "12px", padding: "12px", textAlign: "left", fontSize: "0.82rem", marginBottom: "16px" } },
                h("div", null, h("strong", null, "Destination: "), placedOrder.shippingTo),
                h("div", null, h("strong", null, "Shipping: "), placedOrder.deliverySpeed),
                h("div", null, h("strong", null, "Total Paid: "), formatMoney(placedOrder.total))
              ),
              h(
                "div",
                { style: { display: "flex", gap: "10px", justifyContent: "center" } },
                h("button", { className: "btn-secondary", onClick: onClose }, "Keep Hunting"),
                h("button", { className: "btn-primary-cta", style: { width: "auto" }, onClick: onViewOrders }, "Track Order")
              )
            )
        )
      )
    );
  }

  /* ==================== ORDERS MODAL ==================== */
  function OrdersModal({ orders, onClose }) {
    const { CloseIcon, PackageIcon } = window.AMAZORA_ICONS;
    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", style: { width: "min(680px, 100%)" }, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, h(PackageIcon, { size: 18 }), " Your Orders"),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "modal-body" },
          orders.length === 0
            ? h("p", { style: { color: "#6b677e", textAlign: "center", padding: "28px 0" } }, "No orders placed yet. Add items to your bag and try checkout!")
            : orders.map((order) =>
                h(
                  "div",
                  {
                    key: order.id,
                    style: {
                      border: "1px solid #e6e3ef",
                      borderRadius: "14px",
                      marginBottom: "14px",
                      overflow: "hidden"
                    }
                  },
                  h(
                    "div",
                    {
                      style: {
                        background: "#faf9fd",
                        padding: "10px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "8px",
                        fontSize: "0.78rem"
                      }
                    },
                    h("div", null, h("strong", null, "ORDER "), order.id, " • ", order.date),
                    h("div", null, h("strong", null, "TOTAL "), formatMoney(order.total))
                  ),
                  h(
                    "div",
                    { style: { padding: "12px 14px", fontSize: "0.84rem" } },
                    h("div", { style: { color: "#059669", fontWeight: 700, marginBottom: "6px" } }, `${order.status} • ${order.deliverySpeed}`),
                    order.items.map((it, idx) =>
                      h(
                        "div",
                        { key: idx, style: { display: "flex", justifyContent: "space-between", padding: "3px 0" } },
                        h("span", null, `${it.qty}x ${it.title.slice(0, 54)} (${it.colorName})`),
                        h("span", null, formatMoney(it.price * it.qty))
                      )
                    )
                  )
                )
              )
        )
      )
    );
  }

  /* ==================== SAVED / WISHLIST MODAL ==================== */
  function WishlistModal({ wishlistIds, productsMap, onMoveToCart, onRemoveWishlist, onOpenProduct, onClose }) {
    const { CloseIcon, HeartIcon } = window.AMAZORA_ICONS;
    const items = wishlistIds.map((id) => productsMap[id]).filter(Boolean);
    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", style: { width: "min(640px, 100%)" }, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, h(HeartIcon, { size: 18, filled: true }), ` Saved Finds (${items.length})`),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "modal-body" },
          items.length === 0
            ? h("p", { style: { color: "#6b677e", textAlign: "center", padding: "28px 0" } }, "Tap the heart icon on any product to save it here.")
            : items.map((p) =>
                h(
                  "div",
                  { key: p.id, className: "cart-item-row" },
                  h(
                    "div",
                    { className: "cart-item-thumb", style: { cursor: "pointer" }, onClick: () => { onClose(); onOpenProduct(p); } },
                    h(window.ProductArtwork, { type: p.artworkType, color: p.colors[0], size: 60 })
                  ),
                  h(
                    "div",
                    null,
                    h("p", { className: "cart-item-title", style: { cursor: "pointer" }, onClick: () => { onClose(); onOpenProduct(p); } }, p.title),
                    h("div", { style: { fontWeight: 800, marginBottom: "8px" } }, formatMoney(p.price)),
                    h(
                      "div",
                      { style: { display: "flex", gap: "8px" } },
                      h("button", { className: "btn-primary-cta", style: { width: "auto" }, onClick: () => onMoveToCart(p) }, "Add to Bag"),
                      h("button", { className: "btn-secondary", onClick: () => onRemoveWishlist(p.id) }, "Remove")
                    )
                  )
                )
              )
        )
      )
    );
  }

  /* ==================== LOCATION MODAL ==================== */
  function LocationModal({ currentLocation, onSelectLocation, onClose }) {
    const { CloseIcon, MapPinIcon } = window.AMAZORA_ICONS;
    const [customCity, setCustomCity] = useState(currentLocation.city);
    const [customZip, setCustomZip] = useState(currentLocation.zip);

    function handleSubmit(e) {
      e.preventDefault();
      if (!customCity.trim() || !customZip.trim()) return;
      onSelectLocation({ city: customCity.trim(), region: "TN", state: "Tamil Nadu", zip: customZip.trim(), country: "India" });
      onClose();
    }

    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, h(MapPinIcon, { size: 18 }), " Delivery Location"),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "modal-body" },
          h("p", { style: { fontSize: "0.84rem", color: "#6b677e", marginTop: 0 } }, "Select a Tamil Nadu city or enter your PIN code to estimate express dispatch times across India."),
          h(
            "div",
            { style: { display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" } },
            window.SHOPHUNT_DATA.DELIVERY_LOCATIONS.map((loc) =>
              h(
                "button",
                {
                  key: loc.zip,
                  className: "radio-card",
                  style: {
                    marginBottom: 0,
                    background: loc.zip === currentLocation.zip ? "#f5f3ff" : "#fff",
                    borderColor: loc.zip === currentLocation.zip ? "#6366f1" : "#e6e3ef"
                  },
                  onClick: () => { onSelectLocation(loc); onClose(); }
                },
                h("strong", null, `${loc.city}, ${loc.state || loc.region} ${loc.zip} (${loc.country})`),
                h("span", { style: { fontSize: "0.76rem", color: "#4f46e5", fontWeight: 700 } }, "Select")
              )
            )
          ),
          h(
            "form",
            { onSubmit: handleSubmit, style: { display: "flex", gap: "8px" } },
            h("input", { className: "form-input", placeholder: "City (Tamil Nadu)", value: customCity, onChange: (e) => setCustomCity(e.target.value) }),
            h("input", { className: "form-input", style: { maxWidth: "120px" }, placeholder: "PIN Code", value: customZip, onChange: (e) => setCustomZip(e.target.value) }),
            h("button", { type: "submit", className: "btn-primary-cta", style: { width: "auto" } }, "Apply")
          )
        )
      )
    );
  }

  /* ==================== ACCOUNT MODAL ==================== */
  function AccountModal({ userProfile, onSaveProfile, onClose }) {
    const { CloseIcon, UserIcon } = window.AMAZORA_ICONS;
    const [name, setName] = useState(userProfile.name);
    const [email, setEmail] = useState(userProfile.email);
    const [isPrime, setIsPrime] = useState(userProfile.isPrime);

    function handleSave(e) {
      e.preventDefault();
      onSaveProfile({ name: name.trim() || "Hunter", email: email.trim() || "alex@shophunt.co", isPrime });
      onClose();
    }

    return h(
      "div",
      { className: "backdrop", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "div",
        { className: "modal-card compact", onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "modal-header" },
          h("h2", null, h(UserIcon, { size: 18 }), " ShopHunt Profile & Membership"),
          h("button", { className: "icon-close-btn dark", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "form",
          { className: "modal-body", onSubmit: handleSave },
          h("label", { className: "field-label" }, "Display Name"),
          h("input", { className: "form-input", style: { marginBottom: "12px" }, value: name, onChange: (e) => setName(e.target.value) }),
          h("label", { className: "field-label" }, "Email"),
          h("input", { className: "form-input", style: { marginBottom: "14px" }, type: "email", value: email, onChange: (e) => setEmail(e.target.value) }),
          h(
            "label",
            { className: `radio-card ${isPrime ? "selected" : ""}` },
            h("div", null, h("strong", null, "ShopHunt+ Express Pass"), h("div", { style: { fontSize: "0.76rem", color: "#6b677e" } }, "Free next-day shipping & early flash drop access")),
            h("input", { type: "checkbox", checked: isPrime, onChange: (e) => setIsPrime(e.target.checked) })
          ),
          h("button", { type: "submit", className: "btn-primary-cta", style: { marginTop: "8px" } }, "Save Preferences")
        )
      )
    );
  }

  /* ==================== COLLECTIONS DRAWER ==================== */
  function DepartmentDrawer({ userProfile, selectedCategory, onSelectCategory, onOpenOrders, onOpenWishlist, onClose }) {
    const { CloseIcon, UserIcon, ChevronRightIcon } = window.AMAZORA_ICONS;
    return h(
      "div",
      { className: "backdrop drawer-backdrop left", onClick: onClose, role: "dialog", "aria-modal": "true" },
      h(
        "aside",
        { className: "sidebar-drawer", onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { className: "drawer-header" },
          h("h2", null, h(UserIcon, { size: 20 }), `Hi, ${userProfile.name}`),
          h("button", { className: "icon-close-btn", onClick: onClose }, h(CloseIcon, { size: 18 }))
        ),
        h(
          "div",
          { className: "drawer-body" },
          h("h4", { style: { margin: "4px 0 10px", fontSize: "0.95rem" } }, "Browse Collections"),
          window.SHOPHUNT_DATA.CATEGORIES.map((cat) =>
            h(
              "button",
              {
                key: cat,
                className: `filter-option-btn ${selectedCategory === cat ? "active" : ""}`,
                style: { width: "100%", padding: "10px", fontSize: "0.9rem" },
                onClick: () => { onSelectCategory(cat); onClose(); }
              },
              h("span", null, cat === "All" ? "All Drops" : cat),
              h(ChevronRightIcon, { size: 16 })
            )
          ),
          h("hr", { style: { border: "none", borderTop: "1px solid #efedf6", margin: "16px 0" } }),
          h("h4", { style: { margin: "0 0 10px", fontSize: "0.95rem" } }, "Your Activity"),
          h(
            "button",
            {
              className: "filter-option-btn",
              style: { width: "100%", padding: "10px" },
              onClick: () => { onClose(); onOpenOrders(); }
            },
            "Orders & Tracking",
            h(ChevronRightIcon, { size: 16 })
          ),
          h(
            "button",
            {
              className: "filter-option-btn",
              style: { width: "100%", padding: "10px" },
              onClick: () => { onClose(); onOpenWishlist(); }
            },
            "Saved Finds",
            h(ChevronRightIcon, { size: 16 })
          )
        )
      )
    );
  }

  window.SHOPHUNT_MODALS = {
    ProductDetailModal,
    CartDrawer,
    CheckoutModal,
    OrdersModal,
    WishlistModal,
    LocationModal,
    AccountModal,
    DepartmentDrawer,
    renderStars,
    formatMoney
  };
})();
