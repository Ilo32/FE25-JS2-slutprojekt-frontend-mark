export function renderModal(content: HTMLElement): HTMLDivElement {
  const modal = document.createElement('div')
  modal.className = 'modal'
  modal.setAttribute('role', 'dialog')
  modal.setAttribute('aria-modal', 'true')

  const card = document.createElement('div')
  card.className = 'modal-card'

  const closeBtn = document.createElement('button')
  closeBtn.className = 'modal-close'
  closeBtn.textContent = 'X'
  closeBtn.setAttribute('aria-label', 'Close modal')

  card.appendChild(content)
  modal.appendChild(card)
  modal.appendChild(closeBtn)

  const closeModal = () => {
    modal.remove()
    document.removeEventListener('keydown', handleEscape)
  }

  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeModal()
  }

  closeBtn.addEventListener('click', closeModal)
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal()
  })
  document.addEventListener('keydown', handleEscape)

  return modal
}