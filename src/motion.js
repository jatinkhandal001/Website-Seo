export function installPortfolioMotion(gsap, ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger)
  const media = gsap.matchMedia()

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const context = gsap.context(() => {
      const hero = document.querySelector('.hero')
      const isMobile = window.matchMedia('(max-width: 699px)').matches

      if (hero) {
        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })
        intro
          .fromTo(hero.querySelectorAll('.hero-topline > span'), { autoAlpha: 0, y: -10 }, {
            autoAlpha: 1, y: 0, duration: .6, stagger: .08, clearProps: 'transform,opacity,visibility',
          }, 0)
          .fromTo(hero.querySelector('.hero-index'), { autoAlpha: 0, y: 14 }, {
            autoAlpha: 1, y: 0, duration: .65, clearProps: 'transform,opacity,visibility',
          }, .12)
          .fromTo(hero.querySelectorAll('.hero-char'), { autoAlpha: 0, yPercent: 112, rotateX: -44 }, {
            autoAlpha: 1, yPercent: 0, rotateX: 0, duration: isMobile ? .62 : .8,
            stagger: isMobile ? .018 : .04, clearProps: 'transform,opacity,visibility',
          }, .18)
          .fromTo(hero.querySelector('.hero-role'), { autoAlpha: 0, y: 14 }, {
            autoAlpha: 1, y: 0, duration: .62, clearProps: 'transform,opacity,visibility',
          }, .64)
          .fromTo(hero.querySelector('.hero-artwork'), { autoAlpha: 0 }, {
            autoAlpha: isMobile ? .8 : 1, duration: .9, clearProps: 'opacity,visibility',
          }, .38)
          .fromTo(hero.querySelectorAll('.hero-bottomline > *'), { autoAlpha: 0, y: 16 }, {
            autoAlpha: 1, y: 0, duration: .65, stagger: .1, clearProps: 'transform,opacity,visibility',
          }, .8)

        if (!isMobile) {
          gsap.to(hero.querySelector('.hero-system-drawing'), {
            y: -18,
            ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .8 },
          })
        }
      }

      document.querySelectorAll('.sec').forEach(section => {
        const heading = section.querySelector('h2')
        if (heading) {
          gsap.fromTo(heading, { x: isMobile ? -8 : -22 }, {
            x: 0,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top 88%', end: 'top 48%', scrub: .7 },
          })
        }

        gsap.fromTo(section, { '--scroll-offset': isMobile ? '-8px' : '-18px' }, {
          '--scroll-offset': isMobile ? '8px' : '18px',
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: .8 },
        })

        const body = section.querySelector('.sec-body')
        const targets = body ? Array.from(body.children) : []
        if (!targets.length) return

        gsap.fromTo(targets, { autoAlpha: 0, y: isMobile ? 12 : 22 }, {
          autoAlpha: 1,
          y: 0,
          duration: isMobile ? .55 : .72,
          stagger: isMobile ? .06 : .11,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: section, start: 'top 82%', once: true },
        })
      })

      const staggerGroups = [
        ['.philosophy-grid article', '.about-section'],
        ['.tech-categories button', '.technology-section'],
        ['.timeline-item', '.journey-section'],
        ['.notes li', '.notes-section'],
      ]

      staggerGroups.forEach(([selector, triggerSelector]) => {
        const trigger = document.querySelector(triggerSelector)
        const targets = gsap.utils.toArray(selector)
        if (!trigger || !targets.length) return
        gsap.fromTo(targets, { autoAlpha: 0, y: isMobile ? 10 : 16 }, {
          autoAlpha: 1,
          y: 0,
          duration: isMobile ? .45 : .58,
          stagger: isMobile ? .035 : .065,
          ease: 'power2.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger, start: 'top 75%', once: true },
        })
      })
    }, document.querySelector('.site-content') || document.body)

    return () => context.revert()
  })

  media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const hero = document.querySelector('.hero')
    const buttons = gsap.utils.toArray('.magnetic-button')
    const bindings = []

    if (hero) {
      const updateLighting = event => {
        const bounds = hero.getBoundingClientRect()
        const x = ((event.clientX - bounds.left) / bounds.width) * 100
        const y = ((event.clientY - bounds.top) / bounds.height) * 100
        hero.style.setProperty('--pointer-x', `${x}%`)
        hero.style.setProperty('--pointer-y', `${y}%`)
      }
      const resetLighting = () => {
        hero.style.setProperty('--pointer-x', '73%')
        hero.style.setProperty('--pointer-y', '42%')
      }
      hero.addEventListener('pointermove', updateLighting)
      hero.addEventListener('pointerleave', resetLighting)
      bindings.push(() => {
        hero.removeEventListener('pointermove', updateLighting)
        hero.removeEventListener('pointerleave', resetLighting)
        resetLighting()
      })
    }

    buttons.forEach(button => {
      const moveX = gsap.quickTo(button, 'x', { duration: .32, ease: 'power3.out' })
      const moveY = gsap.quickTo(button, 'y', { duration: .32, ease: 'power3.out' })
      const move = event => {
        const bounds = button.getBoundingClientRect()
        moveX(Math.max(-9, Math.min(9, (event.clientX - bounds.left - bounds.width / 2) * .16)))
        moveY(Math.max(-7, Math.min(7, (event.clientY - bounds.top - bounds.height / 2) * .16)))
      }
      const reset = () => { moveX(0); moveY(0) }
      button.addEventListener('pointermove', move)
      button.addEventListener('pointerleave', reset)
      bindings.push(() => {
        button.removeEventListener('pointermove', move)
        button.removeEventListener('pointerleave', reset)
        reset()
      })
    })

    return () => bindings.forEach(cleanup => cleanup())
  })

  return () => media.revert()
}
