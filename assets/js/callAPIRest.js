function cargarJSON(archivo) {
  return $.ajax({ url: 'assets/datos/' + archivo + '.json', dataType: 'json', timeout: 8000 });
}

let catalogoPendiente;
function cargarCatalogo() {
  catalogoPendiente ??= cargarJSON('productos');
  return catalogoPendiente;
}

const tarifa = new Intl.NumberFormat('es-CR', {
  style: 'currency', currency: 'CRC', maximumFractionDigits: 0
});

const carrusel = document.querySelector('#vitrina');
if (carrusel) {
  cargarCatalogo().then(catalogo => {
    const bandeja = carrusel.querySelector('.carousel-inner');
    const slides = catalogo.filter(sabor => sabor.imagen).map((sabor, indice) => {
      const slide = document.createElement('div');
      slide.className = indice === 0 ? 'carousel-item active' : 'carousel-item';
      const imagen = new Image();
      imagen.src = sabor.imagen;
      imagen.alt = sabor.alt;
      const etiqueta = document.createElement('p');
      etiqueta.className = 'slide-label';
      etiqueta.textContent = sabor.nombre;
      slide.append(imagen, etiqueta);
      return slide;
    });
    bandeja.append(...slides);
    if (window.bootstrap) {
      window.bootstrap.Carousel.getOrCreateInstance(carrusel, { interval: false });
    }
  }).catch(() => {
    carrusel.hidden = true;
  });
}

async function consultarTasas() {
  const respuesta = await fetch('https://api.frankfurter.dev/v2/rates?base=CRC&quotes=USD,EUR', {
    signal: AbortSignal.timeout(8000)
  });
  if (!respuesta.ok) throw new Error('Tipo de cambio no disponible');
  const filas = await respuesta.json();
  return Object.fromEntries(filas.map(fila => [fila.quote, fila.rate]));
}
