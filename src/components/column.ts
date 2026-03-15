import { getCardsByStatus } from '../state.ts'
import type { AppState } from '../state.ts'
import { renderCard } from './card.ts'
import { renderAddCardForm } from './add-card-form.ts'

const statusLabels: Record<string, string> = {
  'new': 'New',
  'doing': 'Doing',
  'done': 'Done'
}

export async function renderColumn(status: string, state: AppState): Promise<HTMLDivElement> {
  const column = document.createElement('div')
  column.className = 'column'
  column.dataset.status = status

  const header = document.createElement('div')
  header.className = 'column-header'
  header.innerHTML = `
    <span class="column-title">${statusLabels[status]}</span>
  `

  const cardsContainer = document.createElement('div')
  cardsContainer.className = 'cards-container'

  const cards = await getCardsByStatus(state, status)

  if (cards.length === 0) {
    const emptyState = document.createElement('div')
    cardsContainer.appendChild(emptyState)
  } else {
    cards.forEach(card => {
      const cardElement = renderCard(card)
      cardsContainer.appendChild(cardElement)
    })
  }

  const formContainer = document.createElement('div')
  formContainer.className = 'form-container'

  const addCardButton = document.createElement('button')
  addCardButton.className = 'btn-add-card'
  addCardButton.textContent = '+ Add Card'

  const form = renderAddCardForm(status, state);
  form.style.display = 'none'

  addCardButton.addEventListener('click', () => {
    addCardButton.style.display = 'none'
    form.style.display = 'block'
  })

  formContainer.appendChild(addCardButton)
  formContainer.appendChild(form)

  column.appendChild(header)
  column.appendChild(cardsContainer)
  column.appendChild(formContainer)

  return column
}
