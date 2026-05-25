/**
 * Lógica Completa del Carrito y Renderizado de Productos
 * Juguetería Pizzico - Santa Fe
 * 
 * Uso de LocalStorage para persistencia y manipulación dinámica del DOM
 * sin necesidad de frameworks (HTML Puro + Vanilla JS).
 */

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
      
      folderCandidates.add('imagenes-sin-fondo');
      folderCandidates.add('imagenes sin fondo');
      folderCandidates.add('Imagenes-sin-fondo');
      folderCandidates.add('Imagenes sin fondo');
      folderCandidates.add('Imagenes Sin Fondo');
      folderCandidates.add('imagenes');
      folderCandidates.add('Imagenes');
      folderCandidates.add('logos-marcas');
      folderCandidates.add('logos marcas');
      folderCandidates.add('Logos-marcas');
      folderCandidates.add('Logos marcas');
      folderCandidates.add('Logos Marcas');
    } else {
      folderCandidates.add('imagenes-sin-fondo');
      folderCandidates.add('imagenes sin fondo');
      folderCandidates.add('Imagenes-sin-fondo');
      folderCandidates.add('Imagenes sin fondo');
      folderCandidates.add('Imagenes Sin Fondo');
      folderCandidates.add('imagenes');
      folderCandidates.add('Imagenes');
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
    if (originalPath.indexOf('sin-fondo') !== -1 || originalPath.indexOf('sin fondo') !== -1) {
      imgElement.src = 'logo-2024082419050561970.png';
    }
  }
}


// 1. Data de Productos (Store local)
const productsData = [
  {
    id: 1,
    name: "Piano León Musical",
    category: "bebes",
    categoryName: "Bebés",
    desc: "Divertido piano interactivo para bebés con luces y melodías. Estimulación temprana.",
    price: 25500,
    oldPrice: "$29.000",
    badge: "badge-offer",
    badgeText: "¡Oferta!",
    image: "imagenes-sin-fondo/Lion-piano.png",
    emoji: "🧸"
  },
  {
    id: 2,
    name: "Auto a Control Remoto",
    category: "exterior",
    categoryName: "Exterior",
    desc: "Vehículo todoterreno con suspensión y tecnología anti-interferencias 2.4GHz.",
    price: 45000,
    oldPrice: "",
    badge: "badge-new",
    badgeText: "¡Nuevo!",
    image: "imagenes-sin-fondo/auto-control.png",
    emoji: "🚗"
  },
  {
    id: 3,
    name: "Set de Autos de Colección",
    category: "figuras",
    categoryName: "Figuras",
    desc: "Pack de vehículos deportivos de metal die-cast. Diseños realistas y duraderos.",
    price: 12200,
    oldPrice: "",
    badge: "",
    badgeText: "",
    image: "imagenes-sin-fondo/autos.png",
    emoji: "🏎️"
  },
  {
    id: 4,
    name: "Batería Infantil",
    category: "didacticos",
    categoryName: "Didácticos",
    desc: "Kit completo de percusión para niños. Fomenta el ritmo y la coordinación motriz. 3+ años.",
    price: 38000,
    oldPrice: "$45.000",
    badge: "badge-offer",
    badgeText: "¡Oferta!",
    image: "imagenes-sin-fondo/bateria.png",
    emoji: "🥁"
  },
  {
    id: 5,
    name: "Bicicleta con Rueditas",
    category: "exterior",
    categoryName: "Exterior",
    desc: "Estructura firme, asiento ajustable y rueditas estabilizadoras removibles.",
    price: 85000,
    oldPrice: "",
    badge: "badge-new",
    badgeText: "¡Nuevo!",
    image: "imagenes-sin-fondo/bicicleta.png",
    emoji: "🚲"
  },
  {
    id: 6,
    name: "Juego de Bolitas Clásico",
    category: "didacticos",
    categoryName: "Didácticos",
    desc: "Set de canicas de vidrio de alta calidad. Diversión garantizada para disfrutar al aire libre.",
    price: 4500,
    oldPrice: "",
    badge: "",
    badgeText: "",
    image: "imagenes-sin-fondo/bolitas.png",
    emoji: "🔮"
  },
  {
    id: 7,
    name: "Mochila Escolar Divertida",
    category: "figuras",
    categoryName: "Figuras",
    desc: "Mochila espaciosa con tiras ajustables y acolchadas. Diseño ergonómico.",
    price: 22300,
    oldPrice: "",
    badge: "",
    badgeText: "",
    image: "imagenes-sin-fondo/mochila.png",
    emoji: "🎒"
  },
  {
    id: 8,
    name: "Set Tienda de Flores",
    category: "didacticos",
    categoryName: "Didácticos",
    desc: "Bloques para construir tu propia florería. Incluye macetas y accesorios decorativos.",
    price: 18900,
    oldPrice: "$24.000",
    badge: "badge-offer",
    badgeText: "¡Oferta!",
    image: "imagenes-sin-fondo/tienda-de-flores.png",
    emoji: "🌸"
  }
];

// 2. Estado Global del Carrito (LocalStorage)
let cart = JSON.parse(localStorage.getItem('pizzico_cart')) || [];
let currentModalProduct = null;
let currentQty = 1;

// 3. Función map() para DIBUJAR las tarjetas (Render)
function renderProducts(filter = 'all') {
  const grid = document.getElementById('products-grid');
  
  // filter(): Lo que hace que, cuando toquen "Bebés", desaparezcan los autos.
  const filtered = filter === 'all' ? productsData : productsData.filter(p => p.category === filter);
  
  // Dibujamos el HTML dinámico
  grid.innerHTML = filtered.map(p => {
    // Revisamos Store si ya está en el carrito
    const inCart = cart.find(i => i.name === p.name);
    // Botón dinámico: si está añadido, cambiamos texto e indicamos cantidad
    const btnText = inCart ? `¡Añadido! (${inCart.qty}) 🛒` : 'Ver / Agregar 🛒';
    const btnClass = inCart ? 'btn-outline' : 'btn-primary'; // Estilos
    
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
          <span class="product-emoji" hidden>${p.emoji}</span>
          <div class="product-price-row">
            <span class="product-price">$${p.price.toLocaleString('es-AR')}</span>
            ${p.oldPrice ? `<span class="product-old-price">${p.oldPrice}</span>` : ''}
          </div>
          <!-- Llamada interactiva al Modal pasando el ID -->
          <button class="btn ${btnClass} btn-add-cart" onclick="openProductModal(${p.id})">${btnText}</button>
        </div>
      </article>
    `;
  }).join('');
}

// 4. Lógica de Interfaz del Carrito (Subtotal Dinámico, Selectores, Miniaturas)
function updateCartUI() {
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('cart-count').textContent = totalItems;
  
  const cartItemsEl = document.getElementById('cart-items');
  const cartFooter = document.getElementById('cart-footer');
  
  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty" style="color: var(--gray-400); text-align:center; margin-top:20px;">Tu carrito está vacío 🧸</p>';
    cartFooter.hidden = true;
  } else {
    // Dibujamos Miniaturas de productos en el Drawer
    cartItemsEl.innerHTML = cart.map((item, i) => `
      <div class="cart-item" style="border-radius: var(--radius-md); box-shadow: 0 2px 8px rgba(0,0,0,0.06); background: white; margin-bottom: 10px; display:flex; padding: 10px; gap: 10px;">
        <img src="${item.image}" alt="${item.name}" onerror="handleImageError(this, '${item.image}')" style="width: 60px; height: 60px; object-fit: contain; background: #f4f4f6; border-radius: var(--radius-sm); padding: 5px;">
        <div class="cart-item-info" style="flex:1;">
          <p class="cart-item-name" style="font-weight: 700; font-size: 0.95rem; color: #8b0000; margin-bottom:0;">${item.name}</p>
          <p class="cart-item-delivery" style="margin-bottom: 8px; font-size:0.8rem; color:#666;">${item.delivery}</p>
          
          <!-- Selector de cantidad (+/-) -->
          <div style="display: flex; align-items: center; gap: 10px;">
            <button onclick="changeCartItemQty(${i}, -1)" style="width: 28px; height: 28px; border-radius: 50%; border:none; background: #fde8e8; color: #8b0000; cursor:pointer; font-weight: bold;">-</button>
            <span style="font-size: 0.9rem; font-weight: bold;">${item.qty}</span>
            <button onclick="changeCartItemQty(${i}, 1)" style="width: 28px; height: 28px; border-radius: 50%; border:none; background: #cc1111; color: white; cursor:pointer; font-weight: bold;">+</button>
          </div>
        </div>
        
        <div class="cart-item-right" style="display:flex; flex-direction: column; align-items: flex-end; justify-content: space-between; gap: 10px;">
          <button class="cart-item-remove" onclick="removeFromCart(${i})" aria-label="Eliminar" style="background:none; border:none; font-size:1.1rem; color:#ccc; cursor:pointer;">✕</button>
          <span class="cart-item-price" style="font-weight:800; color:#8b0000;">$${(item.price * item.qty).toLocaleString('es-AR')}</span>
        </div>
      </div>
    `).join('');
    
    // Subtotal dinámico
    document.getElementById('cart-total').textContent = '$' + totalPrice.toLocaleString('es-AR');
    cartFooter.hidden = false;
  }
}

// Lógica de Persistencia (LocalStorage)
function updateCartState() {
  localStorage.setItem('pizzico_cart', JSON.stringify(cart));
  updateCartUI();
  // Forzamos actualización de tarjetas para que cambie el botón a "¡Añadido!"
  const activeFilterBtn = document.querySelector('.filter-btn.active');
  renderProducts(activeFilterBtn ? activeFilterBtn.dataset.filter : 'all');
}

function addToCart(name, price, qty, delivery, image) {
  const existing = cart.find(i => i.name === name && i.delivery === delivery);
  if (existing) existing.qty += qty; // Si ya existe, incrementamos cantidad
  else cart.push({ name, price, qty, delivery, image }); // Si no, añadimos el objeto
  
  updateCartState();
  openCart(); // Abre el drawer automáticamente
}

function changeCartItemQty(index, delta) {
  if (cart[index].qty + delta > 0) {
    cart[index].qty += delta;
  } else {
    cart.splice(index, 1);
  }
  updateCartState();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartState();
}

// Carga Inicial
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartUI();
  
  // Agregar event listener a filtros superiores
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProducts(btn.dataset.filter);
    });
  });
});

// Modificaciones a Funciones Existentes para que conecten con Data Local
function confirmAddToCart() {
  if (!currentModalProduct) return;
  const deliveryRadio = document.querySelector('input[name="delivery"]:checked');
  const deliveryLabel = { local: 'Envío local', nacional: 'Envío nacional', retiro: 'Retiro en sucursal' }[deliveryRadio ? deliveryRadio.value : 'local'];
  
  // Usar nueva lógica
  addToCart(currentModalProduct.name, currentModalProduct.price, currentQty, deliveryLabel, currentModalProduct.image);
  closeModal();
}

function checkoutWhatsApp() {
  if (cart.length === 0) return;
  let text = "Hola Juguetería Pizzico! 🧸 Quiero realizar el siguiente pedido:\n\n";
  let total = 0;
  cart.forEach((item, index) => {
    text += `${index + 1}. ${item.name} (x${item.qty}) - ${item.delivery}\n`;
    text += `   Precio: $${(item.price * item.qty).toLocaleString('es-AR')}\n`;
    total += item.price * item.qty;
  });
  text += `\n*TOTAL: $${total.toLocaleString('es-AR')}*\n\nEspero su confirmación. ¡Gracias!`;
  
  window.open(`https://wa.me/5493424000000?text=${encodeURIComponent(text)}`, '_blank');
  closeCart();
}

// Lógica de Modal (Refactor para usar el ID del objeto)
function openProductModal(id) {
  const p = productsData.find(x => x.id === id);
  if (!p) return;
  
  currentModalProduct = p;
  currentQty = 1;
  document.getElementById('qty-value').textContent = 1;
  document.getElementById('modal-emoji').textContent = p.emoji;
  document.getElementById('modal-category').textContent = p.categoryName;
  document.getElementById('modal-product-name').textContent = p.name;
  document.getElementById('modal-desc').textContent = p.desc;
  document.getElementById('modal-price').textContent = `$${p.price.toLocaleString('es-AR')}`;
  
  document.getElementById('product-modal').hidden = false;
  document.body.style.overflow = 'hidden';
}
