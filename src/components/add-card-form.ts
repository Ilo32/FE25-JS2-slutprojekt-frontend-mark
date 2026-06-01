import type { AppState } from '../state.ts'
import { addCard } from '../state.ts'

interface AddCardFormState {
  categories: string[]
  loading: boolean
}

export function renderAddCardForm(
  status: string,
  state: AppState,
): HTMLDivElement {
  const formState: AddCardFormState = {
    categories: [],
    loading: false
  }

  const form = document.createElement('div')
  form.className = 'add-card-form'

  const titleInput = document.createElement('input')
  titleInput.type = 'text'
  titleInput.placeholder = 'Card title'

  const descriptionInput = document.createElement('textarea')
  descriptionInput.placeholder = 'Description (optional)'

  const category = document.createElement('select')
  category.innerHTML = '<option value="">Loading categories...</option>'

  const prioritySelect = document.createElement('select')
  prioritySelect.innerHTML = `<option value="low">Low Priority</option><option value="medium" selected>Medium Priority</option><option value="high">High Priority</option>`

  const buttonsContainer = document.createElement('div')
  buttonsContainer.className = 'btn-add-card';

  (async () => {
      try {
        const response = await fetch('http://localhost:3000/api/users')
        if (!response.ok) throw new Error('Failed to fetch users')

        const result = await response.json()
        const users: Array<{ role: string }> = (result.data || []) as Array<{ role: string }>

        const uniqueCategories = [...new Set(users.map((u) => u.role))] as string[]
        formState.categories = uniqueCategories

        category.innerHTML = ''
        uniqueCategories.forEach((cat: string) => {
          const option = document.createElement('option')
          option.value = cat
          option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1)
          category.appendChild(option)
        })
      } catch (error) {
        console.error('Error fetching categories:', error)
        category.innerHTML = '<option value="">No categories available</option>'
      }
    })()

  const addBtn = document.createElement('button')
  addBtn.className = 'btn btn-primary'
  addBtn.textContent = 'Add'

  const cancelBtn = document.createElement('button')
  cancelBtn.className = 'btn btn-secondary'
  cancelBtn.textContent = 'Cancel'

  addBtn.addEventListener('click', async () => {
    if (titleInput.value.trim() === '') {
      alert('Please enter a card title')
      return
    }

    const newCard = await addCard(
      state,
      status,
      titleInput.value,
      descriptionInput.value,
      category.value,
      prioritySelect.value as 'low' | 'medium' | 'high'
    )

    if (newCard) {
      form.style.display = 'none'
      const addCardBtn = form.parentElement?.querySelector('.btn-add-card') as HTMLButtonElement
      if (addCardBtn) addCardBtn.style.display = 'block'
    }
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


