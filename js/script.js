// To-Do List Application
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const dateInput = document.getElementById('dateInput');
    const addBtn = document.getElementById('addBtn');
    const taskTableBody = document.getElementById('taskTableBody');
    const noTaskRow = document.getElementById('noTaskRow');
    const deleteAllBtn = document.getElementById('deleteAllBtn');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const totalTasksEl = document.getElementById('totalTasks');
    const pendingTasksEl = document.getElementById('pendingTasks');
    const completedTasksEl = document.getElementById('completedTasks');
    
    // Modal Elements
    const editModal = document.getElementById('editModal');
    const closeModalBtn = document.querySelector('.close-modal');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const saveEditBtn = document.getElementById('saveEditBtn');
    const editTaskInput = document.getElementById('editTaskInput');
    const editDateInput = document.getElementById('editDateInput');
    const editStatusInput = document.getElementById('editStatusInput');
    
    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    let taskToEdit = null;
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    editDateInput.min = today;
    dateInput.value = today;
    
    // Initialize the app
    initApp();
    
    // Event Listeners
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });
    
    deleteAllBtn.addEventListener('click', deleteAllTasks);
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            // Set current filter
            currentFilter = this.getAttribute('data-filter');
            // Filter tasks
            filterTasks();
        });
    });
    
    // Modal event listeners
    closeModalBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);
    saveEditBtn.addEventListener('click', saveTaskEdit);
    
    // Close modal when clicking outside of it
    window.addEventListener('click', function(e) {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
    
    // Initialize the app
    function initApp() {
        renderTasks();
        updateStats();
    }
    
    // Add a new task
    function addTask() {
        const taskText = taskInput.value.trim();
        const taskDate = dateInput.value;
        
        if (taskText === '') {
            alert('Masukkan nama tugas terlebih dahulu!');
            taskInput.focus();
            return;
        }
        
        if (taskDate === '') {
            alert('Pilih tanggal deadline!');
            dateInput.focus();
            return;
        }
        
        const newTask = {
            id: Date.now(),
            text: taskText,
            date: taskDate,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        saveTasksToLocalStorage();
        renderTasks();
        updateStats();
        
        // Reset input fields
        taskInput.value = '';
        dateInput.value = today;
        taskInput.focus();
        
        // Show success feedback
        showNotification('Tugas berhasil ditambahkan!', 'success');
    }
    
    // Render tasks to the table
    function renderTasks() {
        // Clear table body
        taskTableBody.innerHTML = '';
        
        if (tasks.length === 0) {
            taskTableBody.appendChild(noTaskRow);
            noTaskRow.style.display = '';
            return;
        }
        
        // Filter tasks based on current filter
        const filteredTasks = filterTasksByStatus(tasks, currentFilter);
        
        if (filteredTasks.length === 0) {
            taskTableBody.appendChild(noTaskRow);
            noTaskRow.style.display = '';
            return;
        }
        
        noTaskRow.style.display = 'none';
        
        // Create table rows for each task
        filteredTasks.forEach(task => {
            const row = document.createElement('tr');
            row.classList.add('task-row');
            row.setAttribute('data-id', task.id);
            
            // Format the date for display
            const formattedDate = formatDateForDisplay(task.date);
            const isOverdue = task.status === 'pending' && new Date(task.date) < new Date();
            
            // Determine status badge class and text
            let statusClass = '';
            let statusText = '';
            
            if (task.status === 'completed') {
                statusClass = 'status-completed';
                statusText = 'Selesai';
            } else if (isOverdue) {
                statusClass = 'status-overdue';
                statusText = 'Terlambat';
            } else {
                statusClass = 'status-pending';
                statusText = 'Belum Selesai';
            }
            
            row.innerHTML = `
                <td class="task-cell">${escapeHTML(task.text)}</td>
                <td class="date-cell ${isOverdue ? 'overdue' : ''}">${formattedDate}</td>
                <td class="status-cell">
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </td>
                <td class="actions-cell">
                    <button class="action-btn btn-edit" title="Edit tugas">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn btn-delete" title="Hapus tugas">
                        <i class="fas fa-trash"></i>
                    </button>
                    ${task.status === 'pending' ? 
                        `<button class="action-btn btn-complete" title="Tandai selesai">
                            <i class="fas fa-check"></i>
                        </button>` : 
                        ''}
                </td>
            `;
            
            taskTableBody.appendChild(row);
        });
        
        // Add event listeners to action buttons
        addActionEventListeners();
    }
    
    // Filter tasks by status
    function filterTasksByStatus(taskList, filter) {
        const today = new Date().toISOString().split('T')[0];
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];
        
        switch(filter) {
            case 'pending':
                return taskList.filter(task => task.status === 'pending');
            case 'completed':
                return taskList.filter(task => task.status === 'completed');
            case 'today':
                return taskList.filter(task => task.date === today);
            case 'upcoming':
                return taskList.filter(task => task.date > today && task.status === 'pending');
            default:
                return taskList;
        }
    }
    
    // Apply filter to tasks
    function filterTasks() {
        renderTasks();
    }
    
    // Update statistics
    function updateStats() {
        const total = tasks.length;
        const pending = tasks.filter(task => task.status === 'pending').length;
        const completed = tasks.filter(task => task.status === 'completed').length;
        
        totalTasksEl.textContent = total;
        pendingTasksEl.textContent = pending;
        completedTasksEl.textContent = completed;
    }
    
    // Add event listeners to action buttons (edit, delete, complete)
    function addActionEventListeners() {
        // Edit buttons
        document.querySelectorAll('.btn-edit').forEach(button => {
            button.addEventListener('click', function() {
                const taskId = parseInt(this.closest('tr').getAttribute('data-id'));
                openEditModal(taskId);
            });
        });
        
        // Delete buttons
        document.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', function() {
                const taskId = parseInt(this.closest('tr').getAttribute('data-id'));
                deleteTask(taskId);
            });
        });
        
        // Complete buttons
        document.querySelectorAll('.btn-complete').forEach(button => {
            button.addEventListener('click', function() {
                const taskId = parseInt(this.closest('tr').getAttribute('data-id'));
                completeTask(taskId);
            });
        });
    }
    
    // Delete a specific task
    function deleteTask(taskId) {
        if (confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
            tasks = tasks.filter(task => task.id !== taskId);
            saveTasksToLocalStorage();
            renderTasks();
            updateStats();
            showNotification('Tugas berhasil dihapus!', 'info');
        }
    }
    
    // Mark a task as complete
    function completeTask(taskId) {
        const taskIndex = tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
            tasks[taskIndex].status = 'completed';
            saveTasksToLocalStorage();
            renderTasks();
            updateStats();
            showNotification('Tugas ditandai sebagai selesai!', 'success');
        }
    }
    
    // Delete all tasks
    function deleteAllTasks() {
        if (tasks.length === 0) {
            alert('Tidak ada tugas untuk dihapus!');
            return;
        }
        
        if (confirm('Apakah Anda yakin ingin menghapus SEMUA tugas? Tindakan ini tidak dapat dibatalkan.')) {
            tasks = [];
            saveTasksToLocalStorage();
            renderTasks();
            updateStats();
            showNotification('Semua tugas berhasil dihapus!', 'info');
        }
    }
    
    // Open edit modal
    function openEditModal(taskId) {
        const task = tasks.find(task => task.id === taskId);
        if (!task) return;
        
        taskToEdit = taskId;
        editTaskInput.value = task.text;
        editDateInput.value = task.date;
        editStatusInput.value = task.status;
        
        editModal.style.display = 'flex';
        editTaskInput.focus();
    }
    
    // Close edit modal
    function closeEditModal() {
        editModal.style.display = 'none';
        taskToEdit = null;
        editTaskInput.value = '';
        editDateInput.value = today;
        editStatusInput.value = 'pending';
    }
    
    // Save task edits
    function saveTaskEdit() {
        if (!taskToEdit) return;
        
        const taskText = editTaskInput.value.trim();
        const taskDate = editDateInput.value;
        const taskStatus = editStatusInput.value;
        
        if (taskText === '') {
            alert('Masukkan nama tugas terlebih dahulu!');
            editTaskInput.focus();
            return;
        }
        
        if (taskDate === '') {
            alert('Pilih tanggal deadline!');
            editDateInput.focus();
            return;
        }
        
        const taskIndex = tasks.findIndex(task => task.id === taskToEdit);
        if (taskIndex !== -1) {
            tasks[taskIndex].text = taskText;
            tasks[taskIndex].date = taskDate;
            tasks[taskIndex].status = taskStatus;
            
            saveTasksToLocalStorage();
            renderTasks();
            updateStats();
            closeEditModal();
            showNotification('Tugas berhasil diperbarui!', 'success');
        }
    }
    
    // Save tasks to localStorage
    function saveTasksToLocalStorage() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    // Helper function to format date for display
    function formatDateForDisplay(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', options);
    }
    
    // Helper function to escape HTML (prevent XSS)
    function escapeHTML(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Show notification
    function showNotification(message, type) {
        // Remove existing notification if any
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add notification styles
        const style = document.createElement('style');
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 10px;
                color: white;
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 10px;
                z-index: 10000;
                animation: slideIn 0.3s ease, fadeOut 0.3s ease 2.7s;
                animation-fill-mode: forwards;
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
            }
            
            .notification-success {
                background-color: #28a745;
            }
            
            .notification-info {
                background-color: #17a2b8;
            }
            
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
                style.remove();
            }
        }, 3000);
    }
});