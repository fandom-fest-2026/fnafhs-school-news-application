import type { House, Profile } from '../domain/models'
import { asset } from '../../shared/infrastructure/http'

export async function downloadCredential(profile: Profile, houses: House[], reverse: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 720
  canvas.height = 1040
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Tu navegador no permite generar la imagen.')
  await document.fonts.ready
  const ctx = context,
    house = houses.find((h) => h.key === profile.houseKeys[0]),
    palette = getComputedStyle(document.documentElement),
    navy = palette.getPropertyValue('--navy').trim() || '#1f0b52',
    yellow = palette.getPropertyValue('--yellow').trim() || '#ffd23a'
  ctx.fillStyle = navy
  ctx.fillRect(0, 0, 720, 1040)
  const gradient = ctx.createRadialGradient(360, 110, 0, 360, 110, 1100)
  gradient.addColorStop(0, house?.color || '#7b2ff7')
  gradient.addColorStop(0.68, '#12063a')
  gradient.addColorStop(1, '#12063a')
  ctx.fillStyle = gradient
  ctx.fillRect(16, 110, 688, 914)
  ctx.textAlign = 'center'
  ctx.fillStyle = yellow
  ctx.font = '600 22px Fredoka, sans-serif'
  ctx.fillText('FNAFHS HIGH SCHOOL', 360, 62)
  const lines = (text: string, y: number, size: number, width: number, maximum = 5) => {
    ctx.font = `600 ${size}px Fredoka, sans-serif`
    const words = text.split(/\s+/)
    let line = '',
      count = 0
    for (const word of words) {
      const next = line ? line + ' ' + word : word
      if (ctx.measureText(next).width > width && line) {
        ctx.fillText(line, 360, y, width)
        y += size * 1.5
        line = word
        if (++count >= maximum - 1) break
      } else line = next
    }
    if (line) ctx.fillText(line, 360, y, width)
  }
  ctx.fillStyle = '#fff'
  ctx.font = '600 20px Fredoka, sans-serif'
  ctx.fillText(reverse ? 'MI CASA EN EL CAMPUS' : 'CREDENCIAL DE LA COMUNIDAD', 360, 158)
  const character = house?.characters.find((c) => c.key === profile.favoriteCharacterKey)
  const picture = reverse ? house?.image : character?.image || house?.image
  if (picture) {
    const image = new Image()
    image.src = asset(picture)
    await image.decode()
    const scale = Math.min(340 / image.width, 340 / image.height)
    ctx.drawImage(
      image,
      360 - (image.width * scale) / 2,
      210,
      image.width * scale,
      image.height * scale,
    )
  } else {
    ctx.font = '90px Fredoka, sans-serif'
    ctx.fillText('♫', 360, 430)
  }
  ctx.fillStyle = '#ffd23a'
  lines(reverse ? house?.name || 'Tu casa te espera' : profile.displayName, 630, 44, 610, 2)
  ctx.fillStyle = '#fff'
  lines(
    reverse
      ? character
        ? `Personaje favorito: ${character.name}`
        : 'Explora las casas y elige tu favorito.'
      : profile.bio || 'Miembro de la comunidad FNAFHS',
    770,
    25,
    590,
    4,
  )
  ctx.fillStyle = '#e4d9ff'
  ctx.font = '20px monospace'
  ctx.fillText('ID · ' + profile.id.slice(0, 8).toUpperCase(), 360, 980)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (value) => (value ? resolve(value) : reject(new Error('No se pudo generar el PNG.'))),
      'image/png',
    ),
  )
  const url = URL.createObjectURL(blob),
    link = document.createElement('a')
  link.href = url
  link.download = `credencial-fnafhs-${reverse ? 'reverso' : 'frente'}.png`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
