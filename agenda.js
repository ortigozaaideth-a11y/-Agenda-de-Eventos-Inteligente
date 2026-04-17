// Variables globales
let eventos = [];
let eventoEditando = null;

// Elementos del DOM
const form = document.getElementById('event-form');
const tituloInput = document.getElementById('titulo');
const fechaInput = document.getElementById('fecha');
const descripcionInput = document.getElementById('descripcion');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');
const eventsList = document.getElementById('events-list');
const fechaDesdeInput = document.getElementById('fecha-desde');
const fechaHastaInput = document.getElementById('fecha-hasta');
const filterBtn = document.getElementById('filter-btn');
const clearFilterBtn = document.getElementById('clear-filter-btn');
const printBtn = document.getElementById('print-btn');

// Funciones de utilidad
function formatearFecha(fecha) {
  const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(fecha).toLocaleDateString('es-ES', opciones);
}

function mostrarError(elemento, mensaje) {
  const errorElement = elemento.parentElement.querySelector('.error-message') || document.createElement('div');
  errorElement.className = 'error-message';
  errorElement.textContent = mensaje;
  elemento.parentElement.appendChild(errorElement);
  elemento.style.borderColor = 'var(--danger-color)';
}

function limpiarErrores() {
  document.querySelectorAll('.error-message').forEach(el => el.remove());
  document.querySelectorAll('input, textarea').forEach(el => el.style.borderColor = 'var(--border-color)');
}

function validarFormulario() {
  limpiarErrores();
  let esValido = true;

  if (!tituloInput.value.trim()) {
    mostrarError(tituloInput, 'El título es obligatorio');
    esValido = false;
  }

  if (!fechaInput.value) {
    mostrarError(fechaInput, 'La fecha es obligatoria');
    esValido = false;
  } else {
    const fechaSeleccionada = new Date(fechaInput.value);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    if (fechaSeleccionada < hoy) {
      mostrarError(fechaInput, 'La fecha no puede ser anterior a hoy');
      esValido = false;
    }
  }

  return esValido;
}

// Funciones CRUD
function guardarEventos() {
  localStorage.setItem('eventos', JSON.stringify(eventos));
}

function cargarEventos() {
  const datos = localStorage.getItem('eventos');
  if (datos) {
    try {
      eventos = JSON.parse(datos);
    } catch (error) {
      eventos = [];
    }
  }
}

function crearEvento(titulo, fecha, descripcion) {
  const nuevoEvento = {
    id: Date.now(),
    titulo: titulo.trim(),
    fecha,
    descripcion: descripcion.trim()
  };
  eventos.push(nuevoEvento);
  guardarEventos();
  return nuevoEvento;
}

function actualizarEvento(id, titulo, fecha, descripcion) {
  const index = eventos.findIndex(evento => evento.id === id);
  if (index !== -1) {
    eventos[index] = { ...eventos[index], titulo: titulo.trim(), fecha, descripcion: descripcion.trim() };
    guardarEventos();
  }
}

function eliminarEvento(id) {
  eventos = eventos.filter(evento => evento.id !== id);
  guardarEventos();
  mostrarEventos();
}

// Funciones de UI
function mostrarEventos(filtrados = null) {
  const eventosAMostrar = filtrados || eventos;
  eventsList.innerHTML = '';

  if (eventosAMostrar.length === 0) {
    eventsList.innerHTML = '<div class="no-events">No hay eventos para mostrar</div>';
    return;
  }

  eventosAMostrar.sort((a, b) => new Date(a.fecha) - new Date(b.fecha)).forEach(evento => {
    const eventElement = document.createElement('div');
    eventElement.className = 'event-item';
    eventElement.innerHTML = `
      <div class="event-title">${evento.titulo}</div>
      <div class="event-date">${formatearFecha(evento.fecha)}</div>
      <div class="event-description">${evento.descripcion || 'Sin descripción'}</div>
      <div class="event-actions">
        <button class="btn btn-warning" data-action="edit" data-id="${evento.id}">Editar</button>
        <button class="btn btn-danger" data-action="delete" data-id="${evento.id}">Eliminar</button>
      </div>
    `;
    eventsList.appendChild(eventElement);
  });
}

function editarEvento(id) {
  const evento = eventos.find(e => e.id === id);
  if (evento) {
    eventoEditando = evento;
    tituloInput.value = evento.titulo;
    fechaInput.value = evento.fecha;
    descripcionInput.value = evento.descripcion;
    formTitle.textContent = 'Editar Evento';
    submitBtn.textContent = 'Actualizar Evento';
    cancelBtn.style.display = 'inline-block';
    tituloInput.focus();
  }
}

function resetearFormulario() {
  form.reset();
  eventoEditando = null;
  formTitle.textContent = 'Nuevo Evento';
  submitBtn.textContent = 'Guardar Evento';
  cancelBtn.style.display = 'none';
  limpiarErrores();
}

// Funciones de filtrado
function aplicarFiltro() {
  const fechaDesde = fechaDesdeInput.value;
  const fechaHasta = fechaHastaInput.value;

  if (!fechaDesde && !fechaHasta) {
    mostrarEventos();
    return;
  }

  let filtrados = eventos;

  if (fechaDesde) {
    filtrados = filtrados.filter(evento => evento.fecha >= fechaDesde);
  }

  if (fechaHasta) {
    filtrados = filtrados.filter(evento => evento.fecha <= fechaHasta);
  }

  mostrarEventos(filtrados);
}

function limpiarFiltro() {
  fechaDesdeInput.value = '';
  fechaHastaInput.value = '';
  mostrarEventos();
}

// Event listeners
form.addEventListener('submit', function(e) {
  e.preventDefault();

  if (!validarFormulario()) return;

  const titulo = tituloInput.value;
  const fecha = fechaInput.value;
  const descripcion = descripcionInput.value;

  if (eventoEditando) {
    actualizarEvento(eventoEditando.id, titulo, fecha, descripcion);
  } else {
    crearEvento(titulo, fecha, descripcion);
  }

  resetearFormulario();
  mostrarEventos();
});

cancelBtn.addEventListener('click', resetearFormulario);

eventsList.addEventListener('click', function(e) {
  const button = e.target.closest('button[data-action]');
  if (!button) return;

  const action = button.dataset.action;
  const id = parseInt(button.dataset.id);

  if (action === 'edit') {
    editarEvento(id);
  } else if (action === 'delete') {
    if (confirm('¿Estás seguro de que quieres eliminar este evento?')) {
      eliminarEvento(id);
    }
  }
});

filterBtn.addEventListener('click', aplicarFiltro);
clearFilterBtn.addEventListener('click', limpiarFiltro);
printBtn.addEventListener('click', () => window.print());

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
  cargarEventos();
  mostrarEventos();
  cancelBtn.style.display = 'none';
});