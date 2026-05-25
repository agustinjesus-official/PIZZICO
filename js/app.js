// app.js

// ---- Fallback de imágenes inteligente y auto-curativo para GitHub Pages ----
function handleImageError(imgElement, originalPath) {
  if (!imgElement || !originalPath) return;
  if (imgElement.onerror === null) return;

  if (!imgElement.dataset.fallbacks) {
    const parts = originalPath.split('/');
    const originalFilename = parts.pop();
    const originalFolder = parts.join('/');
    
    const extIdx = originalFilename.lastIndexOf('.');
    const baseName = extIdx !== -1 ? originalFilename.substring(0, extIdx) : originalFilename;
    const ext = extIdx !== -1 ? originalFilename.substring(extIdx + 1) : 'png';
    const extLower = ext.toLowerCase();
    
    const nameVars = new Set();
    nameVars.add(baseName);
    nameVars.add(baseName.replace(/\s+/g, '-').replace(/-+/g, '-'));
    nameVars.add(baseName.replace(/-/g, ' ').replace(/\s+/g, ' '));
    nameVars.add(baseName.toLowerCase());
    nameVars.add(baseName.toLowerCase().replace(/\s+/g, '-').replace(/-+/g, '-'));
    nameVars.add(baseName.toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' '));
    nameVars.add(baseName.toUpperCase());
    
    const titleCase = baseName
      .split(/[\s-_]+/)
      .map(function(w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); })
      .join(' ');
    nameVars.add(titleCase);
    nameVars.add(titleCase.replace(/\s+/g, '-'));
    nameVars.add(titleCase.replace(/\s+/g, '_'));
    
    const extensions = [extLower, extLower.toUpperCase(), 'png', 'jpg', 'jpeg', 'PNG', 'JPG', 'JPEG'];
    
    const fileCandidates = new Set();
    nameVars.forEach(function(nv) {
      extensions.forEach(function(e) {
        fileCandidates.add(nv + '.' + e);
      });
    });
    
    const folderCandidates = new Set();
    if (originalFolder) {
      folderCandidates.add(originalFolder);
      
      const cleanF = originalFolder.replace(/\s+/g, '-').replace(/-+/g, '-');
      const spaceF = originalFolder.replace(/-/g, ' ').replace(/\s+/g, ' ');
      
      folderCandidates.add(cleanF);
      folderCandidates.add(spaceF);
      folderCandidates.add(cleanF.toLowerCase());
      folderCandidates.add(spaceF.toLowerCase());
      folderCandidates.add(originalFolder.toUpperCase());
      folderCandidates.add(cleanF.toUpperCase());
      folderCandidates.add(spaceF.toUpperCase());
      
      const capF = originalFolder
        .split(/[\s-_]+/)
        .map(function(w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); })
        .join(' ');
      folderCandidates.add(capF);
      folderCandidates.add(capF.replace(/\s+/g, '-'));
      
      folderCandidates.add('img/productos');
      folderCandidates.add('img/marcas');
      folderCandidates.add('img');
      folderCandidates.add('imagenes-sin-fondo');
      folderCandidates.add('logos-marcas');
    } else {
      folderCandidates.add('img/productos');
      folderCandidates.add('img/marcas');
      folderCandidates.add('img');
      folderCandidates.add('imagenes-sin-fondo');
      folderCandidates.add('logos-marcas');
    }
    folderCandidates.add('');
    
    const candidatePaths = [];
    folderCandidates.forEach(function(fc) {
      fileCandidates.forEach(function(fcand) {
        const path = fc ? fc + '/' + fcand : fcand;
        if (path !== originalPath && candidatePaths.indexOf(path) === -1) {
          candidatePaths.push(path);
        }
      });
    });
    
    imgElement.dataset.fallbacks = JSON.stringify(candidatePaths);
    imgElement.dataset.fallbackIndex = 0;
  }
  
  const fallbacks = JSON.parse(imgElement.dataset.fallbacks);
  const index = parseInt(imgElement.dataset.fallbackIndex);
  
  if (index < fallbacks.length) {
    const nextPath = fallbacks[index];
    imgElement.dataset.fallbackIndex = index + 1;
    imgElement.src = nextPath;
  } else {
    imgElement.onerror = null;
    console.warn("No se pudo cargar la imagen:", originalPath);
    if (originalPath.indexOf('productos') !== -1 || originalPath.indexOf('sin-fondo') !== -1) {
      imgElement.src = 'img/logo.png';
    }
  }
}

// ---- Cart State (LocalStorage with ID only) ----
let cart = JSON.parse(localStorage.getItem('pizzico_cart')) || [];
let currentModalProduct = null;
let currentQty = 1;

// ---- Render Products ----
function renderProducts(filter = 'all') {
  const grid = document.getElementById('products-grid');
  
  let filtered = [];
  if (Array.isArray(filter)) {
    filtered = filter;
  } else {
    filtered = filter === 'all' ? productsData : productsData.filter(p => p.category === filter);
  }

  grid.innerHTML = filtered.map(p => {
    // Buscar cuantas veces aparece el producto por ID en este carrito
    const inCartItems = cart.filter(i => i.id === p.id);
    const totalQtyInCart = inCartItems.reduce((acc, curr) => acc + curr.qty, 0);
    
    const isAdded = totalQtyInCart > 0;
    const btnText = isAdded ? `¡Añadido! (${totalQtyInCart}) 🛒` : 'Ver / Agregar 🛒';
    const btnClass = isAdded ? 'btn-outline' : 'btn-primary';
    
    return `
      <article class="product-card animate-on-scroll visible" data-category="${p.category}" aria-label="${p.name}">
        ${p.badge ? `<div class="product-badge ${p.badge}">${p.badgeText}</div>` : ''}
        <div class="product-img" aria-hidden="true">
          <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="handleImageError(this, '${p.image}')" />
        </div>
        <div class="product-info">
          <p class="product-category">${p.categoryName}</p>
          <h3 class="product-name">${p.name}</h3>
          <p class="product-desc">${p.desc}</p>
          <div class="product-price-row">
            <span class="product-price">$${p.price.toLocaleString('es-AR')}</span>
            ${p.oldPrice ? `<span class="product-old-price">${p.oldPrice}</span>` : ''}
          </div>
          <button class="btn ${btnClass} btn-add-cart" onclick="openProductModal(${p.id})">${btnText}</button>
        </div>
      </article>
    `;
  }).join('');

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--gray-500); font-size: 1.1rem; padding: 2rem;">No hay juguetes que coincidan con tu búsqueda. 🧸</p>`;
  }
}

// ---- Initialization ----
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartUI();
});

// ---- Search Guided Help ----
const searchInput = document.getElementById('search-input');
const searchSuggestions = document.getElementById('search-suggestions');

searchInput.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase().trim();
  
  if (query.length < 2) {
    searchSuggestions.hidden = true;
    
    // Si borró la búsqueda, recupera la vista basada en el filtro activo o "all"
    const activeFilterBtn = document.querySelector('.filter-btn.active');
    const activeFilter = activeFilterBtn ? activeFilterBtn.dataset.filter : 'all';
    renderProducts(activeFilter);
    return;
  }
  
  const matches = productsData.filter(p => 
    p.name.toLowerCase().includes(query) || 
    p.categoryName.toLowerCase().includes(query) ||
    p.desc.toLowerCase().includes(query)
  );

  // 1. Dropdown
  if (matches.length > 0) {
    searchSuggestions.innerHTML = matches.map(p => `
      <li onclick="openProductModal(${p.id}); document.getElementById('search-suggestions').hidden = true;">
        <img src="${p.image}" alt="${p.name}" onerror="handleImageError(this, '${p.image}')" />
        <div class="suggestion-info">
          <strong>${p.name}</strong>
          <span>$${p.price.toLocaleString('es-AR')} - ${p.categoryName}</span>
        </div>
      </li>
    `).join('');
  } else {
    searchSuggestions.innerHTML = `
      <li style="justify-content: center; color: var(--gray-500); padding: 15px; cursor: default;">
        No se encontraron resultados para "${query}"
      </li>
    `;
  }
  searchSuggestions.hidden = false;

  // 2. Grilla
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  renderProducts(matches);
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-container')) {
    searchSuggestions.hidden = true;
  }
});

// ---- Product Filter ----
const filterBtns = document.querySelectorAll('.filter-btn');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // BUG FIX: Al tocar un categoría, la barra de búsqueda se limpia automáticamente.
    searchInput.value = '';
    searchSuggestions.hidden = true;

    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProducts(btn.dataset.filter);
  });
});

// ---- Smooth Scroll ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      closeMobileMenu();
    }
  });
});

// ---- Mobile Menu ----
const hamburgerBtn = document.getElementById('hamburger-btn');
const mainNav = document.getElementById('main-nav');
hamburgerBtn.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('nav-open');
  hamburgerBtn.classList.toggle('is-active', isOpen);
  hamburgerBtn.setAttribute('aria-expanded', isOpen);
});

function closeMobileMenu() {
  mainNav.classList.remove('nav-open');
  hamburgerBtn.classList.remove('is-active');
  hamburgerBtn.setAttribute('aria-expanded', 'false');
}

// ---- Sticky Header ----
const siteHeader = document.querySelector('.site-header');
window.addEventListener('scroll', () => {
  siteHeader.classList.toggle('scrolled', window.scrollY > 60);
});

// ---- Modal ----
const modal = document.getElementById('product-modal');
const modalEmoji = document.getElementById('modal-emoji');
const modalCategory = document.getElementById('modal-category');
const modalProductName = document.getElementById('modal-product-name');
const modalDesc = document.getElementById('modal-desc');
const modalPrice = document.getElementById('modal-price');
const pickupSection = document.getElementById('pickup-section');
const stockResult = document.getElementById('stock-result');

function openProductModal(id) {
  const p = productsData.find(x => x.id === id);
  if (!p) return;
  currentModalProduct = p;
  currentQty = 1;
  document.getElementById('qty-value').textContent = 1;
  modalEmoji.textContent = p.emoji;
  modalCategory.textContent = p.categoryName;
  modalProductName.textContent = p.name;
  modalDesc.textContent = p.desc;
  modalPrice.textContent = `$${p.price.toLocaleString('es-AR')}`;
  
  document.getElementById('delivery-local').checked = true;
  pickupSection.hidden = true;
  stockResult.hidden = true;
  document.getElementById('sucursal-select').value = '';
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('modal-close-btn').focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = '';
}

document.getElementById('modal-close-btn').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

// Toggle pickup section
document.querySelectorAll('input[name="delivery"]').forEach(radio => {
  radio.addEventListener('change', () => {
    pickupSection.hidden = radio.value !== 'retiro';
    stockResult.hidden = true;
  });
});

function checkStock() {
  const select = document.getElementById('sucursal-select');
  if (!select.value) {
    stockResult.textContent = '⚠️ Por favor seleccioná una sucursal primero.';
    stockResult.className = 'stock-result stock-warn';
    stockResult.hidden = false;
    return;
  }
  const sucursalNames = {
    delvalle: 'Av. del Valle 6235',
    ribera: 'La Ribera Shopping',
    sanmartin: 'San Martín 2366'
  };
  stockResult.textContent = '⏳ Verificando stock…';
  stockResult.className = 'stock-result';
  stockResult.hidden = false;
  setTimeout(() => {
    const hasStock = Math.random() > 0.2;
    if (hasStock) {
      stockResult.textContent = `✅ ¡Stock disponible en ${sucursalNames[select.value]}! Podés retirar a partir de mañana.`;
      stockResult.className = 'stock-result stock-ok';
    } else {
      stockResult.textContent = `❌ Sin stock en ${sucursalNames[select.value]}. Consultanos por otros locales.`;
      stockResult.className = 'stock-result stock-error';
    }
  }, 1200);
}

function changeQty(delta) {
  currentQty = Math.max(1, currentQty + delta);
  document.getElementById('qty-value').textContent = currentQty;
}

// ---- Cart Logic (Refactored: Stores only {id, qty, delivery}) ----
function confirmAddToCart() {
  if (!currentModalProduct) return;
  const deliveryRadio = document.querySelector('input[name="delivery"]:checked');
  const deliveryType = deliveryRadio ? deliveryRadio.value : 'local';
  const deliveryLabel = { local: 'Envío local', nacional: 'Envío nacional', retiro: 'Retiro en sucursal' }[deliveryType];
  
  addToCart(currentModalProduct.id, currentQty, deliveryLabel);
  closeModal();
}

function saveCartState() {
  localStorage.setItem('pizzico_cart', JSON.stringify(cart));
  updateCartUI();
  
  // Update view badges
  const activeFilterBtn = document.querySelector('.filter-btn.active');
  const searchVal = document.getElementById('search-input').value.trim();
  
  if (searchVal.length >= 2) {
    document.getElementById('search-input').dispatchEvent(new Event('input'));
  } else {
    renderProducts(activeFilterBtn ? activeFilterBtn.dataset.filter : 'all');
  }
}

function addToCart(id, qty, delivery) {
  const existing = cart.find(i => i.id === id && i.delivery === delivery);
  if (existing) {
    existing.qty += qty;
  } else {
    // BUG FIX: solo guardo atributos persistentes independientes
    cart.push({ id, qty, delivery });
  }
  saveCartState();
  openCart();
}

function changeCartItemQty(index, delta) {
  if (cart[index].qty + delta > 0) {
    cart[index].qty += delta;
  } else {
    cart.splice(index, 1);
  }
  saveCartState();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCartState();
}

function updateCartUI() {
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cart-count').textContent = totalItems;
  const bottomCartCount = document.getElementById('bottom-cart-count');
  if (bottomCartCount) {
    bottomCartCount.textContent = totalItems;
  }
  
  const cartItemsEl = document.getElementById('cart-items');
  const cartFooter = document.getElementById('cart-footer');
  
  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty" style="color: var(--gray-400); text-align:center; margin-top:20px;">Tu carrito está vacío 🧸</p>';
    cartFooter.hidden = true;
    return;
  }
  
  let totalPrice = 0;
  
  cartItemsEl.innerHTML = cart.map((item, i) => {
    // Calculamos siempre basado en productsData
    const p = productsData.find(x => x.id === item.id);
    if (!p) return ''; // fallback si el producto ha sido eliminado en el futuro
    
    totalPrice += p.price * item.qty;
    
    return `
      <div class="cart-item-drawer">
        ${p.image ? `<img src="${p.image}" alt="${p.name}" class="cart-drawer-img" onerror="handleImageError(this, '${p.image}')">` : `<div class="cart-drawer-img-placeholder"></div>`}
        <div class="cart-item-info">
          <p class="cart-item-name">${p.name}</p>
          <p class="cart-item-delivery">${item.delivery}</p>
          <div class="qty-selector">
            <button class="qty-btn qty-minus" onclick="changeCartItemQty(${i}, -1)">-</button>
            <span class="qty-value-label">${item.qty}</span>
            <button class="qty-btn qty-plus" onclick="changeCartItemQty(${i}, 1)">+</button>
          </div>
        </div>
        <div class="cart-item-right-panel">
          <button class="cart-item-remove" onclick="removeFromCart(${i})" aria-label="Eliminar">✕</button>
          <span class="cart-item-price">$${(p.price * item.qty).toLocaleString('es-AR')}</span>
        </div>
      </div>
    `;
  }).join('');
  
  document.getElementById('cart-total').textContent = '$' + totalPrice.toLocaleString('es-AR');
  cartFooter.hidden = false;
}

function openCart() {
  document.getElementById('cart-sidebar').hidden = false;
  document.getElementById('cart-overlay').hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cart-sidebar').hidden = true;
  document.getElementById('cart-overlay').hidden = true;
  document.body.style.overflow = '';
}

document.getElementById('cart-btn').addEventListener('click', openCart);
document.getElementById('cart-close-btn').addEventListener('click', closeCart);

// ---- Checkout ----
function checkoutWhatsApp() {
  if (cart.length === 0) return;
  let text = "Hola Juguetería Pizzico! 🧸 Quiero realizar el siguiente pedido:\n\n";
  let total = 0;
  
  cart.forEach((item, index) => {
    const p = productsData.find(x => x.id === item.id);
    if (!p) return;
    
    text += `${index + 1}. ${p.name} (x${item.qty}) - ${item.delivery}\n`;
    text += `   Precio: $${(p.price * item.qty).toLocaleString('es-AR')}\n`;
    total += p.price * item.qty;
  });
  
  text += `\n*TOTAL: $${total.toLocaleString('es-AR')}*\n\n`;
  text += "Espero su confirmación. ¡Gracias!";
  
  const phone = "5493424000000";
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
  closeCart();
}

// ---- Contact Form ----
document.getElementById('contact-form').addEventListener('submit', function(e) {
  e.preventDefault();
  const success = document.getElementById('form-success');
  success.hidden = false;
  this.reset();
  setTimeout(() => { success.hidden = true; }, 5000);
});

// ---- Keyboard trap for Modal ----
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!modal.hidden) closeModal();
    if (!document.getElementById('cart-sidebar').hidden) closeCart();
  }
});

// ---- Intersection Observer for animations ----
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1 });

// Observar elements fijos (los generados no necesitan este observable si les pasamos visible)
document.querySelectorAll('.testimonial-card, .branch-card, .policy-card, .feature-item, .brands-carousel, .about-image, .about-text').forEach(el => {
  el.classList.add('animate-on-scroll');
  observer.observe(el);
});

// ---- Bottom Navigation Bar Active State Handler ----
document.addEventListener('DOMContentLoaded', () => {
  const navItems = document.querySelectorAll('.bottom-nav-item');
  
  navItems.forEach(item => {
    item.addEventListener('click', function() {
      // Ignorar si es el botón de carrito que abre un modal/drawer y no una sección
      if (this.id === 'btn-nav-carrito') return;
      
      navItems.forEach(nav => nav.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // Cambiar el active según scroll
  window.addEventListener('scroll', () => {
    const sections = ['inicio', 'productos'];
    let currentActive = 'inicio';

    sections.forEach(secId => {
      const section = document.getElementById(secId);
      if (section) {
        const rect = section.getBoundingClientRect();
        // Si la sección ocupa la mayor parte de la pantalla
        if (rect.top <= 150) {
          currentActive = secId;
        }
      }
    });

    navItems.forEach(nav => {
      if (nav.id === `btn-nav-${currentActive === 'inicio' ? 'inicio' : 'juguetes'}`) {
        nav.classList.add('active');
      } else if (nav.id !== 'btn-nav-carrito') {
        nav.classList.remove('active');
      }
    });
  });
});
