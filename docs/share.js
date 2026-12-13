// Let visitors send the exact animation they picked. No third-party widgets or tracking.
document.querySelectorAll('[data-share]').forEach(button => {
  const label = button.querySelector('span')
  const original = label.textContent
  let timer
  button.addEventListener('click',async () => {
    const link = new URL(button.dataset.share || location.pathname, location.origin)
    const data = {url:link.href,title:'PaperSky Live',text:button.dataset.blurb || 'Ten free live wallpapers for Android, with a clock behind the mountains and a little robot called Pip.'}
    if(navigator.share) {
      try { await navigator.share(data); return }
      catch(e){ if(e.name==='AbortError') return }
    }
    try {
      await navigator.clipboard.writeText(data.url)
      label.textContent = 'Link copied'
      clearTimeout(timer)
      timer = setTimeout(()=>label.textContent=original,2200)
    } catch { window.prompt('Copy this PaperSky link',data.url) }
  })
})
