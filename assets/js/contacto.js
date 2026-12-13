const formulario = document.querySelector('#registro');
if (formulario) {
  const nacimiento = formulario.elements.nacimiento;
  const ingreso = formulario.elements.ingreso;
  const rango = document.querySelector('#rango');
  const mostrarIngreso = () => {
    const limite = Number(ingreso.value);
    rango.textContent = limite === Number(ingreso.max)
      ? tarifa.format(limite) + ' o más'
      : tarifa.format(limite) + ' a ' + tarifa.format(limite + Number(ingreso.step) - 1);
  };
  ingreso.addEventListener('input', mostrarIngreso);
  mostrarIngreso();
  const hoy = new Date();
  nacimiento.max = [hoy.getFullYear(), String(hoy.getMonth() + 1).padStart(2, '0'), String(hoy.getDate()).padStart(2, '0')].join('-');
  const calcularEdad = () => {
    const [anio, mes, dia] = nacimiento.value.split('-').map(Number);
    const antesDelCumple = hoy.getMonth() + 1 < mes || (hoy.getMonth() + 1 === mes && hoy.getDate() < dia);
    formulario.elements.edad.value = anio ? hoy.getFullYear() - anio - Number(antesDelCumple) : '';
  };
  nacimiento.addEventListener('input', calcularEdad);
  const estado = document.querySelector('#estado-registro');
  formulario.addEventListener('submit', async event => {
    event.preventDefault();
    if (!formulario.elements.nombre.value.trim()) {
      estado.textContent = 'Escribe tu nombre completo.';
      formulario.elements.nombre.focus();
      return;
    }
    if (!formulario.querySelector('[name="grado"]:checked')) {
      estado.textContent = 'Selecciona al menos un grado académico.';
      formulario.querySelector('[name="grado"]').focus();
      return;
    }
    calcularEdad();
    const boton = formulario.querySelector('button[type="submit"]');
    if (boton.disabled) return;
    boton.disabled = true;
    estado.textContent = 'Enviando…';
    try {
      const datos = new FormData(formulario);
      datos.set('grado', datos.getAll('grado').join(', '));
      datos.set('ingreso', rango.textContent);
      if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(formulario.action)) throw new Error();
      const respuesta = await fetch(formulario.action, {
        method: 'POST', body: new URLSearchParams(datos), headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(20000)
      });
      const resultado = await respuesta.json();
      if (!respuesta.ok || ![true, 'true'].includes(resultado.success)) throw new Error();
      estado.textContent = '';
      document.querySelector('#confirmacion-registro').showModal();
    } catch {
      estado.textContent = 'No pudimos confirmar el envío. Conservamos tus datos en pantalla. Inténtalo de nuevo o contáctanos por WhatsApp.';
    } finally {
      boton.disabled = false;
    }
  });
}

