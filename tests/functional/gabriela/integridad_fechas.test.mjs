
/**
 * TravelMate - Pruebas funcionales de integridad de fechas.
 *
 * Responsable: Gabriela.
 * Herramienta: Selenium WebDriver.
 * Etapa: G07.05.
 *
 * Estas pruebas comprueban que las modificaciones de las
 * fechas de un viaje no dejen actividades activas fuera
 * del periodo establecido.
 *
 * Trazabilidad: DEF-G06-01.
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';

import {
  crearNavegador,
  verificarServicios,
  irA,
  escribir,
  clic,
  esperar,
  iniciarSesion,
  crearUsuario,
  crearViaje,
  api,
} from '../helpers.mjs';


// ======================================================
// CONSTANTES DE LAS PRUEBAS
// ======================================================

const FECHA_INICIO = '2026-12-10';
const FECHA_FIN = '2026-12-20';

const MENSAJE_INTEGRIDAD =
  'No se pueden modificar las fechas del viaje ' +
  'porque existen actividades activas fuera del nuevo periodo.';


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

/**
 * Crea un usuario, un viaje y una actividad mediante
 * la API real del backend.
 *
 * Cada prueba utiliza sus propios registros para evitar
 * dependencias entre los casos funcionales.
 */
async function prepararEscenario(prefijo, fechaActividad) {
  const usuario = await crearUsuario(prefijo);

  const viaje = await crearViaje(usuario.token, {
    nombre: 'Viaje integridad Gabriela',
    fecha_inicio: FECHA_INICIO,
    fecha_fin: FECHA_FIN,
    presupuesto: '1000000',
  });

  const respuesta = await api(
    'POST',
    '/actividades/',
    {
      viaje: viaje.id_viaje,
      nombre: 'Tour de integridad',
      fecha: fechaActividad,
      hora: '09:00:00',
      descripcion: 'Actividad para verificar integridad',
    },
    usuario.token
  );

  // La actividad debe existir antes de probar la edición.
  assert.equal(
    respuesta.status,
    201,
    JSON.stringify(respuesta.datos)
  );

  assert.ok(viaje.id_viaje);
  assert.ok(respuesta.datos.id_actividad);

  return {
    usuario,
    viaje,
    actividad: respuesta.datos,
  };
}


/**
 * Abre el formulario de edición del viaje indicado.
 */
async function abrirEdicionViaje(driver, idViaje) {
  await irA(driver, '/viajes');

  await esperar(driver, `viaje-card-${idViaje}`);

  await clic(driver, `edit-viaje-${idViaje}`);

  await esperar(driver, 'viaje-form');

  await esperar(driver, 'viaje-fecha-inicio-input');
  await esperar(driver, 'viaje-fecha-fin-input');
}


/**
 * Comprueba que el formulario muestre exactamente
 * el mensaje de la regla de integridad de fechas.
 */
async function verificarMensajeIntegridad(driver) {
  const alerta = await esperar(
    driver,
    'viaje-form-server-error'
  );

  const mensaje = await alerta.getText();

  assert.ok(
    mensaje.includes(MENSAJE_INTEGRIDAD),
    `Mensaje inesperado: ${mensaje}`
  );

  // El formulario debe permanecer abierto.
  await esperar(driver, 'viaje-form');
}


/**
 * Consulta nuevamente el viaje y la actividad mediante
 * la API para verificar que los datos originales
 * no fueron modificados.
 */
async function verificarPersistenciaOriginal(
  escenario,
  fechaActividad
) {
  const { usuario, viaje, actividad } = escenario;

  const respuestaViaje = await api(
    'GET',
    `/viajes/${viaje.id_viaje}/`,
    null,
    usuario.token
  );

  assert.equal(respuestaViaje.status, 200);

  assert.equal(
    respuestaViaje.datos.fecha_inicio,
    FECHA_INICIO
  );

  assert.equal(
    respuestaViaje.datos.fecha_fin,
    FECHA_FIN
  );

  assert.equal(respuestaViaje.datos.activo, true);

  assert.equal(
    respuestaViaje.datos.estado,
    'planeado'
  );

  const respuestaActividad = await api(
    'GET',
    `/actividades/${actividad.id_actividad}/`,
    null,
    usuario.token
  );

  assert.equal(respuestaActividad.status, 200);

  assert.equal(
    respuestaActividad.datos.fecha,
    fechaActividad
  );

  assert.equal(
    respuestaActividad.datos.viaje,
    viaje.id_viaje
  );

  assert.equal(
    respuestaActividad.datos.activo,
    true
  );

  // Se registra información útil para la documentación.
  console.log(
    `[Persistencia] Viaje: ${viaje.id_viaje}`
  );

  console.log(
    `[Persistencia] Actividad: ${actividad.id_actividad}`
  );

  console.log(
    `[Persistencia] Usuario: ${usuario.usuario}`
  );

  console.log(
    `[Persistencia] Inicio: ${respuestaViaje.datos.fecha_inicio}`
  );

  console.log(
    `[Persistencia] Fin: ${respuestaViaje.datos.fecha_fin}`
  );

  console.log(
    `[Persistencia] Fecha actividad: ${respuestaActividad.datos.fecha}`
  );
}


/**
 * Comprueba adicionalmente que la API rechace
 * directamente la modificación con HTTP 400.
 *
 * Esta comprobación es independiente de la interacción
 * realizada previamente mediante Selenium.
 */
async function verificarRechazoApi(escenario, cambios) {
  const respuesta = await api(
    'PATCH',
    `/viajes/${escenario.viaje.id_viaje}/`,
    cambios,
    escenario.usuario.token
  );

  assert.equal(
    respuesta.status,
    400,
    JSON.stringify(respuesta.datos)
  );

  assert.equal(
    respuesta.datos.detail,
    MENSAJE_INTEGRIDAD
  );

  console.log(
    '[API] HTTP 400: modificación incompatible rechazada.'
  );
}


// ======================================================
// FUNCIONES AUXILIARES - SEGUNDO BLOQUE DE INTEGRIDAD
// ======================================================

/**
 * Crea una actividad adicional dentro del viaje
 * utilizado por el escenario de prueba.
 */
async function crearActividadAdicional(
  escenario,
  nombre,
  fecha
) {
  const respuesta = await api(
    'POST',
    '/actividades/',
    {
      viaje: escenario.viaje.id_viaje,
      nombre,
      fecha,
      hora: '15:00:00',
      descripcion: 'Actividad adicional de integridad',
    },
    escenario.usuario.token
  );

  assert.equal(
    respuesta.status,
    201,
    JSON.stringify(respuesta.datos)
  );

  assert.ok(respuesta.datos.id_actividad);

  return respuesta.datos;
}


/**
 * Modifica las fechas mediante la interfaz grafica.
 *
 * Espera que el formulario desaparezca, indicando
 * que la operacion de guardado ha terminado.
 */
async function guardarNuevasFechas(
  driver,
  fechaInicio,
  fechaFin
) {
  await escribir(
    driver,
    'viaje-fecha-inicio-input',
    fechaInicio
  );

  await escribir(
    driver,
    'viaje-fecha-fin-input',
    fechaFin
  );

  const inicio = await esperar(
    driver,
    'viaje-fecha-inicio-input'
  );

  const fin = await esperar(
    driver,
    'viaje-fecha-fin-input'
  );

  assert.equal(
    await inicio.getProperty('value'),
    fechaInicio
  );

  assert.equal(
    await fin.getProperty('value'),
    fechaFin
  );

  await clic(driver, 'viaje-form-submit');

  // Esperar a que el formulario deje de estar visible.
  await driver.wait(async () => {
    const visible = await driver.executeScript(`
      const formulario = document.querySelector(
        '[data-testid="viaje-form"]'
      );

      return Boolean(
        formulario &&
        formulario.getClientRects().length > 0
      );
    `);

    return !visible;
  }, 15000);

  console.log(
    '[UI] Formulario cerrado despues de guardar.'
  );
}


/**
 * Verifica que las nuevas fechas fueron guardadas
 * correctamente mediante la API real.
 */
async function verificarViajeActualizado(
  escenario,
  fechaInicio,
  fechaFin
) {
  const respuesta = await api(
    'GET',
    `/viajes/${escenario.viaje.id_viaje}/`,
    null,
    escenario.usuario.token
  );

  assert.equal(respuesta.status, 200);

  assert.equal(
    respuesta.datos.fecha_inicio,
    fechaInicio
  );

  assert.equal(
    respuesta.datos.fecha_fin,
    fechaFin
  );

  assert.equal(respuesta.datos.activo, true);

  assert.equal(
    respuesta.datos.estado,
    'planeado'
  );

  console.log(
    `[Persistencia] Viaje: ${escenario.viaje.id_viaje}`
  );

  console.log(
    `[Persistencia] Usuario: ${escenario.usuario.usuario}`
  );

  console.log(
    `[Persistencia] Inicio: ${respuesta.datos.fecha_inicio}`
  );

  console.log(
    `[Persistencia] Fin: ${respuesta.datos.fecha_fin}`
  );

  return respuesta.datos;
}


/**
 * Comprueba que una actividad conserve su fecha,
 * su viaje y su estado activo.
 */
async function verificarActividadConservada(
  escenario,
  actividad,
  fechaEsperada
) {
  const respuesta = await api(
    'GET',
    `/actividades/${actividad.id_actividad}/`,
    null,
    escenario.usuario.token
  );

  assert.equal(respuesta.status, 200);

  assert.equal(
    respuesta.datos.fecha,
    fechaEsperada
  );

  assert.equal(
    respuesta.datos.viaje,
    escenario.viaje.id_viaje
  );

  assert.equal(respuesta.datos.activo, true);

  console.log(
    `[Persistencia] Actividad: ${actividad.id_actividad}`
  );

  console.log(
    `[Persistencia] Fecha actividad: ${respuesta.datos.fecha}`
  );

  console.log(
    '[Persistencia] Actividad activa y conservada.'
  );
}


// ======================================================
// SUITE DE PRUEBAS FUNCIONALES
// ======================================================

describe('Integridad de fechas - Gabriela (Selenium)', () => {
  let driver;

  before(async () => {
    await verificarServicios();
    driver = await crearNavegador();
  });

  after(async () => {
    await driver?.quit();
  });


  // ====================================================
  // PF-G31 - REDUCCION INCOMPATIBLE DE LA FECHA FINAL
  // ====================================================

  it('PF-G31 rechaza reducir la fecha final dejando actividades fuera', async () => {
    const fechaActividad = '2026-12-18';

    // 1. Preparar los registros independientes.
    const escenario = await prepararEscenario(
      'g31',
      fechaActividad
    );

    // 2. Iniciar sesión mediante la interfaz gráfica.
    await iniciarSesion(
      driver,
      escenario.usuario.usuario,
      escenario.usuario.password
    );

    // 3. Abrir la edición del viaje.
    await abrirEdicionViaje(
      driver,
      escenario.viaje.id_viaje
    );

    // 4. Reducir la fecha final al 15 de diciembre.
    await escribir(
      driver,
      'viaje-fecha-fin-input',
      '2026-12-15'
    );

    const campoFinal = await esperar(
      driver,
      'viaje-fecha-fin-input'
    );

    assert.equal(
      await campoFinal.getProperty('value'),
      '2026-12-15'
    );

    // 5. Intentar guardar los cambios.
    await clic(driver, 'viaje-form-submit');

    // 6. Verificar el rechazo visible para el usuario.
    await verificarMensajeIntegridad(driver);

    // 7. Comprobar que la edición no modificó los datos.
    await verificarPersistenciaOriginal(
      escenario,
      fechaActividad
    );

    // 8. Confirmar directamente la respuesta HTTP 400.
    await verificarRechazoApi(escenario, {
      fecha_fin: '2026-12-15',
    });

    // 9. Verificar nuevamente los registros originales.
    await verificarPersistenciaOriginal(
      escenario,
      fechaActividad
    );

    // 10. Cerrar el formulario sin guardar.
    await clic(driver, 'viaje-form-cancel');
  });


  // ====================================================
  // PF-G32 - MODIFICACION INCOMPATIBLE DE FECHA INICIAL
  // ====================================================

  it('PF-G32 rechaza aumentar la fecha inicial dejando actividades fuera', async () => {
    const fechaActividad = '2026-12-12';

    // 1. Preparar un nuevo escenario independiente.
    const escenario = await prepararEscenario(
      'g32',
      fechaActividad
    );

    // 2. Iniciar sesión con el usuario correspondiente.
    await iniciarSesion(
      driver,
      escenario.usuario.usuario,
      escenario.usuario.password
    );

    // 3. Abrir la edición del viaje.
    await abrirEdicionViaje(
      driver,
      escenario.viaje.id_viaje
    );

    // 4. Cambiar la fecha inicial al 15 de diciembre.
    await escribir(
      driver,
      'viaje-fecha-inicio-input',
      '2026-12-15'
    );

    const campoInicial = await esperar(
      driver,
      'viaje-fecha-inicio-input'
    );

    assert.equal(
      await campoInicial.getProperty('value'),
      '2026-12-15'
    );

    // 5. Intentar guardar la modificación incompatible.
    await clic(driver, 'viaje-form-submit');

    // 6. Verificar el mensaje de rechazo.
    await verificarMensajeIntegridad(driver);

    // 7. Comprobar la conservación de los datos.
    await verificarPersistenciaOriginal(
      escenario,
      fechaActividad
    );

    // 8. Confirmar directamente la respuesta HTTP 400.
    await verificarRechazoApi(escenario, {
      fecha_inicio: '2026-12-15',
    });

    // 9. Comprobar nuevamente los datos originales.
    await verificarPersistenciaOriginal(
      escenario,
      fechaActividad
    );

    // 10. Cerrar el formulario.
    await clic(driver, 'viaje-form-cancel');
  });


  // ====================================================
  // PF-G33 - AMPLIACION VALIDA DEL PERIODO DEL VIAJE
  // ====================================================

  it('PF-G33 permite ampliar las fechas conservando las actividades', async () => {
    const fechaActividad = '2026-12-18';

    const nuevoInicio = '2026-12-08';
    const nuevoFin = '2026-12-22';

    // 1. Crear un escenario independiente.
    const escenario = await prepararEscenario(
      'g33',
      fechaActividad
    );

    // 2. Iniciar sesion desde el frontend.
    await iniciarSesion(
      driver,
      escenario.usuario.usuario,
      escenario.usuario.password
    );

    // 3. Abrir la edicion del viaje.
    await abrirEdicionViaje(
      driver,
      escenario.viaje.id_viaje
    );

    // 4. Ampliar ambas fechas mediante la interfaz.
    await guardarNuevasFechas(
      driver,
      nuevoInicio,
      nuevoFin
    );

    // 5. Verificar que las nuevas fechas se guardaron.
    await verificarViajeActualizado(
      escenario,
      nuevoInicio,
      nuevoFin
    );

    // 6. Comprobar que la actividad no fue modificada.
    await verificarActividadConservada(
      escenario,
      escenario.actividad,
      fechaActividad
    );

    // 7. Comprobar que la actividad sigue en el listado.
    const listado = await api(
      'GET',
      `/actividades/?viaje=${escenario.viaje.id_viaje}`,
      null,
      escenario.usuario.token
    );

    assert.equal(listado.status, 200);
    assert.equal(listado.datos.length, 1);

    assert.equal(
      listado.datos[0].id_actividad,
      escenario.actividad.id_actividad
    );

    console.log(
      '[PF-G33] Ampliacion del viaje aprobada.'
    );
  });


  // ====================================================
  // PF-G34 - REDUCCION COMPATIBLE DE LAS FECHAS
  // ====================================================

  it('PF-G34 permite reducir fechas cuando las actividades permanecen dentro', async () => {
    const nuevoInicio = '2026-12-12';
    const nuevoFin = '2026-12-18';

    // 1. Crear el viaje y la primera actividad.
    const escenario = await prepararEscenario(
      'g34',
      nuevoInicio
    );

    // 2. Crear una segunda actividad.
    const segundaActividad =
      await crearActividadAdicional(
        escenario,
        'Tour de despedida',
        nuevoFin
      );

    // 3. Iniciar sesion mediante el frontend.
    await iniciarSesion(
      driver,
      escenario.usuario.usuario,
      escenario.usuario.password
    );

    // 4. Abrir el formulario de edicion.
    await abrirEdicionViaje(
      driver,
      escenario.viaje.id_viaje
    );

    // 5. Reducir las fechas hasta los limites
    // exactos de las dos actividades.
    await guardarNuevasFechas(
      driver,
      nuevoInicio,
      nuevoFin
    );

    // 6. Comprobar la actualizacion del viaje.
    await verificarViajeActualizado(
      escenario,
      nuevoInicio,
      nuevoFin
    );

    // 7. Verificar la primera actividad.
    await verificarActividadConservada(
      escenario,
      escenario.actividad,
      nuevoInicio
    );

    // 8. Verificar la segunda actividad.
    await verificarActividadConservada(
      escenario,
      segundaActividad,
      nuevoFin
    );

    // 9. Ambas actividades deben seguir disponibles.
    const listado = await api(
      'GET',
      `/actividades/?viaje=${escenario.viaje.id_viaje}`,
      null,
      escenario.usuario.token
    );

    assert.equal(listado.status, 200);
    assert.equal(listado.datos.length, 2);

    const idsEsperados = [
      escenario.actividad.id_actividad,
      segundaActividad.id_actividad,
    ];

    const idsObtenidos = listado.datos.map(
      (actividad) => actividad.id_actividad
    );

    assert.deepEqual(
      new Set(idsObtenidos),
      new Set(idsEsperados)
    );

    console.log(
      '[PF-G34] Reduccion compatible aprobada.'
    );

    console.log(
      '[PF-G34] Las dos actividades permanecen activas.'
    );
  });


  // ====================================================
  // PF-G35 - REDUCCION TRAS DESACTIVAR UNA ACTIVIDAD
  // ====================================================

  it('PF-G35 permite modificar las fechas despues de desactivar una actividad incompatible', async () => {
    const fechaActividad = '2026-12-18';
    const nuevoFin = '2026-12-15';

    // 1. Preparar un viaje con una actividad activa
    // que quedaria fuera del nuevo periodo.
    const escenario = await prepararEscenario(
      'g35',
      fechaActividad
    );

    // 2. Iniciar sesion mediante Selenium.
    await iniciarSesion(
      driver,
      escenario.usuario.usuario,
      escenario.usuario.password
    );

    // 3. Abrir el formulario de edicion.
    await abrirEdicionViaje(
      driver,
      escenario.viaje.id_viaje
    );

    // 4. Intentar reducir la fecha final.
    await escribir(
      driver,
      'viaje-fecha-fin-input',
      nuevoFin
    );

    const campoFinal = await esperar(
      driver,
      'viaje-fecha-fin-input'
    );

    assert.equal(
      await campoFinal.getProperty('value'),
      nuevoFin
    );

    await clic(driver, 'viaje-form-submit');

    // 5. El primer intento debe ser rechazado.
    await verificarMensajeIntegridad(driver);

    await verificarPersistenciaOriginal(
      escenario,
      fechaActividad
    );

    console.log(
      '[PF-G35] Primer intento rechazado correctamente.'
    );

    // 6. Confirmar el codigo HTTP de la regla.
    await verificarRechazoApi(escenario, {
      fecha_fin: nuevoFin,
    });

    await verificarPersistenciaOriginal(
      escenario,
      fechaActividad
    );

    // 7. Cerrar el formulario de edicion.
    await clic(driver, 'viaje-form-cancel');

    // 8. Desactivar la actividad mediante la API.
    const eliminacion = await api(
      'DELETE',
      `/actividades/${escenario.actividad.id_actividad}/`,
      null,
      escenario.usuario.token
    );

    assert.equal(
      eliminacion.status,
      204,
      JSON.stringify(eliminacion.datos)
    );

    console.log(
      '[API] HTTP 204: actividad desactivada.'
    );

    // 9. La actividad ya no debe estar disponible.
    const detalleActividad = await api(
      'GET',
      `/actividades/${escenario.actividad.id_actividad}/`,
      null,
      escenario.usuario.token
    );

    assert.equal(
      detalleActividad.status,
      404
    );

    console.log(
      '[API] HTTP 404: actividad desactivada no disponible.'
    );

    // 10. Comprobar que el listado no contiene
    // la actividad eliminada.
    const listadoAnterior = await api(
      'GET',
      `/actividades/?viaje=${escenario.viaje.id_viaje}`,
      null,
      escenario.usuario.token
    );

    assert.equal(listadoAnterior.status, 200);

    assert.equal(
      listadoAnterior.datos.length,
      0
    );

    // 11. Abrir nuevamente la edicion del viaje.
    await abrirEdicionViaje(
      driver,
      escenario.viaje.id_viaje
    );

    // 12. Repetir la modificacion desde el frontend.
    await guardarNuevasFechas(
      driver,
      FECHA_INICIO,
      nuevoFin
    );

    // 13. Ahora el cambio debe quedar guardado.
    await verificarViajeActualizado(
      escenario,
      FECHA_INICIO,
      nuevoFin
    );

    // 14. Verificar que la actividad siga oculta.
    const listadoFinal = await api(
      'GET',
      `/actividades/?viaje=${escenario.viaje.id_viaje}`,
      null,
      escenario.usuario.token
    );

    assert.equal(listadoFinal.status, 200);

    assert.equal(
      listadoFinal.datos.length,
      0
    );

    console.log(
      `[Persistencia] Actividad desactivada: ${escenario.actividad.id_actividad}`
    );

    console.log(
      '[PF-G35] Segundo intento aprobado correctamente.'
    );

    console.log(
      '[PF-G35] Viaje actualizado y actividad fuera del listado.'
    );
  });


});
