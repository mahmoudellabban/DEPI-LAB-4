// To-Do data
let todos = [];
let currentFilter = 'all';
let currentSort = 'added';
let currentPriority = 'low';

// DOM elements
const todoInput = document.getElementById('todoInput');
const addTodoBtn = document.getElementById('addTodoBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const totalTasksElement = document.getElementById('totalTasks');
const completedTasksElement = document.getElementById('completedTasks');
const pendingTasksElement = document.getElementById('pendingTasks');
const todayTasksElement = document.getElementById('todayTasks');
const currentDateElement = document.getElementById('currentDate');
const markAllBtn = document.getElementById('markAllBtn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const saveTodosBtn = document.getElementById('saveTodosBtn');
const sortSelect = document.getElementById('sortSelect');
const filterBtns = document.querySelectorAll('.filter-btn');
const priorityBtns = document.querySelectorAll('.priority-btn');
const sampleTasks = document.querySelectorAll('.sample-task');

// Initialize with current date
function initializeDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateElement.textContent = now.toLocaleDateString('en-US', options);
}

// Initialize with sample data
function initializeSampleData() {
    todos = [
        {
            id: 1,
            text: 'Go to Gym',
            completed: false,
            priority: 'high',
            createdAt: new Date(),
            dueDate: new Date(new Date().setDate(new Date().getDate() + 1))
        },
        {
            id: 2,
            text: 'Study JavaScript Course',
            completed: true,
            priority: 'medium',
            createdAt: new Date(new Date().setDate(new Date().getDate() - 1)),
            dueDate: new Date(new Date().setDate(new Date().getDate() + 3))
        },
        {
            id: 3,
            text: 'Practice JS Minor Project',
            completed: false,
            priority: 'high',
            createdAt: new Date(),
            dueDate: new Date(new Date().setDate(new Date().getDate() + 2))
        }
    ];
    
    // Load saved todos from localStorage if available
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        try {
            const parsedTodos = JSON.parse(savedTodos);
            // Convert date strings back to Date objects
            parsedTodos.forEach(todo => {
                todo.createdAt = new Date(todo.createdAt);
                todo.dueDate = new Date(todo.dueDate);
            });
            todos = parsedTodos;
        } catch (e) {
            console.error('Error loading saved todos:', e);
        }
    }
    
    renderTodoList();
    updateStats();
}

// Add todo item
function addTodo() {
    const text = todoInput.value.trim();
    
    if (!text) {
        showMessage('Please enter a task', 'error');
        return;
    }
    
    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: currentPriority,
        createdAt: new Date(),
        dueDate: new Date(new Date().setDate(new Date().getDate() + 7)) // Default due in 7 days
    };
    
    todos.push(todo);
    todoInput.value = '';
    renderTodoList();
    updateStats();
    showMessage('Task added successfully!', 'success');
    
    // Reset priority to low
    setPriority('low');
}

// Add sample task
function addSampleTask(taskText) {
    const todo = {
        id: Date.now(),
        text: taskText,
        completed: false,
        priority: currentPriority,
        createdAt: new Date(),
        dueDate: new Date(new Date().setDate(new Date().getDate() + 7))
    };
    
    todos.push(todo);
    renderTodoList();
    updateStats();
    showMessage('Sample task added!', 'success');
}

// Toggle todo item status
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        renderTodoList();
        updateStats();
        showMessage(`Task marked as ${todo.completed ? 'completed' : 'pending'}`, 'info');
    }
}

// Edit todo item
function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    const newText = prompt('Edit task:', todo.text);
    if (newText !== null && newText.trim() !== '') {
        todo.text = newText.trim();
        renderTodoList();
        updateStats();
        showMessage('Task updated successfully!', 'success');
    }
}

// Delete todo item
function deleteTodo(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        todos = todos.filter(t => t.id !== id);
        renderTodoList();
        updateStats();
        showMessage('Task deleted successfully!', 'success');
    }
}

// Mark all todos as done
function markAllAsDone() {
    if (todos.length === 0) {
        showMessage('No tasks to mark as done', 'info');
        return;
    }
    
    const hasPending = todos.some(todo => !todo.completed);
    
    todos.forEach(todo => {
        todo.completed = hasPending;
    });
    
    renderTodoList();
    updateStats();
    showMessage(`All tasks marked as ${hasPending ? 'completed' : 'pending'}`, 'success');
}

// Clear completed todos
function clearCompleted() {
    const completedCount = todos.filter(todo => todo.completed).length;
    
    if (completedCount === 0) {
        showMessage('No completed tasks to clear', 'info');
        return;
    }
    
    if (confirm(`Are you sure you want to delete ${completedCount} completed task(s)?`)) {
        todos = todos.filter(todo => !todo.completed);
        renderTodoList();
        updateStats();
        showMessage('Completed tasks cleared successfully!', 'success');
    }
}

// Save todos to localStorage
function saveTodos() {
    try {
        localStorage.setItem('todos', JSON.stringify(todos));
        showMessage('Tasks saved successfully!', 'success');
    } catch (e) {
        showMessage('Error saving tasks: ' + e.message, 'error');
    }
}

// Set priority
function setPriority(priority) {
    currentPriority = priority;
    
    // Update UI
    priorityBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-priority') === priority) {
            btn.classList.add('active');
        }
    });
}

// Set filter
function setFilter(filter) {
    currentFilter = filter;
    
    // Update UI
    filterBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-filter') === filter) {
            btn.classList.add('active');
        }
    });
    
    renderTodoList();
}

// Set sort
function setSort(sort) {
    currentSort = sort;
    renderTodoList();
}

// Get filtered and sorted todos
function getFilteredAndSortedTodos() {
    let filteredTodos = [...todos];
    
    // Apply filter
    if (currentFilter === 'pending') {
        filteredTodos = filteredTodos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = filteredTodos.filter(todo => todo.completed);
    }
    
    // Apply sort
    switch(currentSort) {
        case 'added':
            filteredTodos.sort((a, b) => b.createdAt - a.createdAt);
            break;
        case 'priority':
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            filteredTodos.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
            break;
        case 'name':
            filteredTodos.sort((a, b) => a.text.localeCompare(b.text));
            break;
        case 'dueDate':
            filteredTodos.sort((a, b) => a.dueDate - b.dueDate);
            break;
    }
    
    return filteredTodos;
}

// Render todo list
function renderTodoList() {
    const filteredTodos = getFilteredAndSortedTodos();
    
    todoList.innerHTML = '';
    
    if (filteredTodos.length === 0) {
        emptyState.style.display = 'flex';
    } else {
        emptyState.style.display = 'none';
        
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            // Format dates
            const createdDate = todo.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const dueDate = todo.dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const isToday = todo.dueDate.toDateString() === new Date().toDateString();
            const isOverdue = todo.dueDate < new Date() && !todo.completed;
            
            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <div class="todo-content">
                    <div class="todo-text">${todo.text}</div>
                    <div class="todo-meta">
                        <span class="priority-badge ${todo.priority}">${todo.priority}</span>
                        <span>Added: ${createdDate}</span>
                        <span>Due: ${dueDate}</span>
                        ${isToday ? '<span class="today-badge">Today</span>' : ''}
                        ${isOverdue ? '<span class="overdue-badge">Overdue</span>' : ''}
                    </div>
                </div>
                <div class="todo-actions">
                    <button class="edit-btn" onclick="editTodo(${todo.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="delete-btn" onclick="deleteTodo(${todo.id})">
                        <i class="fas fa-trash-alt"></i> Delete
                    </button>
                </div>
            `;
            
            // Add click event to checkbox
            const checkbox = li.querySelector('.todo-checkbox');
            checkbox.addEventListener('change', () => toggleTodo(todo.id));
            
            todoList.appendChild(li);
        });
    }
}

// Update statistics
function updateStats() {
    const totalTasks = todos.length;
    const completedTasks = todos.filter(todo => todo.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    
    // Count tasks due today
    const today = new Date().toDateString();
    const todayTasks = todos.filter(todo => {
        return todo.dueDate.toDateString() === today && !todo.completed;
    }).length;
    
    totalTasksElement.textContent = totalTasks;
    completedTasksElement.textContent = completedTasks;
    pendingTasksElement.textContent = pendingTasks;
    todayTasksElement.textContent = todayTasks;
}

// Show message
function showMessage(text, type) {
    // Create message element
    const message = document.createElement('div');
    message.className = `message ${type}`;
    message.textContent = text;
    message.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 1000;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
    `;
    
    // Set color based on type
    switch(type) {
        case 'success': message.style.backgroundColor = '#4CAF50'; break;
        case 'error': message.style.backgroundColor = '#F44336'; break;
        case 'info': message.style.backgroundColor = '#2196F3'; break;
        default: message.style.backgroundColor = '#666'; break;
    }
    
    // Add to document
    document.body.appendChild(message);
    
    // Remove after 3 seconds
    setTimeout(() => {
        message.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (message.parentNode) {
                document.body.removeChild(message);
            }
        }, 300);
    }, 3000);
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .today-badge {
        background-color: #FFC107;
        color: #333;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 11px;
        font-weight: bold;
    }
    
    .overdue-badge {
        background-color: #F44336;
        color: white;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 11px;
        font-weight: bold;
    }
`;
document.head.appendChild(style);

// Event listeners
addTodoBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

markAllBtn.addEventListener('click', markAllAsDone);
clearCompletedBtn.addEventListener('click', clearCompleted);
saveTodosBtn.addEventListener('click', saveTodos);

sortSelect.addEventListener('change', (e) => {
    setSort(e.target.value);
});

// Filter button event listeners
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.getAttribute('data-filter'));
    });
});

// Priority button event listeners
priorityBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setPriority(btn.getAttribute('data-priority'));
    });
});

// Sample task event listeners
sampleTasks.forEach(task => {
    task.addEventListener('click', () => {
        addSampleTask(task.getAttribute('data-task'));
    });
});

// Initialize the application
initializeDate();
initializeSampleData();