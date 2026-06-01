import { renderModal } from '../components/card-modal.ts';

export function renderAddUserModal() {
    const content = document.createElement('div');

    const header = document.createElement('div');
    header.className = 'modal-card-header';

    const title = document.createElement('h2');
    title.className = 'modal-card-title';
    title.textContent = "Add a new user";

    header.appendChild(title);

    const main = document.createElement('div');
    main.className = 'modal-card-main';

    const nameSection = document.createElement('div');
    nameSection.className = 'modal-card-section';

    const nameLabel = document.createElement('h3');
    nameLabel.className = 'modal-card-section-title';
    nameLabel.textContent = 'Name';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'modal-card-input';
    nameInput.placeholder = 'Enter user name';
    nameInput.required = true;

    nameSection.appendChild(nameLabel);
    nameSection.appendChild(nameInput);

    main.appendChild(nameSection);

    const sidebar = document.createElement('div');
    sidebar.className = 'modal-card-sidebar';

    const detailsLabel = document.createElement('h3');
    detailsLabel.className = 'modal-card-section-title';
    detailsLabel.textContent = 'Details';

    const details = document.createElement('div');
    details.className = 'modal-card-details';

    const roleItem = document.createElement('div');
    roleItem.className = 'modal-card-detail-item';

    const roleLabel = document.createElement('span');
    roleLabel.className = 'detail-label';
    roleLabel.textContent = 'Role';

    const roleSelect = document.createElement('select');
    roleSelect.className = 'detail-value';
    roleSelect.innerHTML = `
        <option value="Designer">Designer</option>
        <option value="Developer" selected>Developer</option>
        <option value="Manager">Manager</option>
        <option value="Product Owner">Product Owner</option>
    `;

    roleItem.appendChild(roleLabel);
    roleItem.appendChild(roleSelect);

    details.appendChild(roleItem);

    sidebar.appendChild(detailsLabel);
    sidebar.appendChild(details);

    main.appendChild(sidebar);

    const actions = document.createElement('div');
    actions.className = 'modal-card-actions';

    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.className = 'btn-cancel';
    cancelButton.textContent = 'Cancel';

    const submitButton = document.createElement('button');
    submitButton.type = 'button';
    submitButton.className = 'btn-submit';
    submitButton.textContent = 'Add User';

    actions.appendChild(cancelButton);
    actions.appendChild(submitButton);

    content.appendChild(header);
    content.appendChild(main);
    content.appendChild(actions);

    const modal = renderModal(content);

    const handleSubmit = async () => {
        const name = nameInput.value.trim();
        const role = roleSelect.value.trim();

        if (!name || !role) {
            alert('Please fill in all fields');
            return;
        }

        try {
            const response = await fetch('http://localhost:3000/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, role }),
            });

            if (!response.ok) {
                throw new Error('Failed to add user');
            }

            const newUser = await response.json();
            console.log('User added:', newUser);
            modal.remove();
        } catch (error) {
            console.error('Error adding user:', error);
            alert('Failed to add user. Please try again.');
        }
    };

    submitButton.addEventListener('click', handleSubmit);

    cancelButton.addEventListener('click', () => {
        modal.remove();
    });

    document.body.appendChild(modal);
}
