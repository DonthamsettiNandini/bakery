const catalog = [
  { id:1, name:"Chocolate Cake", category:"Cakes", price:250 },
  { id:2, name:"Vanilla Cake", category:"Cakes", price:230 },
  { id:3, name:"Red Velvet Slice", category:"Cakes", price:120 },
  { id:4, name:"Blueberry Muffin", category:"Muffins", price:70 },
  { id:5, name:"Choco Chips Muffin", category:"Muffins", price:60 },
  { id:6, name:"Butter Cookies", category:"Cookies", price:100 },
  { id:7, name:"Oatmeal Cookies", category:"Cookies", price:110 },
  { id:8, name:"Brownie Slice", category:"Specials", price:90 },
  { id:9, name:"Strawberry Pastry", category:"Pastries", price:80 },
  { id:10, name:"Almond Croissant", category:"Pastries", price:130 },
  { id:11, name:"Sourdough Bread", category:"Bread", price:180 },
  { id:12, name:"Baguette", category:"Bread", price:90 },
  { id:13, name:"Cinnamon Roll", category:"Specials", price:95 },
  { id:14, name:"Lemon Tart", category:"Pastries", price:140 },
  { id:15, name:"Cheese Danish", category:"Pastries", price:110 },
  { id:16, name:"Eggless Chocolate Cake", category:"Cakes", price:270 },
  { id:17, name:"Matcha Muffin", category:"Muffins", price:80 },
  { id:18, name:"Garlic Focaccia", category:"Bread", price:150 },
  { id:19, name:"Macaron (Set of 4)", category:"Specials", price:200 },
  { id:20, name:"Banana Bread Slice", category:"Bread", price:75 }
];

/* ======== CART HELPERS ======== */
function getCart(){
  return JSON.parse(localStorage.getItem('bakeryCart') || '[]');
}
function saveCart(cart){
  localStorage.setItem('bakeryCart', JSON.stringify(cart));
}
function updateCartCount(){
  const count = getCart().reduce((s,i)=> s + (i.qty||1),0);
  const els = document.querySelectorAll('#cart-count, #cart-count-2, #cart-count-3');
  els.forEach(e => e.innerText = count);
}

/* Add item to cart */
function addToCart(name, price){
  const cart = getCart();
  const found = cart.find(i => i.name === name);
  if(found){
    found.qty = (found.qty || 1) + 1;
  } else {
    cart.push({ name, price, qty:1 });
  }
  saveCart(cart);
  updateCartCount();
  alert(name + " added to cart ✅");
}

/* Render Menu Page */
function renderMenu(){
  const grid = document.getElementById('menu-grid');
  if(!grid) return;
  const q = (document.getElementById('search').value || '').toLowerCase();
  const cat = document.getElementById('category').value;
  const filtered = catalog.filter(i => {
    const matchesQ = i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q);
    const matchesCat = (cat === 'All') || (i.category === cat);
    return matchesQ && matchesCat;
  });
  grid.innerHTML = filtered.map(i => `
    <div class="card">
      <h3>${i.name}</h3>
      <p class="muted">${i.category}</p>
      <p>₹${i.price}</p>
      <button onclick="addToCart('${i.name}', ${i.price})">Add to Cart</button>
    </div>
  `).join('');
}

/* Load Cart Page */
function loadCartPage(){
  const container = document.getElementById('cart-container');
  if(!container) return;
  const cart = getCart();
  container.innerHTML = '';
  if(cart.length === 0){
    container.innerHTML = `<div class="card"><p>Your cart is empty. Go to <a href="menu.html">Menu</a> to add items.</p></div>`;
    document.getElementById('subtotal').innerText = '₹0';
    document.getElementById('grandTotal').innerText = '₹0';
    updateCartCount();
    return;
  }

  cart.forEach((item, index) => {
    container.innerHTML += `
      <div class="cart-item">
        <div style="flex:1">
          <h4>${item.name}</h4>
          <p class="muted">₹${item.price} each</p>
          <div class="qty-controls">
            <button onclick="changeQty(${index}, -1)">-</button>
            <input type="number" value="${item.qty || 1}" min="1" onchange="setQty(${index}, this.value)">
            <button onclick="changeQty(${index}, 1)">+</button>
          </div>
        </div>
        <div style="text-align:right">
          <p>₹${(item.price * (item.qty||1)).toFixed(0)}</p>
          <button onclick="removeItem(${index})" class="outline">Remove</button>
        </div>
      </div>
    `;
  });

  updateTotals();
  updateCartCount();
}

/* Quantity and Removal */
function changeQty(index, delta){
  const cart = getCart();
  if(!cart[index]) return;
  cart[index].qty = Math.max(1, (cart[index].qty || 1) + delta);
  saveCart(cart);
  loadCartPage();
}

function setQty(index, value){
  let v = parseInt(value) || 1;
  const cart = getCart();
  if(!cart[index]) return;
  cart[index].qty = Math.max(1, v);
  saveCart(cart);
  loadCartPage();
}

function removeItem(index){
  const cart = getCart();
  cart.splice(index,1);
  saveCart(cart);
  loadCartPage();
  updateCartCount();
}

/* Totals */
function updateTotals(){
  const cart = getCart();
  const subtotal = cart.reduce((s,i) => s + (i.price * (i.qty||1)), 0);
  const delivery = subtotal > 0 ? 30 : 0;
  const grand = subtotal + delivery;
  if(document.getElementById('subtotal')) document.getElementById('subtotal').innerText = '₹' + subtotal.toFixed(0);
  if(document.getElementById('delivery')) document.getElementById('delivery').innerText = '₹' + delivery.toFixed(0);
  if(document.getElementById('grandTotal')) document.getElementById('grandTotal').innerText = '₹' + grand.toFixed(0);
}

/* Payment */
function getCartTotalWithDelivery(){
  const cart = getCart();
  const subtotal = cart.reduce((s,i) => s + (i.price * (i.qty||1)), 0);
  const delivery = subtotal > 0 ? 30 : 0;
  return subtotal + delivery;
}

function goToPayment(){
  const cart = getCart();
  if(cart.length === 0){
    alert('Your cart is empty! Add items first.');
    location.href = 'menu.html';
    return;
  }
  location.href = 'payment.html';
}

function selectMethod(method){
  const upi = document.getElementById('upi-area');
  const cod = document.getElementById('cod-area');
  const card = document.getElementById('card-area');
  const success = document.getElementById('successMsg');
  if(upi) upi.style.display = 'none';
  if(cod) cod.style.display = 'none';
  if(card) card.style.display = 'none';
  if(success) success.style.display = 'none';

  if(method === 'UPI') upi.style.display = 'block';
  if(method === 'COD') cod.style.display = 'block';
  if(method === 'Card') card.style.display = 'block';
}

function confirmPayment(){
  const success = document.getElementById('successMsg');
  if(!success) return;
  const cart = getCart();
  const subtotal = cart.reduce((s,i)=> s + (i.price * (i.qty||1)), 0);
  const delivery = subtotal > 0 ? 30 : 0;
  const grand = subtotal + delivery;
  const names = cart.map(i => `${i.name} x ${i.qty || 1}`).join(', ');
  document.getElementById('orderSummary').innerHTML = `
    <strong>Items:</strong> ${names}<br>
    <strong>Amount Paid:</strong> ₹${grand.toFixed(0)}<br>
    <strong>Payment:</strong> Confirmed
  `;
  success.style.display = 'block';
}

function clearCartAndGoHome(){
  localStorage.removeItem('bakeryCart');
  updateCartCount();
  location.href = 'index.html';
}

/* Init */
document.addEventListener('DOMContentLoaded', () => {
  if(document.getElementById('menu-grid')) renderMenu();
  if(document.getElementById('cart-container')) loadCartPage();
  if(document.getElementById('pay-amount')){
    const amt = getCartTotalWithDelivery();
    document.getElementById('pay-amount').innerText = '₹' + amt.toFixed(0);
  }
  updateCartCount();
});
