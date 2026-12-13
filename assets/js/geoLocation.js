const mapa = document.querySelector('#mapa');
if (mapa) {
  const { destino, mapsEmbedKey } = window.tiramisuConfig;
  const enlace = document.querySelector('#ruta');
  const estado = document.querySelector('#estado-mapa');
  const boton = document.querySelector('#geolocalizar');

  function mostrarMapa(origen = '') {
    const params = new URLSearchParams({ api: '1', destination: destino, travelmode: 'driving' });
    if (origen) params.set('origin', origen);
    enlace.href = 'https://www.google.com/maps/dir/?' + params;
    if (mapsEmbedKey) {
      const parametros = origen ? { origin: origen, destination: destino, mode: 'driving' } : { q: destino };
      mapa.src = 'https://www.google.com/maps/embed/v1/' + (origen ? 'directions' : 'place') + '?' +
        new URLSearchParams({ key: mapsEmbedKey, ...parametros });
    } else {
      mapa.src = 'https://www.google.com/maps?' + new URLSearchParams({ q: origen || destino, output: 'embed' });
    }
  }

  mostrarMapa();
  boton.addEventListener('click', () => {
    if (!navigator.geolocation) {
      estado.textContent = 'El navegador no ofrece geolocalización. Puedes indicar el origen en Google Maps.';
      return;
    }
    boton.disabled = true;
    estado.textContent = 'Buscando tu ubicación…';
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      mostrarMapa(coords.latitude + ',' + coords.longitude);
      estado.textContent = mapsEmbedKey ? 'Ruta solicitada a Google Maps.' : 'Tu ubicación aparece en el mapa. Abre la ruta para ver las indicaciones en Google Maps.';
      boton.disabled = false;
    }, () => {
      estado.textContent = 'No se pudo obtener tu ubicación. Puedes indicar el origen en Google Maps.';
      boton.disabled = false;
    }, { timeout: 10000, maximumAge: 60000 });
  });
}
