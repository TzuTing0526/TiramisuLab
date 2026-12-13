const estadoCatalogo = document.querySelector('#estado-catalogo');
cargarCatalogo().then(iniciarTienda).catch(() => {
  estadoCatalogo.textContent = 'No se pudo cargar el catálogo. Abre el sitio desde el servidor local o recarga la página.';
  document.querySelector('#open-cart').disabled = true;
});

function iniciarTienda(catalogo) {
  const products = Object.fromEntries(catalogo.map(item => [item.id, item]));
  const maxQuantity = 99;
  const storageKey = 'tiramisu-lab-cart-v1';
  const dialog = document.querySelector('#cart');
  const items = document.querySelector('#items');
  const checkout = document.querySelector('#checkout');
  const selectorMoneda = document.querySelector('#moneda');
  const selectorCategoria = document.querySelector('#categoria');
  const precios = [];
  let moneda = 'CRC';
  let tasa = 1;
  let tasasPendientes;
  const mostrarPrecio = cantidad => new Intl.NumberFormat('es-CR', {
    style: 'currency', currency: moneda, maximumFractionDigits: moneda === 'CRC' ? 0 : 2
  }).format(cantidad * tasa);
  const catalogElement = document.querySelector('#productos');

  for (const item of catalogo) {
    const article = document.createElement('article');
    article.dataset.categoria = item.categoria;
    const visual = new Image();
    visual.className = 'product-image';
    visual.src = item.imagen;
    visual.alt = item.alt;
    visual.loading = 'lazy';
    const heading = document.createElement('div');
    heading.className = 'product-name';
    const nombre = document.createElement('h3');
    nombre.textContent = item.nombre;
    const precio = document.createElement('strong');
    precio.textContent = mostrarPrecio(item.precio);
    precios.push({ elemento: precio, valor: item.precio });
    heading.append(nombre, precio);
    const descripcion = document.createElement('p');
    descripcion.textContent = item.descripcion;
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'outline add';
    boton.dataset.add = item.id;
    boton.setAttribute('aria-label', 'Agregar ' + item.nombre + ' al carrito');
    boton.textContent = 'Agregar al carrito';
    article.append(visual, heading, descripcion, boton);
    catalogElement.append(article);
  }

  selectorCategoria.addEventListener('change', () => {
    for (const tarjeta of catalogElement.children) {
      tarjeta.hidden = Boolean(selectorCategoria.value && tarjeta.dataset.categoria !== selectorCategoria.value);
    }
  });

  selectorMoneda.addEventListener('change', async () => {
    const seleccion = selectorMoneda.value;
    estadoCatalogo.textContent = '';
    try {
      if (seleccion !== 'CRC') {
        estadoCatalogo.textContent = 'Consultando el tipo de cambio…';
        tasasPendientes ??= consultarTasas();
        const tasas = await tasasPendientes;
        if (seleccion !== selectorMoneda.value) return;
        tasa = tasas[seleccion];
        if (!Number.isFinite(tasa) || tasa <= 0) throw new Error('Tipo de cambio no disponible');
        estadoCatalogo.textContent = 'Conversión de referencia. El pedido se calcula en colones.';
      } else {
        tasa = 1;
      }
      moneda = seleccion;
    } catch {
      tasasPendientes = undefined;
      if (seleccion !== selectorMoneda.value) return;
      selectorMoneda.value = moneda = 'CRC';
      tasa = 1;
      estadoCatalogo.textContent = 'No se pudo obtener el tipo de cambio. Los precios se muestran en colones.';
    }
    for (const { elemento, valor } of precios) elemento.textContent = mostrarPrecio(valor);
    renderCart();
  });

  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
      return Object.fromEntries(Object.keys(products).map(id => {
        const quantity = saved[id];
        return [id, Number.isInteger(quantity) && quantity > 0 ? Math.min(quantity, maxQuantity) : 0];
      }));
    } catch {
      return Object.fromEntries(Object.keys(products).map(id => [id, 0]));
    }
  }

  const cart = loadCart();
  const getCount = () => Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = (id, quantity) => products[id].precio * quantity;
  const getTotal = () => Object.entries(cart).reduce((sum, [id, quantity]) => sum + subtotal(id, quantity), 0);

  function renderCart() {
    const count = getCount();
    document.querySelector('#count').textContent = count;
    document.querySelector('#total').textContent = mostrarPrecio(getTotal());
    document.querySelector('#empty').hidden = count > 0;
    checkout.hidden = count === 0;
    items.innerHTML = Object.entries(cart).filter(([, quantity]) => quantity > 0)
      .map(([id, quantity]) => `
        <li class="line-item">
          <div><strong>${products[id].nombre}</strong><small>${mostrarPrecio(subtotal(id, quantity))}</small></div>
          <div class="quantity">
            <button class="outline" type="button" data-id="${id}" data-step="-1" aria-label="Quitar una unidad de ${products[id].nombre}">−</button>
            <span>${quantity}</span>
            <button class="outline" type="button" data-id="${id}" data-step="1" aria-label="Añadir una unidad de ${products[id].nombre}" aria-disabled="${quantity === maxQuantity}">+</button>
          </div>
        </li>`).join('');
  }

  function updateQuantity(id, step) {
    cart[id] = Math.max(0, Math.min(maxQuantity, cart[id] + step));
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch {
      // El carrito sigue disponible en memoria durante esta visita.
    }
    renderCart();
  }

  document.querySelector('#open-cart').addEventListener('click', () => dialog.showModal());

  document.querySelectorAll('[data-add]').forEach(button => {
    button.addEventListener('click', () => {
      updateQuantity(button.dataset.add, 1);
      dialog.showModal();
    });
  });

  items.addEventListener('click', event => {
    const button = event.target.closest('button[data-id]');
    if (!button) return;
    const { id, step } = button.dataset;
    updateQuantity(id, Number(step));
    const focusTarget = items.querySelector(`[data-id="${id}"][data-step="${step}"]`);
    (focusTarget || dialog.querySelector('.close')).focus();
  });

  checkout.addEventListener('submit', event => {
    event.preventDefault();
    const customer = document.querySelector('#customer').value.trim();
    if (!customer) {
      document.querySelector('#customer').focus();
      return;
    }
    if (!getCount()) return;
    const order = Object.entries(cart).filter(([, quantity]) => quantity > 0)
      .map(([id, quantity]) => `• ${quantity} × Tiramisú ${products[id].nombre} — ${tarifa.format(subtotal(id, quantity))}`);
    const message = [
      `Hola, Tiramisú Lab. Soy ${customer} y quisiera hacer este pedido:`,
      '', ...order, '', `Total de productos: ${tarifa.format(getTotal())}`,
      '¿Me confirman cómo coordinar la entrega y el pago?'
    ].join('\n');
    window.location.assign(`https://wa.me/50672808088?text=${encodeURIComponent(message)}`);
  });

  renderCart();
}
