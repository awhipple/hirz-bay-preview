// Only approved public images belong here. Local selections never change this list.
const samples = [
  ['residence-patio.jpg', 'Covered patio', 'Gabled home with a covered patio at dusk'],
  ['kitchen.jpg', 'Kitchen remodel', 'White cabinetry and a wood island with brass pendants'],
  ['hero-home.jpg', 'Custom home', 'Two-story home with wood siding and large windows'],
  ['job2.jpg', 'Framing detail', 'Curved wood framing in an unfinished room'],
  ['commercial.jpg', 'Commercial exterior', 'Two-story glass building overlooking a wet courtyard']
].map(([file, title, alt]) => ({src: '../photos/' + file, title, alt}))

const find = selector => document.querySelector(selector)
const grid = find('#grid')
const viewer = find('dialog')
const full = find('#full')
const picker = find('input')
const choose = find('#choose')
const reset = find('#reset')
const message = find('[role=status]')
let photos = []
let current = 0

function show(index) {
  current = (index + photos.length) % photos.length
  const photo = photos[current]
  full.src = photo.src
  full.alt = photo.alt
  find('#caption').textContent = photo.title
  find('#position').textContent = (current + 1) + ' / ' + photos.length
  find('#prev').hidden = find('#next').hidden = photos.length === 1
  if (!viewer.open) viewer.showModal()
}

function render(items) {
  grid.replaceChildren()
  full.removeAttribute('src')
  if (photos !== samples) photos.forEach(photo => URL.revokeObjectURL(photo.src))
  photos = items
  reset.hidden = items === samples
  items.forEach(({src, title, alt}, index) => {
    const button = document.createElement('button')
    const image = new Image()
    image.loading = 'lazy'
    image.src = src
    image.alt = alt
    button.append(image, title)
    button.onclick = () => show(index)
    grid.append(button)
  })
}

choose.onclick = () => picker.click()
reset.onclick = () => {
  render(samples)
  message.textContent = ''
  choose.focus()
}
picker.onchange = async () => {
  const files = [...picker.files]
  picker.value = ''
  if (!files.length) return
  choose.disabled = reset.disabled = true
  grid.inert = true
  const items = []
  for (const file of files) {
    message.textContent = 'Checking ' + file.name + '…'
    const image = new Image()
    image.src = URL.createObjectURL(file)
    try {
      await image.decode()
      const title = 'Photo ' + (items.length + 1)
      items.push({src: image.src, title, alt: title})
    } catch {
      URL.revokeObjectURL(image.src)
    }
  }
  if (items.length) render(items)
  const skipped = files.length - items.length
  message.textContent = skipped
    ? 'Skipped ' + skipped + ' unreadable file(s). Try exporting as JPEG or PNG.'
    : 'Showing your photos on this device only.'
  choose.disabled = reset.disabled = grid.inert = false
}

find('#close').onclick = () => viewer.close()
find('#prev').onclick = () => show(current - 1)
find('#next').onclick = () => show(current + 1)
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') show(current - 1)
  if (event.key === 'ArrowRight') show(current + 1)
}
let start
full.ontouchstart = event => { start = event.touches.length === 1 ? event.touches[0] : null }
full.ontouchend = event => {
  if (!start) return
  const end = event.changedTouches[0]
  const distance = end.clientX - start.clientX
  if (Math.abs(distance) > Math.max(50, Math.abs(end.clientY - start.clientY))) {
    show(current + (distance < 0 ? 1 : -1))
  }
  start = null
}
render(samples)
