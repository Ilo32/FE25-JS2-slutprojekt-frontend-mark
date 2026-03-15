import './style.css'
import { initializeState } from './state.ts'
import { renderColumn } from './components/column.ts'
import { renderAddUserModal } from './modals/add-user.ts';

export async function setupScrumBoard(container: HTMLDivElement) {
  const state = await initializeState()
  const header = document.createElement('div')
  header.className = 'header'

  const boardContainer = document.createElement('div')
  boardContainer.className = 'board'

  const addUserButton = document.createElement('button')
  addUserButton.className = "btn"
  addUserButton.innerHTML = "Add a new user"

  addUserButton.addEventListener('click', () => {
      renderAddUserModal()
  });

  const statuses: Array<'new' | 'doing' | 'done'> = ['new', 'doing', 'done']

  for (const status of statuses) {
    const columnElement = await renderColumn(status, state)
    boardContainer.appendChild(columnElement)
  }

  container.append(addUserButton)
  container.appendChild(header)
  container.appendChild(boardContainer)
}

setupScrumBoard(document.querySelector<HTMLDivElement>('#app')!)