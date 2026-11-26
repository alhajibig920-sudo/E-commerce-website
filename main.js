(function(){
  // ---------- 1. MOCK API (simulated fetch) ----------
    const MOCK_PRODUCTS = [
    { id: 1, title: 'Wireless Headphones', price: 89.99, category: 'electronics', image: 'image/headphone.jpg' },
    { id: 2, title: 'Smart Watch', price: 199.99, category: 'electronics', image: 'image/smartwatch.jpg' },
    { id: 3, title: 'Premium Backpack', price: 59.99, category: 'accessories', image: 'image/backpack.jpg' },
    { id: 4, title: 'Cotton T-Shirt', price: 24.99, category: 'clothing', image: 'image/tshirt.jpg' },
    { id: 5, title: 'Ceramic Mug Set', price: 32.50, category: 'home', image: 'image/mug.jpg' },
    { id: 6, title: 'Desk Lamp', price: 45.99, category: 'home', image: 'image/lamp.jpg' },
    { id: 7, title: 'Sunglasses', price: 79.99, category: 'accessories', image: 'image/sunglasses.jpg' },
    { id: 8, title: 'Yoga Mat', price: 39.99, category: 'clothing', image: 'image/yogamat.jpg' },
    { id: 9, title: 'Bluetooth Speaker', price: 129.99, category: 'electronics', image: 'image/speaker.jpg' },
    { id: 10, title: 'Leather Wallet', price: 34.99, category: 'accessories', image: 'image/wallet.jpg' },
    { id: 11, title: 'Scented Candle', price: 18.99, category: 'home', image: 'image/candle.jpg' },
    { id: 12, title: 'Running Shoes', price: 109.99, category: 'clothing', image: 'image/shoes.jpg' },
    { id: 13, title: 'Iphone 17', price: 1199.00, category: 'electronics', image: 'image/iphone 17.jpg' },
    { id: 14, title: 'JEAN', price: 30.99, category: 'clothing', image: 'image/jean.jpg' },
    { id: 15, title: 'Phone Cover', price: 10.99, category: 'accessories', image: 'image/phone cover.jpg' },
  ];

  // Simulate API fetch with small delay
  function fetchProductsFromAPI() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([...MOCK_PRODUCTS]);
      }, 400); // simulate network latency
    });
  }

  // ---------- 2. STATE ----------
  let products = [];                // fetched products
  let cart = [];                   // array of { id, title, price, image, quantity }
  let activeCategory = 'all';

  // DOM elements
  const productsGrid = document.getElementById('productsGrid');
  const filterButtons = document.getElementById('filterButtons');
  const cartToggleBtn = document.getElementById('cartToggleBtn');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartDrawer = document.getElementById('cartDrawer');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartCountSpan = document.getElementById('cartCount');
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const cartTotalSpan = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const toastMessage = document.getElementById('toastMessage');

  // ---------- 3. LOCAL STORAGE INTEGRATION ----------
  function loadCartFromStorage() {
    const stored = localStorage.getItem('BigAlhaji_Mart');
    if (stored) {
      try {
        cart = JSON.parse(stored);
        // ensure quantity is number and image exists
        cart = cart.map(item => ({ 
          ...item, 
          quantity: Number(item.quantity) || 1,
          image: item.image || 'image/placeholder.jpg' // fallback 
        }));
      } catch (e) {
        cart = [];
      }
    } else {
      cart = [];
    }
    updateCartUI();
  }

  function saveCartToStorage() {
    localStorage.setItem('BigAlhaji_Mart', JSON.stringify(cart));
  }

  // ---------- 4. HELPER: show toast ----------
  let toastTimer;
  function showToast(msg) {
    toastMessage.textContent = msg;
    toastMessage.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMessage.classList.remove('show');
    }, 2000);
  }

  // ---------- 5. RENDER PRODUCTS (filtered) ----------
  function renderProducts() {
    if (!products.length) {
      productsGrid.innerHTML = `<div class="loading-state"><i class="fas fa-spinner"></i> Loading products from API...</div>`;
      return;
    }

    const filtered = activeCategory === 'all'
      ? products
      : products.filter(p => p.category === activeCategory);

    if (filtered.length === 0) {
      productsGrid.innerHTML = `<div class="loading-state"><i class="fas fa-box-open"></i> No products in this category.</div>`;
      return;
    }

    productsGrid.innerHTML = filtered.map(product => `
      <div class="product-card" data-product-id="${product.id}">
        <div class="product-img">
          <img src="${product.image}" alt="${product.title}" onerror="this.src='image/placeholder.jpg'; this.onerror=null;">
        </div>
        <div class="product-title">${product.title}</div>
        <div class="product-category">${product.category}</div>
        <div class="product-price">$${product.price.toFixed(2)} <span>USD</span></div>
        <button class="add-to-cart-btn" data-id="${product.id}" data-title="${product.title}" data-price="${product.price}" data-image="${product.image}">
          <i class="fas fa-plus-circle"></i> Add to cart
        </button>
      </div>
    `).join('');

    // Attach event listeners to Add-to-cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = Number(btn.dataset.id);
        const title = btn.dataset.title;
        const price = Number(btn.dataset.price);
        const image = btn.dataset.image;
        addToCart(id, title, price, image);
      });
    });
  }

  // ---------- 6. CART OPERATIONS ----------
  function addToCart(id, title, price, image) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ id, title, price, image, quantity: 1 });
    }
    saveCartToStorage();
    updateCartUI();
    showToast(`✨ ${title} added to cart`);
  }

  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCartToStorage();
    updateCartUI();
    showToast('Item removed');
  }

  function updateQuantity(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      removeFromCart(id);
      return;
    }
    item.quantity = newQty;
    saveCartToStorage();
    updateCartUI();
  }

  // ---------- 7. RENDER CART UI + COUNT + TOTAL ----------
  function updateCartUI() {
    // update cart count (total items)
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountSpan.textContent = totalItems;

    // render cart items inside drawer
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `<div class="empty-cart-message">Your cart is empty</div>`;
    } else {
      cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-cart-id="${item.id}">
          <div class="cart-item-img">
            <img src="${item.image}" alt="${item.title}" onerror="this.src='image/placeholder.jpg'; this.onerror=null;">
          </div>
          <div class="cart-item-info">
            <div class="cart-item-title">${item.title}</div>
            <div class="cart-item-price">$${item.price.toFixed(2)}</div>
            <div class="cart-item-actions">
              <button class="qty-btn decrease-qty" data-id="${item.id}">−</button>
              <span class="qty-value">${item.quantity}</span>
              <button class="qty-btn increase-qty" data-id="${item.id}">+</button>
              <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash-alt"></i></button>
            </div>
          </div>
        </div>
      `).join('');

      // attach listeners inside cart
      document.querySelectorAll('.decrease-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = Number(btn.dataset.id);
          updateQuantity(id, -1);
        });
      });
      document.querySelectorAll('.increase-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = Number(btn.dataset.id);
          updateQuantity(id, 1);
        });
      });
      document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = Number(btn.dataset.id);
          removeFromCart(id);
        });
      });
    }

    // total price
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalSpan.textContent = `$${total.toFixed(2)}`;
  }

  // ---------- 8. OPEN/CLOSE CART DRAWER ----------
  function openCart() {
    cartOverlay.classList.add('open');
    cartDrawer.classList.add('open');
  }

  function closeCart() {
    cartOverlay.classList.remove('open');
    cartDrawer.classList.remove('open');
  }

  // ---------- 9. FILTER HANDLING ----------
  function setActiveCategory(category) {
    activeCategory = category;
    // update button styles
    document.querySelectorAll('.filter-btn').forEach(btn => {
      if (btn.dataset.category === category) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    renderProducts();
  }

  // ---------- 10. CHECKOUT (simulated) ----------
  function handleCheckout() {
    if (cart.length === 0) {
      showToast('Your cart is empty');
      return;
    }
    // simulate order success and clear cart
    cart = [];
    saveCartToStorage();
    updateCartUI();
    closeCart();
    showToast('✅ Order placed! (demo)');
  }

  // ---------- 11. INITIALIZATION ----------
  async function init() {
    // load cart from local storage first
    loadCartFromStorage();

    // fetch products from simulated API
    try {
      products = await fetchProductsFromAPI();
      renderProducts();
    } catch (e) {
      productsGrid.innerHTML = `<div class="loading-state">⚠️ Failed to load products. Please refresh.</div>`;
    }

    // --- event listeners ---
    // cart open/close
    cartToggleBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    // checkout
    checkoutBtn.addEventListener('click', handleCheckout);
    // filter buttons (event delegation)
    filterButtons.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      setActiveCategory(btn.dataset.category);
    });

    // --- SMOOTH SCROLLING FOR NAV LINKS ---
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', function(e) {
        e.preventDefault(); // Stop instant jump
        const targetId = this.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        
        if (targetSection) {
          targetSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  // start app
  init();
})();