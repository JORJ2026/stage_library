/* Plush Valley Beta: the light plan. One entry for each place: where its sun stands, what fills its shadows, what the ground throws back, how thick the air is.
   Produced by Jack Orville Rose Jr. */
import { lerp } from './kit.js';
/* yaw: turns the sun, so no two places are lit from the same side. sun, fill, bounce: tints. haze: air between near and far. cloud: drifting shade. */
export const OUT = {
  farm: { yaw: 0, sun: [1, 1, 1], gain: 1.10, fill: [.94, 1.02, 1.14], fk: 1.10, bounce: [.36, .42, .17], haze: .55, cool: .42, con: 1.07, sat: 1.05, exp: 1.0, cloud: .55, ev: 1 },
  village: { yaw: .42, sun: [1.05, 1, .93], gain: 1.12, fill: [1.02, 1, 1.04], fk: 1.14, bounce: [.58, .47, .34], haze: .75, cool: .34, con: 1.05, sat: 1.04, exp: 1.02, cloud: .42, ev: 1 },
  wilds: { yaw: -.52, sun: [1.04, 1.02, .90], gain: 1.22, fill: [.78, 1.04, 1.02], fk: .98, bounce: [.24, .38, .15], haze: 1.65, cool: .62, con: 1.10, sat: 1.05, exp: .98, cloud: .68, ev: 1 },
  title: { yaw: 0, sun: [1, 1, 1], gain: 1.06, fill: [.98, 1, 1.1], fk: 1.1, bounce: [.42, .40, .18], haze: .9, cool: .5, con: 1.06, sat: 1.04, exp: 1, cloud: .25, ev: 1 }
};
OUT.fest = Object.assign({}, OUT.village, { yaw: -.25, haze: .5, cloud: .3, bounce: [.40, .42, .20], fk: 1.2 });
/* what the season does to the light thrown up from the ground: petals, dry straw, copper leaves, snow */
export const SEAS = [{ b: [1, 1, 1], f: [1, 1, 1], g: 1 }, { b: [1.12, 1.05, .8], f: [1, 1, .97], g: 1.05 }, { b: [1.7, 1.0, .55], f: [1.02, .98, .95], g: 1 }, { b: [2.3, 2.0, 3.6], f: [.98, 1, 1.06], g: .84 }];
/* rooms: exposure, daylight through the windows, how much the lamps matter, tint of the shadows, contrast */
export const ROOM = {
  house: { exp: 1.52, day: 1.05, amb: [1, .96, .90], ambK: 1.0, lamp: 1, cool: .34, con: 1.08, sat: 1.04 }, bakery: { exp: 1.60, day: 1.12, amb: [1.06, .96, .88], ambK: 1.10, lamp: 1.1, cool: .26, con: 1.04, sat: 1.05 },
  store: { exp: 1.56, day: 1.16, amb: [.97, 1.02, .95], ambK: 1.05, lamp: .9, cool: .40, con: 1.06, sat: 1.04 }, smithy: { exp: 1.48, day: .55, amb: [.72, .80, 1.02], ambK: .62, lamp: 1.45, cool: .8, con: 1.16, sat: 1.06 },
  workshop: { exp: 1.55, day: .95, amb: [.84, 1.02, 1.08], ambK: .94, lamp: 1.05, cool: .62, con: 1.09, sat: 1.05 }, noodle: { exp: 1.50, day: .5, amb: [.94, .80, .84], ambK: .62, lamp: 1.45, cool: .52, con: 1.13, sat: 1.10 },
  library: { exp: 1.50, day: .7, amb: [.92, .86, 1.0], ambK: .68, lamp: 1.35, cool: .52, con: 1.12, sat: 1.05 }, ranch: { exp: 1.56, day: 1.12, amb: [1.04, .98, .84], ambK: .98, lamp: 1, cool: .28, con: 1.07, sat: 1.05 },
  townhall: { exp: 1.58, day: 1.2, amb: [1.0, .99, .98], ambK: 1.12, lamp: 1, cool: .36, con: 1.04, sat: 1.0 }, coop: { exp: 1.55, day: 1.15, amb: [1.06, .98, .80], ambK: .86, lamp: 1, cool: .3, con: 1.09, sat: 1.05 },
  barn: { exp: 1.52, day: 1.2, amb: [1.04, .92, .80], ambK: .72, lamp: 1.1, cool: .44, con: 1.12, sat: 1.05 }, greenhouse: { exp: 1.42, day: 1.45, amb: [.92, 1.06, .96], ambK: 1.35, lamp: .7, cool: .42, con: 1.03, sat: 1.05 }, kitchen: { exp: 1.55, day: 1, amb: [1, .98, .94], ambK: 1.0, lamp: 1, cool: .3, con: 1.05, sat: 1.04 }
};
/* the cave gets stranger as it goes down: amber and blue, then sea green, violet, ember, and last a cold white blue */
export const CAVE = [
  { fog: [.020, .026, .046], key: [.62, .76, 1], fill: [.34, .40, .58], floor: [.20, .14, .11], exp: 2.15, k: .50 }, { fog: [.010, .036, .034], key: [.50, .92, .86], fill: [.24, .46, .42], floor: [.10, .16, .15], exp: 2.15, k: .48 },
  { fog: [.030, .016, .046], key: [.80, .62, 1], fill: [.40, .30, .56], floor: [.18, .10, .18], exp: 2.2, k: .46 }, { fog: [.046, .016, .010], key: [1, .66, .46], fill: [.50, .30, .26], floor: [.26, .11, .07], exp: 2.1, k: .46 }, { fog: [.014, .026, .058], key: [.66, .84, 1], fill: [.30, .42, .66], floor: [.12, .17, .26], exp: 2.25, k: .54 }];
export const caveOf = id => CAVE[(((parseInt(String(id).replace(/\D/g, '')) || 1) - 1) / 2 | 0) % 5];
export const outOf = id => OUT[id] || (id === 'title' ? OUT.title : OUT.fest);
export const mix3 = (c, a, b, k = 1) => c.setRGB(a[0] * lerp(1, b[0], k), a[1] * lerp(1, b[1], k), a[2] * lerp(1, b[2], k));
