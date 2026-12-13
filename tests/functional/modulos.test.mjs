// Pruebas funcionales de destinos, actividades, gastos (con aprobación), sitios culturales y notas.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  crearNavegador, verificarServicios, irA, escribir, clic, esperar, elegirPrimera, iniciarSesion,
  crearUsuario, crearViaje, api, textoVisible, ESPERA, until, css, By,
} from './helpers.mjs';

describe('Módulos del viaje (Selenium)', () => {
  let driver; let u; let viaje;
  before(async () => {
    await verificarServicios();
    u = await crearUsuario('modulos');
    viaje = await crearViaje(u.token, { nombre: 'Cartagena', presupuesto: '1000000' });
    driver = await crearNavegador();
    await iniciarSesion(driver, u.usuario, u.password);
  });
  after(async () => { await driver?.quit(); });

  const lista = async (ruta) => (await api('GET', ruta, null, u.token)).datos;

  it('F-15 crear un destino lo guarda en el back', async () => {
    await irA(driver, '/destinos');
    await clic(driver, 'create-destino-button');
    await elegirPrimera(driver, 'destino-viaje-select');
    await escribir(driver, 'destino-nombre-input', 'Ciudad Amurallada');
    await escribir(driver, 'destino-latitud-input', '10.42');
    await escribir(driver, 'destino-longitud-input', '-75.55');
    await clic(driver, 'destino-form-submit');
    await textoVisible(driver, 'Ciudad Amurallada');
    assert.ok((await lista('/destinos/')).some((d) => d.nombre === 'Ciudad Amurallada'));
  });

  it('F-16 un destino con latitud fuera de rango muestra error y no se guarda', async () => {
    await irA(driver, '/destinos');
    await clic(driver, 'create-destino-button');
    await elegirPrimera(driver, 'destino-viaje-select');
    await escribir(driver, 'destino-nombre-input', 'Destino imposible');
    await escribir(driver, 'destino-latitud-input', '999');
    await escribir(driver, 'destino-longitud-input', '-75.55');
    await clic(driver, 'destino-form-submit');
    await esperar(driver, 'destino-latitud-error');
    assert.ok(!(await lista('/destinos/')).some((d) => d.nombre === 'Destino imposible'));
  });

  it('F-17 crear una actividad la guarda en el back', async () => {
    await irA(driver, '/actividades');
    await clic(driver, 'create-actividad-button');
    await elegirPrimera(driver, 'actividad-viaje-select');
    await escribir(driver, 'actividad-nombre-input', 'Paseo en lancha');
    await escribir(driver, 'actividad-fecha-input', '2026-12-12');
    await escribir(driver, 'actividad-hora-input', '09:00');
    await escribir(driver, 'actividad-descripcion-input', 'Islas del Rosario');
    await clic(driver, 'actividad-form-submit');
    await textoVisible(driver, 'Paseo en lancha');
    assert.ok((await lista('/actividades/')).some((a) => a.nombre === 'Paseo en lancha'));
  });

  async function crearGastoUI(descripcion, monto, fecha) {
    await irA(driver, '/gastos');
    await clic(driver, 'create-gasto-button');
    await elegirPrimera(driver, 'gasto-categoria-select');
    await escribir(driver, 'gasto-descripcion-input', descripcion);
    await escribir(driver, 'gasto-monto-input', monto);
    await escribir(driver, 'gasto-fecha-input', fecha);
    await clic(driver, 'gasto-form-submit');
    await textoVisible(driver, descripcion);
  }

  it('F-18 un gasto dentro del presupuesto queda aprobado automáticamente', async () => {
    await crearGastoUI('Hospedaje', '500000', '2026-12-11');
    const g = (await lista('/gastos/')).find((x) => x.descripcion === 'Hospedaje');
    assert.ok(g, 'el gasto no está en el back');
    assert.equal(g.estado_aprobacion, 'aprobado');
  });

  it('F-19 un gasto que excede el presupuesto queda pendiente y se aprueba desde la pantalla', async () => {
    await crearGastoUI('Cena de gala', '700000', '2026-12-12');
    let g = (await lista('/gastos/')).find((x) => x.descripcion === 'Cena de gala');
    assert.equal(g.estado_aprobacion, 'pendiente');
    await clic(driver, `approve-gasto-${g.id_gasto}`);
    await driver.wait(async () => {
      g = (await lista('/gastos/')).find((x) => x.descripcion === 'Cena de gala');
      return g.estado_aprobacion === 'aprobado';
    }, ESPERA);
  });

  it('F-20 crear un sitio cultural muestra el nombre del viaje y lo guarda en el back', async () => {
    await irA(driver, '/sitios-culturales');
    await clic(driver, 'create-sitio-button');
    await elegirPrimera(driver, 'sitio-viaje');
    await elegirPrimera(driver, 'sitio-destino');
    await escribir(driver, 'sitio-tipo-select', 'patrimonio');
    await escribir(driver, 'sitio-nombre-input', 'Castillo San Felipe');
    await escribir(driver, 'sitio-descripcion', 'Fortaleza colonial');
    await clic(driver, 'sitio-form-submit');
    await textoVisible(driver, 'Castillo San Felipe');
    const s = (await lista('/sitios_culturales/')).find((x) => x.nombre === 'Castillo San Felipe');
    assert.ok(s, 'el sitio no está en el back');
    assert.equal(s.viaje, viaje.id_viaje);
    assert.ok(!(await driver.getPageSource()).includes('Viaje #undefined'));
  });

  it('F-21 crear una nota la guarda en el back', async () => {
    await irA(driver, '/notas');
    await clic(driver, 'create-nota-button');
    await elegirPrimera(driver, 'nota-viaje');
    await escribir(driver, 'nota-contenido-input', 'Reservar el hospedaje');
    await clic(driver, 'nota-form-submit');
    await textoVisible(driver, 'Reservar el hospedaje');
    assert.ok((await lista('/notas/')).some((n) => n.contenido === 'Reservar el hospedaje'));
  });

  it('F-22 eliminar un destino lo oculta (borrado lógico) en pantalla y en el back', async () => {
    const d = (await lista('/destinos/')).find((x) => x.nombre === 'Ciudad Amurallada');
    await irA(driver, '/destinos');
    await clic(driver, `delete-destino-${d.id_destino}`);
    const confirmar = await driver.wait(until.elementLocated(By.css('[data-testid$="-confirm"]')), ESPERA);
    await driver.wait(until.elementIsVisible(confirmar), ESPERA);
    await confirmar.click();
    await driver.wait(async () => (await driver.findElements(css(`destino-row-${d.id_destino}`))).length === 0, ESPERA);
    assert.ok(!(await lista('/destinos/')).some((x) => x.id_destino === d.id_destino));
  });
});
