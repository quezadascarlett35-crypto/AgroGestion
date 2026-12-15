-- 1. CREACION DE LA BASE DE DATOS

IF DB_ID('AgroGestionDB') IS NULL
BEGIN
    CREATE DATABASE AgroGestionDB;
END;
GO

USE AgroGestionDB;
GO

-- 2. CREACION DE LAS TABLAS

-- TABLA 1: ROL

CREATE TABLE Rol (
    id_rol INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(150)
);
GO

-- TABLA 2: PRODUCTO

CREATE TABLE Producto (
    id_producto INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    categoria VARCHAR(60) NOT NULL,
    unidad_medida VARCHAR(30) NOT NULL,
    cantidad_actual DECIMAL(10,2) NOT NULL DEFAULT 0,
    cantidad_minima DECIMAL(10,2) NOT NULL DEFAULT 0,
    precio_referencia DECIMAL(10,2) NOT NULL,

    CONSTRAINT CK_Producto_Cantidades
        CHECK (cantidad_actual >= 0 AND cantidad_minima >= 0),

    CONSTRAINT CK_Producto_Precio
        CHECK (precio_referencia >= 0)
);
GO

-- TABLA 3: PRODUCTOR

CREATE TABLE Productor (
    id_productor INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    telefono VARCHAR(20),
    direccion VARCHAR(200),
    estado VARCHAR(20) NOT NULL DEFAULT 'Activo',

    CONSTRAINT CK_Productor_Estado
        CHECK (estado IN ('Activo', 'Inactivo'))
);
GO

-- TABLA 4: CLIENTE

CREATE TABLE Cliente (
    id_cliente INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    telefono VARCHAR(20),
    direccion VARCHAR(200),
    correo VARCHAR(120),
    estado VARCHAR(20) NOT NULL DEFAULT 'Activo',

    CONSTRAINT CK_Cliente_Estado
        CHECK (estado IN ('Activo', 'Inactivo'))
);
GO

-- TABLA 5: USUARIO

CREATE TABLE Usuario (
    id_usuario INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    correo VARCHAR(120) NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL,
    id_rol INT NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Activo',

    CONSTRAINT FK_Usuario_Rol
        FOREIGN KEY (id_rol) REFERENCES Rol(id_rol),

    CONSTRAINT CK_Usuario_Estado
        CHECK (estado IN ('Activo', 'Inactivo'))
);
GO

-- TABLA 6: RECEPCION

CREATE TABLE Recepcion (
    id_recepcion INT IDENTITY(1,1) PRIMARY KEY,
    id_productor INT NOT NULL,
    id_usuario INT NOT NULL,
    fecha_recepcion DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    observacion VARCHAR(250),
    estado VARCHAR(30) NOT NULL DEFAULT 'Registrada',

    CONSTRAINT FK_Recepcion_Productor
        FOREIGN KEY (id_productor) REFERENCES Productor(id_productor),

    CONSTRAINT FK_Recepcion_Usuario
        FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario),

    CONSTRAINT CK_Recepcion_Estado
        CHECK (estado IN ('Registrada', 'Verificada', 'Anulada'))
);
GO

-- TABLA 7: DETALLE DE RECEPCION

CREATE TABLE DetalleRecepcion (
    id_detalle_recepcion INT IDENTITY(1,1) PRIMARY KEY,
    id_recepcion INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    precio_compra DECIMAL(10,2) NOT NULL,

    CONSTRAINT FK_DetalleRecepcion_Recepcion
        FOREIGN KEY (id_recepcion) REFERENCES Recepcion(id_recepcion),

    CONSTRAINT FK_DetalleRecepcion_Producto
        FOREIGN KEY (id_producto) REFERENCES Producto(id_producto),

    CONSTRAINT CK_DetalleRecepcion_Cantidad
        CHECK (cantidad > 0),

    CONSTRAINT CK_DetalleRecepcion_Precio
        CHECK (precio_compra >= 0)
);
GO

-- TABLA 8: PEDIDO

CREATE TABLE Pedido (
    id_pedido INT IDENTITY(1,1) PRIMARY KEY,
    id_cliente INT NOT NULL,
    id_usuario INT NOT NULL,
    fecha_pedido DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    estado VARCHAR(30) NOT NULL DEFAULT 'Pendiente',
    observacion VARCHAR(250),

    CONSTRAINT FK_Pedido_Cliente
        FOREIGN KEY (id_cliente) REFERENCES Cliente(id_cliente),

    CONSTRAINT FK_Pedido_Usuario
        FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario),

    CONSTRAINT CK_Pedido_Estado
        CHECK (estado IN ('Pendiente', 'Procesado', 'Entregado', 'Cancelado'))
);
GO

-- TABLA 9: DETALLE DE PEDIDO

CREATE TABLE DetallePedido (
    id_detalle_pedido INT IDENTITY(1,1) PRIMARY KEY,
    id_pedido INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,

    CONSTRAINT FK_DetallePedido_Pedido
        FOREIGN KEY (id_pedido) REFERENCES Pedido(id_pedido),

    CONSTRAINT FK_DetallePedido_Producto
        FOREIGN KEY (id_producto) REFERENCES Producto(id_producto),

    CONSTRAINT CK_DetallePedido_Cantidad
        CHECK (cantidad > 0),

    CONSTRAINT CK_DetallePedido_Precio
        CHECK (precio_unitario >= 0)
);
GO

-- TABLA 10: VENTA

CREATE TABLE Venta (
    id_venta INT IDENTITY(1,1) PRIMARY KEY,
    id_cliente INT NOT NULL,
    id_usuario INT NOT NULL,
    fecha_venta DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    total DECIMAL(12,2) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Completada',

    CONSTRAINT FK_Venta_Cliente
        FOREIGN KEY (id_cliente) REFERENCES Cliente(id_cliente),

    CONSTRAINT FK_Venta_Usuario
        FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario),

    CONSTRAINT CK_Venta_Total
        CHECK (total >= 0),

    CONSTRAINT CK_Venta_Estado
        CHECK (estado IN ('Completada', 'Anulada'))
);
GO

-- TABLA 11: DETALLE DE VENTA

CREATE TABLE DetalleVenta (
    id_detalle_venta INT IDENTITY(1,1) PRIMARY KEY,
    id_venta INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,

    CONSTRAINT FK_DetalleVenta_Venta
        FOREIGN KEY (id_venta) REFERENCES Venta(id_venta),

    CONSTRAINT FK_DetalleVenta_Producto
        FOREIGN KEY (id_producto) REFERENCES Producto(id_producto),

    CONSTRAINT CK_DetalleVenta_Cantidad
        CHECK (cantidad > 0),

    CONSTRAINT CK_DetalleVenta_Precio
        CHECK (precio_unitario >= 0)
);
GO

-- TABLA 12: PERDIDA

CREATE TABLE Perdida (
    id_perdida INT IDENTITY(1,1) PRIMARY KEY,
    id_producto INT NOT NULL,
    id_usuario INT NOT NULL,
    fecha_perdida DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    cantidad DECIMAL(10,2) NOT NULL,
    motivo VARCHAR(200) NOT NULL,

    CONSTRAINT FK_Perdida_Producto
        FOREIGN KEY (id_producto) REFERENCES Producto(id_producto),

    CONSTRAINT FK_Perdida_Usuario
        FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario),

    CONSTRAINT CK_Perdida_Cantidad
        CHECK (cantidad > 0)
);
GO

-- TABLA 13: MOVIMIENTO DE INVENTARIO

CREATE TABLE MovimientoInventario (
    id_movimiento INT IDENTITY(1,1) PRIMARY KEY,
    id_producto INT NOT NULL,
    id_usuario INT NOT NULL,
    tipo_movimiento VARCHAR(20) NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    fecha_movimiento DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    descripcion VARCHAR(200),
    id_recepcion INT NULL,
    id_venta INT NULL,
    id_perdida INT NULL,

    CONSTRAINT FK_Movimiento_Producto
        FOREIGN KEY (id_producto) REFERENCES Producto(id_producto),

    CONSTRAINT FK_Movimiento_Usuario
        FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario),

    CONSTRAINT FK_Movimiento_Recepcion
        FOREIGN KEY (id_recepcion) REFERENCES Recepcion(id_recepcion),

    CONSTRAINT FK_Movimiento_Venta
        FOREIGN KEY (id_venta) REFERENCES Venta(id_venta),

    CONSTRAINT FK_Movimiento_Perdida
        FOREIGN KEY (id_perdida) REFERENCES Perdida(id_perdida),

    CONSTRAINT CK_Movimiento_Tipo
        CHECK (tipo_movimiento IN ('Entrada', 'Salida', 'Ajuste')),

    CONSTRAINT CK_Movimiento_Cantidad
        CHECK (cantidad > 0)
);
GO

-- ======================================================
-- 3. INSERCION DE REGISTROS DE PRUEBA
-- ======================================================

-- TABLA 1: ROL

INSERT INTO Rol (nombre, descripcion)
VALUES
('Administrador', 'Acceso general al sistema'),
('Almacenista', 'Gestiona recepciones e inventario'),
('Vendedor', 'Gestiona clientes, pedidos y ventas');
GO

-- TABLA 2: PRODUCTO

INSERT INTO Producto
(nombre, categoria, unidad_medida, cantidad_actual,
 cantidad_minima, precio_referencia)
VALUES
('Papa', 'Tuberculos', 'Quintal', 100, 20, 1800),
('Zanahoria', 'Vegetales', 'Libra', 80, 15, 35),
('Repollo', 'Vegetales', 'Unidad', 50, 10, 65);
GO

-- TABLA 3: PRODUCTOR

INSERT INTO Productor (nombre, telefono, direccion, estado)
VALUES
('Juan Perez', '8095551001', 'Constanza, La Vega', 'Activo'),
('Maria Rodriguez', '8095551002', 'Tireo, Constanza', 'Activo'),
('Pedro Garcia', '8095551003', 'La Sabina, Constanza', 'Activo');
GO

-- TABLA 4: CLIENTE

INSERT INTO Cliente
(nombre, telefono, direccion, correo, estado)
VALUES
('Comercial La Economia', '8095552001',
 'Constanza, La Vega', 'economia@example.com', 'Activo'),

('Supermercado Central', '8095552002',
 'La Vega, Republica Dominicana', 'central@example.com', 'Activo'),

('Colmado El Progreso', '8095552003',
 'Constanza, La Vega', 'progreso@example.com', 'Activo');
GO

-- TABLA 5: USUARIO

-- Las contrasenas son marcadores de prueba.
-- No representan hashes reales ni sirven para iniciar sesion.

INSERT INTO Usuario
(nombre, correo, contrasena, id_rol, estado)
VALUES
('Administrador de prueba', 'admin@agrogestion.local',
 'HASH_DE_PRUEBA_1', 1, 'Activo'),

('Almacenista de prueba', 'almacen@agrogestion.local',
 'HASH_DE_PRUEBA_2', 2, 'Activo'),

('Vendedor de prueba', 'ventas@agrogestion.local',
 'HASH_DE_PRUEBA_3', 3, 'Activo');
GO

-- TABLA 6: RECEPCION

INSERT INTO Recepcion
(id_productor, id_usuario, fecha_recepcion, observacion, estado)
VALUES
(1, 2, '2026-12-01', 'Recepcion de papa en buen estado', 'Registrada'),
(2, 2, '2026-12-02', 'Recepcion de zanahoria', 'Verificada'),
(3, 2, '2026-12-03', 'Recepcion de repollo', 'Registrada');
GO

-- TABLA 7: DETALLE DE RECEPCION

INSERT INTO DetalleRecepcion
(id_recepcion, id_producto, cantidad, precio_compra)
VALUES
(1, 1, 25, 1500),
(2, 2, 100, 25),
(3, 3, 40, 45);
GO

-- TABLA 8: PEDIDO

INSERT INTO Pedido
(id_cliente, id_usuario, fecha_pedido, estado, observacion)
VALUES
(1, 3, '2026-12-04', 'Pendiente', 'Pedido de papa'),
(2, 3, '2026-12-05', 'Procesado', 'Pedido de zanahoria'),
(3, 3, '2026-12-06', 'Entregado', 'Pedido de repollo');
GO

-- TABLA 9: DETALLE DE PEDIDO

INSERT INTO DetallePedido
(id_pedido, id_producto, cantidad, precio_unitario)
VALUES
(1, 1, 5, 1800),
(2, 2, 20, 35),
(3, 3, 10, 65);
GO

-- TABLA 10: VENTA

INSERT INTO Venta
(id_cliente, id_usuario, fecha_venta, total, estado)
VALUES
(1, 3, '2026-12-07', 9000, 'Completada'),
(2, 3, '2026-12-08', 700, 'Completada'),
(3, 3, '2026-12-09', 650, 'Completada');
GO

-- TABLA 11: DETALLE DE VENTA

INSERT INTO DetalleVenta
(id_venta, id_producto, cantidad, precio_unitario)
VALUES
(1, 1, 5, 1800),
(2, 2, 20, 35),
(3, 3, 10, 65);
GO

-- TABLA 12: PERDIDA

INSERT INTO Perdida
(id_producto, id_usuario, fecha_perdida, cantidad, motivo)
VALUES
(1, 2, '2026-12-10', 2, 'Producto deteriorado'),
(2, 2, '2026-12-11', 3, 'Danos durante el almacenamiento'),
(3, 2, '2026-12-12', 1, 'Producto en mal estado');
GO

-- TABLA 13: MOVIMIENTO DE INVENTARIO

INSERT INTO MovimientoInventario
(id_producto, id_usuario, tipo_movimiento, cantidad,
 fecha_movimiento, descripcion, id_recepcion, id_venta, id_perdida)
VALUES
(1, 2, 'Entrada', 25, '2026-12-01',
 'Entrada por recepcion de papa', 1, NULL, NULL),

(2, 2, 'Salida', 20, '2026-12-08',
 'Salida por venta de zanahoria', NULL, 2, NULL),

(3, 2, 'Salida', 1, '2026-12-12',
 'Salida por perdida de repollo', NULL, NULL, 3);
GO

-- ======================================================
-- 4. CONSULTAS DE VERIFICACION DE REGISTROS
-- ======================================================

SELECT * FROM Rol;
SELECT * FROM Producto;
SELECT * FROM Productor;
SELECT * FROM Cliente;
SELECT * FROM Usuario;
SELECT * FROM Recepcion;
SELECT * FROM DetalleRecepcion;
SELECT * FROM Pedido;
SELECT * FROM DetallePedido;
SELECT * FROM Venta;
SELECT * FROM DetalleVenta;
SELECT * FROM Perdida;
SELECT * FROM MovimientoInventario;
GO

-- ======================================================
-- 5. VERIFICACION DE LA CANTIDAD DE REGISTROS
-- ======================================================

SELECT 'Rol' AS Tabla, COUNT(*) AS Registros FROM Rol
UNION ALL
SELECT 'Producto', COUNT(*) FROM Producto
UNION ALL
SELECT 'Productor', COUNT(*) FROM Productor
UNION ALL
SELECT 'Cliente', COUNT(*) FROM Cliente
UNION ALL
SELECT 'Usuario', COUNT(*) FROM Usuario
UNION ALL
SELECT 'Recepcion', COUNT(*) FROM Recepcion
UNION ALL
SELECT 'DetalleRecepcion', COUNT(*) FROM DetalleRecepcion
UNION ALL
SELECT 'Pedido', COUNT(*) FROM Pedido
UNION ALL
SELECT 'DetallePedido', COUNT(*) FROM DetallePedido
UNION ALL
SELECT 'Venta', COUNT(*) FROM Venta
UNION ALL
SELECT 'DetalleVenta', COUNT(*) FROM DetalleVenta
UNION ALL
SELECT 'Perdida', COUNT(*) FROM Perdida
UNION ALL
SELECT 'MovimientoInventario', COUNT(*) FROM MovimientoInventario;
GO

-- ======================================================
-- 6. COMPROBACION DE RELACIONES: RECEPCIONES
-- ======================================================

SELECT
    r.id_recepcion,
    p.nombre AS Productor,
    pr.nombre AS Producto,
    dr.cantidad,
    dr.precio_compra
FROM Recepcion r
INNER JOIN Productor p
    ON r.id_productor = p.id_productor
INNER JOIN DetalleRecepcion dr
    ON r.id_recepcion = dr.id_recepcion
INNER JOIN Producto pr
    ON dr.id_producto = pr.id_producto;
GO

-- ======================================================
-- 7. COMPROBACION DE RELACIONES: VENTAS
-- ======================================================

SELECT
    v.id_venta,
    c.nombre AS Cliente,
    p.nombre AS Producto,
    dv.cantidad,
    dv.precio_unitario,
    v.total
FROM Venta v
INNER JOIN Cliente c
    ON v.id_cliente = c.id_cliente
INNER JOIN DetalleVenta dv
    ON v.id_venta = dv.id_venta
INNER JOIN Producto p
    ON dv.id_producto = p.id_producto;
GO


