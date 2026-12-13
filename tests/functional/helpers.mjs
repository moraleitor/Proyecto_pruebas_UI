// helpers.mjs: funciones comunes de las pruebas funcionales (Selenium).
// Estas pruebas abren un navegador real, usan el front (FRONT_URL) y el back real (BACK_URL).
import { Builder, By, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';

export const FRONT_URL = process.env.FRONT_URL || 'http://localhost:3000';
export const BACK_URL = process.env.BACK_URL || 'http://localhost:8000';
export const ESPERA = 10000;

// Crea el navegador. Por defecto va sin ventana (headless); con HEADLESS=false se ve.
export async function crearNavegador() {
  const opciones = new chrome.Options().addArguments('--no-sandbox', '--window-size=1400,1000');
  if (process.env.HEADLESS !== 'false') opciones.addArguments('--headless=new');
  if (process.env.CHROME_BIN) opciones.setChromeBinaryPath(process.env.CHROME_BIN);
  const constructor = new Builder().forBrowser('chrome').setChromeOptions(opciones);
  // Si no se indica CHROMEDRIVER_PATH, Selenium Manager descarga el driver solo.
  if (process.env.CHROMEDRIVER_PATH) {
    constructor.setChromeService(new chrome.ServiceBuilder(process.env.CHROMEDRIVER_PATH));
  }
  return constructor.build();
}

// Revisa que el back y el front estén encendidos antes de empezar.
export async function verificarServicios() {
  try {
    await fetch(`${BACK_URL}/usuarios/login/`, { method: 'POST' });
  } catch {
    throw new Error(`El back no responde en ${BACK_URL}. Enciéndelo con: python manage.py runserver`);
  }
  try {
    await fetch(FRONT_URL);
  } catch {
    throw new Error(`El front no responde en ${FRONT_URL}. Enciéndelo con: npm run dev`);
  }
}

// Selector por data-testid (o por id si el campo no tiene testid).
export const css = (nombre) => By.css(`[data-testid="${nombre}"], #${nombre}`);

// Espera a que el elemento exista y sea visible, y lo devuelve.
export async function esperar(driver, nombre) {
  const el = await driver.wait(until.elementLocated(css(nombre)), ESPERA);
  await driver.wait(until.elementIsVisible(el), ESPERA);
  return el;
}

export async function clic(driver, nombre) {
  const el = await esperar(driver, nombre);
  await driver.executeScript('arguments[0].scrollIntoView({block:"center"})', el);
  await driver.wait(until.elementIsEnabled(el), ESPERA);
  await el.click();
}

// Escribe en un campo como si lo hiciera React (sirve para texto, números y fechas).
export async function escribir(driver, nombre, valor) {
  const el = await esperar(driver, nombre);
  await driver.executeScript(
    `const el = arguments[0];
     const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype
                 : el.tagName === 'SELECT' ? HTMLSelectElement.prototype
                 : HTMLInputElement.prototype;
     Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, arguments[1]);
     el.dispatchEvent(new Event('input', { bubbles: true }));
     el.dispatchEvent(new Event('change', { bubbles: true }));`,
    el, String(valor),
  );
}

// Elige la primera opción real (con valor) de una lista desplegable.
export async function elegirPrimera(driver, nombre) {
  const el = await esperar(driver, nombre);
  await driver.wait(async () => (await el.findElements(By.css('option[value]:not([value=""])'))).length > 0, ESPERA);
  const opcion = await el.findElement(By.css('option[value]:not([value=""])'));
  await escribir(driver, nombre, await opcion.getAttribute('value'));
}

export async function textoVisible(driver, texto) {
  await driver.wait(until.elementLocated(By.xpath(`//*[contains(normalize-space(.), "${texto}")]`)), ESPERA);
}

export async function irA(driver, ruta) {
  await driver.get(`${FRONT_URL}${ruta}`);
}

// ---------- Llamadas directas al back (para preparar datos y comprobar resultados) ----------
export async function api(metodo, ruta, cuerpo, token) {
  const respuesta = await fetch(`${BACK_URL}${ruta}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  let datos = null;
  try { datos = await respuesta.json(); } catch { /* respuesta sin cuerpo */ }
  return { status: respuesta.status, datos };
}

// Crea un usuario nuevo en el back y devuelve sus datos y su token.
export async function crearUsuario(prefijo = 'func') {
  const sufijo = `${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  const usuario = `${prefijo}_${sufijo}`.slice(0, 30);
  const password = 'Clave12345';
  const registro = await api('POST', '/usuarios/registro/', {
    usuario, correo: `${usuario}@prueba.com`, password, nombre: 'Tester Funcional',
  });
  if (registro.status !== 201) throw new Error(`No se pudo crear el usuario de prueba: ${JSON.stringify(registro.datos)}`);
  const login = await api('POST', '/usuarios/login/', { usuario, password });
  return { usuario, password, correo: `${usuario}@prueba.com`, token: login.datos.access };
}

export async function crearViaje(token, extra = {}) {
  const r = await api('POST', '/viajes/', {
    nombre: 'Viaje de prueba', fecha_inicio: '2026-12-10', fecha_fin: '2026-12-20', presupuesto: '1000000', ...extra,
  }, token);
  if (r.status !== 201) throw new Error(`No se pudo crear el viaje: ${JSON.stringify(r.datos)}`);
  return r.datos;
}

// Deja el navegador sin sesión: borra el almacenamiento y recarga la página.
export async function sinSesion(driver, ruta = '/login') {
  await irA(driver, '/login');
  await driver.executeScript('localStorage.clear(); sessionStorage.clear();');
  await irA(driver, ruta);
  await driver.wait(until.urlContains(ruta), ESPERA);
}

// Inicia sesión desde la pantalla de login y espera llegar a /viajes.
export async function iniciarSesion(driver, identificador, password) {
  await sinSesion(driver, '/login');
  await escribir(driver, 'login-identifier-input', identificador);
  await escribir(driver, 'login-password-input', password);
  await clic(driver, 'login-submit-button');
  await driver.wait(until.urlContains('/viajes'), ESPERA);
}

export { By, until };
