const galeria = document.querySelector('#galeria');
if (galeria) {
  const visor = document.querySelector('#visor');
  cargarCatalogo().then(catalogo => {
    for (const sabor of catalogo.filter(item => item.imagen)) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'gallery-photo';
      const imagen = new Image();
      imagen.src = sabor.imagen;
      imagen.alt = sabor.alt;
      const caption = document.createElement('span');
      caption.textContent = sabor.nombre;
      boton.append(imagen, caption);
      galeria.append(boton);
    }

    $(galeria).on('click', '.gallery-photo', function () {
      const foto = this.querySelector('img');
      $(visor.querySelector('img')).attr({ src: foto.src, alt: foto.alt });
      visor.showModal();
    });
  }).catch(() => {
    galeria.textContent = 'No se pudo cargar la galería. Recarga la página para intentarlo de nuevo.';
  });
}
