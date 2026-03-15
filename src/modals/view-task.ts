import type { Card } from '../state.ts'
import { renderModal } from '../components/card-modal.ts';

export function viewTask(card: Card) {
  const content = document.createElement('div');

  const priority = card.priority || "Undefined"

  const header = document.createElement('div');
  header.className = 'modal-card-header';

  const title = document.createElement('h2');
  title.className = 'modal-card-title';
  title.textContent = card.title;

  header.appendChild(title);

  const descSection = document.createElement('div');
  descSection.className = 'modal-card-section';

  const descLabel = document.createElement('h3');
  descLabel.className = 'modal-card-section-title';
  descLabel.textContent = 'Description';

  const description = document.createElement('p');
  description.className = 'modal-card-description';
  description.textContent = card.description || 'No description provided';

  descSection.appendChild(descLabel);
  descSection.appendChild(description);

  const sidebar = document.createElement('div');
  sidebar.className = 'modal-card-sidebar';

  const detailsLabel = document.createElement('h3');
  detailsLabel.className = 'modal-card-section-title';
  detailsLabel.textContent = 'Details';

  const details = document.createElement('div');
  details.className = 'modal-card-details';

  const statusItem = document.createElement('div');
  statusItem.className = 'modal-card-detail-item';

  const statusLabel = document.createElement('span');
  statusLabel.className = 'detail-label';
  statusLabel.textContent = 'Status';

  const statusSelect = document.createElement('select');
  statusSelect.className = `detail-value status-${card.columnId}`;

  const statusOptions = ['new', 'doing', 'done']

  statusOptions.forEach(status => {
    const option = document.createElement('option');
    option.value = status;
    option.textContent = status.charAt(0).toUpperCase() + status.slice(1);
    option.selected = status === card.columnId;
    statusSelect.appendChild(option);
  });

  statusItem.appendChild(statusLabel);
  statusItem.appendChild(statusSelect);

  const priorityItem = document.createElement('div');
  priorityItem.className = 'modal-card-detail-item';
  priorityItem.innerHTML = `
    <span class="detail-label">Priority</span>
    <span class="detail-value priority-${priority}">${priority.charAt(0).toUpperCase() + priority.slice(1)}</span>
  `;

  const categoryItem = document.createElement('div');
  categoryItem.className = 'modal-card-detail-item';
  categoryItem.innerHTML = `
    <span class="detail-label">Category</span>
    <span class="detail-value category-${card.category || 'uncategorized'}">${card.category || 'Uncategorized'}</span>
  `;

  const assigneeItem = document.createElement('div');
  assigneeItem.className = 'modal-card-detail-item';

  const assigneeLabel = document.createElement('span');
  assigneeLabel.className = 'detail-label';
  assigneeLabel.textContent = 'Assignee';

  const assigneeSelect = document.createElement('select');
  assigneeSelect.className = 'detail-value';

  const placeholderOption = document.createElement('option');
  placeholderOption.value = '';
  placeholderOption.textContent = 'Select a person...';
  placeholderOption.selected = !card.assignee;
  assigneeSelect.appendChild(placeholderOption);

  (async () => {
    try {
      const response = await fetch('http://localhost:3000/api/users/');
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      let users = await response.json();

      if (!Array.isArray(users)) {
        users = users.data || users.users || [];
      }

      const filteredUsers = users.filter((user: any) => 
        user.role === card.category || user.role === card.category?.toLowerCase()
      );

      filteredUsers.forEach((user: any) => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.name;
        option.selected = card.assignee === user.id;
        assigneeSelect.appendChild(option);
      });

    } catch (error) {
      console.error('Error fetching users:', error);
      const errorOption = document.createElement('option');
      errorOption.textContent = 'Error loading users';
      errorOption.disabled = true;
      assigneeSelect.appendChild(errorOption);
    }
  })();

  assigneeItem.appendChild(assigneeLabel);
  assigneeItem.appendChild(assigneeSelect);

  details.appendChild(statusItem);
  details.appendChild(priorityItem);
  details.appendChild(categoryItem);
  details.appendChild(assigneeItem);

  sidebar.appendChild(detailsLabel);
  sidebar.appendChild(details);

  const actions = document.createElement('div');
  actions.className = 'modal-card-actions';

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'modal-card-btn modal-card-btn-danger';
  deleteBtn.textContent = 'Delete';

  actions.appendChild(deleteBtn);

  const main = document.createElement('div');
  main.className = 'modal-card-main';
  main.appendChild(descSection);
  main.appendChild(sidebar);

  content.appendChild(header);
  content.appendChild(main);
  content.appendChild(actions);

  const modal = renderModal(content);
  document.body.appendChild(modal);

  statusSelect.addEventListener('change', async (e) => {
    const newStatus = (e.target as HTMLSelectElement).value;
    try {
      const response = await fetch(`http://localhost:3000/api/cards/${card.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...card,
          columnId: newStatus
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update card status');
      }

    } catch (error) {
      console.error('Error updating card status:', error);
      statusSelect.value = card.columnId;
    }
  });

  assigneeSelect.addEventListener('change', async (e) => {
    const newAssignee = (e.target as HTMLSelectElement).value;
    try {
      const response = await fetch(`http://localhost:3000/api/cards/${card.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...card,
          columnId: "doing",
          assignee: newAssignee || null
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update card assignee');
      }

      card.assignee = newAssignee ? [newAssignee] : [];
    } catch (error) {
      console.error('Error updating card assignee:', error);
      assigneeSelect.value = card.assignee?.[0] || '';
    }
  });

  deleteBtn.addEventListener("click", async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/cards/${card.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...card,
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update card status');
      }
      
      modal.remove()

    } catch (error) {
      console.error('Error updating card status:', error);
      statusSelect.value = card.columnId;
    }
  })
}