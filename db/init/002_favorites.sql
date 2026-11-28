-- Migration 002 : favoris des utilisateurs (v1.2).
-- Exécutée automatiquement au premier démarrage d'une base vide (fichiers lus par ordre alphabétique).
-- Base existante : exécuter ce fichier à la main, ou repartir de zéro avec « docker compose down -v ».

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS favorites (
  user_id    INT NOT NULL,
  phone_id   INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, phone_id),
  CONSTRAINT fk_fav_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
  CONSTRAINT fk_fav_phone FOREIGN KEY (phone_id) REFERENCES phones(id) ON DELETE CASCADE
);
