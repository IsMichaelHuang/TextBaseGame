import { BOTTOM, OUTLINE, palm } from './street.ts'
import { cloud, hills, sky, SUNSET, sun, snap, type Painter } from './sky.ts'
import { bigText, type Face } from './lettering.ts'

const WHITE: Face = ['#9a96b8', '#fffbe8', '#ffffff']

/** The HOLLYWOOD sign on its posts. */
function sign(p: Painter) {
  const R = snap(p)
  for (let x = 132; x < 280; x += 18) {
    R(x, 112, 3, 32, '#64306e')
    R(x + 8, 112, 2, 32, '#44205a')
  }
  R(128, 110, 156, 2, '#64306e')
  bigText(p, 'HOLLYWOOD', 126, 89, 3, { face: WHITE })
}

/** Lights of a city at night, with streets that fan out from a point. */
function city(p: Painter) {
  const R = snap(p)
  R(0, BOTTOM, 320, 46, '#1e1236')
  R(0, BOTTOM, 320, 1, '#44205a')
  for (let y = 136; y < 164; y += 2)
    for (let a = -14; a <= 14; a++) {
      const x = 170 + a * (y - 128) * 0.9
      if ((a + y / 2) % 3) R(x, y, 1, 1, a % 4 ? '#ffd06c' : '#ff7c9c')
    }
  for (let y = 137; y < 164; y += 4)
    for (let x = (y * 7) % 11; x < 320; x += 5)
      if ((x * 13 + y * 7) % 7 < 3)
        R(x, y, 1, 1, (x + y) % 3 ? '#fbb066' : '#fff0b0')
  for (let x = 0; x < 320; x += 17) R(x, 150 + (x % 5) * 3, 2, 1, '#ff5c4c')
}

/** The lookout: ground, rail and posts. */
function lookout(p: Painter) {
  const R = snap(p)
  R(0, 164, 320, 16, '#2a1a4e')
  R(0, 164, 320, 2, '#64306e')
  R(0, 166, 320, 1, '#43235f')
  for (let x = 6; x < 320; x += 30) {
    R(x - 1, 150, 7, 26, OUTLINE)
    R(x, 151, 5, 24, '#9c6040')
    R(x, 151, 2, 24, '#d0905c')
  }
  R(0, 156, 320, 5, OUTLINE)
  R(0, 157, 320, 3, '#9c6040')
  R(0, 157, 320, 1, '#d0905c')
  R(0, 170, 320, 5, OUTLINE)
}

/** The Hollywood hills at sunset, seen from a lookout. */
export function title(p: Painter) {
  sky(p, SUNSET)
  sun(p, 70, 96, 26)
  cloud(p, 120, 64, [[0, 0, 22, 4], [16, -3, 12, 5], [32, 1, 18, 3]])
  cloud(p, 236, 58, [[0, 0, 26, 4], [-14, 1, 14, 3]])
  hills(p, {
    base: 40, slow: [12, 47, 2], fast: [4, 15, 1],
    color: '#7a3668', edge: '#c4607a', edgeH: 2, marks: '#64306e',
  })
  sign(p)
  hills(p, {
    base: 15, slow: [6, 29, 4], fast: [2, 7, 0],
    color: '#44205a', edge: '#7a3668', edgeH: 1,
  })
  city(p)
  palm(p, 22, 30, 1, 170, 1.5)
  palm(p, 298, 38, -1, 170, 1.5)
  lookout(p)
  bigText(p, 'JOB', 109, 2, 3, { smooth: true })
  bigText(p, 'INTERVIEW', 54, 48, 2, { smooth: true })
}
