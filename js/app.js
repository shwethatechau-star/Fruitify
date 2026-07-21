// Fruitify Juice Shop - Frontend Script Logic

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Navigation Header
  const header = document.getElementById('site-header');
  if (header) {
    const isHomePage = !!document.getElementById('hero');
    const checkScroll = () => {
      if (!isHomePage || window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', checkScroll);
    checkScroll();
  }

  // 2. Mobile Responsive Menu
  const menuToggle = document.getElementById('menu-toggle-btn');
  const navMenu = document.getElementById('nav-menu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    // Close menu when clicking nav links
    document.querySelectorAll('#nav-menu a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }

  // 3. Dynamic Plan Pricing Toggle (Monthly vs. Daily break down)
  const priceToggle = document.getElementById('price-toggle-switch');
  const labelMonthly = document.getElementById('label-monthly');
  const labelDaily = document.getElementById('label-daily');
  const planCards = document.querySelectorAll('.plan-card');

  if (priceToggle) {
    priceToggle.addEventListener('click', () => {
      const isDailyActive = priceToggle.classList.toggle('active');
      
      if (isDailyActive) {
        labelMonthly.classList.remove('active');
        labelDaily.classList.add('active');
      } else {
        labelMonthly.classList.add('active');
        labelDaily.classList.remove('active');
      }

      // Update rates inside cards
      planCards.forEach(card => {
        const priceElement = card.querySelector('.plan-price');
        const priceValSpan = priceElement.querySelector('.price-val');
        const durationSpan = priceElement.querySelector('.duration');
        
        const monthlyPrice = priceElement.getAttribute('data-monthly');
        const dailyPrice = priceElement.getAttribute('data-daily');

        if (isDailyActive) {
          priceValSpan.textContent = dailyPrice;
          durationSpan.textContent = '/day';
        } else {
          priceValSpan.textContent = monthlyPrice;
          durationSpan.textContent = '/month';
        }
      });
    });
  }

  // Set default preferred start date in order form if present
  const dateInput = document.getElementById('order-start-date');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    dateInput.value = `${yyyy}-${mm}-${dd}`;
  }

  // 5. Testimonial Carousel Slider Logic
  const slides = document.querySelectorAll('.testimonial-slide');
  const prevBtn = document.getElementById('prev-testimonial-btn');
  const nextBtn = document.getElementById('next-testimonial-btn');
  const dotsContainer = document.getElementById('slider-dots-container');
  let currentSlide = 0;
  let slideInterval;

  if (slides.length > 0 && dotsContainer) {
    // Generate dots
    slides.forEach((_, index) => {
      const dot = document.createElement('div');
      dot.classList.add('slider-dot');
      if (index === 0) dot.classList.add('active');
      dot.addEventListener('click', () => {
        goToSlide(index);
        resetSlideTimer();
      });
      dotsContainer.appendChild(dot);
    });

    const dots = document.querySelectorAll('.slider-dot');

    function goToSlide(n) {
      slides[currentSlide].classList.remove('active');
      dots[currentSlide].classList.remove('active');
      currentSlide = (n + slides.length) % slides.length;
      slides[currentSlide].classList.add('active');
      dots[currentSlide].classList.add('active');
    }

    function nextSlide() {
      goToSlide(currentSlide + 1);
    }

    function prevSlide() {
      goToSlide(currentSlide - 1);
    }

    if (prevBtn && nextBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        resetSlideTimer();
      });
      nextBtn.addEventListener('click', () => {
        nextSlide();
        resetSlideTimer();
      });
    }

    function startSlideTimer() {
      slideInterval = setInterval(nextSlide, 6000);
    }

    function resetSlideTimer() {
      clearInterval(slideInterval);
      startSlideTimer();
    }

    startSlideTimer();
  }

  // 6. FAQ Accordion Toggle Logic
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
      const faqItem = question.parentElement;
      const answer = faqItem.querySelector('.faq-answer');
      const isActive = faqItem.classList.contains('active');
      
      // Close all other FAQ items for a clean accordion effect
      document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('active');
        item.querySelector('.faq-answer').style.maxHeight = null;
      });

      if (!isActive) {
        faqItem.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // Nutrition Modal Open/Close Event Attachments
  const closeModalBtn = document.getElementById('close-modal-btn');
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', window.closeNutritionModal);
  }

  const modal = document.getElementById('nutrition-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        window.closeNutritionModal();
      }
    });
  }

  // Close modal on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeNutritionModal();
    }
  });
});

/* ==========================================================================
   JUICE NUTRIENT METADATA & DETAIL MODAL
   ========================================================================== */
const juiceMetadata = {
  'abc': {
    name: 'ABC Juice',
    ingredients: 'Apple • Beetroot • Carrot',
    description: 'A powerful signature blend loaded with essential vitamins, iron, and dietary fibers. Highly celebrated for naturally supercharging daily energy levels, boosting body immunity, and enhancing overall cellular recovery.',
    healthBadge: '<i class="fa-solid fa-bolt"></i> Energy Booster',
    badgeClass: 'badge-energy',
    vitamins: 88,
    antioxidants: 92,
    hydration: 90,
    calories: '125 Cal',
    image: 'abc_juice.png',
    colorClass: 'icon-red',
    bgClass: 'linear-gradient(135deg, hsl(348, 50%, 95%) 0%, #fff 100%)'
  },
  'obc': {
    name: 'OBC Juice',
    ingredients: 'Orange • Beetroot • Carrot',
    description: 'A deeply refreshing citrus infusion rich in vitamin C, essential enzymes, and organic beetroot compounds. Designed to stimulate body detoxification, optimize liver health, and nourish the natural glow of your skin.',
    healthBadge: '<i class="fa-solid fa-sparkles"></i> Detox & Refresh',
    badgeClass: 'badge-detox',
    vitamins: 94,
    antioxidants: 85,
    hydration: 95,
    calories: '110 Cal',
    image: 'obc_juice.png',
    colorClass: 'icon-orange',
    bgClass: 'linear-gradient(135deg, hsl(18, 50%, 95%) 0%, #fff 100%)'
  },
  'papaya': {
    name: 'Papaya Juice',
    ingredients: 'Naturally Sweet Papaya',
    description: 'Pure cold-pressed Papaya juice loaded with active digestive enzymes (papain) and high levels of vitamin A. Ideal for soothing gastrointestinal tracks, optimizing metabolic digestion, and supporting vision and skin cell health.',
    healthBadge: '<i class="fa-solid fa-heart-pulse"></i> Digestion Support',
    badgeClass: 'badge-digestion',
    vitamins: 85,
    antioxidants: 80,
    hydration: 92,
    calories: '130 Cal',
    image: 'papaya_juice.png',
    colorClass: 'icon-yellow',
    bgClass: 'linear-gradient(135deg, hsl(43, 50%, 95%) 0%, #fff 100%)'
  },
  'mixed': {
    name: 'Mixed Fruits Juice',
    ingredients: 'Handpicked Multi-Fruit Blend',
    description: 'A luscious, nutrient-packed combination of seasonal fruits. Rich in multiple dietary fibers, antioxidants, and trace elements, making it an excellent all-in-one daily breakfast replacement for the family.',
    healthBadge: '<i class="fa-solid fa-circle-nodes"></i> Nutrition Packed',
    badgeClass: 'badge-nutrition',
    vitamins: 90,
    antioxidants: 90,
    hydration: 94,
    calories: '140 Cal',
    image: 'mixed_fruits_juice.png',
    colorClass: 'icon-colorful',
    bgClass: 'linear-gradient(135deg, hsl(320, 30%, 95%) 0%, #fff 100%)'
  },
  'ash-gourd': {
    name: 'Ash Gourd Juice',
    ingredients: 'Fresh Ash Gourd & Mint',
    description: 'An alkaline powerhouse prepared from freshly pressed ash gourd and cooling mint leaves. Exceptionally low in calories, it acts as a premium internal cooler, deeply hydrating the tissues and supporting gut flora.',
    healthBadge: '<i class="fa-solid fa-snowflake"></i> Cooling & Hydrating',
    badgeClass: 'badge-cooling',
    vitamins: 80,
    antioxidants: 85,
    hydration: 98,
    calories: '45 Cal',
    image: 'ash_gourd_juice.png',
    colorClass: 'icon-green',
    bgClass: 'linear-gradient(135deg, hsl(100, 40%, 95%) 0%, #fff 100%)'
  },
  'beetroot': {
    name: 'Beetroot Juice',
    ingredients: 'Pure Squeezed Beetroot',
    description: 'Concentrated beetroot juice offering abundant nitrates, which help dilate blood vessels, improve oxygen flow, lower blood pressure, and boost stamina during sports or cardiovascular workouts.',
    healthBadge: '<i class="fa-solid fa-face-smile"></i> Heart & Skin Health',
    badgeClass: 'badge-skin',
    vitamins: 86,
    antioxidants: 95,
    hydration: 88,
    calories: '115 Cal',
    image: 'beetroot_juice.png',
    colorClass: 'icon-purple',
    bgClass: 'linear-gradient(135deg, hsl(320, 50%, 95%) 0%, #fff 100%)'
  }
};

window.openNutritionModal = (juiceId) => {
  const data = juiceMetadata[juiceId];
  const modal = document.getElementById('nutrition-modal');
  const modalAddBtn = document.getElementById('modal-add-item-btn');
  if (!data || !modal) return;

  document.getElementById('modal-title').textContent = data.name;
  document.getElementById('modal-ingredients').textContent = data.ingredients;
  document.getElementById('modal-desc').textContent = data.description;
  
  // Health Badge
  const badge = document.getElementById('modal-health-badge');
  badge.innerHTML = data.healthBadge;
  badge.className = `modal-health-badge ${data.badgeClass}`;

  // Visual Column Background & Image
  const visualCol = document.getElementById('modal-visual-bg');
  if (visualCol) {
    visualCol.style.background = data.bgClass;
  }
  
  const modalImg = document.getElementById('modal-juice-img');
  if (modalImg && data.image) {
    modalImg.src = `images/${data.image}`;
    modalImg.alt = data.name;
  }

  // Nutrient stats
  document.getElementById('val-vitamins').textContent = `${data.vitamins}%`;
  document.getElementById('bar-vitamins').style.width = `${data.vitamins}%`;

  document.getElementById('val-antioxidants').textContent = `${data.antioxidants}%`;
  document.getElementById('bar-antioxidants').style.width = `${data.antioxidants}%`;

  document.getElementById('val-hydration').textContent = `${data.hydration}%`;
  document.getElementById('bar-hydration').style.width = `${data.hydration}%`;

  document.getElementById('modal-calories').textContent = data.calories;

  // Action button inside modal
  if (modalAddBtn) {
    modalAddBtn.onclick = () => {
      window.selectItem('juice', data.name, 85);
      window.closeNutritionModal();
    };
  }

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
};

window.closeNutritionModal = () => {
  const modal = document.getElementById('nutrition-modal');
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }
};

/* ==========================================================================
   SHOPPING CART STATE & PERSISTENCE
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

window.addToCart = (type, itemName, price) => {
  const cart = window.getCart();
  if (type === 'plan') {
    cart.plan = { name: itemName, price: price };
    window.saveCart(cart);
    window.showToast(`Added ${itemName} subscription to cart!`, 'success');
  } else if (type === 'juice') {
    const currentQty = cart.juices[itemName] || 0;
    if (currentQty < 10) {
      cart.juices[itemName] = currentQty + 1;
      window.saveCart(cart);
      window.showToast(`Added ${itemName} to daily juices!`, 'success');
    } else {
      window.showToast(`Maximum limit of 10 reached for ${itemName}.`, 'error');
    }
  }
};

// Selection hooks for adding items from grid buttons
window.selectItem = (type, itemName, price) => {
  window.addToCart(type, itemName, price);
};

// Helper to render Toast Notification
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

// Update cart badge initially on load
document.addEventListener('DOMContentLoaded', () => {
  window.updateCartBadge();
});
