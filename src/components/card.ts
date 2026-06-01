import type { Card, User } from '../state.ts'
import { viewTask } from './../modals/view-task.ts';

export function renderCard(card: Card): HTMLDivElement {
  const cardElement = document.createElement('div')
  cardElement.className = `card ${card.columnId}`

  const cardPriorities: Record<string, string> = {
    'high': '#f04747',
    'medium': '#faa61a',
    'low': '#43b581'
  }

  const title = document.createElement('p')
  title.className = 'card-title'
  title.textContent = card.title

  const description = document.createElement('p')
  description.className = 'card-description'
  description.textContent = card.description

  const category = document.createElement('p')
  category.className = 'card-footer modal-muted'
  category.textContent = card.category

  const footer = document.createElement('p')
  footer.className = 'card-footer modal-muted'
  footer.textContent = card.createdAt

  const assigneesContainer = document.createElement('div')
  assigneesContainer.className = 'card-assignees'

  cardElement.addEventListener('click', () => {
    viewTask(card)
  });

  (async () => {
    try {
      const response = await fetch('http://localhost:3000/api/users/');
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      let users = await response.json() as User[] | { data: User[] };

      if (!Array.isArray(users)) {
        users = Array.isArray(users.data) ? users.data : [];
      }
      
      if (card.assignee.length > 0) {
        const assignedUser = users.find((user: User) => user.id === card.assignee[0]);

        if (assignedUser) {
          const userIcon = document.createElement('div')
          userIcon.className = 'assignee-badge'
          userIcon.title = assignedUser.name

          const initials = assignedUser.name
            .split(' ')
            .map((word: string) => word[0])
            .join('')
            .toUpperCase()

          userIcon.textContent = initials
          assigneesContainer.appendChild(userIcon)
        }
      }

    } catch (error) {
      console.error('Error fetching users:', error);
    }
  })();

  cardElement.style = `border-left-color: ${cardPriorities[card.priority]}`

  cardElement.appendChild(title)  
  cardElement.appendChild(description)
  cardElement.appendChild(category)
  cardElement.appendChild(assigneesContainer)
  cardElement.appendChild(footer)

  return cardElement
}
