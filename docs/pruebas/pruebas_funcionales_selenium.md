# Pruebas funcionales con Selenium

**Herramienta:** Selenium WebDriver (Node) con Google Chrome.
**Sistema probado:** front (React + Vite) contra el back de la rama `main` (Django REST + PostgreSQL).
**Tester:** Felipe Morales Ortiz.
**Comando:** `npm run test:funcional`

## Resultado

| Corrida | Casos | Pasan | Fallan |
|---|---|---|---|
| Completa 1 | 22 | 22 | 0 |
| Completa 2 | 22 | 22 | 0 |
| Completa 3 | 22 | 22 | 0 |

Durante las corridas el back no devolvió ningún error 500.

## Casos

| Id | Módulo | Qué comprueba |
|---|---|---|
| F-01 | Autenticación | Una ruta privada sin sesión manda al login. |
| F-02 | Autenticación | El registro crea la cuenta y entra a la aplicación. |
| F-03 | Autenticación | Registrar un usuario ya existente muestra un error. |
| F-04 | Autenticación | El registro valida el formato del usuario y del correo. |
| F-05 | Autenticación | El login correcto entra a los viajes y muestra el nombre. |
| F-06 | Autenticación | El login con contraseña incorrecta muestra un error. |
| F-07 | Autenticación | El login con campos vacíos muestra los errores de cada campo. |
| F-08 | Autenticación | Cerrar sesión bloquea las rutas privadas. |
| F-09 | Viajes | Crear un viaje lo guarda en el back. |
| F-10 | Viajes | No deja crear un viaje con la fecha final antes de la inicial. |
| F-11 | Viajes | El buscador filtra por nombre. |
| F-12 | Viajes | Editar un viaje cambia el nombre en el back. |
| F-13 | Viajes | Eliminar un viaje es un borrado lógico. |
| F-14 | Viajes | Un usuario no ve los viajes de otro (404). |
| F-15 | Destinos | Crear un destino lo guarda en el back. |
| F-16 | Destinos | Una latitud fuera de rango muestra error y no se guarda. |
| F-17 | Actividades | Crear una actividad la guarda en el back. |
| F-18 | Gastos | Un gasto dentro del presupuesto queda aprobado. |
| F-19 | Gastos | Un gasto que excede el presupuesto queda pendiente y se aprueba desde la pantalla. |
| F-20 | Sitios culturales | Se guarda con el viaje correcto y sin "Viaje #undefined". |
| F-21 | Notas | Crear una nota la guarda en el back. |
| F-22 | Destinos | Eliminar un destino lo oculta en pantalla y en el back. |

## Problemas detectados durante las pruebas y cómo se resolvieron

| Problema | Causa | Solución |
|---|---|---|
| F-06 falló una vez de forma intermitente. | La prueba borraba la sesión sin recargar la página, y la aplicación seguía con la sesión en memoria. | Se agregó la función `sinSesion`, que borra el almacenamiento y recarga la página. Con eso quedó estable en 3 corridas seguidas. |

## Verificación de que las pruebas detectan errores

Se volvió a poner a propósito el error antiguo de aprobar gastos (el front llamaba a una ruta
que el back no tiene). La prueba F-19 falló, y al quitar el cambio volvió a pasar.
