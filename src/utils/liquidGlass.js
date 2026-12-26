// Vidro líquido: a borda de cada peça dobra a imagem que está atrás, como uma
// lente. O CSS faz desfoque, cor e brilho em qualquer navegador; a dobra usa um
// filtro SVG dentro de backdrop-filter, que só o Chromium desenha. Nos outros
// fica o vidro sem a dobra.

const GLASS = '.hud-surface:not(.body-label), .hud-button'
const BEND_PX = 26
const MAP_SCALE = 0.5
const SVG = 'http://www.w3.org/2000/svg'

/**
 * Mapa de deslocamento de um retângulo arredondado, em RGBA. Vermelho e verde
 * dizem de onde ler a imagem em x e y; 128 é "não desloca". Só a faixa da borda
 * (`bezel`) desloca, sempre para dentro da peça.
 */
export function buildLensPixels({ width, height, radius, bezel }) {
  const pixels = new Uint8ClampedArray(width * height * 4)
  const corner = Math.min(radius, width / 2, height / 2)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - width / 2
      const py = y + 0.5 - height / 2
      const qx = Math.abs(px) - (width / 2 - corner)
      const qy = Math.abs(py) - (height / 2 - corner)
      const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0))
      const depth = corner - outside - Math.min(Math.max(qx, qy), 0)

      let nx = 0
      let ny = 0
      if (outside > 0) {
        nx = (Math.max(qx, 0) / outside) * Math.sign(px)
        ny = (Math.max(qy, 0) / outside) * Math.sign(py)
      } else if (qx > qy) nx = Math.sign(px)
      else ny = Math.sign(py)

      const edge = Math.min(1, Math.max(0, 1 - depth / bezel))
      const bend = 1 - Math.sqrt(1 - edge * edge)
      const index = (y * width + x) * 4
      pixels[index] = 128 - nx * bend * 127
      pixels[index + 1] = 128 - ny * bend * 127
      pixels[index + 2] = 128
      pixels[index + 3] = 255
    }
  }
  return pixels
}

function svgElement(name, attributes) {
  const element = document.createElementNS(SVG, name)
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value)
  return element
}

function drawLens(element, filter) {
  const { offsetWidth: width, offsetHeight: height } = element
  if (!width || !height) return

  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width * MAP_SCALE)
  canvas.height = Math.ceil(height * MAP_SCALE)
  const pixels = buildLensPixels({
    width: canvas.width,
    height: canvas.height,
    radius: (Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0) * MAP_SCALE,
    bezel: Math.min(24, height / 2) * MAP_SCALE,
  })
  canvas.getContext('2d').putImageData(new ImageData(pixels, canvas.width, canvas.height), 0, 0)

  const size = { x: 0, y: 0, width, height }
  for (const [key, value] of Object.entries(size)) filter.setAttribute(key, value)
  filter.replaceChildren(
    svgElement('feImage', { ...size, href: canvas.toDataURL(), preserveAspectRatio: 'none', result: 'lens' }),
    svgElement('feDisplacementMap', {
      in: 'SourceGraphic', in2: 'lens', scale: BEND_PX * 2, xChannelSelector: 'R', yChannelSelector: 'G',
    }),
  )
}

function installLenses(root) {
  const defs = svgElement('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' })
  root.body.append(defs)
  const filters = new Map()
  let nextId = 0

  const sizes = new ResizeObserver((entries) => {
    for (const { target } of entries) if (filters.has(target)) drawLens(target, filters.get(target))
  })

  function sync() {
    for (const [element, filter] of filters) {
      if (element.isConnected) continue
      sizes.unobserve(element)
      filter.remove()
      filters.delete(element)
    }
    for (const element of root.querySelectorAll(GLASS)) {
      if (filters.has(element)) continue
      const id = `glass-lens-${nextId++}`
      const filter = svgElement('filter', {
        id, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB',
      })
      defs.append(filter)
      filters.set(element, filter)
      element.style.setProperty('--glass-lens', `url(#${id})`)
      element.dataset.lens = ''
      sizes.observe(element)
    }
  }

  const mounts = new MutationObserver(sync)
  mounts.observe(root.getElementById('root'), { childList: true, subtree: true })
  sync()

  return () => {
    mounts.disconnect()
    sizes.disconnect()
    for (const element of filters.keys()) delete element.dataset.lens
    defs.remove()
  }
}

/** Liga a lente e o reflexo que segue o ponteiro. Devolve a função que desliga. */
export function installLiquidGlass(root) {
  function moveGlint({ target, clientX, clientY }) {
    const glass = target.closest?.(GLASS)
    if (!glass) return
    const box = glass.getBoundingClientRect()
    glass.style.setProperty('--glint-x', `${clientX - box.left}px`)
    glass.style.setProperty('--glint-y', `${clientY - box.top}px`)
  }
  root.addEventListener('pointermove', moveGlint, { passive: true })

  // userAgentData só existe no Chromium. No toque a dobra fica de fora, pelo
  // custo de refazer o filtro a cada quadro em um celular.
  const bends = 'userAgentData' in navigator && !matchMedia('(pointer: coarse)').matches
  const removeLenses = bends ? installLenses(root) : null

  return () => {
    root.removeEventListener('pointermove', moveGlint)
    removeLenses?.()
  }
}
