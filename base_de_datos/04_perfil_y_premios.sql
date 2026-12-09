-- Ejecutar DESPUÉS de 02_cambios.sql y 03_datos_iniciales.sql (una sola vez).
USE pasaporte_magico;
-- Guarda cuándo cambió el viajero su nombre de usuario por última vez (límite: 1 cambio cada 30 días)
ALTER TABLE usuario ADD COLUMN ultimo_cambio_usuario DATETIME NULL DEFAULT NULL;
