-- Migration 004 : photos des téléphones (v1.2).
-- Rendus officiels des constructeurs, recadrés au même format (800 x 800, fond blanc),
-- stockés dans client/public/images/phones/. Images © leurs constructeurs, usage pédagogique.
-- Les modèles sans photo gardent le visuel aux couleurs de leur marque.

SET NAMES utf8mb4;

UPDATE phones SET image_url = '/images/phones/iphone-16-pro-max.jpg' WHERE model = 'iPhone 16 Pro Max';
UPDATE phones SET image_url = '/images/phones/iphone-16.jpg' WHERE model = 'iPhone 16';
UPDATE phones SET image_url = '/images/phones/iphone-15.jpg' WHERE model = 'iPhone 15';
UPDATE phones SET image_url = '/images/phones/iphone-14.jpg' WHERE model = 'iPhone 14';
UPDATE phones SET image_url = '/images/phones/iphone-se-2022.jpg' WHERE model = 'iPhone SE (2022)';
UPDATE phones SET image_url = '/images/phones/galaxy-s24-ultra.jpg' WHERE model = 'Galaxy S24 Ultra';
UPDATE phones SET image_url = '/images/phones/galaxy-s24.jpg' WHERE model = 'Galaxy S24';
UPDATE phones SET image_url = '/images/phones/galaxy-a55.jpg' WHERE model = 'Galaxy A55';
UPDATE phones SET image_url = '/images/phones/galaxy-a35.jpg' WHERE model = 'Galaxy A35';
UPDATE phones SET image_url = '/images/phones/galaxy-a15.jpg' WHERE model = 'Galaxy A15';
UPDATE phones SET image_url = '/images/phones/xiaomi-14t-pro.jpg' WHERE model = 'Xiaomi 14T Pro';
UPDATE phones SET image_url = '/images/phones/redmi-note-13-pro.jpg' WHERE model = 'Redmi Note 13 Pro';
UPDATE phones SET image_url = '/images/phones/redmi-note-13.jpg' WHERE model = 'Redmi Note 13';
UPDATE phones SET image_url = '/images/phones/redmi-13c.jpg' WHERE model = 'Redmi 13C';
UPDATE phones SET image_url = '/images/phones/poco-x6-pro.jpg' WHERE model = 'Poco X6 Pro';
UPDATE phones SET image_url = '/images/phones/reno-12.jpg' WHERE model = 'Reno 12';
UPDATE phones SET image_url = '/images/phones/a79-5g.jpg' WHERE model = 'A79 5G';
UPDATE phones SET image_url = '/images/phones/a18.jpg' WHERE model = 'A18';
UPDATE phones SET image_url = '/images/phones/realme-12-pro.jpg' WHERE model = 'Realme 12 Pro+';
UPDATE phones SET image_url = '/images/phones/realme-c67.jpg' WHERE model = 'Realme C67';
UPDATE phones SET image_url = '/images/phones/realme-note-50.jpg' WHERE model = 'Realme Note 50';
UPDATE phones SET image_url = '/images/phones/camon-30.jpg' WHERE model = 'Camon 30';
UPDATE phones SET image_url = '/images/phones/spark-20-pro.jpg' WHERE model = 'Spark 20 Pro';
UPDATE phones SET image_url = '/images/phones/note-40-pro.jpg' WHERE model = 'Note 40 Pro';
UPDATE phones SET image_url = '/images/phones/honor-x8b.jpg' WHERE model = 'Honor X8b';
UPDATE phones SET image_url = '/images/phones/galaxy-a05s.jpg' WHERE model = 'Galaxy A05s';
UPDATE phones SET image_url = '/images/phones/hot-40-pro.jpg' WHERE model = 'Hot 40 Pro';
UPDATE phones SET image_url = '/images/phones/honor-200.jpg' WHERE model = 'Honor 200';
