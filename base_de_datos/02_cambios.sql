-- Ejecutar DESPUÉS de bd_project.sql, en MySQL Workbench (File > Open SQL Script > rayo ⚡).
USE pasaporte_magico;

-- 1) Categoría que usa la PWA y no existía
INSERT INTO categoria (nombre, descripcion) VALUES ('Tours', 'Tours, rutas y turismo de aventura');

-- 2) usuario: nombre de usuario, foto, regalo elegido y contraseña opcional (cuentas de Google/Facebook no tienen)
ALTER TABLE usuario
  MODIFY contrasena_hash VARCHAR(255) NULL,
  ADD COLUMN nombre_usuario VARCHAR(40) NULL AFTER id_usuario,
  ADD COLUMN foto MEDIUMTEXT NULL,
  ADD COLUMN meta_regalo VARCHAR(40) NULL,
  ADD UNIQUE KEY uq_usuario_nombre_usuario (nombre_usuario);

-- 3) negocio: identificador que usa la PWA (slug) y redes sociales
ALTER TABLE negocio
  ADD COLUMN slug VARCHAR(40) NULL,
  ADD COLUMN facebook_url VARCHAR(255) NULL,
  ADD COLUMN instagram_url VARCHAR(255) NULL,
  ADD COLUMN web_url VARCHAR(255) NULL,
  ADD UNIQUE KEY uq_negocio_slug (slug);

-- 4) recompensa: clave que usa la PWA
ALTER TABLE recompensa
  ADD COLUMN clave VARCHAR(40) NULL,
  ADD UNIQUE KEY uq_recompensa_clave (clave);

-- 5) Cuentas de Google / Facebook vinculadas a un usuario
CREATE TABLE identidad_social (
  id_identidad INT NOT NULL AUTO_INCREMENT,
  id_usuario INT NOT NULL,
  proveedor ENUM('GOOGLE','FACEBOOK') NOT NULL,
  id_externo VARCHAR(100) NOT NULL,
  correo VARCHAR(120) NULL,
  fecha_vinculo DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_identidad),
  UNIQUE KEY uq_identidad (proveedor, id_externo),
  KEY idx_identidad_usuario (id_usuario),
  CONSTRAINT fk_identidad_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6) Favoritos
CREATE TABLE favorito (
  id_usuario INT NOT NULL,
  id_negocio INT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario, id_negocio),
  CONSTRAINT fk_favorito_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_favorito_negocio FOREIGN KEY (id_negocio) REFERENCES negocio (id_negocio) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7) "4 sellos en cafeterías", etc. por recompensa
CREATE TABLE recompensa_requisito (
  id_recompensa INT NOT NULL,
  id_categoria INT NOT NULL,
  sellos_requeridos TINYINT NOT NULL,
  PRIMARY KEY (id_recompensa, id_categoria),
  CONSTRAINT fk_req_recompensa FOREIGN KEY (id_recompensa) REFERENCES recompensa (id_recompensa) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_req_categoria FOREIGN KEY (id_categoria) REFERENCES categoria (id_categoria) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT ck_req_sellos CHECK (sellos_requeridos > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
