import { text } from './glyphs.ts'
import { patrolCar, trafficLight, zebra } from './props.ts'
import { cloud, hills, sky, snap, SUNSET, sun, type Painter } from './sky.ts'
import { building, road, sidewalk } from './street.ts'

/** A blue sign with the word POLICE and a lamp on top. */
function policeSign(p: Painter, x: number, y: number) {
  const R = snap(p)
  R(x + 28, y - 8, 4, 8, '#1b1126')
  R(x + 29, y - 12, 2, 4, '#5c9ce8')
  R(x - 1, y - 1, 70, 22, '#1b1126')
  R(x, y, 68, 20, '#2c62b8')
  R(x, y, 68, 2, '#5c9ce8')
  R(x, y + 18, 68, 2, '#1e3a7a')
  R(x + 2, y + 2, 64, 16, '#1e3a7a')
  text(p, 'POLICE', x + 10, y + 5, 2, '#fffbe8')
}

/** The busy street with a patrol car, a crossing and a traffic light. */
export function policeStreet(p: Painter) {
  sky(p, SUNSET)
  sun(p, 150, 100, 20)
  cloud(p, 40, 24, [[0, 0, 20, 5], [14, -4, 12, 6], [30, 1, 18, 4]])
  cloud(p, 200, 40, [[0, 0, 24, 3], [-14, 1, 14, 2]])
  hills(p, {
    base: 30, slow: [8, 37, 2], fast: [3, 13, 1],
    color: '#7a3668', edge: '#c4607a', edgeH: 2, marks: '#64306e',
  })
  building(p, 0, 74, 108, false, 1)
  building(p, 74, 40, 70, true, 2)
  building(p, 200, 44, 56, true, 0)
  building(p, 248, 72, 96, false, 3)
  policeSign(p, 250, 40)
  sidewalk(p, [])
  road(p)
  zebra(p, 196, 166, 72, 14)
  trafficLight(p, 241, 52, 150)
  patrolCar(p, -34, 174)
}
