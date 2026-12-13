const selectorEspecial = document.getElementById('especial');
const detalleEspecial = document.getElementById('detalle-especial');

Promise.all([cargarCatalogo(), cargarJSON('especiales')]).then(([catalogo, especiales]) => {
  const opciones = especiales.map(especial => ({
    ...catalogo.find(producto => producto.id === especial.id),
    detalle: especial.detalle
  })).filter(opcion => opcion.id);

  if (!opciones.length) throw new Error('No hay especiales');
  for (const opcion of opciones) {
    selectorEspecial.add(new Option(opcion.nombre, opcion.id));
  }

  function mostrarEspecial() {
    const producto = opciones.find(opcion => opcion.id === selectorEspecial.value);
    const foto = new Image();
    foto.src = producto.imagen;
    foto.alt = producto.alt;
    const titulo = document.createElement('h3');
    titulo.textContent = producto.nombre;
    const texto = document.createElement('p');
    texto.textContent = producto.detalle;
    const contenido = document.createElement('div');
    contenido.append(titulo, texto);
    detalleEspecial.replaceChildren(foto, contenido);
  }

  selectorEspecial.disabled = false;
  selectorEspecial.addEventListener('change', mostrarEspecial);
  mostrarEspecial();
}).catch(() => {
  detalleEspecial.textContent = 'No se pudieron cargar los sabores especiales.';
});
