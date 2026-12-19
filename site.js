const menu = document.querySelector('.menu')
const links = document.querySelector('nav')
function toggleMenu(open) {
  links.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.textContent = open ? 'Close' : 'Menu'
}
menu.onclick = () => toggleMenu(!links.classList.contains('open'))
links.onclick = () => toggleMenu(false)
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})

const scene = document.querySelector('.scene')
const photos = [scene, ...document.querySelectorAll('#work figure:nth-child(-n+2) img')]
  .map(({src, alt}) => ({src, alt}))
let index = 0
document.querySelectorAll('.gallery button').forEach((button, i) => {
  button.onclick = () => {
    index = (index + (i ? 1 : -1) + photos.length) % photos.length
    Object.assign(scene, photos[index])
    document.querySelector('#count').textContent = String(index + 1).padStart(2, '0')
  }
})
