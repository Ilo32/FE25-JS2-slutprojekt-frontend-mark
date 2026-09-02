import type { Card, User } from '../state.ts'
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
  placeholderOption.selected = !card.assignee || card.assignee.length === 0;
  assigneeSelect.appendChild(placeholderOption);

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

      const filteredUsers = users.filter((user: User) => 
        user.role === card.category || user.role === card.category?.toLowerCase()
      );

      filteredUsers.forEach((user: User) => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.name;
        option.selected = card.assignee?.[0] === user.id;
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

  function updateDeleteButton() {
    if (card.columnId === 'done') {
      if (!actions.contains(deleteBtn)) {
        actions.appendChild(deleteBtn);
      }
    } else {
      if (actions.contains(deleteBtn)) {
        actions.removeChild(deleteBtn);
      }
    }
  }

  updateDeleteButton();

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
    const rawStatus = (e.target as HTMLSelectElement).value;
    const newStatus: Card['columnId'] = rawStatus === 'new' || rawStatus === 'doing' || rawStatus === 'done'
      ? rawStatus
      : 'new';
    
    if (newStatus === 'done') {
      if (!card.assignee || card.assignee.length === 0) {
        alert('Cannot move to done without an assignee');
        statusSelect.value = card.columnId;
        return;
      }
      if (card.columnId !== 'doing') {
        alert('Card must be in doing status to move to done');
        statusSelect.value = card.columnId;
        return;
      }
    }
    
    try {
      const updatedCard: Card = {
        ...card,
        columnId: newStatus
      };

      const response = await fetch(`http://localhost:3000/api/cards/${card.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedCard)
      });

      if (!response.ok) {
        throw new Error('Failed to update card status');
      }

      card.columnId = newStatus;
      statusSelect.className = `detail-value status-${newStatus}`;
      updateDeleteButton();
      window.dispatchEvent(new CustomEvent('boardRefresh'));

    } catch (error) {
      console.error('Error updating card status:', error);
      statusSelect.value = card.columnId;
    }
  });

  assigneeSelect.addEventListener('change', async (e) => {
    const newAssignee = (e.target as HTMLSelectElement).value;
    let newColumnId: Card['columnId'] = card.columnId;
    
    if (newAssignee) {
      newColumnId = "doing";
    } else {
      if (card.columnId !== "done") {
        newColumnId = "new";
      }
    }
    
    try {
      const updatedCard: Card = {
        ...card,
        columnId: newColumnId,
        assignee: newAssignee ? [newAssignee] : []
      };

      const response = await fetch(`http://localhost:3000/api/cards/${card.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedCard)
      });

      if (!response.ok) {
        throw new Error('Failed to update card assignee');
      }

      card.assignee = newAssignee ? [newAssignee] : [];
      card.columnId = newColumnId;
      statusSelect.value = newColumnId;
      statusSelect.className = `detail-value status-${newColumnId}`;
      updateDeleteButton();
      window.dispatchEvent(new CustomEvent('boardRefresh'));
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
      
      modal.remove();
      window.dispatchEvent(new CustomEvent('boardRefresh'));

    } catch (error) {
      console.error('Error updating card status:', error);
      statusSelect.value = card.columnId;
    }
  })
}