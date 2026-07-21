// Fruitify Separate Shopping Cart JavaScript Logic

/* ==========================================================================
   SHOPPING CART STATE & PERSISTENCE (Self-Contained)
   ========================================================================== */
window.getCart = () => {
  try {
    const cart = localStorage.getItem('fruitify_cart');
    return cart ? JSON.parse(cart) : { plan: null, juices: {} };
  } catch (e) {
    console.error('Error reading cart', e);
    return { plan: null, juices: {} };
  }
};

window.saveCart = (cart) => {
  try {
    localStorage.setItem('fruitify_cart', JSON.stringify(cart));
    window.updateCartBadge();
  } catch (e) {
    console.error('Error saving cart', e);
  }
};

window.updateCartBadge = () => {
  const cart = window.getCart();
  let totalCount = 0;
  
  if (cart.plan) {
    totalCount += 1;
  }
  
  for (const qty of Object.values(cart.juices)) {
    totalCount += qty;
  }
  
  const badges = document.querySelectorAll('.cart-badge');
  badges.forEach(badge => {
    badge.textContent = totalCount;
    if (totalCount > 0) {
      badge.classList.add('visible');
    } else {
      badge.classList.remove('visible');
    }
  });
};

window.showToast = (message, type = 'success') => {
  const toast = document.getElementById('toast-notify');
  const toastMsg = document.getElementById('toast-message');
  const toastIcon = toast.querySelector('.id-icon');
  
  if (toastMsg && toast) {
    toastMsg.textContent = message;
    toast.className = `toast show toast-${type}`;
    
    if (toastIcon) {
      if (type === 'success') {
        toastIcon.className = 'fa-solid fa-circle-check id-icon';
      } else {
        toastIcon.className = 'fa-solid fa-circle-exclamation id-icon';
      }
    }
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 4000);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // Initialize date selector to tomorrow
  const dateInput = document.getElementById('order-start-date');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    dateInput.value = `${yyyy}-${mm}-${dd}`;
  }

  // Bind promo code input listener
  const promoInput = document.getElementById('promo-code');
  if (promoInput) {
    promoInput.addEventListener('input', () => {
      renderCartPage();
    });
  }

  // Bind WhatsApp order button
  const orderButton = document.getElementById('submit-whatsapp-order');
  if (orderButton) {
    orderButton.addEventListener('click', () => {
      submitWhatsAppOrder();
    });
  }

  // Render initial cart state
  renderCartPage();
});

// Full list of juices for counter rendering
const juicesList = [
  { id: 'abc', name: 'ABC Juice', desc: 'Apple, Beetroot, Carrot', price: 85 },
  { id: 'obc', name: 'OBC Juice', desc: 'Orange, Beetroot, Carrot', price: 85 },
  { id: 'papaya', name: 'Papaya Juice', desc: 'Naturally Sweet Papaya', price: 85 },
  { id: 'mixed', name: 'Mixed Fruits Juice', desc: 'Handpicked Multi-Fruit', price: 85 },
  { id: 'ash-gourd', name: 'Ash Gourd Juice', desc: 'Fresh Ash Gourd & Mint', price: 85 },
  { id: 'beetroot', name: 'Beetroot Juice', desc: 'Pure Squeezed Beetroot', price: 85 }
];

// Re-render and recalculate cart layout
window.renderCartPage = () => {
  const cart = window.getCart();
  
  const hasPlan = cart.plan && cart.plan.name;
  let hasJuices = false;
  
  for (const qty of Object.values(cart.juices)) {
    if (qty > 0) {
      hasJuices = true;
      break;
    }
  }

  const emptyState = document.getElementById('empty-cart-state');
  const cartGrid = document.getElementById('cart-grid-content');

  // Toggle empty cart visibility
  if (!hasPlan && !hasJuices) {
    if (emptyState) emptyState.style.display = 'block';
    if (cartGrid) cartGrid.style.display = 'none';
    return;
  } else {
    if (emptyState) emptyState.style.display = 'none';
    if (cartGrid) cartGrid.style.display = 'grid';
  }

  // 1. Populate Plan Selection
  const planRow = document.getElementById('cart-plan-row');
  if (planRow) {
    if (hasPlan) {
      planRow.innerHTML = `
        <div>
          <span class="juice-name">${cart.plan.name}</span>
          <span class="juice-price-tag" style="display: block; margin-top: 4px; font-weight: normal; color: var(--text-secondary);">₹${cart.plan.price}/month (26 days service)</span>
        </div>
        <button type="button" style="background: none; border: none; color: var(--accent-red); cursor: pointer; font-size: 1.15rem;" onclick="removePlanFromCart()" aria-label="Remove subscription plan">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;
    } else {
      planRow.innerHTML = `
        <span style="color: var(--text-muted); font-size: 0.9rem; font-style: italic;">No subscription plan selected</span>
        <a href="index.html#plans" class="btn btn-secondary" style="padding: 6px 16px; font-size: 0.8rem; border-color: var(--primary); color: var(--primary);">Choose a Plan</a>
      `;
    }
  }

  // 2. Populate Juices Quantities Counter List
  const juiceCountersContainer = document.getElementById('cart-juice-counters');
  if (juiceCountersContainer) {
    let juicesHTML = '';
    
    juicesList.forEach(juice => {
      const qty = cart.juices[juice.name] || 0;
      
      juicesHTML += `
        <div class="juice-counter-row">
          <div class="juice-info-col">
            <span class="juice-name">${juice.name}</span>
            <span class="juice-price-tag">${juice.desc} • ₹${juice.price}/day</span>
          </div>
          <div class="quantity-controller">
            <button type="button" class="qty-btn qty-minus" onclick="adjustCartJuiceQuantity('${juice.name}', -1)" aria-label="Decrease quantity"><i class="fa-solid fa-minus"></i></button>
            <input type="number" class="qty-input" value="${qty}" readonly>
            <button type="button" class="qty-btn qty-plus" onclick="adjustCartJuiceQuantity('${juice.name}', 1)" aria-label="Increase quantity"><i class="fa-solid fa-plus"></i></button>
          </div>
        </div>
      `;
    });
    
    juiceCountersContainer.innerHTML = juicesHTML;
  }

  // 3. Populate Invoice Items
  const invoiceContainer = document.getElementById('invoice-items-container');
  const monthlySubEl = document.getElementById('monthly-subtotal');
  const juicesSubEl = document.getElementById('juices-subtotal');
  const grandTotalEl = document.getElementById('grand-total-val');
  
  let planPrice = 0;
  let dailyJuicesCost = 0;
  let itemsHTML = '';

  if (hasPlan) {
    planPrice = cart.plan.price;
    itemsHTML += `
      <div class="invoice-item-row">
        <span><strong>${cart.plan.name}</strong> (Monthly Subscription)</span>
        <span>₹${planPrice} <i class="fa-solid fa-trash-can remove-item" onclick="removePlanFromCart()"></i></span>
      </div>
    `;
  }

  juicesList.forEach(juice => {
    const qty = cart.juices[juice.name] || 0;
    if (qty > 0) {
      const dailyCost = juice.price * qty;
      dailyJuicesCost += dailyCost;
      itemsHTML += `
        <div class="invoice-item-row">
          <span>• <strong>${qty}x</strong> ${juice.name} (Daily Cold Squeezed)</span>
          <span>₹${dailyCost}/day <i class="fa-solid fa-trash-can remove-item" onclick="adjustCartJuiceQuantity('${juice.name}', -${qty})"></i></span>
        </div>
      `;
    }
  });

  if (invoiceContainer) {
    if (!hasPlan && dailyJuicesCost === 0) {
      invoiceContainer.innerHTML = `<p class="empty-summary-msg">Select a monthly plan or juices to build your invoice...</p>`;
    } else {
      invoiceContainer.innerHTML = itemsHTML;
    }
  }

  // Service runs 26 days a month
  const serviceDays = 26;
  const monthlyJuicesCost = dailyJuicesCost * serviceDays;
  let grandTotal = planPrice + monthlyJuicesCost;

  // Handle promo code discount
  const promoInput = document.getElementById('promo-code');
  const discountRow = document.getElementById('discount-row');
  const discountVal = document.getElementById('discount-val');
  let discountAmount = 0;

  if (promoInput && promoInput.value.trim().toUpperCase() === 'FRESH10') {
    if (grandTotal > 0) {
      discountAmount = Math.round(grandTotal * 0.10);
      grandTotal -= discountAmount;
      if (discountRow && discountVal) {
        discountVal.textContent = `-₹${discountAmount}`;
        discountRow.style.display = 'flex';
      }
    }
  } else {
    if (discountRow) {
      discountRow.style.display = 'none';
    }
  }

  if (monthlySubEl) monthlySubEl.textContent = `₹${planPrice}`;
  if (juicesSubEl) juicesSubEl.textContent = `₹${dailyJuicesCost} / day`;
  if (grandTotalEl) grandTotalEl.textContent = `₹${grandTotal}`;
};

// Update juice quantity inside the cart
window.adjustCartJuiceQuantity = (itemName, delta) => {
  const cart = window.getCart();
  let currentQty = cart.juices[itemName] || 0;
  currentQty += delta;
  
  if (currentQty < 0) currentQty = 0;
  if (currentQty > 10) currentQty = 10;
  
  cart.juices[itemName] = currentQty;
  window.saveCart(cart);
  
  if (delta > 0 && currentQty === 1) {
    window.showToast(`Added ${itemName} to daily juices!`, 'success');
  } else if (delta > 0) {
    window.showToast(`Increased ${itemName} quantity to ${currentQty}!`, 'success');
  } else if (currentQty === 0) {
    window.showToast(`Removed ${itemName} from daily juices.`, 'error');
  } else {
    window.showToast(`Decreased ${itemName} quantity to ${currentQty}.`, 'success');
  }
  
  renderCartPage();
};

// Remove plan subscription helper
window.removePlanFromCart = () => {
  const cart = window.getCart();
  cart.plan = null;
  window.saveCart(cart);
  window.showToast('Plan subscription removed from cart.', 'error');
  renderCartPage();
};

// WhatsApp Order formatting and dispatching
function submitWhatsAppOrder() {
  const name = document.getElementById('cust-name').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  const address = document.getElementById('cust-address').value.trim();
  const startDate = document.getElementById('order-start-date').value;
  const promoInput = document.getElementById('promo-code');
  const promoCode = promoInput ? promoInput.value.trim().toUpperCase() : '';

  const cart = window.getCart();
  const hasPlan = cart.plan && cart.plan.name;
  
  const selectedJuices = [];
  let dailyJuicesCost = 0;
  
  juicesList.forEach(juice => {
    const qty = cart.juices[juice.name] || 0;
    if (qty > 0) {
      selectedJuices.push({
        name: juice.name,
        qty: qty,
        dailyCost: juice.price * qty
      });
      dailyJuicesCost += (juice.price * qty);
    }
  });

  // 1. Fields validation
  if (!name || !phone || !address || !startDate) {
    window.showToast('Please fill out all required fields (Name, Phone, Address, Start Date).', 'error');
    if (!name) document.getElementById('cust-name').focus();
    else if (!phone) document.getElementById('cust-phone').focus();
    else if (!address) document.getElementById('cust-address').focus();
    else if (!startDate) document.getElementById('order-start-date').focus();
    return;
  }

  // Delivery start date validation (must be tomorrow or later)
  const selectedDate = new Date(startDate + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (selectedDate < tomorrow) {
    window.showToast('Delivery start date must be tomorrow or later.', 'error');
    document.getElementById('order-start-date').focus();
    return;
  }

  if (!hasPlan && selectedJuices.length === 0) {
    window.showToast('Your cart is empty. Add a Plan or Cold-Pressed Juice to checkout.', 'error');
    return;
  }

  // Calculate totals
  const planPrice = hasPlan ? cart.plan.price : 0;
  const serviceDays = 26;
  const monthlyJuicesCost = dailyJuicesCost * serviceDays;
  let totalCost = planPrice + monthlyJuicesCost;

  const formattedDate = startDate.split('-').reverse().join('/');
  const subtotalBeforeDiscount = planPrice + monthlyJuicesCost;
  let discountAmount = 0;
  let discountText = '';

  if (promoCode === 'FRESH10') {
    discountAmount = Math.round(subtotalBeforeDiscount * 0.10);
    totalCost = subtotalBeforeDiscount - discountAmount;
    discountText = `🔸 *Discount (FRESH10):* -₹${discountAmount} (10% Off)\n`;
  }

  // 2. Format WhatsApp Message text
  let message = `📝 *FRUITIFY ORDER DETAILS*\n`;
  message += `---------------------------------------------\n\n`;
  message += `👤 *CUSTOMER INFORMATION*\n`;
  message += `🔹 *Name:* ${name}\n`;
  message += `🔹 *Phone:* +91 ${phone}\n`;
  message += `🔹 *Preferred Start Date:* ${formattedDate}\n`;
  message += `🔹 *Delivery Address:* ${address}\n\n`;
  
  message += `---------------------------------------------\n\n`;
  message += `🛍️ *ITEMS ORDERED*\n\n`;
  
  if (hasPlan) {
    message += `📋 *Subscription Plan:*\n`;
    message += `▪️ ${cart.plan.name} — ₹${planPrice} / month\n\n`;
  } else {
    message += `📋 *Subscription Plan:* None Selected\n\n`;
  }
  
  if (selectedJuices.length > 0) {
    message += `🥤 *Daily Juices (26-Day Cycle):*\n`;
    selectedJuices.forEach(j => {
      const singlePrice = 85;
      message += `▪️ ${j.qty} × ${j.name} (₹${singlePrice}/day) — ₹${j.dailyCost}/day\n`;
    });
    message += `\n`;
  } else {
    message += `🥤 *Daily Juices:* None Selected\n\n`;
  }
  
  message += `---------------------------------------------\n\n`;
  message += `💵 *BILLING SUMMARY*\n`;
  if (hasPlan) {
    message += `🔸 *Monthly Plan Subtotal:* ₹${planPrice}\n`;
  }
  if (selectedJuices.length > 0) {
    message += `🔸 *Daily Juices Cost:* ₹${dailyJuicesCost} / day\n`;
    message += `🔸 *Monthly Juices Cost (26 Days):* ₹${monthlyJuicesCost}\n`;
  }
  
  if (discountAmount > 0) {
    message += discountText;
  }
  
  message += `\n👉 *Estimated Monthly Total: ₹${totalCost}*\n\n`;
  message += `---------------------------------------------\n`;
  message += `📅 *Delivery Schedule:* Daily Morning before 7:30 AM (26 Days/Month)\n`;
  message += `🌱 _Thank you for choosing healthy living with Fruitify!_`;

  // 3. Dispatch URL
  const contactPhone = document.getElementById('contact-whatsapp-number').value;
  const whatsappUrl = `https://wa.me/91${contactPhone}?text=${encodeURIComponent(message)}`;
  
  window.showToast('Order formatted! Redirecting to WhatsApp...', 'success');
  
  setTimeout(() => {
    window.open(whatsappUrl, '_blank');
  }, 1000);
}
