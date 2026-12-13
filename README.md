# TravelMate Frontend

Aplicación web frontend para organizar viajes, destinos, actividades, gastos con control de presupuesto, sitios culturales y notas o pendientes, conectada a la API REST de TravelMate.

## Puesta en marcha

1. Instalar dependencias:
   `npm install`
2. Configurar variables de entorno en `.env` (basado en `.env.example`), por ejemplo:
   `VITE_API_URL=http://localhost:8000`
   (si no existe `.env`, en desarrollo se usa `http://localhost:8000` por defecto; después de cambiar el `.env` hay que reiniciar `npm run dev`)
3. Iniciar servidor de desarrollo:
   `npm run dev`
4. Compilar para producción:
   `npm run build`

## Pruebas funcionales (Selenium)

Las pruebas funcionales abren un navegador real, usan el front y llaman al back de verdad.
Están en `tests/functional/` y son 22 casos: autenticación, viajes y el resto de módulos
(destinos, actividades, gastos con aprobación, sitios culturales y notas).

Para correrlas:

1. Enciende el back (`python manage.py runserver`) y el front (`npm run dev`).
2. Ejecuta `npm run test:funcional`.

Opciones (variables de entorno): `FRONT_URL` (por defecto `http://localhost:3000`),
`BACK_URL` (por defecto `http://localhost:8000`) y `HEADLESS=false` para ver el navegador.
Necesitan Google Chrome instalado; Selenium descarga el driver solo.
Los resultados están en `docs/pruebas/pruebas_funcionales_selenium.md`.
