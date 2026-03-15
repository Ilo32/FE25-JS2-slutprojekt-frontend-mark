import type { AppState } from '../state.ts'
import { addCard } from '../state.ts'

export function renderAddCardForm(
  status: string,
  state: AppState,
): HTMLDivElement {
  const form = document.createElement('div')
  form.className = 'add-card-form'

  const titleInput = document.createElement('input')
  titleInput.type = 'text'
  titleInput.placeholder = 'Card title'

  const descriptionInput = document.createElement('textarea')
  descriptionInput.placeholder = 'Description (optional)'

  const category = document.createElement('select')
    category.innerHTML = `
    <option value="low">Developer</option>
    <option value="medium" selected>Frontend</option>
    <option value="high">backend</option>
  `

  const prioritySelect = document.createElement('select')
  prioritySelect.innerHTML = `
    <option value="low">Low Priority</option>
    <option value="medium" selected>Medium Priority</option>
    <option value="high">High Priority</option>
  `

  const buttonsContainer = document.createElement('div')
  buttonsContainer.className = 'add-card-buttons'

  const addBtn = document.createElement('button')
  addBtn.className = 'btn btn-primary'
  addBtn.textContent = 'Add'

  const cancelBtn = document.createElement('button')
  cancelBtn.className = 'btn btn-secondary'
  cancelBtn.textContent = 'Cancel'

  addBtn.addEventListener('click', () => {
    if (titleInput.value.trim() === '') {
      alert('Please enter a card title')
      return
    }
    addCard(state, status, titleInput.value, descriptionInput.value, category.value, prioritySelect.value as 'low' | 'medium' | 'high')
    form.style.display = 'none'
    const addCardBtn = form.parentElement?.querySelector('.btn-add-card') as HTMLButtonElement
    if (addCardBtn) addCardBtn.style.display = 'block'
  })

  cancelBtn.addEventListener('click', () => {
    form.style.display = 'none'
    const addCardBtn = form.parentElement?.querySelector('.btn-add-card') as HTMLButtonElement
    if (addCardBtn) addCardBtn.style.display = 'block'
  })

  buttonsContainer.appendChild(addBtn)
  buttonsContainer.appendChild(cancelBtn)

  form.appendChild(titleInput)
  form.appendChild(descriptionInput)
  form.appendChild(category)
  form.appendChild(prioritySelect)
  form.appendChild(buttonsContainer)

  return form
}
