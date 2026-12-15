
# Arquitectura del Sistema AgroGestión

## 1. Introducción

AgroGestión es una propuesta de sistema web diseñada para apoyar la administración de las operaciones internas de un negocio dedicado a la recepción, almacenamiento y comercialización de productos agrícolas en Constanza, provincia La Vega, República Dominicana.

La arquitectura del sistema se organiza en tres capas: presentación, lógica de negocio y acceso a datos. Esta separación permite organizar las funcionalidades, facilitar el mantenimiento y establecer una comunicación ordenada entre los componentes.

## 2. Arquitectura propuesta

Se utilizará una arquitectura de tres capas:

### 2.1. Capa de presentación

Es la parte del sistema con la que interactúan los usuarios. Permitirá acceder a las diferentes funcionalidades mediante una interfaz web.

Tecnología principal:
- React.
- JavaScript.
- Vite.

Funciones principales:
- Mostrar las pantallas del sistema.
- Permitir el inicio de sesión.
- Registrar y consultar productos.
- Gestionar productores y clientes.
- Registrar recepciones, pedidos y ventas.
- Consultar el inventario y los reportes.

### 2.2. Capa de lógica de negocio

Esta capa se encargará de procesar las solicitudes recibidas desde la interfaz y aplicar las reglas de funcionamiento del sistema.

Tecnologías principales:
- Node.js.
- Express.

Se organizará utilizando el patrón Modelo-Vista-Controlador (MVC), con el propósito de separar las rutas, el procesamiento de las solicitudes y el acceso a los datos.

Funciones principales:
- Validar las informaciones registradas.
- Gestionar los usuarios y sus permisos.
- Procesar la recepción de productos.
- Actualizar las existencias del inventario.
- Registrar pedidos y ventas.
- Controlar las pérdidas de productos.
- Generar la información necesaria para los reportes.

### 2.3. Capa de datos

Esta capa se encargará de almacenar y administrar la información del sistema.

Tecnología principal:
- Microsoft SQL Server Express.

Herramienta de administración:
- SQL Server Management Studio (SSMS).

Entre los datos que se almacenarán se encuentran:
- Usuarios y roles.
- Productos.
- Productores.
- Clientes.
- Recepciones y sus detalles.
- Pedidos y sus detalles.
- Ventas y sus detalles.
- Movimientos de inventario.
- Pérdidas de productos.

## 3. Tecnologías y herramientas seleccionadas

| Componente | Tecnología |
|---|---|
| Frontend | React |
| Lenguaje del frontend | JavaScript |
| Herramienta de desarrollo frontend | Vite |
| Backend | Node.js |
| Framework del backend | Express |
| Base de datos | Microsoft SQL Server Express |
| Administración de la base de datos | SQL Server Management Studio |
| Editor de código | Visual Studio Code |
| Control de versiones | Git |
| Repositorio remoto | GitHub |
| Organización de actividades | Trello |

## 4. Organización de la arquitectura

La comunicación entre las capas se realizará de la siguiente manera:

1. El usuario interactúa con la interfaz web desarrollada en React.
2. La interfaz envía solicitudes al backend mediante una API.
3. El backend recibe las solicitudes y aplica las validaciones y reglas de negocio.
4. Cuando se necesita consultar o modificar información, el backend se comunica con SQL Server Express.
5. La base de datos devuelve la información solicitada.
6. El backend procesa la respuesta y la envía a la interfaz para mostrarla al usuario.

## 5. Funcionamiento general

Un ejemplo del funcionamiento de AgroGestión será el registro de una recepción de productos agrícolas.

1. El usuario autorizado accede al módulo de recepción.
2. Selecciona el productor y registra los productos y las cantidades recibidas.
3. El backend valida los datos.
4. La información de la recepción se almacena en la base de datos.
5. Se registra el movimiento de entrada correspondiente.
6. Se actualizan las existencias del inventario.
7. El usuario puede consultar las cantidades disponibles.

Este mismo principio se aplicará a las salidas generadas por las ventas y las pérdidas.

## 6. Seguridad y control de acceso

El sistema contemplará un inicio de sesión para los usuarios autorizados. También se establecerán roles y permisos para controlar el acceso a las funcionalidades.

Las contraseñas deberán almacenarse utilizando mecanismos seguros de protección, evitando guardarlas como texto plano. Además, el backend deberá validar las solicitudes antes de realizar operaciones sobre la información.

## 7. Alcance de la arquitectura

La arquitectura propuesta está orientada al funcionamiento interno de AgroGestión. Incluye la administración de productos, productores, clientes, recepciones, inventario, pedidos, ventas, pérdidas, usuarios y reportes.

No contempla funcionalidades relacionadas con la producción agrícola, como siembra, fertilización, cosecha o administración de terrenos. Tampoco contempla una tienda virtual de acceso público.

## 8. Conclusión

La arquitectura propuesta para AgroGestión permite organizar el sistema en componentes separados y establecer una comunicación clara entre la interfaz, la lógica de negocio y la base de datos.

La selección de React, Node.js, Express y Microsoft SQL Server Express proporciona una base tecnológica para desarrollar las funcionalidades planteadas y facilitar el mantenimiento y crecimiento del sistema.
