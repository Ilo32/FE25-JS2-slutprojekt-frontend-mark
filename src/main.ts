import './style.css'
import type { AppState } from './state.ts'
import { initializeState, refreshCards } from './state.ts'
import { renderColumn } from './components/column.ts'
import { renderAddUserModal } from './modals/add-user.ts';
import { renderAddCardModal } from './modals/add-card.ts';

async function renderBoard(container: HTMLDivElement, state: AppState) {
  const boardContainer = container.querySelector('.board') as HTMLDivElement
  if (boardContainer) {
    boardContainer.innerHTML = ''
    const statuses: Array<'new' | 'doing' | 'done'> = ['new', 'doing', 'done']
    for (const status of statuses) {
      const columnElement = await renderColumn(status, state)
      boardContainer.appendChild(columnElement)
    }
  }
}

export async function setupScrumBoard(container: HTMLDivElement) {
  const state = await initializeState()
  const header = document.createElement('div')
  header.className = 'header'

  const boardContainer = document.createElement('div')
  boardContainer.className = 'board'

  const addUserButton = document.createElement('button')
  addUserButton.className = "btn"
  addUserButton.innerHTML = "Add a new user"

  const addCardButton = document.createElement('button')
  addCardButton.className = "btn"
  addCardButton.innerHTML = "Add new card"

  addUserButton.addEventListener('click', () => {
      renderAddUserModal()
  });

  addCardButton.addEventListener('click', () => {
      renderAddCardModal()
  });

  const statuses: Array<'new' | 'doing' | 'done'> = ['new', 'doing', 'done']

  for (const status of statuses) {
    const columnElement = await renderColumn(status, state)
    boardContainer.appendChild(columnElement)
  }

  container.append(addUserButton)
  container.append(addCardButton)
  container.appendChild(header)
  container.appendChild(boardContainer)

  window.addEventListener('boardRefresh', async () => {
    await refreshCards(state)
    await renderBoard(container, state)
  })
}

setupScrumBoard(document.querySelector<HTMLDivElement>('#app')!)