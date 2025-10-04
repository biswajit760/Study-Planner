let tasks = [];

function loadTasks() {
    const saved = localStorage.getItem('studyPlannerTasks');
    tasks = saved ? JSON.parse(saved) : [];
}

function saveTasks() {
    localStorage.setItem('studyPlannerTasks', JSON.stringify(tasks));
}

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;
    document.getElementById('completionRate').textContent = rate + '%';

    const tasksList = document.getElementById('tasksList');

    if (tasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <h3>No tasks yet</h3>
                <p>Start by adding your first study task!</p>
            </div>
        `;
        return;
    }

    tasksList.innerHTML = tasks
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .map(task => `
            <div class="task-item priority-${task.priority} ${task.completed ? 'task-completed' : ''}">
                <div class="task-info">
                    <h4>${task.title}</h4>
                    <div class="task-meta">
                        ${task.subject} • Due: ${new Date(task.date).toLocaleDateString()} • Priority: ${task.priority}
                    </div>
                </div>
                <div class="task-actions">
                    ${!task.completed ? `<button class="btn-small btn-complete" onclick="completeTask(${task.id})">✓ Complete</button>` : ''}
                    <button class="btn-small btn-delete" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </div>
        `).join('');
}

function updateCalendar() {
    const calendarView = document.getElementById('calendarView');

    if (tasks.length === 0) {
        calendarView.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📅</div>
                <h3>No upcoming deadlines</h3>
                <p>Your calendar is clear!</p>
            </div>
        `;
        return;
    }

    const upcomingTasks = tasks
        .filter(t => !t.completed)
        .sort((a, b) => new Date(a.date) - new Date(b.date));

    calendarView.innerHTML = upcomingTasks.map(task => `
        <div class="task-item priority-${task.priority}">
            <div class="task-info">
                <h4>${task.title}</h4>
                <div class="task-meta">
                    ${task.subject} • ${new Date(task.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
                ${task.description ? `<p style="margin-top: 0.5rem; color: #666;">${task.description}</p>` : ''}
            </div>
        </div>
    `).join('');
}

function completeTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = true;
        saveTasks();
        updateDashboard();
    }
}

function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        updateDashboard();
    }
}

function initializeApp() {
    loadTasks();

    const taskForm = document.getElementById('taskForm');
    if (taskForm) {
        // Add Task page
        taskForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const task = {
                id: Date.now(),
                title: document.getElementById('taskTitle').value,
                subject: document.getElementById('taskSubject').value,
                description: document.getElementById('taskDescription').value,
                date: document.getElementById('taskDate').value,
                priority: document.getElementById('taskPriority').value,
                completed: false,
                createdAt: new Date().toISOString()
            };

            tasks.push(task);
            saveTasks();

            this.reset();
            alert('Task added successfully!');
            // Redirect to Dashboard page
            window.location.href = "dashboard.html";
        });
    }

    // If Dashboard page
    if (document.getElementById('tasksList')) {
        updateDashboard();
    }

    // If Calendar page
    if (document.getElementById('calendarView')) {
        updateCalendar();
    }
}

// Run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
