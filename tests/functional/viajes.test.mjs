// Pruebas funcionales del módulo de viajes: crear, validar, buscar, editar y borrado lógico.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  crearNavegador, verificarServicios, irA, escribir, clic, esperar, iniciarSesion,
  crearUsuario, crearViaje, api, textoVisible, ESPERA, until, css,
} from './helpers.mjs';

describe('Viajes (Selenium)', () => {
  let driver; let u;
  before(async () => {
    await verificarServicios();
    u = await crearUsuario('viajes');
    driver = await crearNavegador();
    await iniciarSesion(driver, u.usuario, u.password);
  });
  after(async () => { await driver?.quit(); });

  it('F-09 crear un viaje desde el formulario lo guarda en el back', async () => {
    await irA(driver, '/viajes');
    await clic(driver, 'create-viaje-button');
    await escribir(driver, 'viaje-nombre-input', 'Viaje a Cartagena');
    await escribir(driver, 'viaje-fecha-inicio-input', '2026-12-10');
    await escribir(driver, 'viaje-fecha-fin-input', '2026-12-20');
    await escribir(driver, 'viaje-presupuesto-input', '1500000');
    await clic(driver, 'viaje-form-submit');
    await textoVisible(driver, 'Viaje a Cartagena');
    const lista = await api('GET', '/viajes/', null, u.token);
    const viaje = lista.datos.find((v) => v.nombre === 'Viaje a Cartagena');
    assert.ok(viaje, 'el viaje no aparece en el back');
    assert.equal(viaje.estado, 'planeado');
    assert.equal(Number(viaje.presupuesto), 1500000);
  });

  it('F-10 no deja crear un viaje con la fecha final antes de la inicial', async () => {
    await irA(driver, '/viajes');
    await clic(driver, 'create-viaje-button');
    await escribir(driver, 'viaje-nombre-input', 'Viaje con fechas malas');
    await escribir(driver, 'viaje-fecha-inicio-input', '2026-12-20');
    await escribir(driver, 'viaje-fecha-fin-input', '2026-12-10');
    await escribir(driver, 'viaje-presupuesto-input', '100000');
    await clic(driver, 'viaje-form-submit');
    await esperar(driver, 'viaje-fecha-fin-error');
    const lista = await api('GET', '/viajes/', null, u.token);
    assert.ok(!lista.datos.some((v) => v.nombre === 'Viaje con fechas malas'));
  });

  it('F-11 el buscador filtra los viajes por nombre', async () => {
    await crearViaje(u.token, { nombre: 'Aventura en Medellín' });
    await irA(driver, '/viajes');
    await textoVisible(driver, 'Aventura en Medellín');
    await escribir(driver, 'search-viajes-input', 'Medell');
    await textoVisible(driver, 'Aventura en Medellín');
    await driver.wait(async () => !(await driver.getPageSource()).includes('Viaje a Cartagena'), ESPERA);
  });

  it('F-12 editar un viaje cambia el nombre en el back', async () => {
    const viaje = await crearViaje(u.token, { nombre: 'Viaje por editar' });
    await irA(driver, '/viajes');
    await clic(driver, `edit-viaje-${viaje.id_viaje}`);
    await escribir(driver, 'viaje-nombre-input', 'Viaje ya editado');
    await clic(driver, 'viaje-form-submit');
    await textoVisible(driver, 'Viaje ya editado');
    const r = await api('GET', `/viajes/${viaje.id_viaje}/`, null, u.token);
    assert.equal(r.datos.nombre, 'Viaje ya editado');
  });

  it('F-13 eliminar un viaje es un borrado lógico: desaparece de la lista y del back', async () => {
    const viaje = await crearViaje(u.token, { nombre: 'Viaje a eliminar' });
    await irA(driver, '/viajes');
    await clic(driver, `delete-viaje-${viaje.id_viaje}`);
    await clic(driver, 'delete-viaje-confirm-modal-confirm');
    await driver.wait(async () => (await driver.findElements(css(`viaje-card-${viaje.id_viaje}`))).length === 0, ESPERA);
    const r = await api('GET', `/viajes/${viaje.id_viaje}/`, null, u.token);
    assert.ok(r.status === 404 || r.datos?.activo === false, `el viaje sigue activo (status ${r.status})`);
    const lista = await api('GET', '/viajes/', null, u.token);
    assert.ok(!lista.datos.some((v) => v.id_viaje === viaje.id_viaje));
  });

  it('F-14 un usuario no ve ni abre los viajes de otro usuario', async () => {
    const otro = await crearUsuario('ajeno');
    const ajeno = await crearViaje(otro.token, { nombre: 'Viaje privado ajeno' });
    await irA(driver, '/viajes');
    assert.ok(!(await driver.getPageSource()).includes('Viaje privado ajeno'));
    const r = await api('GET', `/viajes/${ajeno.id_viaje}/`, null, u.token);
    assert.equal(r.status, 404);
  });
});
