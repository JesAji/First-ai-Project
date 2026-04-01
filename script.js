document.addEventListener('DOMContentLoaded', () => {
    // Select essential DOM elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const taskCount = document.getElementById('task-count');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // State array pulled from persistenet LocalStorage or empty default
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    // Initial render call
    renderTasks();

    // Listen for task submissions
    todoForm.addEventListener('submit', addTask);
    
    // Delegation for filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update UI
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Set App state
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    // Create a new task
    function addTask(e) {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (!text) return;

        const newTask = {
            id: Date.now().toString(),
            text,
            completed: false
        };

        tasks.unshift(newTask); // Add to the top of the list
        saveAndRender();
        todoInput.value = '';
        todoInput.focus();
    }

    // Toggle Task completion
    function toggleTask(id) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveAndRender();
    }

    // Remove Task with animation deferral
    function deleteTask(id) {
        const item = document.querySelector(`[data-id="${id}"]`);
        if (item) {
            // Add fade-out class to trigger css animation
            item.classList.add('fade-out');
            
            // Delete actual object and re-render only after animation completes
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveAndRender();
            }, 300); // 300ms matches the fadeOut keyframe duration in CSS
        } else {
            // Fallback
            tasks = tasks.filter(task => task.id !== id);
            saveAndRender();
        }
    }

    // Save state wrapper
    function saveAndRender() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }

    // Display the UI based on state
    function renderTasks() {
        // Evaluate active filter
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }

        // Wipe the current display
        todoList.innerHTML = '';

        // Hydrate DOM
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;

            // Template literal structure prevents messy appendChild hierarchies
            li.innerHTML = `
                <label class="checkbox-container">
                    <input type="checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="checkmark"></span>
                </label>
                <span class="todo-text">${escapeHTML(task.text)}</span>
                <button class="delete-btn" aria-label="Delete task">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        <line x1="10" y1="11" x2="10" y2="17"></line>
                        <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                </button>
            `;

            // Setup listeners for interactable sub-elements
            const checkbox = li.querySelector('input[type="checkbox"]');
            checkbox.addEventListener('change', () => toggleTask(task.id));
            
            const textSpan = li.querySelector('.todo-text');
            textSpan.addEventListener('click', () => toggleTask(task.id));

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            todoList.appendChild(li);
        });

        updateTaskCount();
    }

    // Update remaining items text
    function updateTaskCount() {
        const pendingCount = tasks.filter(task => !task.completed).length;
        taskCount.textContent = pendingCount === 1 ? '1 task pending' : `${pendingCount} tasks pending`;
    }

    // Prevent cross-site scripting
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
