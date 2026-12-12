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