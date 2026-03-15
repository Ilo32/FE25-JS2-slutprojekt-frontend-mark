import { renderModal } from '../components/card-modal.ts';

export function renderAddUserModal() {
    const header = document.createElement('div');
    header.className = 'modal-card-header';

    const title = document.createElement('h2');
    title.className = 'modal-card-title';
    title.textContent = "Add a new user";

    header.appendChild(title);

    const form = document.createElement('form');
    form.className = 'modal-card-form';

    const nameGroup = document.createElement('div');
    nameGroup.className = 'form-group';

    const nameLabel = document.createElement('label');
    nameLabel.textContent = 'Name';
    nameLabel.htmlFor = 'user-name-input';

    const nameInput = document.createElement('input');
    nameInput.id = 'user-name-input';
    nameInput.type = 'text';
    nameInput.name = 'name';
    nameInput.required = true;
    nameInput.placeholder = 'Enter user name';

    nameGroup.appendChild(nameLabel);
    nameGroup.appendChild(nameInput);

    const roleGroup = document.createElement('div');
    roleGroup.className = 'form-group';

    const roleLabel = document.createElement('label');
    roleLabel.textContent = 'Role';
    roleLabel.htmlFor = 'user-role-input';

    const roleInput = document.createElement('input');
    roleInput.id = 'user-role-input';
    roleInput.type = 'text';
    roleInput.name = 'role';
    roleInput.required = true;
    roleInput.placeholder = 'Enter user role';

    roleGroup.appendChild(roleLabel);
    roleGroup.appendChild(roleInput);

    form.appendChild(nameGroup);
    form.appendChild(roleGroup);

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

    const content = document.createElement('div');
    content.appendChild(header);
    content.appendChild(form);
    content.appendChild(actions);

    const modal = renderModal(content);

    const handleSubmit = async () => {
        const name = nameInput.value.trim();
        const role = roleInput.value.trim();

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
