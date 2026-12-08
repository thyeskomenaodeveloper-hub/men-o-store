const items = Array.from(document.querySelectorAll('.item'));
const dots = Array.from(document.querySelectorAll('.dot'));
const thumbs = Array.from(document.querySelectorAll('.thumb'));
const currentEl = document.querySelector('.numbers .current');
const totalEl = document.querySelector('.numbers .total');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const container = document.querySelector('.container');
const header = document.querySelector('header');
const menuToggle = document.getElementById('menu-toggle');
const nav = document.getElementById('menu');
const progressWrapper = document.querySelector('.progress');
const progressBar = document.querySelector('.progress span');
const statusEl = document.getElementById('slide-status');
const cartBtn = document.getElementById('cart-btn');
const cartCountEl = document.getElementById('cart-count');
const toast = document.getElementById('toast');

const drawer = document.getElementById('cart-drawer');
const drawerBackdrop = document.getElementById('drawer-backdrop');
const drawerBody = document.getElementById('drawer-body');
const drawerSuccess = document.getElementById('drawer-success');
const drawerCloseBtn = document.getElementById('drawer-close');
const cartItemsEl = document.getElementById('cart-items');
const cartEmptyEl = document.getElementById('cart-empty');
const cartItemsCountEl = document.getElementById('cart-items-count');
const checkoutBtn = document.getElementById('checkout-btn');
const cepForm = document.getElementById('cep-form');
const cepInput = document.getElementById('cep-input');
const cepSubmit = document.getElementById('cep-submit');
const cepError = document.getElementById('cep-error');
const cepResult = document.getElementById('cep-result');
const cepAddress = document.getElementById('cep-address');
const shippingOptions = document.getElementById('shipping-options');
const paymentRadios = Array.from(document.querySelectorAll('input[name="payment"]'));
const paymentCards = Array.from(document.querySelectorAll('.payment-card'));
const paymentError = document.getElementById('payment-error');
const summarySubtotal = document.getElementById('summary-subtotal');
const summaryShipping = document.getElementById('summary-shipping');
const summaryDiscountRow = document.getElementById('summary-discount-row');
const summaryDiscount = document.getElementById('summary-discount');
const summaryTotal = document.getElementById('summary-total');
const installmentsSelect = document.getElementById('cc-installments');
const pixQr = document.getElementById('pix-qr');
const pixCodeInput = document.getElementById('pix-code');
const successOrder = document.getElementById('success-order');
const successMethod = document.getElementById('success-method');
const successClose = document.getElementById('success-close');
const panels = {
    credito: document.getElementById('panel-credito'),
    debito: document.getElementById('panel-debito'),
    pix: document.getElementById('panel-pix')
};

const pad = (value) => String(value).padStart(2, '0');
const money = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});
const brl = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const AUTOPLAY_MS = 7000;

let index = 0;
let autoplayTimer = null;
let autoplayRemaining = AUTOPLAY_MS;
let autoplayStartedAt = 0;
let hoverPaused = false;
let focusPaused = false;
let priceFrame = null;
let drawerOpen = false;
let mediaOpen = false;
let focusBeforeMedia = null;

if (totalEl) totalEl.textContent = `/ ${pad(items.length)}`;

/* ---------- navegação ---------- */

function syncIndicators() {
    if (currentEl) currentEl.textContent = pad(index + 1);

    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
        dot.setAttribute('aria-current', i === index ? 'true' : 'false');
    });

    thumbs.forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
        thumb.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });
}

function announce() {
    if (!statusEl) return;

    const name = items[index].querySelector('.product-name');
    statusEl.textContent = `Produto ${index + 1} de ${items.length}: ${name ? name.textContent.trim() : ''
        }`;
}

function applyAccent(item) {
    const accent = item.getAttribute('data-accent');
    const accentRgb = item.getAttribute('data-accent-rgb');
    const accent2 = item.getAttribute('data-accent-2');

    if (accent) document.documentElement.style.setProperty('--accent', accent);
    if (accentRgb) document.documentElement.style.setProperty('--accent-rgb', accentRgb);
    if (accent2) document.documentElement.style.setProperty('--accent-2', accent2);
}

function animatePrice(item) {
    const valueEl = item.querySelector('.price .value');
    if (!valueEl) return;

    const target = Number(valueEl.dataset.price || 0);
    if (!Number.isFinite(target)) return;

    if (reducedMotion) {
        valueEl.textContent = money.format(target);
        return;
    }

    cancelAnimationFrame(priceFrame);

    const duration = 650;
    const start = performance.now();

    const tick = (now) => {
        if (!item.classList.contains('active')) return;

        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);

        valueEl.textContent = money.format(target * eased);

        if (progress < 1) {
            priceFrame = requestAnimationFrame(tick);
        } else {
            valueEl.textContent = money.format(target);
        }
    };

    valueEl.textContent = money.format(0);
    priceFrame = requestAnimationFrame(tick);
}

function setActive(nextIndex) {
    if (nextIndex < 0 || nextIndex >= items.length || nextIndex === index) return;

    items[index].classList.remove('active');
    items[index].setAttribute('aria-hidden', 'true');

    items[nextIndex].classList.add('active');
    items[nextIndex].setAttribute('aria-hidden', 'false');

    index = nextIndex;

    syncIndicators();
    applyAccent(items[index]);
    applyVariant(items[index]);
    resetTilt();
    animatePrice(items[index]);
    announce();
    restartAutoplay();
}

function goTo(nextIndex) {
    setActive(nextIndex);
}

function step(direction) {
    setActive((index + direction + items.length) % items.length);
}

/* ---------- autoplay ---------- */

function canAutoplay() {
    return !reducedMotion && canHover;
}

function startCycle(restartProgress = true) {
    if (!canAutoplay()) return;

    container.classList.remove('is-paused');

    if (restartProgress) {
        autoplayRemaining = AUTOPLAY_MS;

        if (progressBar) {
            progressBar.style.animation = 'none';
            void progressBar.offsetWidth;
            progressBar.style.animation = `progress ${AUTOPLAY_MS}ms linear forwards`;
        }
    }

    autoplayStartedAt = performance.now();
    window.clearTimeout(autoplayTimer);
    autoplayTimer = window.setTimeout(() => {
        autoplayTimer = null;
        step(1);
    }, autoplayRemaining);
}

function pauseAutoplay() {
    if (autoplayTimer === null) return;

    window.clearTimeout(autoplayTimer);
    autoplayTimer = null;

    const elapsed = performance.now() - autoplayStartedAt;
    autoplayRemaining = Math.max(400, autoplayRemaining - elapsed);

    container.classList.add('is-paused');
}

function resumeAutoplay() {
    if (!canAutoplay() || autoplayTimer !== null) return;
    if (!container.classList.contains('is-paused')) return;

    container.classList.remove('is-paused');
    autoplayStartedAt = performance.now();
    autoplayTimer = window.setTimeout(() => {
        autoplayTimer = null;
        step(1);
    }, autoplayRemaining);
}

function restartAutoplay() {
    if (!canAutoplay()) return;

    startCycle(true);

    if (hoverPaused || focusPaused || drawerOpen || mediaOpen) pauseAutoplay();
}

function updatePauseState() {
    if (hoverPaused || focusPaused || drawerOpen || mediaOpen) {
        pauseAutoplay();
    } else {
        resumeAutoplay();
    }
}

if (canAutoplay()) {
    container.addEventListener('mouseenter', () => {
        hoverPaused = true;
        updatePauseState();
    });

    container.addEventListener('mouseleave', () => {
        hoverPaused = false;
        resetTilt();
        updatePauseState();
    });

    container.addEventListener('focusin', () => {
        focusPaused = true;
        updatePauseState();
    });

    container.addEventListener('focusout', (event) => {
        if (!container.contains(event.relatedTarget)) {
            focusPaused = false;
            updatePauseState();
        }
    });
}

if (!canAutoplay() && progressWrapper) {
    progressWrapper.hidden = true;
}

/* ---------- variantes de cor ---------- */

function applyVariant(item) {
    const variants = Array.from(item.querySelectorAll('.variant'));
    if (!variants.length) return;

    const chosen = Math.min(
        Math.max(Number(item.dataset.variant || 0) || 0, 0),
        variants.length - 1
    );

    variants.forEach((variant, i) => {
        const isActive = i === chosen;
        variant.classList.toggle('active', isActive);
        variant.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    const filter = variants[chosen].getAttribute('data-filter') || 'brightness(1)';
    const image = item.querySelector('.product-img img');
    if (image) image.style.setProperty('--variant-filter', filter);

    const nameEl = item.querySelector('.variant-name');
    if (nameEl) {
        nameEl.textContent = (variants[chosen].getAttribute('aria-label') || '').toLowerCase();
    }
}

function setupVariants() {
    items.forEach((item) => {
        item.dataset.variant = item.dataset.variant || '0';

        item.querySelectorAll('.variant').forEach((variant, i) => {
            variant.addEventListener('click', () => {
                item.dataset.variant = String(i);
                applyVariant(item);
            });
        });

        applyVariant(item);
    });
}

/* ---------- tilt / parallax ---------- */

function resetTilt() {
    items.forEach((item) => {
        const target = item.querySelector('.product-img');
        if (!target) return;

        ['--tilt-x', '--tilt-y', '--img-x', '--img-y'].forEach((property) => {
            target.style.removeProperty(property);
        });
    });
}

if (canHover && !reducedMotion) {
    container.addEventListener('mousemove', (event) => {
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;

        const target = items[index].querySelector('.product-img');
        if (!target) return;

        target.style.setProperty('--tilt-y', `${(nx * 5).toFixed(2)}deg`);
        target.style.setProperty('--tilt-x', `${(-ny * 5).toFixed(2)}deg`);
        target.style.setProperty('--img-x', `${(-nx * 12).toFixed(2)}px`);
        target.style.setProperty('--img-y', `${(-ny * 8).toFixed(2)}px`);
    });

    container.addEventListener('mouseleave', resetTilt);
}

/* ---------- setas, dots e miniaturas ---------- */

prevBtn.addEventListener('click', () => step(-1));
nextBtn.addEventListener('click', () => step(1));

dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
});

thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => goTo(i));
});

/* ---------- teclado ---------- */

document.addEventListener('keydown', (event) => {
    const tag = (event.target.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' ||
        event.target.isContentEditable;

    if (event.key === 'Escape') {
        if (mediaOpen) closeMedia();
        else if (drawerOpen) closeDrawer();
        closeMenu();
        return;
    }

    if (drawerOpen || mediaOpen) return;

    if (isTyping) return;

    if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
    }

    if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
    }
});

/* ---------- swipe ---------- */

let pointerStart = null;

container.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse') return;
    pointerStart = { x: event.clientX, y: event.clientY };
});

container.addEventListener('pointerup', (event) => {
    if (!pointerStart) return;

    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;

    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        step(dx < 0 ? 1 : -1);
    }
});

container.addEventListener('pointercancel', () => {
    pointerStart = null;
});

/* ---------- menu mobile ---------- */

function closeMenu() {
    if (!header || !menuToggle) return;

    header.classList.remove('nav-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu');
}

if (menuToggle) {
    menuToggle.addEventListener('click', (event) => {
        event.stopPropagation();

        const isOpen = header.classList.toggle('nav-open');
        menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    });
}

document.addEventListener('click', (event) => {
    if (header && header.classList.contains('nav-open') && !header.contains(event.target)) {
        closeMenu();
    }
});

if (nav) {
    nav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });
}

/* ---------- carrinho e feedback ---------- */

const cart = new Map();
let toastTimer = null;
let cepData = null;
let activePayment = 'credito';
let focusBeforeDrawer = null;

const CEP_PLACES = {
    0: { city: 'São Paulo', uf: 'SP', street: 'Av. Paulista', district: 'Bela Vista' },
    1: { city: 'São Paulo', uf: 'SP', street: 'Rua Augusta', district: 'Consolação' },
    2: { city: 'Rio de Janeiro', uf: 'RJ', street: 'Av. Atlântica', district: 'Copacabana' },
    3: { city: 'Belo Horizonte', uf: 'MG', street: 'Av. Afonso Pena', district: 'Centro' },
    4: { city: 'Salvador', uf: 'BA', street: 'Av. Sete de Setembro', district: 'Vitória' },
    5: { city: 'Recife', uf: 'PE', street: 'Av. Boa Viagem', district: 'Boa Viagem' },
    6: { city: 'Fortaleza', uf: 'CE', street: 'Av. Beira Mar', district: 'Meireles' },
    7: { city: 'Brasília', uf: 'DF', street: 'SCS Quadra 2', district: 'Asa Sul' },
    8: { city: 'Curitiba', uf: 'PR', street: 'Rua XV de Novembro', district: 'Centro' },
    9: { city: 'Porto Alegre', uf: 'RS', street: 'Av. Ipiranga', district: 'Azenha' }
};

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
        toast.classList.remove('show');
    }, 2600);
}

function cartQuantity() {
    let total = 0;
    cart.forEach((entry) => {
        total += entry.qty;
    });
    return total;
}

function syncCartBadge() {
    const total = cartQuantity();

    if (cartCountEl) {
        cartCountEl.textContent = total;
        cartCountEl.classList.remove('bump');
        void cartCountEl.offsetWidth;
        cartCountEl.classList.add('bump');
    }

    if (cartBtn) {
        cartBtn.setAttribute(
            'aria-label',
            `Carrinho com ${total} ${total === 1 ? 'item' : 'itens'}`
        );
    }
}

function readProduct(button) {
    const item = button.closest('.item');
    if (!item) return null;

    const priceEl = item.querySelector('.price .value');
    const image = item.querySelector('.product-img img');

    return {
        name: (item.querySelector('.product-name')?.textContent || 'Produto').trim(),
        price: Number(priceEl?.dataset.price || 0),
        image: image?.getAttribute('src') || '',
        variant: (item.querySelector('.variant-name')?.textContent || '').trim(),
        filter: item.querySelector('.variant.active')?.getAttribute('data-filter') || ''
    };
}

function addToCart(product) {
    if (!product) return;

    const key = `${product.name}|${product.variant}`;
    const existing = cart.get(key);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.set(key, { ...product, qty: 1 });
    }

    renderCart();
    syncCartBadge();
    showToast(`${product.name} adicionado ao carrinho`);
    openDrawer();
}

/* ---------- drawer ---------- */

function openDrawer() {
    if (!drawer) return;

    drawerOpen = true;
    focusBeforeDrawer = document.activeElement;

    drawer.hidden = false;
    if (drawerBackdrop) drawerBackdrop.hidden = false;

    document.body.classList.add('drawer-open');
    drawer.setAttribute('aria-hidden', 'false');

    window.requestAnimationFrame(() => {
        drawer.classList.add('open');
        if (drawerBackdrop) drawerBackdrop.classList.add('show');
    });

    buildPixQr();
    updateSummary();
    updatePauseState();

    if (drawerBody) drawerBody.scrollTop = 0;

    if (drawerCloseBtn) drawerCloseBtn.focus();
}

function closeDrawer() {
    if (!drawer || !drawerOpen) return;

    drawerOpen = false;
    drawer.classList.remove('open');
    if (drawerBackdrop) drawerBackdrop.classList.remove('show');

    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
    updatePauseState();

    window.setTimeout(() => {
        if (drawerOpen) return;
        drawer.hidden = true;
        if (drawerBackdrop) drawerBackdrop.hidden = true;
        if (!drawerSuccess || drawerSuccess.hidden === false) resetDrawer();
    }, 420);

    if (focusBeforeDrawer && typeof focusBeforeDrawer.focus === 'function') {
        focusBeforeDrawer.focus();
    }
}

function resetDrawer() {
    if (drawerSuccess) drawerSuccess.hidden = true;
    if (drawerBody) drawerBody.hidden = false;

    cepData = null;
    if (cepResult) cepResult.hidden = true;
    if (cepForm) cepForm.reset();
    if (cepError) cepError.textContent = '';
    if (cepSubmit) {
        cepSubmit.disabled = false;
        cepSubmit.textContent = 'buscar';
    }
    if (paymentError) paymentError.textContent = '';

    ['address-number', 'address-complement'].forEach((id) => {
        const field = document.getElementById(id);
        if (field) field.value = '';
    });

    const defaultShipping = shippingOptions?.querySelector('input[name="frete"][value="padrao"]');
    if (defaultShipping) defaultShipping.checked = true;
    syncShippingCards();

    setPayment('credito');
    updateSummary();
}

if (cartBtn) {
    cartBtn.addEventListener('click', openDrawer);
}

if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener('click', closeDrawer);
}

if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', closeDrawer);
}

if (successClose) {
    successClose.addEventListener('click', closeDrawer);
}

if (drawer) {
    drawer.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;

        const focusables = Array.from(
            drawer.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), [href]')
        ).filter((el) => el.offsetParent !== null && el.type !== 'hidden');

        if (!focusables.length) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
}

/* ---------- itens do carrinho ---------- */

function renderCart() {
    if (!cartItemsEl) return;

    cartItemsEl.textContent = '';

    cart.forEach((entry, key) => {
        const li = document.createElement('li');
        li.className = 'cart-item';
        li.dataset.key = key;

        const img = document.createElement('img');
        img.src = entry.image;
        img.alt = entry.name;
        img.loading = 'lazy';
        if (entry.filter) img.style.filter = entry.filter;

        const info = document.createElement('div');
        info.className = 'cart-item-info';

        const name = document.createElement('p');
        name.className = 'cart-item-name';
        name.textContent = entry.name;

        const meta = document.createElement('p');
        meta.className = 'cart-item-meta';
        meta.textContent = entry.variant ? `cor: ${entry.variant}` : 'cor padrão';

        info.append(name, meta);

        const side = document.createElement('div');
        side.className = 'cart-item-side';

        const top = document.createElement('div');
        top.className = 'cart-item-top';

        const price = document.createElement('span');
        price.className = 'cart-item-price';
        price.textContent = brl.format(entry.price * entry.qty);

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'cart-item-remove';
        remove.dataset.action = 'remove';
        remove.setAttribute('aria-label', `Remover ${entry.name} do carrinho`);
        remove.textContent = '×';

        top.append(price, remove);

        const qty = document.createElement('div');
        qty.className = 'qty';

        const dec = document.createElement('button');
        dec.type = 'button';
        dec.dataset.action = 'dec';
        dec.setAttribute('aria-label', `Diminuir quantidade de ${entry.name}`);
        dec.textContent = '−';

        const value = document.createElement('span');
        value.textContent = entry.qty;
        value.setAttribute('aria-label', `Quantidade ${entry.qty}`);

        const inc = document.createElement('button');
        inc.type = 'button';
        inc.dataset.action = 'inc';
        inc.setAttribute('aria-label', `Aumentar quantidade de ${entry.name}`);
        inc.textContent = '+';

        qty.append(dec, value, inc);
        side.append(top, qty);

        li.append(img, info, side);
        cartItemsEl.appendChild(li);
    });

    if (cartEmptyEl) cartEmptyEl.hidden = cart.size > 0;
    if (cartItemsCountEl) {
        const total = cartQuantity();
        cartItemsCountEl.textContent = `(${total} ${total === 1 ? 'item' : 'itens'})`;
    }

    updateSummary();
}

if (cartItemsEl) {
    cartItemsEl.addEventListener('click', (event) => {
        const actionBtn = event.target.closest('button[data-action]');
        if (!actionBtn) return;

        const li = actionBtn.closest('.cart-item');
        const key = li?.dataset.key;
        if (!key || !cart.has(key)) return;

        const entry = cart.get(key);
        const action = actionBtn.dataset.action;

        if (action === 'inc') {
            entry.qty += 1;
        } else if (action === 'dec') {
            entry.qty -= 1;
            if (entry.qty <= 0) cart.delete(key);
        } else if (action === 'remove') {
            cart.delete(key);
            showToast(`${entry.name} removido do carrinho`);
        }

        renderCart();
        syncCartBadge();
    });
}

/* ---------- cep / entrega ---------- */

function formatCep(digits) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

function selectedShipping() {
    const checked = shippingOptions?.querySelector('input[name="frete"]:checked');
    return checked ? checked.value : 'padrao';
}

function syncShippingCards() {
    if (!shippingOptions) return;

    shippingOptions.querySelectorAll('.option-card').forEach((card) => {
        const input = card.querySelector('input');
        card.classList.toggle('is-selected', Boolean(input && input.checked));
    });
}

if (cepInput) {
    cepInput.addEventListener('input', () => {
        const digits = cepInput.value.replace(/\D/g, '').slice(0, 8);
        cepInput.value = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
        if (cepError) cepError.textContent = '';
        if (cepData) {
            cepData = null;
            if (cepResult) cepResult.hidden = true;
            updateSummary();
        }
    });
}

if (cepForm) {
    cepForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const digits = (cepInput?.value || '').replace(/\D/g, '');

        if (digits.length !== 8) {
            if (cepError) cepError.textContent = 'Digite um CEP válido com 8 números.';
            if (cepResult) cepResult.hidden = true;
            if (cepInput) cepInput.focus();
            return;
        }

        if (cepError) cepError.textContent = '';
        if (cepSubmit) {
            cepSubmit.disabled = true;
            cepSubmit.textContent = 'buscando...';
        }

        window.setTimeout(() => {
            const place = CEP_PLACES[digits[0]] || CEP_PLACES[0];

            cepData = { cep: digits, ...place };

            if (cepAddress) {
                cepAddress.textContent =
                    `${place.street}, ${place.district} — ${place.city}/${place.uf} · CEP ${formatCep(digits)}`;
            }
            if (cepResult) cepResult.hidden = false;
            if (cepSubmit) {
                cepSubmit.disabled = false;
                cepSubmit.textContent = 'buscar';
            }

            updateSummary();
            showToast('CEP encontrado — endereço ilustrativo');
        }, 600);
    });
}

if (shippingOptions) {
    shippingOptions.addEventListener('change', () => {
        syncShippingCards();
        updateSummary();
    });
}

/* ---------- pagamento ---------- */

function setPayment(method) {
    activePayment = method;

    paymentCards.forEach((card) => {
        const input = card.querySelector('input');
        card.classList.toggle('is-selected', Boolean(input && input.value === method));
    });

    Object.entries(panels).forEach(([key, panel]) => {
        if (panel) panel.hidden = key !== method;
    });

    if (paymentError) paymentError.textContent = '';
    updateSummary();
}

paymentRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
        if (radio.checked) setPayment(radio.value);
    });
});

function onlyDigits(value) {
    return (value || '').replace(/\D/g, '');
}

function formatCardNumber(input) {
    input.addEventListener('input', () => {
        const digits = onlyDigits(input.value).slice(0, 16);
        input.value = digits.replace(/(.{4})/g, '$1 ').trim();
    });
}

function formatExpiry(input) {
    input.addEventListener('input', () => {
        const digits = onlyDigits(input.value).slice(0, 4);
        input.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    });
}

['cc-number', 'dc-number'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) formatCardNumber(el);
});

['cc-exp', 'dc-exp'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) formatExpiry(el);
});

['cc-cvv', 'dc-cvv'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('input', () => {
            el.value = onlyDigits(el.value).slice(0, 4);
        });
    }
});

function paymentErrorFor(method) {
    const prefix = method === 'credito' ? 'cc' : 'dc';
    const name = document.getElementById(`${prefix}-name`)?.value.trim() || '';
    const number = onlyDigits(document.getElementById(`${prefix}-number`)?.value);
    const exp = document.getElementById(`${prefix}-exp`)?.value || '';
    const cvv = onlyDigits(document.getElementById(`${prefix}-cvv`)?.value);

    if (name.length < 3) return 'Informe o nome impresso no cartão.';
    if (number.length < 13) return 'Informe um número de cartão válido.';
    if (!/^\d{2}\/\d{2}$/.test(exp)) return 'Informe a validade no formato MM/AA.';
    if (Number(exp.slice(0, 2)) < 1 || Number(exp.slice(0, 2)) > 12) return 'Mês de validade inválido.';
    if (cvv.length < 3) return 'Informe o CVV do cartão.';
    return '';
}

/* ---------- resumo ---------- */

function cartTotals() {
    let subtotal = 0;
    cart.forEach((entry) => {
        subtotal += entry.price * entry.qty;
    });

    const shipping = cart.size && cepData ? (selectedShipping() === 'expresso' ? 29.9 : 0) : null;
    const discount = activePayment === 'pix' ? subtotal * 0.05 : 0;
    const total = subtotal + (shipping || 0) - discount;

    return { subtotal, shipping, discount, total };
}

function populateInstallments(total) {
    if (!installmentsSelect) return;

    const previous = installmentsSelect.value;
    installmentsSelect.textContent = '';

    if (total <= 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'selecione um produto';
        installmentsSelect.appendChild(option);
        return;
    }

    for (let n = 1; n <= 12; n += 1) {
        const option = document.createElement('option');
        option.value = String(n);
        option.textContent = `${n}x de ${brl.format(total / n)} sem juros`;
        installmentsSelect.appendChild(option);
    }

    installmentsSelect.value =
        previous && Number(previous) >= 1 && Number(previous) <= 12 ? previous : '12';
}

function updateSummary() {
    const { subtotal, shipping, discount, total } = cartTotals();

    if (summarySubtotal) summarySubtotal.textContent = brl.format(subtotal);

    if (summaryShipping) {
        if (shipping === null) {
            summaryShipping.textContent = 'a calcular';
        } else {
            summaryShipping.textContent = shipping === 0 ? 'grátis' : brl.format(shipping);
        }
    }

    if (summaryDiscountRow) summaryDiscountRow.hidden = !(activePayment === 'pix' && discount > 0);
    if (summaryDiscount) summaryDiscount.textContent = `- ${brl.format(discount)}`;
    if (summaryTotal) summaryTotal.textContent = brl.format(total);

    populateInstallments(total);
}

/* ---------- pix ---------- */

function buildPixQr() {
    if (!pixQr || pixQr.dataset.built) return;

    const ns = 'http://www.w3.org/2000/svg';
    const size = 21;
    const cell = 100 / size;
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('focusable', 'false');

    let seed = 20261207;
    const random = () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed / 2147483648;
    };

    const module = (row, col) => {
        const rect = document.createElementNS(ns, 'rect');
        rect.setAttribute('x', String(col * cell));
        rect.setAttribute('y', String(row * cell));
        rect.setAttribute('width', String(cell));
        rect.setAttribute('height', String(cell));
        rect.setAttribute('fill', '#0b0b14');
        svg.appendChild(rect);
    };

    const finder = (row, col) => {
        for (let r = 0; r < 7; r += 1) {
            for (let c = 0; c < 7; c += 1) {
                const edge = r === 0 || r === 6 || c === 0 || c === 6;
                const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
                if (edge || core) module(row + r, col + c);
            }
        }
    };

    for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
            const inFinder =
                (r < 8 && c < 8) || (r < 8 && c > size - 9) || (r > size - 9 && c < 8);
            if (inFinder) continue;
            if (random() > 0.56) module(r, c);
        }
    }

    finder(0, 0);
    finder(0, size - 7);
    finder(size - 7, 0);

    pixQr.appendChild(svg);
    pixQr.dataset.built = '1';
}

const pixCopy = document.getElementById('pix-copy');
if (pixCopy) {
    pixCopy.addEventListener('click', async () => {
        if (!pixCodeInput) return;

        try {
            await navigator.clipboard.writeText(pixCodeInput.value);
        } catch (error) {
            pixCodeInput.select();
            document.execCommand('copy');
        }

        showToast('Código Pix copiado (ilustrativo)');
    });
}

/* ---------- finalizar pedido ---------- */

if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (!cart.size) {
            showToast('Adicione um produto ao carrinho primeiro');
            return;
        }

        if (!cepData) {
            if (cepError) cepError.textContent = 'Busque seu CEP para calcular a entrega.';
            if (cepInput) {
                cepInput.focus();
                cepForm?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        if (activePayment === 'credito' || activePayment === 'debito') {
            const message = paymentErrorFor(activePayment);
            if (message) {
                if (paymentError) paymentError.textContent = message;
                showToast(message);
                return;
            }
        }

        const order = `MS-${Date.now().toString(36).toUpperCase().slice(-6)}`;
        const methodLabel =
            activePayment === 'credito' ? 'crédito' : activePayment === 'debito' ? 'débito' : 'pix';

        if (successOrder) successOrder.textContent = `pedido ${order}`;
        if (successMethod) successMethod.textContent = methodLabel;

        cart.clear();
        renderCart();
        syncCartBadge();

        if (drawerBody) {
            drawerBody.hidden = true;
            drawerBody.scrollTop = 0;
        }
        if (drawerSuccess) drawerSuccess.hidden = false;
        if (drawerCloseBtn) drawerCloseBtn.focus();
    });
}

/* ---------- mídia do "saiba mais" ---------- */

const MEDIA = {
    'Apple Watch Series 10': {
        type: 'video',
        badge: 'vídeo',
        kicker: 'vídeo • reveal em 4k',
        description: 'O Apple Watch Series 10 em detalhes: caixa mais fina, tela OLED maior e os recursos de saúde que acompanham o pulso — direto do vídeo de apresentação.',
        specs: ['tela OLED', 'caixa 9,7 mm', 'ECG', 'GPS'],
        youtube: '1ae-IoCKpxw',
        note: 'Vídeo "Apple Watch Series 10 Reveal (4K, 60)", do canal Apple Spectrum, incorporado do YouTube. A reprodução depende da conexão com a internet.',
        src: './media/watch.mp4',
        localNote: 'Prévia local do Apple Watch Series 10, reproduzida do próprio site. O vídeo completo do YouTube aparece quando a página é aberta por um servidor.',
        poster: './img/apple-watch.png',
        volume: 0.9
    },
    'Air Pods Max': {
        type: 'video',
        badge: 'som',
        kicker: 'som • journey into sound',
        description: 'O AirPods Max em movimento: som imersivo, graves profundos e a experiência de áudio espacial no comercial oficial da Apple.',
        specs: ['áudio espacial', 'cancelamento ativo', '40h de bateria'],
        youtube: 'toQJE8i0GW0',
        note: 'Vídeo "AirPods Max - Journey into sound (official commercial video)", do canal Apple Memories, incorporado do YouTube. A reprodução depende da conexão com a internet.',
        localType: 'audio',
        src: './media/airpods.mp4',
        localNote: 'Demonstração local: clipe mudo do AirPods Max com som sintetizado ao vivo. Use o botão de som para ligar ou desligar.',
        poster: './img/air-pods.png',
        volume: 0.85
    },
    'Vision Pro': {
        type: 'video',
        badge: 'experiência VR',
        kicker: 'VR • computação espacial',
        description: 'A introdução oficial do Apple Vision Pro: computação espacial, imersão e a proposta da Apple para misturar o digital com o mundo real.',
        specs: ['visionOS', '4K por olho', 'gestos e olhar'],
        youtube: 'cdsiWyenNvM',
        note: 'Vídeo "Apple Vision Pro Introduction | INTRODUCED BY APPLE", do canal Genuine Tech Updates, incorporado do YouTube. A reprodução depende da conexão com a internet.',
        localType: 'vr',
        src: './media/vision.mp4',
        localNote: 'Prévia local em 3D do Vision Pro, reproduzida do próprio site. O vídeo de introdução do YouTube aparece quando a página é aberta por um servidor.',
        poster: './img/vision-pro.png',
        volume: 0.9
    }
};

const mediaModal = document.getElementById('media-modal');
const mediaBackdrop = document.getElementById('media-backdrop');
const mediaClose = document.getElementById('media-close');
const mediaVideo = document.getElementById('media-video');
const mediaFrame = document.getElementById('media-frame');
const mediaNote = document.getElementById('media-note');
const mediaBadge = document.getElementById('media-badge');
const mediaKicker = document.getElementById('media-kicker');
const mediaTitle = document.getElementById('media-title');
const mediaDescription = document.getElementById('media-description');
const mediaSpecs = document.getElementById('media-specs');
const mediaReplay = document.getElementById('media-replay');
const mediaFallback = document.getElementById('media-fallback');
const mediaFallbackImg = document.getElementById('media-fallback-img');
const mediaEqualizer = document.getElementById('media-equalizer');
const mediaSoundBtn = document.getElementById('media-sound');
const mediaSoundLabel = document.getElementById('media-sound-label');

let currentMedia = null;
let mediaAudio = null;
let soundEnabled = true;

function youtubeSrc(id, cacheBust = false) {
    const params = ['autoplay=1', 'rel=0', 'modestbranding=1', 'playsinline=1'];

    if (cacheBust) params.push(`cb=${Date.now()}`);

    return `https://www.youtube-nocookie.com/embed/${id}?${params.join('&')}`;
}

function stopFrame() {
    if (!mediaFrame) return;

    mediaFrame.hidden = true;
    mediaFrame.removeAttribute('src');
    mediaFrame.title = '';
}

function playMediaVideo() {
    if (!mediaVideo || !mediaOpen) return;

    mediaVideo.currentTime = 0;
    const playing = mediaVideo.play();
    if (playing && typeof playing.catch === 'function') playing.catch(() => {});
}

if (mediaEqualizer) {
    for (let i = 0; i < 30; i += 1) {
        const bar = document.createElement('span');
        bar.style.setProperty('--i', String(i));
        mediaEqualizer.appendChild(bar);
    }
}

/* ---------- som sintetizado do fone ---------- */

function startMediaSound() {
    if (mediaAudio || !currentMedia || currentMedia.type !== 'audio' || !soundEnabled) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 640;
    filter.Q.value = 0.9;
    filter.connect(master);

    const sources = [];

    [110, 164.81, 220].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = i === 2 ? 'triangle' : 'sawtooth';
        osc.frequency.value = freq;
        osc.detune.value = (i - 1) * 7;

        const gain = ctx.createGain();
        gain.gain.value = 0.16 / (i + 1);

        osc.connect(gain).connect(filter);
        osc.start();
        sources.push(osc);
    });

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.12;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 170;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();
    sources.push(lfo);

    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.value = 880;
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.022;
    shimmer.connect(shimmerGain).connect(master);
    shimmer.start();
    sources.push(shimmer);

    const kickTimer = window.setInterval(() => {
        if (!mediaAudio || !soundEnabled) return;

        const now = ctx.currentTime;
        const kick = ctx.createOscillator();
        const kickGain = ctx.createGain();

        kick.type = 'sine';
        kick.frequency.setValueAtTime(118, now);
        kick.frequency.exponentialRampToValueAtTime(44, now + 0.18);
        kickGain.gain.setValueAtTime(0.0001, now);
        kickGain.gain.exponentialRampToValueAtTime(0.35, now + 0.012);
        kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

        kick.connect(kickGain).connect(master);
        kick.start(now);
        kick.stop(now + 0.34);

        window.setTimeout(() => {
            kick.disconnect();
            kickGain.disconnect();
        }, 450);
    }, 1000);

    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.16, now + 0.9);

    if (ctx.state === 'suspended') {
        const resumed = ctx.resume();
        if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
    }

    mediaAudio = { ctx, master, sources, kickTimer };
}

function stopMediaSound() {
    if (!mediaAudio) return;

    const { ctx, master, sources, kickTimer } = mediaAudio;
    mediaAudio = null;

    window.clearInterval(kickTimer);

    try {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

        sources.forEach((source) => {
            try {
                source.stop(now + 0.26);
            } catch (error) {
                /* já parado */
            }
        });
    } catch (error) {
        /* contexto já fechado */
    }

    window.setTimeout(() => {
        sources.forEach((source) => {
            try {
                source.disconnect();
            } catch (error) {
                /* ignora */
            }
        });
        try {
            ctx.close();
        } catch (error) {
            /* ignora */
        }
    }, 600);
}

function applySoundState() {
    if (mediaModal) mediaModal.classList.toggle('is-muted', !soundEnabled);
    if (mediaSoundBtn) mediaSoundBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
    if (mediaSoundLabel) mediaSoundLabel.textContent = soundEnabled ? 'som ligado' : 'som desligado';

    if (soundEnabled) {
        startMediaSound();
    } else {
        stopMediaSound();
    }
}

function openMedia(productName) {
    const data = MEDIA[productName];
    if (!mediaModal || !data) return;

    const canEmbed =
        Boolean(data.youtube) && location.protocol !== 'file:' && navigator.onLine !== false;

    const media = canEmbed
        ? data
        : {
              ...data,
              youtube: null,
              type: data.localType || data.type,
              note: data.localNote || data.note
          };

    const item = items.find((entry) => {
        const nameEl = entry.querySelector('.product-name');
        return (nameEl ? nameEl.textContent.trim() : '') === productName;
    });

    if (item) {
        mediaModal.style.setProperty('--media-accent', item.dataset.accent || '#00f7ff');
        mediaModal.style.setProperty('--media-accent-rgb', item.dataset.accentRgb || '0, 247, 255');
        mediaModal.style.setProperty('--media-accent-2', item.dataset.accent2 || '#0066ff');
    }

    currentMedia = media;
    mediaModal.dataset.type = media.type;

    stopMediaSound();
    soundEnabled = true;
    applySoundState();

    if (mediaBadge) mediaBadge.textContent = media.badge;
    if (mediaKicker) mediaKicker.textContent = media.kicker;
    if (mediaTitle) mediaTitle.textContent = productName;
    if (mediaDescription) mediaDescription.textContent = media.description;

    if (mediaSpecs) {
        mediaSpecs.textContent = '';
        media.specs.forEach((spec) => {
            const li = document.createElement('li');
            li.textContent = spec;
            mediaSpecs.appendChild(li);
        });
    }

    if (mediaFallback) mediaFallback.hidden = true;
    if (mediaFallbackImg) mediaFallbackImg.alt = productName;

    const isYoutube = Boolean(media.youtube);

    if (mediaNote) {
        mediaNote.textContent =
            media.note ||
            'Conteúdo ilustrativo gerado para demonstração. Nenhum áudio é enviado ou armazenado.';
    }

    if (mediaVideo) {
        mediaVideo.hidden = isYoutube;

        if (isYoutube) {
            mediaVideo.pause();
            mediaVideo.removeAttribute('src');
            mediaVideo.load();
        } else {
            mediaVideo.poster = media.poster;
            mediaVideo.volume = media.volume;
            mediaVideo.src = media.src;
            mediaVideo.load();
        }
    }

    if (mediaFrame) {
        if (isYoutube) {
            mediaFrame.hidden = false;
            mediaFrame.title = `${productName} — vídeo no YouTube`;
            mediaFrame.src = youtubeSrc(media.youtube);
        } else {
            stopFrame();
        }
    }

    mediaOpen = true;
    focusBeforeMedia = document.activeElement;

    mediaModal.hidden = false;
    if (mediaBackdrop) mediaBackdrop.hidden = false;

    document.body.classList.add('media-open');
    mediaModal.setAttribute('aria-hidden', 'false');

    window.requestAnimationFrame(() => {
        mediaModal.classList.add('open');
        if (mediaBackdrop) mediaBackdrop.classList.add('show');
    });

    updatePauseState();

    if (mediaClose) mediaClose.focus();

    if (isYoutube) {
        mediaModal.classList.add('is-playing');
    } else if (mediaVideo) {
        const start = () => {
            if (!mediaOpen || currentMedia !== media) return;
            playMediaVideo();
        };

        if (mediaVideo.readyState >= 1) {
            start();
        } else {
            mediaVideo.addEventListener('loadedmetadata', start, { once: true });
        }
    }
}

function closeMedia() {
    if (!mediaModal || !mediaOpen) return;

    mediaOpen = false;
    mediaModal.classList.remove('open', 'is-playing');
    if (mediaBackdrop) mediaBackdrop.classList.remove('show');
    mediaModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('media-open');

    if (mediaVideo) {
        mediaVideo.pause();

        if (mediaVideo.getAttribute('src')) {
            mediaVideo.currentTime = 0;
        }
    }

    stopFrame();

    stopMediaSound();
    soundEnabled = true;
    if (mediaModal) mediaModal.classList.remove('is-muted');
    if (mediaSoundBtn) mediaSoundBtn.setAttribute('aria-pressed', 'true');
    if (mediaSoundLabel) mediaSoundLabel.textContent = 'som ligado';

    updatePauseState();

    window.setTimeout(() => {
        if (mediaOpen) return;
        mediaModal.hidden = true;
        if (mediaBackdrop) mediaBackdrop.hidden = true;
    }, 400);

    if (focusBeforeMedia && typeof focusBeforeMedia.focus === 'function') {
        focusBeforeMedia.focus();
    }
}

if (mediaClose) mediaClose.addEventListener('click', closeMedia);
if (mediaBackdrop) mediaBackdrop.addEventListener('click', closeMedia);

if (mediaSoundBtn) {
    mediaSoundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        applySoundState();
    });
}

if (mediaReplay) {
    mediaReplay.addEventListener('click', () => {
        if (currentMedia?.youtube) {
            if (mediaFrame) mediaFrame.src = youtubeSrc(currentMedia.youtube, true);
            mediaModal?.classList.add('is-playing');
            return;
        }

        playMediaVideo();
        if (currentMedia?.type === 'audio' && soundEnabled) startMediaSound();
    });
}

if (mediaVideo) {
    mediaVideo.addEventListener('play', () => {
        mediaModal?.classList.add('is-playing');
        if (currentMedia?.type === 'audio' && soundEnabled) startMediaSound();
    });

    mediaVideo.addEventListener('pause', () => {
        mediaModal?.classList.remove('is-playing');
        if (currentMedia?.type === 'audio') stopMediaSound();
    });

    mediaVideo.addEventListener('ended', () => {
        mediaModal?.classList.remove('is-playing');
        if (currentMedia?.type === 'audio') stopMediaSound();
    });

    mediaVideo.addEventListener('error', () => {
        if (!currentMedia || !mediaVideo.getAttribute('src')) return;

        mediaVideo.hidden = true;
        if (mediaFallback) mediaFallback.hidden = false;
        if (mediaFallbackImg) mediaFallbackImg.src = currentMedia.poster;
    });
}

if (mediaModal) {
    mediaModal.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;

        const focusables = Array.from(
            mediaModal.querySelectorAll('button:not([disabled]), iframe, video[controls], [href]')
        ).filter((el) => el.offsetParent !== null);

        if (!focusables.length) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
}

/* ---------- produtos ---------- */

document.querySelectorAll('.item .btn-buy').forEach((button) => {
    button.addEventListener('click', () => {
        addToCart(readProduct(button));
    });
});

document.querySelectorAll('.item .btn-ghost').forEach((button) => {
    button.addEventListener('click', () => {
        const product = readProduct(button);
        if (product) openMedia(product.name);
    });
});

/* ---------- inicialização ---------- */

items.forEach((item, i) => {
    item.setAttribute('aria-hidden', i === index ? 'false' : 'true');
});

setupVariants();
applyAccent(items[index]);
syncIndicators();
announce();
animatePrice(items[index]);
renderCart();
syncCartBadge();
startCycle(true);

/* ---------- meteoros de fundo ---------- */

const meteorCanvas = document.getElementById('meteors');

if (meteorCanvas) {
    const meteorCtx = meteorCanvas.getContext('2d', { alpha: true, desynchronized: true });
    const meteorStage = meteorCanvas.parentElement;
    const meteorMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const TAU = Math.PI * 2;
    const SPRITE_SIZE = 64;

    let meteorWidth = 0;
    let meteorHeight = 0;
    let meteorDpr = 1;
    let meteorLast = 0;
    let meteorRaf = 0;
    let meteorAccent = [0, 247, 255];
    let meteorAccent2 = [0, 102, 255];
    let meteorTarget = [0, 247, 255];
    let meteorTarget2 = [0, 102, 255];
    let meteorList = [];
    let starList = [];

    const rand = (min, max) => min + Math.random() * (max - min);
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    const meteorColor = (color, alpha) =>
        `rgba(${Math.round(color[0])}, ${Math.round(color[1])}, ${Math.round(color[2])}, ${alpha})`;

    const blendColor = (from, to, amount) => [
        from[0] + (to[0] - from[0]) * amount,
        from[1] + (to[1] - from[1]) * amount,
        from[2] + (to[2] - from[2]) * amount
    ];

    // Brilhos pré-renderizados: evita criar centenas de gradientes por quadro.
    const starSpriteA = document.createElement('canvas');
    const starSpriteB = document.createElement('canvas');
    const headSprite = document.createElement('canvas');

    [starSpriteA, starSpriteB, headSprite].forEach((sprite) => {
        sprite.width = SPRITE_SIZE;
        sprite.height = SPRITE_SIZE;
    });

    function paintSprite(sprite, color) {
        const ctx = sprite.getContext('2d');
        const half = SPRITE_SIZE / 2;
        const glow = ctx.createRadialGradient(half, half, 0, half, half, half);

        glow.addColorStop(0, meteorColor(color, 1));
        glow.addColorStop(0.32, meteorColor(color, 0.42));
        glow.addColorStop(1, meteorColor(color, 0));

        ctx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    }

    function parseRgbVar(value) {
        const parts = (value || '').split(',').map((part) => parseInt(part, 10));
        if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) return [0, 247, 255];
        return parts.slice(0, 3).map((part) => clamp(part, 0, 255));
    }

    function parseHexVar(value) {
        const hex = (value || '').trim().replace('#', '');
        if (!/^[0-9a-f]{6}$/i.test(hex)) return [0, 102, 255];
        return [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));
    }

    function readMeteorTheme() {
        const styles = getComputedStyle(document.documentElement);
        meteorTarget = parseRgbVar(styles.getPropertyValue('--accent-rgb'));
        meteorTarget2 = parseHexVar(styles.getPropertyValue('--accent-2'));
    }

    readMeteorTheme();
    meteorAccent = meteorTarget.slice();
    meteorAccent2 = meteorTarget2.slice();

    new MutationObserver(() => {
        readMeteorTheme();
        if (meteorMotion.matches) drawStaticSky();
    }).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['style']
    });

    function placeMeteor(meteor, initial) {
        const speed = rand(340, 900);

        meteor.angle = rand(0.48, 0.66);
        meteor.speed = speed;
        meteor.tail = speed * rand(0.22, 0.4);
        meteor.width = rand(1.3, 2.6);
        meteor.alpha = rand(0.55, 0.95);
        meteor.bias = Math.random();
        meteor.phase = Math.random() * TAU;
        meteor.age = initial ? rand(0.9, 2.2) : 0;

        const inView = initial || Math.random() < 0.5;

        if (inView) {
            meteor.x = rand(-40, meteorWidth + 40);
            meteor.y = rand(-20, meteorHeight + 20);
        } else if (Math.random() < 0.58) {
            meteor.x = rand(-meteorWidth * 0.15, meteorWidth * 1.1);
            meteor.y = -meteor.tail - rand(20, 90);
        } else {
            meteor.x = meteorWidth + meteor.tail + rand(10, 70);
            meteor.y = rand(-40, meteorHeight * 0.9);
        }
    }

    function makeStars() {
        const count = Math.round(clamp((meteorWidth * meteorHeight) / 7500, 90, 190));

        starList = Array.from({ length: count }, () => ({
            x: Math.random() * meteorWidth,
            y: Math.random() * meteorHeight,
            radius: rand(0.5, 1.8),
            alpha: rand(0.16, 0.6),
            phase: Math.random() * TAU,
            speed: rand(0.25, 0.9),
            bias: Math.random()
        }));
    }

    function drawStars(time, animate) {
        const ctx = meteorCtx;

        starList.forEach((star) => {
            const useAccent = star.bias < 0.5;
            const tint = useAccent ? meteorAccent : meteorAccent2;
            const twinkle = animate ? 0.72 + Math.sin(time * star.speed + star.phase) * 0.28 : 1;
            const alpha = star.alpha * twinkle;

            if (star.radius > 1.25) {
                const size = star.radius * 12;
                ctx.globalAlpha = alpha * 0.9;
                ctx.drawImage(
                    useAccent ? starSpriteA : starSpriteB,
                    star.x - size / 2,
                    star.y - size / 2,
                    size,
                    size
                );
                ctx.globalAlpha = 1;
            }

            ctx.fillStyle = meteorColor(blendColor(tint, [255, 255, 255], 0.55), alpha);
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.radius, 0, TAU);
            ctx.fill();
        });
    }

    function drawMeteor(meteor, time) {
        const ctx = meteorCtx;
        const appear = Math.min(1, meteor.age / 0.35);
        const shimmer = 0.92 + Math.sin(time * 4 + meteor.phase) * 0.08;
        const alpha = meteor.alpha * appear * shimmer;

        const dirX = -Math.sin(meteor.angle);
        const dirY = Math.cos(meteor.angle);
        const tailX = meteor.x - dirX * meteor.tail;
        const tailY = meteor.y - dirY * meteor.tail;

        const tint = blendColor(meteorAccent, meteorAccent2, meteor.bias);
        const hot = blendColor(tint, [255, 255, 255], 0.78);

        const halo = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
        halo.addColorStop(0, meteorColor(tint, alpha * 0.42));
        halo.addColorStop(0.4, meteorColor(tint, alpha * 0.16));
        halo.addColorStop(1, meteorColor(tint, 0));

        ctx.strokeStyle = halo;
        ctx.lineWidth = meteor.width * 5;
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        const trail = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
        trail.addColorStop(0, meteorColor(hot, alpha));
        trail.addColorStop(0.12, meteorColor(tint, alpha * 0.95));
        trail.addColorStop(0.6, meteorColor(tint, alpha * 0.32));
        trail.addColorStop(1, meteorColor(tint, 0));

        ctx.strokeStyle = trail;
        ctx.lineWidth = meteor.width;
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        const glowRadius = 11 + meteor.width * 7;
        ctx.globalAlpha = alpha * 0.92;
        ctx.drawImage(
            headSprite,
            meteor.x - glowRadius,
            meteor.y - glowRadius,
            glowRadius * 2,
            glowRadius * 2
        );
        ctx.globalAlpha = 1;

        ctx.fillStyle = meteorColor([255, 255, 255], alpha);
        ctx.beginPath();
        ctx.arc(meteor.x, meteor.y, meteor.width * 0.95, 0, TAU);
        ctx.fill();
    }

    function drawFrame(now, animate) {
        const ctx = meteorCtx;
        const dt = animate ? clamp((now - (meteorLast || now)) / 1000, 0, 0.05) : 0;
        const time = animate ? now / 1000 : 0;

        if (animate) {
            meteorLast = now;
            const colorBlend = Math.min(1, dt * 3.4);
            meteorAccent = blendColor(meteorAccent, meteorTarget, colorBlend);
            meteorAccent2 = blendColor(meteorAccent2, meteorTarget2, colorBlend);
        } else {
            meteorAccent = meteorTarget.slice();
            meteorAccent2 = meteorTarget2.slice();
        }

        paintSprite(starSpriteA, meteorAccent);
        paintSprite(starSpriteB, meteorAccent2);
        paintSprite(headSprite, blendColor(meteorAccent, [255, 255, 255], 0.55));

        ctx.clearRect(0, 0, meteorWidth, meteorHeight);
        ctx.lineCap = 'round';
        ctx.globalCompositeOperation = 'lighter';

        drawStars(time, animate);

        meteorList.forEach((meteor) => {
            if (animate) {
                meteor.age += dt;
                meteor.x -= Math.sin(meteor.angle) * meteor.speed * dt;
                meteor.y += Math.cos(meteor.angle) * meteor.speed * dt;

                if (meteor.x < -meteor.tail - 240 || meteor.y > meteorHeight + meteor.tail + 240) {
                    placeMeteor(meteor, false);
                    return;
                }
            }

            drawMeteor(meteor, time);
        });

        ctx.globalCompositeOperation = 'source-over';
    }

    function loop(now) {
        meteorRaf = window.requestAnimationFrame(loop);
        drawFrame(now, true);
    }

    function stopMeteors() {
        if (meteorRaf) window.cancelAnimationFrame(meteorRaf);
        meteorRaf = 0;
        meteorLast = 0;
    }

    function startMeteors() {
        if (meteorRaf || meteorMotion.matches || document.hidden) return;
        meteorLast = 0;
        meteorRaf = window.requestAnimationFrame(loop);
    }

    function drawStaticSky() {
        stopMeteors();
        drawFrame(0, false);
    }

    function resizeMeteors() {
        const rect = meteorStage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        meteorWidth = rect.width;
        meteorHeight = rect.height;
        meteorDpr = Math.min(window.devicePixelRatio || 1, 1.5);

        meteorCanvas.width = Math.round(meteorWidth * meteorDpr);
        meteorCanvas.height = Math.round(meteorHeight * meteorDpr);
        meteorCtx.setTransform(meteorDpr, 0, 0, meteorDpr, 0, 0);

        makeStars();

        const wanted = Math.round(clamp(meteorWidth / 70, 10, 24));
        meteorList = Array.from({ length: wanted }, () => {
            const meteor = {};
            placeMeteor(meteor, true);
            return meteor;
        });

        if (meteorMotion.matches) drawStaticSky();
    }

    meteorMotion.addEventListener('change', () => {
        if (meteorMotion.matches) drawStaticSky();
        else startMeteors();
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopMeteors();
        else startMeteors();
    });

    if ('ResizeObserver' in window) {
        new ResizeObserver(resizeMeteors).observe(meteorStage);
    } else {
        window.addEventListener('resize', resizeMeteors);
    }

    resizeMeteors();
    startMeteors();
}
