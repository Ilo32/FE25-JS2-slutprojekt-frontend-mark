import { renderModal } from '../components/card-modal.ts';

export function renderAddCardModal() {
    const content = document.createElement('div');

    const header = document.createElement('div');
    header.className = 'modal-card-header';

    const title = document.createElement('h2');
    title.className = 'modal-card-title';
    title.textContent = "Add a new card";

    header.appendChild(title);

    const main = document.createElement('div');
    main.className = 'modal-card-main';

    // Title input section
    const titleSection = document.createElement('div');
    titleSection.className = 'modal-card-section';

    const titleLabel = document.createElement('h3');
    titleLabel.className = 'modal-card-section-title';
    titleLabel.textContent = 'Title';

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.className = 'modal-card-input';
    titleInput.placeholder = 'Enter card title';
    titleInput.required = true;

    titleSection.appendChild(titleLabel);
    titleSection.appendChild(titleInput);

    // Description input section
    const descSection = document.createElement('div');
    descSection.className = 'modal-card-section';

    const descLabel = document.createElement('h3');
    descLabel.className = 'modal-card-section-title';
    descLabel.textContent = 'Description';

    const descriptionInput = document.createElement('textarea');
    descriptionInput.className = 'modal-card-textarea';
    descriptionInput.placeholder = 'Enter card description (optional)';

    descSection.appendChild(descLabel);
    descSection.appendChild(descriptionInput);

    main.appendChild(titleSection);
    main.appendChild(descSection);

    // Sidebar with category and priority
    const sidebar = document.createElement('div');
    sidebar.className = 'modal-card-sidebar';

    const detailsLabel = document.createElement('h3');
    detailsLabel.className = 'modal-card-section-title';
    detailsLabel.textContent = 'Details';

    const details = document.createElement('div');
    details.className = 'modal-card-details';

    // Category/Role input
    const categoryItem = document.createElement('div');
    categoryItem.className = 'modal-card-detail-item';

    const categoryLabel = document.createElement('span');
    categoryLabel.className = 'detail-label';
    categoryLabel.textContent = 'Category';

    const categorySelect = document.createElement('select');
    categorySelect.className = 'detail-value';
    categorySelect.innerHTML = '<option value="">Loading categories...</option>';

    categoryItem.appendChild(categoryLabel);
    categoryItem.appendChild(categorySelect);

    // Priority input
    const priorityItem = document.createElement('div');
    priorityItem.className = 'modal-card-detail-item';

    const priorityLabel = document.createElement('span');
    priorityLabel.className = 'detail-label';
    priorityLabel.textContent = 'Priority';

    const prioritySelect = document.createElement('select');
    prioritySelect.className = 'detail-value';
    prioritySelect.innerHTML = `
        <option value="low">Low</option>
        <option value="medium" selected>Medium</option>
        <option value="high">High</option>
    `;

    priorityItem.appendChild(priorityLabel);
    priorityItem.appendChild(prioritySelect);

    details.appendChild(categoryItem);
    details.appendChild(priorityItem);

    sidebar.appendChild(detailsLabel);
    sidebar.appendChild(details);

    main.appendChild(sidebar);

    // Actions
    const actions = document.createElement('div');
    actions.className = 'modal-card-actions';

    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.className = 'btn-cancel';
    cancelButton.textContent = 'Cancel';

    const submitButton = document.createElement('button');
    submitButton.type = 'button';
    submitButton.className = 'btn-submit';
    submitButton.textContent = 'Add Card';

    actions.appendChild(cancelButton);
    actions.appendChild(submitButton);

    content.appendChild(header);
    content.appendChild(main);
    content.appendChild(actions);

    const modal = renderModal(content);

    // Load categories
    (async () => {
        try {
            const response = await fetch('http://localhost:3000/api/users');
            if (!response.ok) throw new Error('Failed to fetch users');

            const result = await response.json();
            const users: Array<{ role: string }> = (result.data || []) as Array<{ role: string }>;

            const uniqueCategories = [...new Set(users.map((u) => u.role))] as string[];

            categorySelect.innerHTML = '';
            uniqueCategories.forEach((cat: string) => {
                const option = document.createElement('option');
                option.value = cat;
                option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
                categorySelect.appendChild(option);
            });

            if (uniqueCategories.length > 0) {
                categorySelect.value = uniqueCategories[0];
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            categorySelect.innerHTML = '<option value="">No categories available</option>';
        }
    })();

    const handleSubmit = async () => {
        const cardTitle = titleInput.value.trim();
        const cardDescription = descriptionInput.value.trim();
        const cardCategory = categorySelect.value;
        const cardPriority = prioritySelect.value as 'low' | 'medium' | 'high';

        if (!cardTitle) {
            alert('Please enter a card title');
            return;
        }

        if (!cardCategory) {
            alert('Please select a category');
            return;
        }

        try {
            const response = await fetch('http://localhost:3000/api/cards', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: cardTitle,
                    description: cardDescription,
                    category: cardCategory,
                    priority: cardPriority,
                    columnId: 'new'
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to add card');
            }

            const newCard = await response.json();
            console.log('Card added:', newCard);
            modal.remove();
            window.dispatchEvent(new CustomEvent('boardRefresh'));
        } catch (error) {
            console.error('Error adding card:', error);
            alert('Failed to add card. Please try again.');
        }
    };

    submitButton.addEventListener('click', handleSubmit);

    cancelButton.addEventListener('click', () => {
        modal.remove();
    });

    document.body.appendChild(modal);
}
