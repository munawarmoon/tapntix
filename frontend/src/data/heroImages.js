/**
 * Home page hero: 3 separate photos, one per animated panel.
 *
 *   a  -> top-left panel      (wide,  about 1600 x 1000)
 *   b  -> bottom-left panel   (large, about 1800 x 1200)
 *   c  -> top-right panel     (square, about 1200 x 1200)
 *
 * While a value is `null` the old styled placeholder block is shown, so the
 * page works with no images at all. To switch a panel to a real photo:
 *
 *   Option 1 (public folder):  put the file in  public/hero/  and write the path
 *       a: '/hero/hero-a.webp',
 *
 *   Option 2 (bundled):  put the file in  src/assets/hero/  then
 *       import heroA from '../assets/hero/hero-a.webp'
 *       a: heroA,
 *
 * Use WebP, under about 150 KB each. The CSS already crops them to the
 * slanted panel shapes and turns them greyscale to match the design.
 */
export const HERO_IMAGES = {
  a: '/hero/hero-a.png',
  b: '/hero/hero-b.png',
  c: '/hero/hero-c.png',
};
