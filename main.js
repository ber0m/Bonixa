// js/main.js
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  initCartModal();
});

// Оновлення лічильника кошика
function updateCartBadge() {
  const cart = Store.getCart();
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = totalCount;
  });
}

// Додавання в кошик
function addToCart(productId, quantity = 1) {
  let cart = Store.getCart();
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ id: productId, quantity });
  }

  Store.saveCart(cart);
  updateCartBadge();
  alert('Товар додано в кошик!');
}

// Рендер карток товарів
function renderProductCard(p) {
  return `
    <a href="product.html?id=${p.id}" class="product-card">
      <img src="${p.image}" alt="${p.name}" class="product-img" loading="lazy">
      <div>
        <div class="product-title">${p.name}</div>
        <div class="product-price">${p.price} ₴</div>
      </div>
      <button onclick="event.preventDefault(); addToCart(${p.id});" class="btn btn-block" style="padding: 8px; font-size: 0.85rem;">
        + В кошик
      </button>
    </a>
  `;
}

// Логіка кошика та Оформлення замовлення
function initCartModal() {
  const modalHTML = `
    <div class="modal-overlay" id="cartModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Ваш кошик</h2>
          <button class="close-btn" onclick="toggleCart(false)">&times;</button>
        </div>
        <div id="cartItemsList"></div>
        <div id="cartFooter" style="margin-top: 16px;">
          <div style="display:flex; justify-content:space-between; font-weight:bold; font-size:1.1rem; margin-bottom:12px;">
            <span>Разом:</span>
            <span id="cartTotalSum">0 ₴</span>
          </div>
          <button class="btn btn-block" onclick="showCheckoutForm()">Оформити замовлення</button>
        </div>

        <!-- Форма замовлення -->
        <form id="checkoutForm" style="display:none; margin-top:15px;" onsubmit="handleCheckout(event)">
          <h3 style="margin-bottom:12px;">Дані для доставки</h3>
          <div class="form-group">
            <label>ПІБ *</label>
            <input type="text" id="custName" class="form-input" required placeholder="Іванов Іван">
          </div>
          <div class="form-group">
            <label>Телефон *</label>
            <input type="tel" id="custPhone" class="form-input" required placeholder="+380...">
          </div>
          <div class="form-group">
            <label>Місто *</label>
            <input type="text" id="custCity" class="form-input" required placeholder="Київ">
          </div>
          <div class="form-group">
            <label>Відділення Нової Пошти *</label>
            <input type="text" id="custPoshta" class="form-input" required placeholder="№1">
          </div>
          <div class="form-group">
            <label>Коментар</label>
            <input type="text" id="custComment" class="form-input" placeholder="Зателефонуйте мені">
          </div>
          <button type="submit" class="btn btn-block" style="background:var(--accent-mint);">Підтвердити замовлення</button>
          <button type="button" class="btn btn-block btn-secondary" onclick="hideCheckoutForm()" style="margin-top:8px;">Назад до кошика</button>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function toggleCart(show = true) {
  const modal = document.getElementById('cartModal');
  if (show) {
    renderCartContent();
    hideCheckoutForm();
    modal.classList.add('active');
  } else {
    modal.classList.remove('active');
  }
}

function renderCartContent() {
  const cart = Store.getCart();
  const products = Store.getProducts();
  const listContainer = document.getElementById('cartItemsList');
  let total = 0;

  if (cart.length === 0) {
    listContainer.innerHTML = '<p style="text-align:center; padding:20px; color:var(--text-muted);">Кошик порожній 🛒</p>';
    document.getElementById('cartFooter').style.display = 'none';
    return;
  }

  document.getElementById('cartFooter').style.display = 'block';
  listContainer.innerHTML = cart.map(item => {
    const prod = products.find(p => p.id === item.id);
    if (!prod) return '';
    const sum = prod.price * item.quantity;
    total += sum;
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; padding-bottom:8px; border-bottom:1px solid rgba(0,0,0,0.05);">
        <div>
          <div style="font-weight:600; font-size:0.9rem;">${prod.name}</div>
          <div style="font-size:0.8rem; color:var(--text-muted);">${prod.price} ₴ х ${item.quantity} = ${sum} ₴</div>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <button onclick="changeQty(${item.id}, -1)" class="btn btn-secondary" style="padding:2px 8px;">-</button>
          <span>${item.quantity}</span>
          <button onclick="changeQty(${item.id}, 1)" class="btn btn-secondary" style="padding:2px 8px;">+</button>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('cartTotalSum').textContent = `${total} ₴`;
}

function changeQty(id, delta) {
  let cart = Store.getCart();
  const item = cart.find(i => i.id === id);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter(i => i.id !== id);
    }
    Store.saveCart(cart);
    renderCartContent();
    updateCartBadge();
  }
}

function showCheckoutForm() {
  document.getElementById('cartItemsList').style.display = 'none';
  document.getElementById('cartFooter').style.display = 'none';
  document.getElementById('checkoutForm').style.display = 'block';
}

function hideCheckoutForm() {
  document.getElementById('cartItemsList').style.display = 'block';
  document.getElementById('cartFooter').style.display = 'block';
  document.getElementById('checkoutForm').style.display = 'none';
}

function handleCheckout(e) {
  e.preventDefault();
  const cart = Store.getCart();
  const products = Store.getProducts();

  const orderItems = cart.map(item => {
    const p = products.find(x => x.id === item.id);
    return { name: p.name, price: p.price, quantity: item.quantity };
  });

  const totalSum = orderItems.reduce((s, i) => s + (i.price * i.quantity), 0);

  const newOrder = {
    id: Date.now(),
    date: new Date().toLocaleString('uk-UA'),
    customer: {
      name: document.getElementById('custName').value,
      phone: document.getElementById('custPhone').value,
      city: document.getElementById('custCity').value,
      poshta: document.getElementById('custPoshta').value,
      comment: document.getElementById('custComment').value
    },
    items: orderItems,
    total: totalSum,
    status: 'Нове'
  };

  const orders = Store.getOrders();
  orders.unshift(newOrder);
  Store.saveOrders(orders);

  // Очищення кошика
  Store.saveCart([]);
  updateCartBadge();
  toggleCart(false);
  alert('Дякуємо! Ваше замовлення успішно прийнято в обробку.');
}