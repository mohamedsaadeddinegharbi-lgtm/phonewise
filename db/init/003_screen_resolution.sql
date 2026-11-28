-- Migration 003 : définition de l'écran (v1.2).
--   HD  = HD+      (environ 720 pixels de large)
--   FHD = Full HD+ (environ 1080 à 1300 pixels de large)
--   QHD = Quad HD+ (environ 1440 pixels de large)
-- Valeurs indicatives, comme le reste des données de démonstration.
-- Base existante : exécuter ce fichier à la main, ou repartir de zéro avec « docker compose down -v ».

SET NAMES utf8mb4;

ALTER TABLE phones
  ADD COLUMN screen_resolution ENUM('HD', 'FHD', 'QHD') NULL AFTER screen_inches;

-- La plupart des modèles du catalogue sont en Full HD+
UPDATE phones SET screen_resolution = 'FHD';

UPDATE phones SET screen_resolution = 'HD'
WHERE model IN ('iPhone SE (2022)', 'Redmi 13C', 'A18', 'Realme Note 50', 'Smart 8');

UPDATE phones SET screen_resolution = 'QHD'
WHERE model IN ('Galaxy S24 Ultra');
