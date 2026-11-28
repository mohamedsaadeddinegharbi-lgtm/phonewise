-- Migration 005 : lien vers la page officielle du constructeur (v1.2).
-- Affiché par le bouton « Site officiel » de chaque téléphone.
-- Base existante : exécuter ce fichier à la main, ou repartir de zéro avec « docker compose down -v ».

SET NAMES utf8mb4;

ALTER TABLE phones
  ADD COLUMN official_url VARCHAR(255) NULL AFTER image_url;

UPDATE phones SET official_url = 'https://support.apple.com/en-us/121032' WHERE model = 'iPhone 16 Pro Max';
UPDATE phones SET official_url = 'https://support.apple.com/en-us/121029' WHERE model = 'iPhone 16';
UPDATE phones SET official_url = 'https://support.apple.com/en-us/111831' WHERE model = 'iPhone 15';
UPDATE phones SET official_url = 'https://support.apple.com/en-us/111850' WHERE model = 'iPhone 14';
UPDATE phones SET official_url = 'https://support.apple.com/en-us/111866' WHERE model = 'iPhone SE (2022)';
UPDATE phones SET official_url = 'https://www.samsung.com/in/smartphones/galaxy-s24-ultra/buy/' WHERE model = 'Galaxy S24 Ultra';
UPDATE phones SET official_url = 'https://www.samsung.com/in/smartphones/galaxy-s24/buy/' WHERE model = 'Galaxy S24';
UPDATE phones SET official_url = 'https://www.samsung.com/levant/smartphones/galaxy-a/galaxy-a55-5g-awesome-lilac-256gb-sm-a556elvwmea/buy/' WHERE model = 'Galaxy A55';
UPDATE phones SET official_url = 'https://www.samsung.com/pk/smartphones/galaxy-a/galaxy-a35-5g-awesome-navy-256gb-sm-a356ezkvpkd/buy/' WHERE model = 'Galaxy A35';
UPDATE phones SET official_url = 'https://www.samsung.com/pk/smartphones/galaxy-a/galaxy-a15-black-256gb-sm-a155fzkipkd/buy/' WHERE model = 'Galaxy A15';
UPDATE phones SET official_url = 'https://www.mi.com/global/product/xiaomi-14t-pro/' WHERE model = 'Xiaomi 14T Pro';
UPDATE phones SET official_url = 'https://www.mi.com/global/product/redmi-note-13-pro/' WHERE model = 'Redmi Note 13 Pro';
UPDATE phones SET official_url = 'https://www.mi.com/global/product/redmi-note-13/' WHERE model = 'Redmi Note 13';
UPDATE phones SET official_url = 'https://www.mi.com/global/product/redmi-13c/' WHERE model = 'Redmi 13C';
UPDATE phones SET official_url = 'https://www.mi.com/global/product/poco-x6-pro/' WHERE model = 'Poco X6 Pro';
UPDATE phones SET official_url = 'https://www.oppo.com/en/smartphones/series-reno/reno12/' WHERE model = 'Reno 12';
UPDATE phones SET official_url = 'https://www.oppo.com/ae/smartphones/series-a/a79-5g/' WHERE model = 'A79 5G';
UPDATE phones SET official_url = 'https://www.oppo.com/ae/smartphones/series-a/a18/' WHERE model = 'A18';
UPDATE phones SET official_url = 'https://www.realme.com/in/realme-12-pro-plus' WHERE model = 'Realme 12 Pro+';
UPDATE phones SET official_url = 'https://www.realme.com/my/realme-c67' WHERE model = 'Realme C67';
UPDATE phones SET official_url = 'https://www.realme.com/mea-en/realme-note50' WHERE model = 'Realme Note 50';
UPDATE phones SET official_url = 'https://ke.infinixmobility.com/hot-40-pro' WHERE model = 'Hot 40 Pro';
UPDATE phones SET official_url = 'https://wap.np.infinixmobility.com/specs/note-40-pro' WHERE model = 'Note 40 Pro';
UPDATE phones SET official_url = 'https://www.infinixmobility.com/specs/smart-8' WHERE model = 'Smart 8';
UPDATE phones SET official_url = 'https://www.tecno-mobile.com/ke/phones/product-detail/product/camon-30/' WHERE model = 'Camon 30';
UPDATE phones SET official_url = 'https://www.tecno-mobile.com/et-en/phones/tech-specs/techspecs/spark-20-pro/' WHERE model = 'Spark 20 Pro';
UPDATE phones SET official_url = 'https://www.honor.com/global/phones/honor-200/' WHERE model = 'Honor 200';
UPDATE phones SET official_url = 'https://www.honor.com/sg/phones/honor-x8b' WHERE model = 'Honor X8b';
UPDATE phones SET official_url = 'https://www.motorola.com/au/en/p/phones/motorola-edge/50-fusion/pmipmgy39md' WHERE model = 'Edge 50 Fusion';
