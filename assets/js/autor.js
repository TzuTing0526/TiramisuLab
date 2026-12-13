const ficha = document.querySelector('#ficha-autor');
if (ficha) {
  const { autor } = window.tiramisuConfig;
  for (const clave of ['nombre', 'cedula', 'correo']) {
    ficha.querySelector('[data-autor="' + clave + '"]').textContent = autor[clave] || 'Pendiente';
  }
  if (autor.foto) {
    const foto = ficha.querySelector('img');
    foto.src = autor.foto;
    foto.hidden = false;
  }
}
