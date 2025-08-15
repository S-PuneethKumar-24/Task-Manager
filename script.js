// TaskFlow - Professional Task Manager
// Author: Your Name
// Description: A modern, responsive task management application

class TaskManager {
    constructor() {
        // Always start with an empty task list (removes predefined tasks)
        localStorage.removeItem('taskflow-tasks'); // Clear old saved tasks
        this.tasks = []; // Start fresh

        this.currentFilter = 'all';
        this.searchQuery = '';
        
        // Get DOM elements
        this.initializeElements();
        
        // Bind event listeners
        this.bindEvents();
        
        // Initialize theme
        this.initializeTheme();
        
        // Render initial state
        this.render();
        
        // Show welcome message for new users
        this.showWelcomeMessage();
    }

    // Initialize DOM elements
    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.tasksContainer = document.getElementById('tasksContainer');
        this.emptyState = document.getElementById('emptyState');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.searchInput = document.getElementById('searchInput');
        this.themeToggle = document.getElementById('themeToggle');
        this.toast = document.getElementById('toast');
        this.toastMessage = document.getElementById('toastMessage');
        
        // Stats elements
        this.totalTasksEl = document.getElementById('totalTasks');
        this.completedTasksEl = document.getElementById('completedTasks');
        this.pendingTasksEl = document.getElementById('pendingTasks');
    }

    // Bind all event listeners
    bindEvents() {
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });
        this.searchInput.addEventListener('input', (e) => this.setSearch(e.target.value));
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    // Initialize theme based on user preference or system preference
    initializeTheme() {
        const savedTheme = localStorage.getItem('taskflow-theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else if (systemPrefersDark) {
            document.documentElement.setAttribute('data-theme', 'dark');
        }
        
        this.updateThemeIcon();
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('taskflow-theme', newTheme);
        this.updateThemeIcon();
        
        this.showToast('Theme updated successfully!');
    }

    updateThemeIcon() {
        const theme = document.documentElement.getAttribute('data-theme');
        const icon = this.themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    addTask() {
        const text = this.taskInput.value.trim();
        const priority = this.prioritySelect.value;

        if (!text) {
            this.showToast('Please enter a task!', 'error');
            this.taskInput.focus();
            return;
        }

        if (text.length > 100) {
            this.showToast('Task is too long! Maximum 100 characters.', 'error');
            return;
        }

        const task = {
            id: Date.now().toString(),
            text: text,
            priority: priority,
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };

        this.tasks.unshift(task);
        this.saveTasks();

        this.taskInput.value = '';
        this.prioritySelect.value = 'medium';
        this.taskInput.focus();

        this.render();
        this.showToast('Task added successfully!');

        setTimeout(() => {
            const taskElement = document.querySelector(`[data-task-id="${task.id}"]`);
            if (taskElement) {
                taskElement.style.animation = 'slideInRight 0.5s ease';
            }
        }, 50);
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;

        this.saveTasks();
        this.render();

        const message = task.completed ? 'Task completed! 🎉' : 'Task marked as pending';
        this.showToast(message);
    }

    deleteTask(taskId) {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasks();

        if (taskElement) {
            taskElement.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                this.render();
            }, 300);
        } else {
            this.render();
        }
        
        this.showToast('Task deleted successfully!');
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.render();
    }

    setSearch(query) {
        this.searchQuery = query.toLowerCase();
        this.render();
    }

    getFilteredTasks() {
        let filtered = [...this.tasks];

        if (this.currentFilter === 'completed') {
            filtered = filtered.filter(task => task.completed);
        } else if (this.currentFilter === 'pending') {
            filtered = filtered.filter(task => !task.completed);
        }

        if (this.searchQuery) {
            filtered = filtered.filter(task => 
                task.text.toLowerCase().includes(this.searchQuery)
            );
        }

        return filtered;
    }

    render() {
        this.renderTasks();
        this.renderStats();
        this.updateEmptyState();
    }

    renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        
        this.tasksContainer.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                     onclick="taskManager.toggleTask('${task.id}')">
                    ${task.completed ? '<i class="fas fa-check"></i>' : ''}
                </div>
                <div class="task-content">
                    <span class="task-text">${this.escapeHtml(task.text)}</span>
                    <span class="priority-badge priority-${task.priority}">
                        ${task.priority}
                    </span>
                </div>
                <div class="task-actions">
                    <button class="action-btn delete-btn" 
                            onclick="taskManager.deleteTask('${task.id}')"
                            title="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;

        this.animateNumber(this.totalTasksEl, total);
        this.animateNumber(this.completedTasksEl, completed);
        this.animateNumber(this.pendingTasksEl, pending);
    }

    animateNumber(element, targetNumber) {
        const currentNumber = parseInt(element.textContent) || 0;
        const increment = targetNumber > currentNumber ? 1 : -1;
        const duration = 300;
        const steps = Math.abs(targetNumber - currentNumber);
        const stepDuration = steps > 0 ? duration / steps : 0;

        if (steps === 0) return;

        let current = currentNumber;
        const timer = setInterval(() => {
            current += increment;
            element.textContent = current;
            
            if (current === targetNumber) {
                clearInterval(timer);
            }
        }, stepDuration);
    }

    updateEmptyState() {
        const filteredTasks = this.getFilteredTasks();
        const hasNoTasks = filteredTasks.length === 0;
        
        this.emptyState.style.display = hasNoTasks ? 'block' : 'none';
        this.tasksContainer.style.display = hasNoTasks ? 'none' : 'grid';

        if (hasNoTasks && this.tasks.length > 0) {
            const emptyStateTitle = this.emptyState.querySelector('h3');
            const emptyStateText = this.emptyState.querySelector('p');
            
            if (this.searchQuery) {
                emptyStateTitle.textContent = 'No matching tasks';
                emptyStateText.textContent = 'Try adjusting your search terms.';
            } else if (this.currentFilter === 'completed') {
                emptyStateTitle.textContent = 'No completed tasks';
                emptyStateText.textContent = 'Complete some tasks to see them here!';
            } else if (this.currentFilter === 'pending') {
                emptyStateTitle.textContent = 'No pending tasks';
                emptyStateText.textContent = 'Great job! All tasks are completed.';
            }
        } else if (hasNoTasks) {
            const emptyStateTitle = this.emptyState.querySelector('h3');
            const emptyStateText = this.emptyState.querySelector('p');
            emptyStateTitle.textContent = 'No tasks yet';
            emptyStateText.textContent = 'Add your first task to get started!';
        }
    }

    saveTasks() {
        localStorage.setItem('taskflow-tasks', JSON.stringify(this.tasks));
    }

    showToast(message, type = 'success') {
        this.toastMessage.textContent = message;
        this.toast.className = `toast ${type}`;
        this.toast.classList.add('show');

        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }

    handleKeyboardShortcuts(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            this.addTask();
        }
        
        if (e.key === 'Escape' && this.searchInput === document.activeElement) {
            this.searchInput.value = '';
            this.setSearch('');
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            this.searchInput.focus();
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showWelcomeMessage() {
        if (this.tasks.length === 0 && !localStorage.getItem('taskflow-welcomed')) {
            setTimeout(() => {
                this.showToast('Welcome to TaskFlow! Add your first task to get started. 🚀');
                localStorage.setItem('taskflow-welcomed', 'true');
            }, 1000);
        }
    }

    exportTasks() {
        const dataStr = JSON.stringify(this.tasks, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'taskflow-backup.json';
        link.click();
        URL.revokeObjectURL(url);
        this.showToast('Tasks exported successfully!');
    }

    clearCompleted() {
        const completedCount = this.tasks.filter(t => t.completed).length;
        
        if (completedCount === 0) {
            this.showToast('No completed tasks to clear!', 'error');
            return;
        }

        if (confirm(`Are you sure you want to delete ${completedCount} completed task(s)?`)) {
            this.tasks = this.tasks.filter(t => !t.completed);
            this.saveTasks();
            this.render();
            this.showToast(`${completedCount} completed task(s) cleared!`);
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.taskManager = new TaskManager();
});

// Add service worker for offline functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        console.log('TaskFlow is ready for PWA enhancement!');
    });
}

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TaskManager;
}
