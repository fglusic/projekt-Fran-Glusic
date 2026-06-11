
let allProducts = [];
let cart = [];


const productGrid  = document.getElementById('product-grid');
const cartCount    = document.getElementById('cart-count');
const cartIcon     = document.getElementById('cart-icon');
const submitBtn    = document.getElementById('submit-btn');
const formSuccess  = document.getElementById('form-success');
const scrollTopBtn = document.getElementById('scroll-top');
const navbar       = document.getElementById('navbar');
const filterTabs   = document.getElementById('filter-tabs');


async function loadProducts() {
  try {
    const res = await fetch('products.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allProducts = await res.json();
    renderProducts(allProducts);
  } catch (err) {
    productGrid.innerHTML = `
      <div class="col-span-full text-center py-16 text-drip-muted">
        <p class="text-4xl mb-4">⚠️</p>
        <p class="font-semibold text-drip-white mb-1">Greška pri učitavanju proizvoda</p>
        <p class="text-sm">${err.message}</p>
        <p class="text-xs mt-3 opacity-60">Provjeri da li <code>products.json</code> postoji u istoj mapi.</p>
      </div>`;
  }
}


function renderProducts(products) {
  if (products.length === 0) {
    productGrid.innerHTML = `
      <div class="col-span-full text-center py-16 text-drip-muted">
        <p class="text-4xl mb-4">🔍</p>
        <p class="font-semibold text-drip-white">Nema proizvoda u ovoj kategoriji</p>
      </div>`;
    return;
  }

  productGrid.innerHTML = products.map(product => `
    <article class="product-card bg-[#111111] overflow-hidden group cursor-pointer" data-id="${product.id}">
      <div class="overflow-hidden aspect-[4/3]">
        <img
          src="${product.image}"
          alt="${product.name}"
          class="card-img w-full h-full object-cover"
          loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&q=80'"
        />
      </div>
      <div class="p-5">
        <div class="flex items-start justify-between mb-1">
          <h3 class="font-semibold text-drip-white text-sm leading-snug">${product.name}</h3>
          <span class="text-drip-accent font-bold text-sm ml-3 whitespace-nowrap">${product.price.toFixed(2)} €</span>
        </div>
        <p class="text-xs text-drip-muted mb-1">${product.category}</p>
        <p class="text-xs text-drip-muted leading-relaxed mb-5 line-clamp-2">${product.description}</p>
        <button
          class="add-to-cart btn-accent w-full py-2.5 text-xs font-semibold tracking-widest uppercase"
          data-id="${product.id}"
          data-name="${product.name}"
          data-price="${product.price}"
        >
          Dodaj u košaricu
        </button>
      </div>
    </article>
  `).join('');


  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', handleAddToCart);
  });
}


function handleAddToCart(e) {
  const btn      = e.currentTarget;
  const id       = parseInt(btn.dataset.id);
  const name     = btn.dataset.name;
  const price    = parseFloat(btn.dataset.price);


  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }


  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = totalQty;
  cartCount.classList.add('visible');


  const original = btn.textContent;
  btn.textContent = '✓ Dodano!';
  btn.disabled = true;
  btn.style.opacity = '0.7';
  setTimeout(() => {
    btn.textContent = original;
    btn.disabled = false;
    btn.style.opacity = '1';
  }, 1500);

 
  const totalValue = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  alert(
    `🛒 Dodano u košaricu!\n\n` +
    `Proizvod: ${name}\n` +
    `Cijena: ${price.toFixed(2)} €\n\n` +
    `──────────────────\n` +
    `Ukupno u košarici: ${totalQty} kom | ${totalValue.toFixed(2)} €`
  );
}

cartIcon.addEventListener('click', () => {
  if (cart.length === 0) {
    alert('🛒 Košarica je prazna.\n\nDodaj neke proizvode!');
    return;
  }
  const lines = cart.map(item =>
    `• ${item.name} × ${item.qty} = ${(item.price * item.qty).toFixed(2)} €`
  ).join('\n');
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  alert(`🛒 Tvoja košarica:\n\n${lines}\n\n──────────────────\nUKUPNO: ${total.toFixed(2)} €\n\n(Naplata još nije implementirana)`);
});

filterTabs.addEventListener('click', e => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;

 
  document.querySelectorAll('.filter-btn').forEach(b => {
    b.classList.remove('border-drip-accent', 'text-drip-accent', 'active-filter');
    b.classList.add('border-drip-muted', 'text-drip-muted');
  });
  btn.classList.add('border-drip-accent', 'text-drip-accent', 'active-filter');
  btn.classList.remove('border-drip-muted', 'text-drip-muted');

  const filter = btn.dataset.filter;
  const filtered = filter === 'sve'
    ? allProducts
    : allProducts.filter(p => p.category === filter);

  renderProducts(filtered);
});


submitBtn.addEventListener('click', () => {
  const name    = document.getElementById('name').value.trim();
  const email   = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();


  if (!name) {
    alert('⚠️ Upiši svoje ime i prezime.');
    document.getElementById('name').focus();
    return;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert('⚠️ Upiši valjanu email adresu.');
    document.getElementById('email').focus();
    return;
  }
  if (!message) {
    alert('⚠️ Poruka ne može biti prazna.');
    document.getElementById('message').focus();
    return;
  }


  submitBtn.textContent = 'Šaljem...';
  submitBtn.disabled = true;

  setTimeout(() => {
    
    document.getElementById('name').value    = '';
    document.getElementById('email').value   = '';
    document.getElementById('message').value = '';

    submitBtn.textContent = 'Pošalji poruku';
    submitBtn.disabled = false;

  
    formSuccess.classList.remove('hidden');
    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    setTimeout(() => formSuccess.classList.add('hidden'), 5000);

    alert(`✅ Poruka poslana!\n\nHvala, ${name}! Javit ćemo se na ${email} u roku 24 sata.`);
  }, 800);
});


window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
  const visible = window.scrollY > 400;
  scrollTopBtn.style.opacity    = visible ? '1' : '0';
  scrollTopBtn.style.pointerEvents = visible ? 'auto' : 'none';
});


scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


loadProducts();
