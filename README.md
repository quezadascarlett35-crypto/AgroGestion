# AgroGestión

## Descripción del proyecto

AgroGestión es un sistema web ERP para gestionar y controlar las operaciones internas de un negocio dedicado a la recepción, almacenamiento y comercialización de productos agrícolas en Constanza, provincia La Vega, República Dominicana.

El sistema facilita el registro de productos, productores, clientes, recepciones, inventario, pedidos, ventas y pérdidas, manteniendo la información organizada y disponible para los usuarios autorizados.

## Objetivo

Desarrollar un sistema web que permita organizar y controlar las operaciones relacionadas con la recepción, almacenamiento y comercialización de productos agrícolas, contribuyendo a mejorar el manejo de la información y el control del inventario.

## Tecnologías seleccionadas

- Frontend: React y JavaScript.
- Herramienta frontend: Vite (`react-router-dom`).
- Backend: Node.js y Express (arquitectura MVC).
- Base de datos: Microsoft SQL Server Express (`AgroGestionDB`).
- Gestor de paquetes: `pnpm`.
- Editor de código: Visual Studio Code.
- Administración de base de datos: SQL Server Management Studio (SSMS).
- Control de versiones: Git y GitHub (`https://github.com/quezadascarlett35-crypto/AgroGestion`).
- Organización de actividades: Trello.

## Módulos principales y estado actual (Beta — Semana 6, commit `8964745`)

- **Gestión y registro de productos:** completado; CRUD conectado a SQL Server (`GET`, `POST`, `PUT`, `DELETE /api/productos`) con validaciones y control de referencias.
- **Control de inventario y pérdidas:** completado; entradas, salidas y pérdidas con transacciones, KPIs, alertas de stock bajo y soporte `CK_Movimiento_Tipo`.
- **Panel principal:** parcial; interfaz operativa con indicadores en proceso de integración dinámica completa.
- **Inicio de sesión (`/login-preview`):** prototipo visual fuera de `ShellLayout`; autenticación con hash en backend pendiente.
- **Gestión de operaciones (productores, clientes, recepciones, pedidos, ventas y reportes):** pendiente en frontend.

## Estructura del proyecto

- `frontend/`: aplicación web desarrollada con React y Vite.
- `backend/`: servidor y lógica de negocio con Node.js y Express (MVC).
- `database/`: scripts y archivos relacionados con `AgroGestionDB`.
- `docs/`: documentación, backlog, fichas y diagramas del proyecto.

## Alcance

AgroGestión está orientado a la gestión interna de las operaciones del negocio. No contempla módulos de siembra, fertilización, cosecha, administración de terrenos ni comercio electrónico público.

## Estado del proyecto

Versión beta (Semana 6 — cierre de desarrollo, rama `main`, commit `8964745`), lista para revisión por pares en la Semana 7. Pendiente autenticación real con hash en backend y módulos comerciales secundarios.

## Ejecución local

1. Instalar dependencias con `pnpm install` en `backend/` y `frontend/`.
2. Configurar `backend/.env` con las credenciales de `AgroGestionDB`.
3. Iniciar el backend y el frontend con `pnpm run dev` y abrir `http://localhost:5173`.

## Responsable

Scarlet Nicolle Cabrera Quezada

Proyecto académico individual de la asignatura Seminario de Proyectos II.