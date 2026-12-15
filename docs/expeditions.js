// Without scripting every postcard and both scene films stay available.
{
  const journal = document.getElementById('expeditions')
  const tabs = journal.querySelector('.journal-tabs')
  const stamps = [...tabs.querySelectorAll('button')]
  const posts = stamps.map(stamp => document.getElementById(stamp.getAttribute('aria-controls')))
  const help = document.getElementById('journey-help')
  function choose(index, user = false) {
    stamps.forEach((stamp, i) => {
      const active = i === index
      stamp.tabIndex = active ? 0 : -1
      stamp.setAttribute('aria-selected', String(active))
      posts[i].hidden = !active
    })
    if (user) {
      stamps[index].focus({preventScroll:true})
      const link = new URL(location.href)
      link.searchParams.set('trip', String(index + 1))
      link.hash = 'expeditions'
      history.replaceState(history.state, '', link)
    }
  }
  stamps.forEach((stamp, i) => {
    const post = posts[i]
    post.setAttribute('role', 'tabpanel')
    post.setAttribute('aria-labelledby', stamp.id)
    post.querySelector('a[href="#journey-help"]').addEventListener('click', () => { help.open = true })
    stamp.addEventListener('click', () => choose(i, true))
    stamp.addEventListener('keydown', event => {
      const last = stamps.length - 1
      const next = {
        ArrowLeft: i === 0 ? last : i - 1,
        ArrowRight: i === last ? 0 : i + 1,
        Home: 0, End: last
      }[event.key]
      if (!Number.isInteger(next) || event.altKey || event.ctrlKey || event.metaKey) return
      event.preventDefault()
      choose(next, true)
    })
  })
  const trip = new URL(location.href).searchParams.get('trip')
  choose(Math.max(0, stamps.findIndex((_, i) => String(i + 1) === trip)))
  journal.classList.add('ready')
  tabs.hidden = false
  function openHelp() { if (location.hash === '#journey-help') help.open = true }
  openHelp()
  window.addEventListener('hashchange', openHelp)
}
