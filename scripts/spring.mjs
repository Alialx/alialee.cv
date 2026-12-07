// Generates the CSS linear() points for --ease-spring.
// Damped harmonic oscillator, stiffness 300, damping 28, mass 1, from 0 to 1.
// Run: node scripts/spring.mjs
const k = 300
const c = 28
const m = 1
const w0 = Math.sqrt(k / m)
const zeta = c / (2 * Math.sqrt(k * m))
const wd = w0 * Math.sqrt(1 - zeta * zeta)

const x = (t) =>
  1 -
  Math.exp(-zeta * w0 * t) *
    (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t))

// Settle when within 0.1% of rest.
let end = 0
for (let t = 0; t < 3; t += 0.001) if (Math.abs(1 - x(t)) > 0.001) end = t
const steps = 24
const pts = []
for (let i = 0; i <= steps; i++) {
  const v = i === steps ? 1 : x((end * i) / steps)
  pts.push(+v.toFixed(4))
}
console.log(`zeta=${zeta.toFixed(3)} settle=${(end * 1000).toFixed(0)}ms`)
console.log(`linear(${pts.join(", ")})`)
