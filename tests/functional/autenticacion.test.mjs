// Pruebas funcionales de autenticación: registro, login, logout y rutas protegidas.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  crearNavegador, verificarServicios, irA, escribir, clic, esperar, iniciarSesion,
  crearUsuario, sinSesion, FRONT_URL, ESPERA, until, css,
} from './helpers.mjs';

describe('Autenticación (Selenium)', () => {
  let driver;
  before(async () => { await verificarServicios(); driver = await crearNavegador(); });
  after(async () => { await driver?.quit(); });

  it('F-01 una ruta protegida sin sesión manda al login', async () => {
    await sinSesion(driver, '/login');
    await irA(driver, '/viajes');
    await driver.wait(until.urlContains('/login'), ESPERA);
    await esperar(driver, 'login-form');
  });

  it('F-02 el registro crea la cuenta y entra a la aplicación', async () => {
    const sufijo = Date.now().toString(36);
    await sinSesion(driver, '/register');
    await escribir(driver, 'register-nombre-input', 'Persona Funcional');
    await escribir(driver, 'register-username-input', `reg_${sufijo}`);
    await escribir(driver, 'register-email-input', `reg_${sufijo}@prueba.com`);
    await escribir(driver, 'register-password-input', 'Clave12345');
    await escribir(driver, 'register-confirm-input', 'Clave12345');
    await clic(driver, 'register-submit-button');
    await driver.wait(async () => /\/(viajes|login)/.test(await driver.getCurrentUrl()), ESPERA);
    const url = await driver.getCurrentUrl();
    assert.ok(url.startsWith(FRONT_URL), `URL inesperada: ${url}`);
  });

  it('F-03 el registro con un usuario ya existente muestra un error', async () => {
    const existente = await crearUsuario('dup');
    await sinSesion(driver, '/register');
    await escribir(driver, 'register-nombre-input', 'Otra Persona');
    await escribir(driver, 'register-username-input', existente.usuario);
    await escribir(driver, 'register-email-input', `otro_${existente.correo}`);
    await escribir(driver, 'register-password-input', 'Clave12345');
    await escribir(driver, 'register-confirm-input', 'Clave12345');
    await clic(driver, 'register-submit-button');
    await driver.wait(async () => {
      const avisos = await driver.findElements(css('register-server-error'));
      const campo = await driver.findElements(css('register-username-error'));
      return avisos.length + campo.length > 0;
    }, ESPERA);
    assert.ok((await driver.getCurrentUrl()).includes('/register'));
  });

  it('F-04 el registro valida el formato del usuario antes de enviar', async () => {
    await sinSesion(driver, '/register');
    await escribir(driver, 'register-nombre-input', 'Persona');
    await escribir(driver, 'register-username-input', 'a b!');
    await escribir(driver, 'register-email-input', 'correo-sin-arroba');
    await escribir(driver, 'register-password-input', 'Clave12345');
    await escribir(driver, 'register-confirm-input', 'Clave12345');
    await clic(driver, 'register-submit-button');
    await esperar(driver, 'register-username-error');
    assert.ok((await driver.getCurrentUrl()).includes('/register'));
  });

  it('F-05 el login correcto entra a la lista de viajes y muestra el nombre', async () => {
    const u = await crearUsuario('login');
    await iniciarSesion(driver, u.usuario, u.password);
    await esperar(driver, 'user-display-name');
  });

  it('F-06 el login con contraseña incorrecta muestra un error y no entra', async () => {
    const u = await crearUsuario('malo');
    await sinSesion(driver, '/login');
    await escribir(driver, 'login-identifier-input', u.usuario);
    await escribir(driver, 'login-password-input', 'ClaveEquivocada9');
    await clic(driver, 'login-submit-button');
    await esperar(driver, 'login-server-error');
    assert.ok((await driver.getCurrentUrl()).includes('/login'));
  });

  it('F-07 el login con campos vacíos muestra los errores de cada campo', async () => {
    await sinSesion(driver, '/login');
    await clic(driver, 'login-submit-button');
    await esperar(driver, 'login-identifier-error');
    await esperar(driver, 'login-password-error');
  });

  it('F-08 cerrar sesión devuelve al login y bloquea las rutas privadas', async () => {
    const u = await crearUsuario('salir');
    await iniciarSesion(driver, u.usuario, u.password);
    await clic(driver, 'logout-button');
    await driver.wait(until.urlContains('/login'), ESPERA);
    await irA(driver, '/viajes');
    await driver.wait(until.urlContains('/login'), ESPERA);
  });
});
