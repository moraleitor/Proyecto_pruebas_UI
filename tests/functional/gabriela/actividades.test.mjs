
/**
 * Pruebas funcionales complementarias de actividades.
 *
 * Objetivo:
 * Verificar las reglas de negocio de actividades
 * desde la interfaz grafica hasta la API REST.
 *
 * Se reutilizan los metodos auxiliares originales
 * desarrollados por Felipe.
 */

import {
  describe,
  it,
  before,
  after,
} from 'node:test';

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
  ESPERA,
  By,
  css,
} from '../helpers.mjs';


describe('Actividades - Gabriela (Selenium)', () => {

  let driver;


  /**
   * Verifica los servidores e inicia Chrome.
   */
  before(async () => {

    await verificarServicios();

    driver = await crearNavegador();

  });


  /**
   * Cierra el navegador al terminar la suite.
   */
  after(async () => {

    await driver?.quit();

  });


  /**
   * Crea un usuario y un viaje independientes
   * para cada escenario de prueba.
   */
  async function prepararEscenario(prefijo) {

    const usuario = await crearUsuario(prefijo);

    const viaje = await crearViaje(
      usuario.token,
      {
        nombre: 'Viaje funcional Gabriela',
        fecha_inicio: '2026-12-10',
        fecha_fin: '2026-12-20',
        presupuesto: '1500000',
      }
    );

    await iniciarSesion(
      driver,
      usuario.usuario,
      usuario.password
    );

    return { usuario, viaje };

  }


  /**
   * Consulta las actividades del usuario
   * directamente mediante la API REST.
   */
  async function consultarActividades(token) {

    const respuesta = await api(
      'GET',
      '/actividades/',
      null,
      token
    );

    assert.equal(
      respuesta.status,
      200,
      'No fue posible consultar las actividades'
    );

    assert.ok(
      Array.isArray(respuesta.datos),
      'La API debe devolver una lista'
    );

    return respuesta.datos;

  }


  /**
   * Abre el formulario y completa los datos
   * de una actividad desde la interfaz.
   */
  async function completarFormulario(
    idViaje,
    nombre,
    fecha,
    hora = '09:00'
  ) {

    await irA(driver, '/actividades');

    await clic(
      driver,
      'create-actividad-button'
    );

    const selector = await esperar(
      driver,
      'actividad-viaje-select'
    );

    // Esperar a que aparezca el viaje creado.
    await driver.wait(async () => {

      const opciones = await selector.findElements(
        By.css(`option[value="${idViaje}"]`)
      );

      return opciones.length > 0;

    }, ESPERA);

    // Seleccionar especificamente el viaje del caso.
    await escribir(
      driver,
      'actividad-viaje-select',
      String(idViaje)
    );

    await escribir(
      driver,
      'actividad-nombre-input',
      nombre
    );

    await escribir(
      driver,
      'actividad-fecha-input',
      fecha
    );

    await escribir(
      driver,
      'actividad-hora-input',
      hora
    );

    await escribir(
      driver,
      'actividad-descripcion-input',
      'Prueba funcional de actividades'
    );

    }
    


  


  /**
   * PF-G23
   *
   * Comprueba que no se pueda crear una actividad
   * antes de la fecha inicial de su viaje.
   */
  it('PF-G23 rechaza una actividad anterior al viaje', async () => {

    const { usuario, viaje } = await prepararEscenario(
      'g23'
    );

    const nombre = 'Actividad anterior al viaje';

    const antes = await consultarActividades(
      usuario.token
    );

    assert.ok(
      !antes.some((a) => a.nombre === nombre),
      'El escenario inicial contiene datos inesperados'
    );

    await completarFormulario(
      viaje.id_viaje,
      nombre,
      '2026-12-09'
    );

    // Comprueba que Selenium haya escrito la fecha.
    const campoFecha = await esperar(
      driver,
      'actividad-fecha-input'
    );

    assert.equal(
      await campoFecha.getAttribute('value'),
      '2026-12-09'
    );

    // Intenta guardar desde la interfaz.
    await clic(
      driver,
      'actividad-form-submit'
    );

    // Verifica el mensaje de validacion.
    const error = await esperar(
      driver,
      'actividad-fecha-error'
    );

    const mensaje = await error.getText();

    assert.equal(
      mensaje.trim(),
      'La fecha debe estar dentro del rango del viaje (2026-12-10 a 2026-12-20).'
    );

    // Comprueba que no se hayan creado actividades.
    const despues = await consultarActividades(
      usuario.token
    );

    assert.equal(
      despues.length,
      antes.length
    );

    assert.ok(
      !despues.some((a) => a.nombre === nombre),
      'La actividad invalida fue almacenada'
    );

  });


  /**
   * PF-G24
   *
   * Comprueba que no se pueda crear una actividad
   * despues de la fecha final de su viaje.
   */
  it('PF-G24 rechaza una actividad posterior al viaje', async () => {

    const { usuario, viaje } = await prepararEscenario(
      'g24'
    );

    const nombre = 'Actividad posterior al viaje';

    const antes = await consultarActividades(
      usuario.token
    );

    assert.ok(
      !antes.some((a) => a.nombre === nombre),
      'El escenario inicial contiene datos inesperados'
    );

    await completarFormulario(
      viaje.id_viaje,
      nombre,
      '2026-12-21'
    );

    // Verifica la fecha introducida.
    const campoFecha = await esperar(
      driver,
      'actividad-fecha-input'
    );

    assert.equal(
      await campoFecha.getAttribute('value'),
      '2026-12-21'
    );

    // Intenta registrar la actividad.
    await clic(
      driver,
      'actividad-form-submit'
    );

    // Comprueba el mensaje de error.
    const error = await esperar(
      driver,
      'actividad-fecha-error'
    );

    const mensaje = await error.getText();

    assert.equal(
      mensaje.trim(),
      'La fecha debe estar dentro del rango del viaje (2026-12-10 a 2026-12-20).'
    );

    // Verifica que no se almacenen datos invalidos.
    const despues = await consultarActividades(
      usuario.token
    );

    assert.equal(
      despues.length,
      antes.length
    );

    assert.ok(
      !despues.some((a) => a.nombre === nombre),
      'La actividad posterior fue almacenada'
    );

  });


  /**
   * PF-G25
   *
   * Comprueba que las fechas inicial y final
   * del viaje sean limites permitidos para
   * registrar actividades desde la interfaz.
   *
   * Verifica tambien su persistencia mediante
   * consultas directas a la API REST.
   */
  it('PF-G25 permite actividades en las fechas limite del viaje', async () => {

    const { usuario, viaje } = await prepararEscenario(
      'g25'
    );

    const casos = [
      {
        nombre: 'Actividad de bienvenida',
        fecha: '2026-12-10',
        hora: '09:00',
      },
      {
        nombre: 'Actividad de despedida',
        fecha: '2026-12-20',
        hora: '15:30',
      },
    ];

    // Verificar que el escenario sea independiente.
    const antes = await consultarActividades(
      usuario.token
    );

    assert.equal(
      antes.length,
      0,
      'El usuario no debe tener actividades previas'
    );

    const idsCreados = [];

    for (const caso of casos) {

      // Completar el formulario desde la interfaz.
      await completarFormulario(
        viaje.id_viaje,
        caso.nombre,
        caso.fecha,
        caso.hora
      );

      // Verificar el valor escrito en el formulario.
      const campoFecha = await esperar(
        driver,
        'actividad-fecha-input'
      );

      assert.equal(
        await campoFecha.getAttribute('value'),
        caso.fecha
      );

      // Registrar la actividad.
      await clic(
        driver,
        'actividad-form-submit'
      );

      let actividadCreada;

      // Esperar a que la actividad exista en el backend.
      await driver.wait(async () => {

        const actividades = await consultarActividades(
          usuario.token
        );

        actividadCreada = actividades.find(
          (actividad) =>
            actividad.nombre === caso.nombre &&
            Number(actividad.viaje) === Number(viaje.id_viaje)
        );

        return Boolean(actividadCreada);

      }, ESPERA, `No se registro ${caso.nombre}`);

      // Verificar los datos persistidos.
      assert.equal(
        actividadCreada.nombre,
        caso.nombre
      );

      assert.equal(
        actividadCreada.fecha,
        caso.fecha
      );

      assert.equal(
        String(actividadCreada.hora).slice(0, 5),
        caso.hora
      );

      assert.equal(
        Number(actividadCreada.viaje),
        Number(viaje.id_viaje)
      );

      assert.equal(
        actividadCreada.activo,
        true
      );

      idsCreados.push(
        actividadCreada.id_actividad
      );

      // Comprobar que la actividad aparezca
      // en el listado de la interfaz.
      const fila = await esperar(
        driver,
        `actividad-row-${actividadCreada.id_actividad}`
      );

      assert.ok(
        (await fila.getText()).includes(caso.nombre),
        'La actividad no aparece en la interfaz'
      );

    }

    // Las actividades deben ser registros diferentes.
    assert.equal(
      new Set(idsCreados).size,
      2
    );

    // Verificar la cantidad final de actividades.
    const despues = await consultarActividades(
      usuario.token
    );

    assert.equal(
      despues.length,
      2,
      'Deben existir exactamente dos actividades'
    );

    assert.ok(
      despues.every((actividad) =>
        Number(actividad.viaje) === Number(viaje.id_viaje)
      )
    );

  });


  /**
   * PF-G26
   *
   * Comprueba que una actividad existente pueda
   * editarse desde la interfaz de TravelMate.
   *
   * Verifica que se mantengan el identificador,
   * el viaje asociado y el estado activo.
   */
  it('PF-G26 permite editar una actividad existente', async () => {

    // Preparar un usuario y un viaje independientes.
    const { usuario, viaje } = await prepararEscenario(
      'g26'
    );

    // Crear la actividad inicial mediante la API.
    const creacion = await api(
      'POST',
      '/actividades/',
      {
        viaje: viaje.id_viaje,
        nombre: 'Tour original',
        fecha: '2026-12-12',
        hora: '09:00:00',
        descripcion: 'Recorrido inicial',
      },
      usuario.token
    );

    assert.equal(
      creacion.status,
      201,
      JSON.stringify(creacion.datos)
    );

    const original = creacion.datos;
    const idActividad = original.id_actividad;

    // Comprobar que existe un solo registro.
    const antes = await consultarActividades(
      usuario.token
    );

    assert.equal(antes.length, 1);

    // Abrir la pagina de actividades.
    await irA(driver, '/actividades');

    await esperar(
      driver,
      `actividad-row-${idActividad}`
    );

    // Abrir el formulario de edicion.
    await clic(
      driver,
      `edit-actividad-${idActividad}`
    );

    // Verificar que el formulario contiene
    // el nombre de la actividad existente.
    const campoNombre = await esperar(
      driver,
      'actividad-nombre-input'
    );

    assert.equal(
      await campoNombre.getAttribute('value'),
      'Tour original'
    );

    // Modificar los datos desde la interfaz.
    await escribir(
      driver,
      'actividad-nombre-input',
      'Tour cultural actualizado'
    );

    await escribir(
      driver,
      'actividad-fecha-input',
      '2026-12-18'
    );

    await escribir(
      driver,
      'actividad-hora-input',
      '15:30'
    );

    await escribir(
      driver,
      'actividad-descripcion-input',
      'Nuevo recorrido cultural'
    );

    // Guardar los cambios.
    await clic(
      driver,
      'actividad-form-submit'
    );

    let actualizado;

    // Esperar a que los cambios se almacenen
    // realmente en el backend.
    await driver.wait(async () => {

      const respuesta = await api(
        'GET',
        `/actividades/${idActividad}/`,
        null,
        usuario.token
      );

      if (respuesta.status !== 200) {
        return false;
      }

      actualizado = respuesta.datos;

      return (
        actualizado.nombre === 'Tour cultural actualizado' &&
        actualizado.fecha === '2026-12-18' &&
        String(actualizado.hora).slice(0, 5) === '15:30' &&
        actualizado.descripcion === 'Nuevo recorrido cultural'
      );

    }, ESPERA, 'Los cambios no quedaron almacenados');

    // Comprobar todos los datos actualizados.
    assert.equal(
      actualizado.nombre,
      'Tour cultural actualizado'
    );

    assert.equal(
      actualizado.fecha,
      '2026-12-18'
    );

    assert.equal(
      String(actualizado.hora).slice(0, 5),
      '15:30'
    );

    assert.equal(
      actualizado.descripcion,
      'Nuevo recorrido cultural'
    );

    // El identificador debe conservarse.
    assert.equal(
      actualizado.id_actividad,
      idActividad
    );

    // La actividad debe pertenecer al mismo viaje.
    assert.equal(
      Number(actualizado.viaje),
      Number(viaje.id_viaje)
    );

    // La actividad debe continuar activa.
    assert.equal(
      actualizado.activo,
      true
    );

    // Comprobar que no se creo un duplicado.
    const despues = await consultarActividades(
      usuario.token
    );

    assert.equal(
      despues.length,
      1,
      'La edicion no debe crear otra actividad'
    );

    // Esperar la actualizacion de la interfaz.
    await driver.wait(async () => {

      const fila = await esperar(
        driver,
        `actividad-row-${idActividad}`
      );

      return (await fila.getText()).includes(
        'Tour cultural actualizado'
      );

    }, ESPERA, 'La interfaz no refleja la actualizacion');

  });


  /**
   * PF-G27
   *
   * Comprueba el borrado logico de actividades
   * desde la interfaz de TravelMate.
   *
   * Verifica que la actividad desaparezca del
   * listado y deje de estar disponible por su ID.
   */
  it('PF-G27 permite eliminar logicamente una actividad', async () => {

    // Preparar un escenario independiente.
    const { usuario, viaje } = await prepararEscenario(
      'g27'
    );

    // Crear una actividad valida mediante la API.
    const creacion = await api(
      'POST',
      '/actividades/',
      {
        viaje: viaje.id_viaje,
        nombre: 'Actividad para eliminar',
        fecha: '2026-12-15',
        hora: '10:00:00',
        descripcion: 'Prueba de borrado logico',
      },
      usuario.token
    );

    assert.equal(
      creacion.status,
      201,
      JSON.stringify(creacion.datos)
    );

    const idActividad = creacion.datos.id_actividad;

    assert.equal(
      creacion.datos.activo,
      true
    );

    // Comprobar que la actividad existe.
    const antes = await consultarActividades(
      usuario.token
    );

    assert.equal(antes.length, 1);

    // Abrir la pagina y localizar el registro.
    await irA(driver, '/actividades');

    await esperar(
      driver,
      `actividad-row-${idActividad}`
    );

    // Iniciar el borrado desde la interfaz.
    await clic(
      driver,
      `delete-actividad-${idActividad}`
    );

    // Localizar el boton visible de confirmacion.
    const confirmar = await driver.wait(async () => {

      const botones = await driver.findElements(
        By.css('[data-testid$="-confirm"]')
      );

      const visibles = [];

      for (const boton of botones) {
        if (await boton.isDisplayed()) {
          visibles.push(boton);
        }
      }

      if (visibles.length !== 1) {
        return false;
      }

      return visibles[0];

    }, ESPERA, 'No se encontro un unico boton de confirmacion');

    await confirmar.click();

    // Esperar a que desaparezca de la interfaz.
    await driver.wait(async () => {

      const filas = await driver.findElements(
        css(`actividad-row-${idActividad}`)
      );

      return filas.length === 0;

    }, ESPERA, 'La actividad sigue visible en el listado');

    // Comprobar que la API ya no permite consultar
    // directamente la actividad eliminada.
    const detalle = await api(
      'GET',
      `/actividades/${idActividad}/`,
      null,
      usuario.token
    );

    assert.equal(
      detalle.status,
      404,
      JSON.stringify(detalle.datos)
    );

    // Comprobar que no aparece en el listado.
    const despues = await consultarActividades(
      usuario.token
    );

    assert.equal(
      despues.length,
      0
    );

    assert.ok(
      !despues.some(
        actividad =>
          Number(actividad.id_actividad) === Number(idActividad)
      )
    );

    // El viaje asociado debe continuar activo.
    const viajeActual = await api(
      'GET',
      `/viajes/${viaje.id_viaje}/`,
      null,
      usuario.token
    );

    assert.equal(viajeActual.status, 200);

    assert.equal(
      viajeActual.datos.activo,
      true
    );

  });


  /**
   * PF-G28
   *
   * Verifica la privacidad de las actividades
   * entre dos usuarios independientes.
   *
   * Comprueba que un usuario no pueda consultar,
   * modificar ni eliminar actividades ajenas.
   */
  it('PF-G28 protege las actividades de otros usuarios', async () => {

    // Preparar el escenario del propietario A.
    const escenarioA = await prepararEscenario('g28a');

    // Crear una actividad privada del usuario A.
    const respuestaA = await api(
      'POST',
      '/actividades/',
      {
        viaje: escenarioA.viaje.id_viaje,
        nombre: 'Actividad privada usuario A',
        fecha: '2026-12-15',
        hora: '09:00:00',
        descripcion: 'Informacion privada del usuario A',
      },
      escenarioA.usuario.token
    );

    assert.equal(respuestaA.status, 201);

    const actividadA = respuestaA.datos;

    // Preparar un segundo usuario independiente.
    // Este escenario debe dejar iniciada la sesion B.
    const escenarioB = await prepararEscenario('g28b');

    // Crear una actividad propia del usuario B.
    const respuestaB = await api(
      'POST',
      '/actividades/',
      {
        viaje: escenarioB.viaje.id_viaje,
        nombre: 'Actividad privada usuario B',
        fecha: '2026-12-16',
        hora: '11:00:00',
        descripcion: 'Informacion privada del usuario B',
      },
      escenarioB.usuario.token
    );

    assert.equal(respuestaB.status, 201);

    const actividadB = respuestaB.datos;

    // Los registros deben ser independientes.
    assert.notEqual(
      actividadA.id_actividad,
      actividadB.id_actividad
    );

    assert.notEqual(
      escenarioA.viaje.id_viaje,
      escenarioB.viaje.id_viaje
    );

    // Abrir actividades con la sesion del usuario B.
    await irA(driver, '/actividades');

    // Confirmar que la actividad propia es visible.
    const filaPropia = await esperar(
      driver,
      `actividad-row-${actividadB.id_actividad}`
    );

    assert.ok(
      (await filaPropia.getText()).includes(
        'Actividad privada usuario B'
      )
    );

    // Comprobar que la actividad ajena no aparece.
    const filasAjenas = await driver.findElements(
      css(`actividad-row-${actividadA.id_actividad}`)
    );

    assert.equal(
      filasAjenas.length,
      0,
      'La interfaz muestra una actividad ajena'
    );

    // Consultar el listado usando el token B.
    const listadoB = await consultarActividades(
      escenarioB.usuario.token
    );

    assert.equal(listadoB.length, 1);

    assert.equal(
      listadoB[0].id_actividad,
      actividadB.id_actividad
    );

    // Intentar consultar directamente la actividad A.
    const consultaAjena = await api(
      'GET',
      `/actividades/${actividadA.id_actividad}/`,
      null,
      escenarioB.usuario.token
    );

    assert.equal(consultaAjena.status, 404);

    // Intentar modificar la actividad ajena.
    const edicionAjena = await api(
      'PATCH',
      `/actividades/${actividadA.id_actividad}/`,
      {
        nombre: 'Modificacion no autorizada',
      },
      escenarioB.usuario.token
    );

    assert.equal(edicionAjena.status, 404);

    // Intentar eliminar la actividad ajena.
    const borradoAjeno = await api(
      'DELETE',
      `/actividades/${actividadA.id_actividad}/`,
      null,
      escenarioB.usuario.token
    );

    assert.equal(borradoAjeno.status, 404);

    // Verificar que el propietario original
    // conserva el acceso a su actividad.
    const verificacionA = await api(
      'GET',
      `/actividades/${actividadA.id_actividad}/`,
      null,
      escenarioA.usuario.token
    );

    assert.equal(verificacionA.status, 200);

    assert.equal(
      verificacionA.datos.nombre,
      'Actividad privada usuario A'
    );

    assert.equal(
      verificacionA.datos.fecha,
      '2026-12-15'
    );

    assert.equal(
      verificacionA.datos.activo,
      true
    );

    assert.equal(
      Number(verificacionA.datos.viaje),
      Number(escenarioA.viaje.id_viaje)
    );

    // Verificar el listado del propietario A.
    const listadoA = await consultarActividades(
      escenarioA.usuario.token
    );

    assert.equal(listadoA.length, 1);

    assert.equal(
      listadoA[0].id_actividad,
      actividadA.id_actividad
    );

  });



  /**
   * Cambia el estado de un viaje mediante la API.
   *
   * Comprueba que la transicion sea aceptada
   * y que el estado devuelto sea el solicitado.
   */
  async function cambiarEstadoViaje(
    usuario,
    viaje,
    estado
  ){

    const respuesta = await api(
      'PATCH',
      `/viajes/${viaje.id_viaje}/`,
      {
        estado,
      },
      usuario.token
    );

    assert.equal(
      respuesta.status,
      200,
      `No fue posible cambiar el estado a ${estado}`
    );

    assert.equal(
      respuesta.datos.estado,
      estado
    );

    return respuesta.datos;

  }


  /**
   * Verifica el bloqueo de nuevas actividades
   * cuando un viaje esta finalizado o cancelado.
   *
   * Comprueba la interfaz, la API REST
   * y la persistencia de la informacion.
   */
  async function verificarBloqueoViajeCerrado(
    prefijo,
    estadoFinal
  ) {

    // Crear un usuario y un viaje independientes.
    const { usuario, viaje } =
      await prepararEscenario(prefijo);

    // Todo viaje debe comenzar como planeado.
    assert.equal(
      viaje.estado,
      'planeado'
    );

    // Un viaje debe estar en curso antes
    // de poder pasar al estado finalizado.
    if (estadoFinal === 'finalizado') {

      await cambiarEstadoViaje(
        usuario,
        viaje,
        'en_curso'
      );

    }

    // Aplicar el estado terminal correspondiente.
    await cambiarEstadoViaje(
      usuario,
      viaje,
      estadoFinal
    );

    // Verificar el estado almacenado en el backend.
    const consulta = await api(
      'GET',
      `/viajes/${viaje.id_viaje}/`,
      null,
      usuario.token
    );

    assert.equal(
      consulta.status,
      200
    );

    assert.equal(
      consulta.datos.estado,
      estadoFinal
    );

    // Comprobar que no existan actividades previas.
    const antes =
      await consultarActividades(usuario.token);

    assert.equal(
      antes.length,
      0
    );

    // Cargar la interfaz con el estado actualizado.
    await irA(
      driver,
      '/actividades'
    );

    // Localizar el selector que contiene el viaje.
    const selector = await driver.wait(
      async () => {

        return await driver.executeScript(
          `
          return Array.from(
            document.querySelectorAll('select')
          ).find(select =>
            Array.from(select.options).some(
              option =>
                option.value === String(arguments[0])
            )
          ) || null;
          `,
          viaje.id_viaje
        );

      },
      ESPERA
    );

    // Seleccionar el viaje cerrado en el filtro.
    await driver.executeScript(
      `
      const select = arguments[0];

      Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        'value'
      ).set.call(
        select,
        String(arguments[1])
      );

      select.dispatchEvent(
        new Event('input', { bubbles: true })
      );

      select.dispatchEvent(
        new Event('change', { bubbles: true })
      );
      `,
      selector,
      viaje.id_viaje
    );

    // Verificar que aparezca la alerta de bloqueo.
    const alerta = await esperar(
      driver,
      'actividades-locked-alert'
    );

    const mensaje =
      (await alerta.getText()).toLowerCase();

    // La alerta debe identificar el estado del viaje.
    assert.ok(
      mensaje.includes(estadoFinal),
      'La alerta no identifica el estado del viaje'
    );

    // Verificar el mensaje de bloqueo esperado.
    assert.ok(
      mensaje.includes(
        'viaje bloqueado para nuevas actividades'
      ),
      'No aparece el mensaje de bloqueo esperado'
    );

    // Localizar el boton de creacion.
    const boton = await esperar(
      driver,
      'create-actividad-button'
    );

    // El boton debe estar deshabilitado.
    assert.equal(
      await boton.isEnabled(),
      false,
      'Se permite crear actividades en un viaje cerrado'
    );

    // Intentar crear directamente una actividad
    // mediante la API REST.
    //
    // Esto demuestra que la restriccion no depende
    // exclusivamente de la interfaz grafica.
    const intento = await api(
      'POST',
      '/actividades/',
      {
        viaje: viaje.id_viaje,
        nombre: 'Actividad no permitida',
        fecha: '2026-12-15',
        hora: '10:00:00',
        descripcion: 'Prueba de viaje cerrado',
      },
      usuario.token
    );

    // El backend debe rechazar la solicitud.
    assert.equal(
      intento.status,
      400,
      'El backend no rechazo la actividad'
    );

    // Verificar el motivo del rechazo.
    assert.ok(
      JSON.stringify(intento.datos)
        .toLowerCase()
        .includes('finalizado o cancelado'),
      'La API no devolvio el motivo esperado'
    );

    // Consultar nuevamente las actividades.
    const despues =
      await consultarActividades(usuario.token);

    // No se debe haber creado ningun registro.
    assert.equal(
      despues.length,
      antes.length
    );

    assert.equal(
      despues.length,
      0
    );

    // Consultar el viaje al finalizar la prueba.
    const viajeFinal = await api(
      'GET',
      `/viajes/${viaje.id_viaje}/`,
      null,
      usuario.token
    );

    assert.equal(
      viajeFinal.status,
      200
    );

    // El viaje debe conservar su estado terminal.
    assert.equal(
      viajeFinal.datos.estado,
      estadoFinal
    );

    // Finalizar o cancelar un viaje no implica
    // que haya sido eliminado logicamente.
    assert.equal(
      viajeFinal.datos.activo,
      true
    );

  }


  /**
   * PF-G29
   *
   * Comprueba que no sea posible registrar
   * nuevas actividades en viajes finalizados.
   *
   * Verifica:
   * - Transicion correcta del estado.
   * - Mensaje de bloqueo en la interfaz.
   * - Boton de creacion deshabilitado.
   * - Rechazo HTTP 400 desde la API REST.
   * - Ausencia de actividades registradas.
   * - Conservacion del estado del viaje.
   */
  it('PF-G29 impide crear actividades en viajes finalizados', async () => {

    await verificarBloqueoViajeCerrado(
      'g29',
      'finalizado'
    );

  });


  /**
   * PF-G30
   *
   * Comprueba que no sea posible registrar
   * nuevas actividades en viajes cancelados.
   *
   * Verifica:
   * - Cancelacion correcta del viaje.
   * - Mensaje de bloqueo en la interfaz.
   * - Boton de creacion deshabilitado.
   * - Rechazo HTTP 400 desde la API REST.
   * - Ausencia de actividades registradas.
   * - Conservacion del estado del viaje.
   */
  it('PF-G30 impide crear actividades en viajes cancelados', async () => {

    await verificarBloqueoViajeCerrado(
      'g30',
      'cancelado'
    );

  });

});

