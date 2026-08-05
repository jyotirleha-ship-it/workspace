const shopModel = (() => {
  const products = [
    { id: 1, name: "Eco Water Bottle", price: 18.99 },
    { id: 2, name: "Wireless Headphones", price: 49.99 },
    { id: 3, name: "Travel Backpack", price: 79.5 },
    { id: 4, name: "Desk Lamp", price: 24.25 },
    { id: 5, name: "Fitness Tracker", price: 39.99 },
  ];

  const cart = new Map();

  const addToCart = (productId) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    const existing = cart.get(productId) || { ...product, quantity: 1 };
    existing.quantity += 1;
    cart.set(productId, existing);
  };

  const removeFromCart = (productId) => {
    cart.delete(productId);
  };

  const updateQuantity = (productId, quantity) => {
    const entry = cart.get(productId);
    if (!entry) return;
    if (quantity <= 0) {
      cart.delete(productId);
      return;
    }
    entry.quantity = quantity;
    cart.set(productId, entry);
  };

  const getProducts = () => products;
  const getCartItems = () => Array.from(cart.values());
  const getCartTotals = () => {
    const items = getCartItems();
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { itemCount, total };
  };

  return {
    addToCart,
    removeFromCart,
    updateQuantity,
    getProducts,
    getCartItems,
    getCartTotals,
  };
})();

const shopView = (() => {
  const selectors = {
    productList: document.getElementById("product-list"),
    cartItems: document.getElementById("cart-items"),
    cartSummary: document.getElementById("cart-summary"),
  };

  const formatCurrency = (value) => `$${value.toFixed(2)}`;

  const renderProducts = (products) => {
    selectors.productList.innerHTML = products
      .map(
        (product) => `
          <article class="product-card">
            <div class="product-info">
              <h3 class="product-name">${product.name}</h3>
              <p class="product-price">${formatCurrency(product.price)}</p>
            </div>
            <button class="button add-button" data-id="${product.id}">Add</button>
          </article>
        `
      )
      .join("");
  };

  const renderCart = (items, totals) => {
    if (items.length === 0) {
      selectors.cartItems.innerHTML = `
        <div class="empty-state">
          <p>Your cart is empty.</p>
          <p>Add products from the catalog to begin.</p>
        </div>
      `;
      selectors.cartSummary.innerHTML = "";
      return;
    }

    selectors.cartItems.innerHTML = items
      .map(
        (item) => `
          <article class="cart-item">
            <div>
              <p class="cart-item-name">${item.name}</p>
              <p class="cart-item-price">${formatCurrency(item.price)} each</p>
              <p class="cart-item-total">Subtotal: ${formatCurrency(item.price * item.quantity)}</p>
            </div>
            <div class="quantity-control">
              <button class="quantity-btn decrement" data-id="${item.id}">-</button>
              <input class="quantity-input" type="number" min="1" value="${item.quantity}" data-id="${item.id}" />
              <button class="quantity-btn increment" data-id="${item.id}">+</button>
            </div>
          </article>
        `
      )
      .join("");

    selectors.cartSummary.innerHTML = `
      <p>Items in cart: ${totals.itemCount}</p>
      <p class="total">Total: ${formatCurrency(totals.total)}</p>
    `;
  };

  const bindAddButtons = (handler) => {
    selectors.productList.addEventListener("click", (event) => {
      const button = event.target.closest(".add-button");
      if (!button) return;
      const id = Number(button.dataset.id);
      handler(id);
    });
  };

  const bindQuantityControls = (handlers) => {
    selectors.cartItems.addEventListener("click", (event) => {
      const decrement = event.target.closest(".decrement");
      const increment = event.target.closest(".increment");
      if (decrement) {
        handlers.changeQuantity(Number(decrement.dataset.id), -1);
      }
      if (increment) {
        handlers.changeQuantity(Number(increment.dataset.id), 1);
      }
    });

    selectors.cartItems.addEventListener("change", (event) => {
      const input = event.target.closest(".quantity-input");
      if (!input) return;
      const id = Number(input.dataset.id);
      const count = Number(input.value);
      handlers.setQuantity(id, count);
    });
  };

  return {
    renderProducts,
    renderCart,
    bindAddButtons,
    bindQuantityControls,
  };
})();

const shopController = ((model, view) => {
  const init = () => {
    view.renderProducts(model.getProducts());
    view.renderCart(model.getCartItems(), model.getCartTotals());

    view.bindAddButtons((productId) => {
      model.addToCart(productId);
      view.renderCart(model.getCartItems(), model.getCartTotals());
    });

    view.bindQuantityControls({
      changeQuantity: (productId, delta) => {
        const item = model.getCartItems().find((entry) => entry.id === productId);
        const nextQuantity = item ? item.quantity + delta : 1;
        model.updateQuantity(productId, nextQuantity);
        view.renderCart(model.getCartItems(), model.getCartTotals());
      },
      setQuantity: (productId, count) => {
        model.updateQuantity(productId, count);
        view.renderCart(model.getCartItems(), model.getCartTotals());
      },
    });
  };

  return { init };
})(shopModel, shopView);

shopController.init();
