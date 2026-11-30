export const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  USERNAME: /^[a-zA-Z0-9._-]{3,30}$/,
  PASSWORD_MIN: /^.{6,}$/,
  DATE_ISO: /^\d{4}-\d{2}-\d{2}$/,
  TIME_24H: /^([01]\d|2[0-3]):([0-5]\d)$/,
  POSITIVE_DECIMAL: /^(?:[1-9]\d*|0)(?:\.\d{1,2})?$/,
  COORDINATE: /^-?\d+(?:\.\d+)?$/,
};

export const validateLoginForm = ({ identifier, password }) => {
  const errors = {};
  const value = (identifier || '').trim();

  if (!value) {
    errors.identifier = 'Ingresa tu correo electrónico o nombre de usuario.';
  } else if (value.includes('@') && !REGEX.EMAIL.test(value)) {
    errors.identifier = 'El formato del correo electrónico no es válido.';
  } else if (!value.includes('@') && !REGEX.USERNAME.test(value)) {
    errors.identifier =
      'El usuario debe tener entre 3 y 30 caracteres alfanuméricos.';
  }

  if (!password || !REGEX.PASSWORD_MIN.test(password)) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  }

  return errors;
};

export const validateRegisterForm = ({
  nombre,
  username,
  email,
  password,
  confirmPassword,
}) => {
  const errors = {};

  if (!nombre || nombre.trim().length < 2) {
    errors.nombre = 'Ingresa tu nombre completo (mínimo 2 caracteres).';
  }

  if (!username || !REGEX.USERNAME.test(username.trim())) {
    errors.username =
      'El usuario debe tener 3-30 caracteres (letras, números, . _ -).';
  }

  if (!email || !REGEX.EMAIL.test(email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  if (!password || !REGEX.PASSWORD_MIN.test(password)) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  return errors;
};

export const validateViajeForm = ({
  nombre,
  fecha_inicio,
  fecha_fin,
  presupuesto,
  estado,
}) => {
  const errors = {};

  if (!nombre || nombre.trim().length < 3) {
    errors.nombre = 'El nombre del viaje debe tener al menos 3 caracteres.';
  }

  if (!fecha_inicio || !REGEX.DATE_ISO.test(fecha_inicio)) {
    errors.fecha_inicio = 'Selecciona una fecha de inicio válida.';
  }

  if (!fecha_fin || !REGEX.DATE_ISO.test(fecha_fin)) {
    errors.fecha_fin = 'Selecciona una fecha de finalización válida.';
  } else if (fecha_inicio && fecha_fin < fecha_inicio) {
    errors.fecha_fin =
      'La fecha de fin no puede ser anterior a la fecha de inicio.';
  }

  const numericBudget = Number(presupuesto);
  if (
    presupuesto === '' ||
    presupuesto === null ||
    presupuesto === undefined ||
    Number.isNaN(numericBudget) ||
    numericBudget <= 0
  ) {
    errors.presupuesto = 'El presupuesto debe ser un número positivo mayor a 0.';
  }

  if (!estado) {
    errors.estado = 'Selecciona el estado del viaje.';
  }

  return errors;
};

export const validateDestinoForm = ({ viaje, nombre, latitud, longitud }) => {
  const errors = {};

  if (!viaje) {
    errors.viaje = 'Selecciona un viaje asociado.';
  }

  if (!nombre || nombre.trim().length < 2) {
    errors.nombre = 'Ingresa el nombre del destino (mínimo 2 caracteres).';
  }

  const latStr = String(latitud ?? '').trim();
  const lngStr = String(longitud ?? '').trim();
  const lat = Number(latStr);
  const lng = Number(lngStr);

  if (!latStr || !REGEX.COORDINATE.test(latStr) || Number.isNaN(lat) || lat < -90 || lat > 90) {
    errors.latitud = 'La latitud debe estar entre -90 y 90.';
  }

  if (!lngStr || !REGEX.COORDINATE.test(lngStr) || Number.isNaN(lng) || lng < -180 || lng > 180) {
    errors.longitud = 'La longitud debe estar entre -180 y 180.';
  }

  return errors;
};

export const validateActividadForm = (
  { viaje, nombre, fecha, hora },
  viajeSeleccionado
) => {
  const errors = {};

  if (!viaje) {
    errors.viaje = 'Selecciona un viaje.';
  } else if (
    viajeSeleccionado &&
    (viajeSeleccionado.estado === 'finalizado' ||
      viajeSeleccionado.estado === 'cancelado')
  ) {
    errors.viaje =
      'No se pueden agregar actividades a un viaje finalizado o cancelado.';
  }

  if (!nombre || nombre.trim().length < 2) {
    errors.nombre = 'Ingresa el nombre de la actividad.';
  }

  if (!fecha || !REGEX.DATE_ISO.test(fecha)) {
    errors.fecha = 'Selecciona una fecha válida.';
  } else if (viajeSeleccionado) {
    if (
      fecha < viajeSeleccionado.fecha_inicio ||
      fecha > viajeSeleccionado.fecha_fin
    ) {
      errors.fecha = `La fecha debe estar dentro del rango del viaje (${viajeSeleccionado.fecha_inicio} a ${viajeSeleccionado.fecha_fin}).`;
    }
  }

  if (!hora || !REGEX.TIME_24H.test(hora)) {
    errors.hora = 'Ingresa una hora válida (HH:MM).';
  }

  return errors;
};

export const validateGastoForm = (
  { viaje, descripcion, categoria, monto, fecha },
  viajeSeleccionado
) => {
  const errors = {};

  if (!viaje) {
    errors.viaje = 'Selecciona un viaje.';
  } else if (
    viajeSeleccionado &&
    (viajeSeleccionado.estado === 'finalizado' ||
      viajeSeleccionado.estado === 'cancelado')
  ) {
    errors.viaje =
      'No se pueden registrar gastos en un viaje finalizado o cancelado.';
  }

  if (!descripcion || descripcion.trim().length < 2) {
    errors.descripcion = 'Ingresa una descripción para el gasto.';
  }

  if (!categoria) {
    errors.categoria = 'Selecciona una categoría.';
  }

  const numericAmount = Number(monto);
  if (
    monto === '' ||
    monto === null ||
    monto === undefined ||
    Number.isNaN(numericAmount) ||
    numericAmount <= 0
  ) {
    errors.monto = 'El monto debe ser un número positivo mayor a 0.';
  }

  if (!fecha || !REGEX.DATE_ISO.test(fecha)) {
    errors.fecha = 'Selecciona una fecha válida.';
  }

  return errors;
};

export const validateSitioCulturalForm = ({ viaje, nombre, tipo }) => {
  const errors = {};
  if (!viaje) {
    errors.viaje = 'Selecciona un viaje asociado.';
  }
  if (!nombre || nombre.trim().length < 2) {
    errors.nombre = 'Ingresa el nombre del sitio cultural.';
  }
  if (!tipo) {
    errors.tipo = 'Selecciona el tipo cultural.';
  }
  return errors;
};

export const validateNotaForm = ({ viaje, titulo, contenido }) => {
  const errors = {};
  if (!viaje) {
    errors.viaje = 'Selecciona un viaje.';
  }
  if (!titulo || titulo.trim().length < 2) {
    errors.titulo = 'Ingresa un título para la nota.';
  }
  if (!contenido || contenido.trim().length < 2) {
    errors.contenido = 'Ingresa el contenido de la nota.';
  }
  return errors;
};
