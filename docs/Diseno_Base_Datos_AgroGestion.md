
# Diseño preliminar de la base de datos de AgroGestión

## 1. Introducción

El diseño de la base de datos de AgroGestión tiene como finalidad organizar la información necesaria para el funcionamiento del sistema. Se identifican las entidades principales, sus atributos y las relaciones que permitirán almacenar y consultar los datos de manera organizada.

La base de datos se desarrollará utilizando Microsoft SQL Server Express. Su diseño contempla las operaciones relacionadas con los productos agrícolas, productores, clientes, recepciones, inventario, pedidos, ventas, pérdidas y usuarios.

## 2. Entidades y atributos

### 2.1. Rol
- id_rol (clave primaria).
- nombre.
- descripcion.

Permite identificar los diferentes roles de los usuarios del sistema.

### 2.2. Usuario
- id_usuario (clave primaria).
- id_rol (clave foránea).
- nombre.
- correo.
- contrasena_hash.
- estado.

Almacena los datos de las personas autorizadas para utilizar el sistema.

### 2.3. Producto
- id_producto (clave primaria).
- nombre.
- categoria.
- unidad_medida.
- cantidad_actual.
- cantidad_minima.
- estado.

Contiene la información de los productos agrícolas administrados por el sistema.

### 2.4. Productor
- id_productor (clave primaria).
- nombre.
- telefono.
- direccion.
- estado.

Almacena la información de los productores que suministran los productos agrícolas.

### 2.5. Cliente
- id_cliente (clave primaria).
- nombre.
- telefono.
- direccion.
- estado.

Contiene los datos de los clientes registrados en el sistema.

### 2.6. Recepcion
- id_recepcion (clave primaria).
- id_productor (clave foránea).
- id_usuario (clave foránea).
- fecha.
- condicion.

Registra las recepciones de productos entregados por los productores.

### 2.7. DetalleRecepcion
- id_detalle_recepcion (clave primaria).
- id_recepcion (clave foránea).
- id_producto (clave foránea).
- cantidad.
- condicion.

Permite registrar los diferentes productos y cantidades que forman parte de una recepción.

### 2.8. Pedido
- id_pedido (clave primaria).
- id_cliente (clave foránea).
- id_usuario (clave foránea).
- fecha.
- estado.

Almacena los pedidos realizados por los clientes.

### 2.9. DetallePedido
- id_detalle_pedido (clave primaria).
- id_pedido (clave foránea).
- id_producto (clave foránea).
- cantidad.
- precio_unitario.

Contiene los productos y cantidades solicitadas en cada pedido.

### 2.10. Venta
- id_venta (clave primaria).
- id_cliente (clave foránea).
- id_usuario (clave foránea).
- fecha.
- total.

Registra las ventas realizadas a los clientes.

### 2.11. DetalleVenta
- id_detalle_venta (clave primaria).
- id_venta (clave foránea).
- id_producto (clave foránea).
- cantidad.
- precio_unitario.
- subtotal.

Almacena los productos, cantidades y precios correspondientes a cada venta.

### 2.12. MovimientoInventario
- id_movimiento (clave primaria).
- id_producto (clave foránea).
- id_usuario (clave foránea).
- tipo_movimiento.
- cantidad.
- fecha.
- motivo.

Registra las entradas y salidas de productos para mantener el control de las existencias.

### 2.13. Perdida
- id_perdida (clave primaria).
- id_producto (clave foránea).
- id_usuario (clave foránea).
- cantidad.
- fecha.
- motivo.

Permite registrar los productos perdidos y las razones correspondientes.

## 3. Relaciones entre las entidades

Las relaciones principales identificadas son:

1. Un rol puede estar asignado a varios usuarios. La relación es uno a muchos (1:N).
2. Un productor puede tener varias recepciones registradas. La relación es uno a muchos (1:N).
3. Un usuario puede registrar varias recepciones. La relación es uno a muchos (1:N).
4. Una recepción puede contener varios detalles de recepción. La relación es uno a muchos (1:N).
5. Un producto puede aparecer en diferentes detalles de recepción. La relación es uno a muchos (1:N).
6. Un cliente puede realizar varios pedidos. La relación es uno a muchos (1:N).
7. Un pedido puede contener varios detalles de pedido. La relación es uno a muchos (1:N).
8. Un producto puede aparecer en diferentes detalles de pedido. La relación es uno a muchos (1:N).
9. Un cliente puede tener varias ventas registradas. La relación es uno a muchos (1:N).
10. Una venta puede contener varios detalles de venta. La relación es uno a muchos (1:N).
11. Un producto puede aparecer en diferentes detalles de venta. La relación es uno a muchos (1:N).
12. Un producto puede tener varios movimientos de inventario. La relación es uno a muchos (1:N).
13. Un usuario puede registrar varios movimientos de inventario. La relación es uno a muchos (1:N).
14. Un producto puede tener varios registros de pérdidas. La relación es uno a muchos (1:N).

## 4. Control del inventario

El inventario se controlará mediante el registro de movimientos de entrada y salida.

Las entradas se producirán principalmente cuando se registren recepciones de productos. Las salidas se generarán al registrar ventas o pérdidas.

Cada operación deberá actualizar las existencias correspondientes y conservar el registro del movimiento realizado, evitando contabilizar dos veces una misma entrada o salida.

## 5. Consideraciones del diseño

- Cada entidad tendrá una clave primaria para identificar sus registros.
- Se utilizarán claves foráneas para relacionar las tablas.
- Se validarán los campos obligatorios y las cantidades registradas.
- Se evitarán duplicaciones innecesarias de información.
- Se revisará la normalización para organizar correctamente los datos.
- Las contraseñas se almacenarán mediante mecanismos seguros de protección.

## 6. Conclusión

La identificación de estas entidades, atributos y relaciones permite establecer una estructura inicial para la base de datos de AgroGestión. Este diseño servirá como guía para la posterior creación de las tablas y la implementación de las funcionalidades del sistema.

El modelo podrá ajustarse durante la etapa de desarrollo, de acuerdo con las validaciones y necesidades que se identifiquen.
