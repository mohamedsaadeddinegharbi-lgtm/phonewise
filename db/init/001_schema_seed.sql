-- PhoneWise : schéma + données d'exemple.
-- Exécuté automatiquement par le conteneur MySQL au premier démarrage (docker-entrypoint-initdb.d).
-- Les prix (TND) et caractéristiques sont des valeurs INDICATIVES pour la démonstration.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(30)  NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role          ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS brands (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS phones (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  brand_id        INT NOT NULL,
  model           VARCHAR(100) NOT NULL,
  os              ENUM('Android', 'iOS') NOT NULL,
  price_tnd       DECIMAL(10, 2) NOT NULL,
  release_year    SMALLINT,
  ram_gb          TINYINT UNSIGNED,
  storage_gb      SMALLINT UNSIGNED,
  battery_mah     SMALLINT UNSIGNED,
  main_camera_mp  SMALLINT UNSIGNED,
  screen_inches   DECIMAL(3, 1),
  refresh_rate_hz SMALLINT UNSIGNED,
  has_5g          BOOLEAN NOT NULL DEFAULT FALSE,
  image_url       VARCHAR(255),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_phone_brand FOREIGN KEY (brand_id) REFERENCES brands(id),
  UNIQUE KEY uq_brand_model (brand_id, model),
  INDEX idx_price (price_tnd)
);

-- Compte administrateur de DÉVELOPPEMENT : admin / admin123 (hachage bcrypt). À changer en production.
INSERT INTO users (username, password_hash, role) VALUES
  ('admin', '$2a$10$SUmrt26KTbsEzM9tAfzIQenc1SQJHcozr9uriRRA.Nh0k7wlIABJe', 'admin');

INSERT INTO brands (name) VALUES
  ('Apple'), ('Samsung'), ('Xiaomi'), ('Oppo'), ('Realme'), ('Infinix'), ('Tecno'), ('Honor'), ('Google'), ('Motorola');

-- brand_id : 1 Apple, 2 Samsung, 3 Xiaomi, 4 Oppo, 5 Realme, 6 Infinix, 7 Tecno, 8 Honor, 9 Google, 10 Motorola
INSERT INTO phones
  (brand_id, model, os, price_tnd, release_year, ram_gb, storage_gb, battery_mah, main_camera_mp, screen_inches, refresh_rate_hz, has_5g)
VALUES
  (1, 'iPhone 16 Pro Max', 'iOS', 6200, 2024, 8, 256, 4685, 48, 6.9, 120, TRUE),
  (1, 'iPhone 16',         'iOS', 4300, 2024, 8, 128, 3561, 48, 6.1,  60, TRUE),
  (1, 'iPhone 15',         'iOS', 3700, 2023, 6, 128, 3349, 48, 6.1,  60, TRUE),
  (1, 'iPhone 14',         'iOS', 3100, 2022, 6, 128, 3279, 12, 6.1,  60, TRUE),
  (1, 'iPhone SE (2022)',  'iOS', 1900, 2022, 4,  64, 2018, 12, 4.7,  60, TRUE),
  (2, 'Galaxy S24 Ultra',  'Android', 5600, 2024, 12, 256, 5000, 200, 6.8, 120, TRUE),
  (2, 'Galaxy S24',        'Android', 3600, 2024,  8, 256, 4000,  50, 6.2, 120, TRUE),
  (2, 'Galaxy A55',        'Android', 1750, 2024,  8, 256, 5000,  50, 6.6, 120, TRUE),
  (2, 'Galaxy A35',        'Android', 1350, 2024,  8, 128, 5000,  50, 6.6, 120, TRUE),
  (2, 'Galaxy A15',        'Android',  650, 2023,  4, 128, 5000,  50, 6.5,  90, FALSE),
  (2, 'Galaxy A05s',       'Android',  480, 2023,  4,  64, 5000,  50, 6.7,  90, FALSE),
  (3, 'Xiaomi 14T Pro',    'Android', 3300, 2024, 12, 512, 5000,  50, 6.7, 144, TRUE),
  (3, 'Redmi Note 13 Pro', 'Android', 1300, 2024,  8, 256, 5100, 200, 6.7, 120, FALSE),
  (3, 'Redmi Note 13',     'Android',  780, 2024,  6, 128, 5000, 108, 6.7, 120, FALSE),
  (3, 'Redmi 13C',         'Android',  430, 2023,  4, 128, 5000,  50, 6.7,  90, FALSE),
  (3, 'Poco X6 Pro',       'Android', 1250, 2024,  8, 256, 5000,  64, 6.7, 120, TRUE),
  (4, 'Reno 12',           'Android', 1700, 2024, 12, 256, 5000,  50, 6.7, 120, TRUE),
  (4, 'A79 5G',            'Android',  900, 2023,  8, 256, 5000,  50, 6.7,  90, TRUE),
  (4, 'A18',               'Android',  450, 2024,  4, 128, 5100,   8, 6.6,  90, FALSE),
  (5, 'Realme 12 Pro+',    'Android', 1650, 2024, 12, 256, 5000,  50, 6.7, 120, TRUE),
  (5, 'Realme C67',        'Android',  600, 2023,  8, 128, 5000, 108, 6.7,  90, FALSE),
  (5, 'Realme Note 50',    'Android',  360, 2024,  3,  64, 5000,  13, 6.7,  90, FALSE),
  (6, 'Hot 40 Pro',        'Android',  720, 2024,  8, 256, 5000, 108, 6.8, 120, FALSE),
  (6, 'Note 40 Pro',       'Android', 1050, 2024,  8, 256, 5000, 108, 6.8, 120, FALSE),
  (6, 'Smart 8',           'Android',  340, 2023,  4,  64, 5000,  13, 6.6,  90, FALSE),
  (7, 'Camon 30',          'Android',  950, 2024,  8, 256, 5000,  50, 6.8, 120, FALSE),
  (7, 'Spark 20 Pro',      'Android',  650, 2024,  8, 256, 5000, 108, 6.8, 120, FALSE),
  (8, 'Honor 200',         'Android', 1900, 2024, 12, 256, 5200,  50, 6.7, 120, TRUE),
  (8, 'Honor X8b',         'Android',  850, 2023,  8, 256, 4500, 108, 6.7,  90, FALSE),
  (9, 'Pixel 9',           'Android', 3500, 2024, 12, 128, 4700,  50, 6.3, 120, TRUE),
  (9, 'Pixel 8a',          'Android', 2100, 2024,  8, 128, 4492,  64, 6.1, 120, TRUE),
  (10, 'Moto G84',         'Android',  900, 2023, 12, 256, 5000,  50, 6.5, 120, TRUE),
  (10, 'Edge 50 Fusion',   'Android', 1400, 2024,  8, 256, 5000,  50, 6.7, 144, TRUE);
