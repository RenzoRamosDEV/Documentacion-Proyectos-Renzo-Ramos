// Mosaico de la cabecera: las capturas del proyecto, repetidas hasta llenar la rejilla.
;(function () {
  'use strict'

  var TILES = 12
  var mosaic = document.querySelector('[data-doc-mosaic]')
  if (!mosaic) return
  var sources = mosaic
    .getAttribute('data-doc-mosaic')
    .split(',')
    .map(function (src) {
      return src.trim()
    })
    .filter(Boolean)
  if (sources.length === 0) return
  for (var i = 0; i < TILES; i++) {
    var img = document.createElement('img')
    img.src = sources[i % sources.length]
    img.alt = ''
    img.decoding = 'async'
    img.width = 640
    img.height = 400
    mosaic.appendChild(img)
  }
})()

// Botón «Copiar» en cada bloque de código: solo existe con JavaScript.
;(function () {
  'use strict'

  var RESET_MS = 2000
  var LABEL = 'Copiar'

  function copyText(text) {
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        return Promise.reject(new Error('sin portapapeles'))
      }
      return navigator.clipboard.writeText(text)
    } catch (error) {
      return Promise.reject(error)
    }
  }

  Array.prototype.slice.call(document.querySelectorAll('.doc-section pre')).forEach(function (pre) {
    var wrapper = document.createElement('div')
    wrapper.className = 'code-block'
    var bar = document.createElement('div')
    bar.className = 'code-block__bar'
    var button = document.createElement('button')
    button.type = 'button'
    button.className = 'code-block__copy'
    button.setAttribute('aria-live', 'polite')
    button.textContent = LABEL
    var timer = null

    function show(message) {
      button.textContent = message
      clearTimeout(timer)
      timer = setTimeout(function () {
        button.textContent = LABEL
      }, RESET_MS)
    }

    button.addEventListener('click', function () {
      copyText(pre.innerText).then(
        function () {
          show('Copiado')
        },
        function () {
          show('No se pudo copiar')
        },
      )
    })

    bar.appendChild(button)
    pre.parentNode.insertBefore(wrapper, pre)
    wrapper.appendChild(bar)
    wrapper.appendChild(pre)
  })
})()

;(function () {
  'use strict'

  var DESKTOP_QUERY = '(min-width: 60rem)'

  var toc = document.querySelector('[data-toc]')
  if (!toc) return
  var details = toc.querySelector('details')
  var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'))
  var isDesktop = typeof matchMedia === 'function' ? matchMedia(DESKTOP_QUERY) : null

  function syncDetails() {
    if (details && isDesktop) details.open = isDesktop.matches
  }

  function markCurrent(id) {
    links.forEach(function (link) {
      if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }

  function initScrollSpy() {
    if (!('IntersectionObserver' in window)) return
    var visible = {}
    var sections = links
      .map(function (link) {
        return document.getElementById(link.getAttribute('href').slice(1))
      })
      .filter(Boolean)

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting
        })
        var current = sections.filter(function (section) {
          return visible[section.id]
        })[0]
        if (current) markCurrent(current.id)
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )
    sections.forEach(function (section) {
      observer.observe(section)
    })
  }

  links.forEach(function (link) {
    link.addEventListener('click', function () {
      if (details && isDesktop && !isDesktop.matches) details.open = false
    })
  })

  if (isDesktop) {
    syncDetails()
    if (isDesktop.addEventListener) isDesktop.addEventListener('change', syncDetails)
  }
  initScrollSpy()
})()
