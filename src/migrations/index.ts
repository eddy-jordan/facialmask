import * as migration_20261208_063742_initial from './20261208_063742_initial';
import * as migration_20261208_065551_media_storage_prefix from './20261208_065551_media_storage_prefix';
import * as migration_20261208_071442_cloudinary_media from './20261208_071442_cloudinary_media';
import * as migration_20261208_205029_product_image_links from './20261208_205029_product_image_links';
import * as migration_20261209_092720_hero_pictures from './20261209_092720_hero_pictures';

export const migrations = [
  {
    up: migration_20261208_063742_initial.up,
    down: migration_20261208_063742_initial.down,
    name: '20261208_063742_initial',
  },
  {
    up: migration_20261208_065551_media_storage_prefix.up,
    down: migration_20261208_065551_media_storage_prefix.down,
    name: '20261208_065551_media_storage_prefix',
  },
  {
    up: migration_20261208_071442_cloudinary_media.up,
    down: migration_20261208_071442_cloudinary_media.down,
    name: '20261208_071442_cloudinary_media',
  },
  {
    up: migration_20261208_205029_product_image_links.up,
    down: migration_20261208_205029_product_image_links.down,
    name: '20261208_205029_product_image_links',
  },
  {
    up: migration_20261209_092720_hero_pictures.up,
    down: migration_20261209_092720_hero_pictures.down,
    name: '20261209_092720_hero_pictures'
  },
];
