// js/admin.js
document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('admin_auth') === 'true') {
    showAdminPanel();
  }
});

function loginAdmin(e) {
  e.preventDefault();
  const pass = document.getElementById('adminPass').value;
  if (pass === 'admin123') { // Простий пароль
    sessionStorage.setItem('admin_auth', 'true');
    showAdminPanel();
  } else {
    alert('Невірний пароль!');
  }
}

function showAdminPanel() {
  document.getElementById('loginSection').style.display = 'none';
  document.getElementById('adminContent').style.display = 'block';
  renderAdminProducts();
  renderAdminOrders();
}

// Таби
function switchTab(tab) {
  document.getElementById('tabProducts').style.display = tab === 'products' ? 'block' : 'none';
  document.getElementById('tabOrders').style.display = tab === 'orders' ? 'block' : 'none';
}

// Рендер і управління товарами
function renderAdminProducts() {
  const products = Store.getProducts();
  const list = document.getElementById('adminProductsList');
  list.innerHTML = products.map(p => `
    <div class="admin-card" style="display:flex; justify-content:space-between; align-items:center;">
      <div style="display:flex; gap:10px; align-items:center;">
        <img src="${p.image}" style="width:40px; height:40px; border-radius:8px; object-fit:cover;">
        <div>
          <div style="font-weight:600; font-size:0.9rem;">${p.name}</div>
          <div style="font-size:0.8rem; color:var(--text-muted);">${p.price} ₴ | ${p.category}</div>
        </div>
      </div>
      <div>
        <button onclick="editProduct(${p.id})" class="btn btn-secondary" style="padding:4px 8px; font-size:0.8rem;">✏️</button>
        <button onclick="deleteProduct(${p.id})" class="btn btn-danger" style="padding:4px 8px; font-size:0.8rem;">🗑️</button>
      </div>
    </div>
  `).join('');
}

function openProductModal(id = null) {
  document.getElementById('productForm').reset();
  document.getElementById('editProductId').value = '';
  if (id) {
    const p = Store.getProducts().find(x => x.id === id);
    document.getElementById('editProductId').value = p.id;
    document.getElementById('prodName').value = p.name;
    document.getElementById('prodPrice').value = p.price;
    document.getElementById('prodCat').value = p.category;
    document.getElementById('prodImg').value = p.image;
    document.getElementById('prodDesc').value = p.description;
    document.getElementById('prodPopular').checked = p.isPopular;
    document.getElementById('prodOffer').checked = p.isOffer;
  }
  document.getElementById('prodModal').classList.add('active');
}

function closeProductModal() {
  document.getElementById('prodModal').classList.remove('active');
}

function saveProduct(e) {
  e.preventDefault();
  let products = Store.getProducts();
  const id = document.getElementById('editProductId').value;

  const productData = {
    id: id ? parseInt(id) : Date.now(),
    name: document.getElementById('prodName').value,
    price: parseFloat(document.getElementById('prodPrice').value),
    category: document.getElementById('prodCat').value,
    image: document.getElementById('prodImg').value,
    description: document.getElementById('prodDesc').value,
    isPopular: document.getElementById('prodPopular').checked,
    isOffer: document.getElementById('prodOffer').checked
  };

  if (id) {
    products = products.map(p => p.id === parseInt(id) ? productData : p);
  } else {
    products.push(productData);
  }

  Store.saveProducts(products);
  closeProductModal();
  renderAdminProducts();
}

function deleteProduct(id) {
  if (confirm('Вилучити цей товар?')) {
    const products = Store.getProducts().filter(p => p.id !== id);
    Store.saveProducts(products);
    renderAdminProducts();
  }
}

function editProduct(id) {
  openProductModal(id);
}

// Рендер та статус замовлень
function renderAdminOrders() {
  const orders = Store.getOrders();
  const list = document.getElementById('adminOrdersList');

  if (orders.length === 0) {
    list.innerHTML = '<p style="text-align:center; color:var(--text-muted);">Замовлень немає</p>';
    return;
  }

  list.innerHTML = orders.map(o => `
    <div class="admin-card">
      <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
        <strong>#${o.id.toString().slice(-4)} (${o.date})</strong>
        <select onchange="changeOrderStatus(${o.id}, this.value)" style="border-radius:6px; padding:2px 4px;">
          <option value="Нове" ${o.status === 'Нове' ? 'selected' : ''}>Нове</option>
          <option value="В обробці" ${o.status === 'В обробці' ? 'selected' : ''}>В обробці</option>
          <option value="Відправлено" ${o.status === 'Відправлено' ? 'selected' : ''}>Відправлено</option>
          <option value="Завершено" ${o.status === 'Завершено' ? 'selected' : ''}>Завершено</option>
        </select>
      </div>
      <div style="font-size:0.85rem; line-height:1.3; margin-bottom:8px;">
        👤 ${o.customer.name} | 📞 ${o.customer.phone}<br>
        📍 ${o.customer.city}, НП ${o.customer.poshta}
      </div>
      <div style="font-size:0.8rem; background:rgba(255,255,255,0.4); padding:6px; border-radius:6px;">
        ${o.items.map(i => `${i.name} x${i.quantity}`).join('<br>')}
      </div>
      <div style="text-align:right; font-weight:bold; margin-top:6px;">Сума: ${o.total} ₴</div>
    </div>
  `).join('');
}

function changeOrderStatus(orderId, newStatus) {
  let orders = Store.getOrders();
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = newStatus;
    Store.saveOrders(orders);
    alert('Статус оновлено');
  }
}