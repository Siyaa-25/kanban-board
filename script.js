const STORAGE_KEY = "kanbanTasks";
const THEME_KEY = "kanbanTheme";

const statusConfig = {
    todo: {
        listId: "todoList",
        countId: "todoCount"
    },
    progress: {
        listId: "progressList",
        countId: "progressCount"
    },
    review: {
        listId: "reviewList",
        countId: "reviewCount"
    },
    done: {
        listId: "doneList",
        countId: "doneCount"
    }
};

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const taskModal = document.getElementById("taskModal");
const modalTitle = document.getElementById("modalTitle");
const taskForm = document.getElementById("taskForm");
const taskId = document.getElementById("taskId");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskStatus = document.getElementById("taskStatus");
const taskDate = document.getElementById("taskDate");
const openModalBtn = document.getElementById("openModalBtn");
const closeModal = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");
const searchInput = document.getElementById("searchInput");
const themeBtn = document.getElementById("themeBtn");

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getFilteredTasks() {
    const keyword = searchInput.value.trim().toLowerCase();

    if (!keyword) {
        return tasks;
    }

    return tasks.filter((task) => {
        return (
            task.title.toLowerCase().includes(keyword) ||
            task.description.toLowerCase().includes(keyword) ||
            task.priority.toLowerCase().includes(keyword) ||
            formatStatus(task.status).toLowerCase().includes(keyword)
        );
    });
}

function formatStatus(status) {
    const labels = {
        todo: "To Do",
        progress: "In Progress",
        review: "Review",
        done: "Done"
    };

    return labels[status] || status;
}

function formatDate(dateValue) {
    if (!dateValue) {
        return "";
    }

    const date = new Date(`${dateValue}T00:00:00`);

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = value;
    return div.innerHTML;
}

function renderTasks() {
    Object.values(statusConfig).forEach(({ listId }) => {
        document.getElementById(listId).innerHTML = "";
    });

    const visibleTasks = getFilteredTasks();

    visibleTasks.forEach((task) => {
        const taskCard = document.createElement("div");
        taskCard.className = "task";

        taskCard.innerHTML = `
            <h3>${escapeHtml(task.title)}</h3>
            <p>${escapeHtml(task.description)}</p>

            <div class="task-footer">
                <span class="priority ${task.priority.toLowerCase()}">
                    ${escapeHtml(task.priority)}
                </span>
                <small>${formatDate(task.date)}</small>
            </div>

            <div class="card-buttons">
                <button class="edit-btn" type="button" onclick="editTask('${task.id}')">
                    <i class="fa-solid fa-pen-to-square"></i>
                    Edit
                </button>
                <button class="delete-btn" type="button" onclick="deleteTask('${task.id}')">
                    <i class="fa-solid fa-trash"></i>
                    Delete
                </button>
            </div>
        `;

        document.getElementById(statusConfig[task.status].listId).appendChild(taskCard);
    });

    updateCounts();
}

function updateCounts() {
    Object.entries(statusConfig).forEach(([status, { countId }]) => {
        const count = tasks.filter((task) => task.status === status).length;
        document.getElementById(countId).textContent = count;
    });
}

function openTaskModal(task = null) {
    taskForm.reset();

    if (task) {
        modalTitle.textContent = "Edit Task";
        taskId.value = task.id;
        taskTitle.value = task.title;
        taskDescription.value = task.description;
        taskPriority.value = task.priority;
        taskStatus.value = task.status;
        taskDate.value = task.date;
    } else {
        modalTitle.textContent = "Add New Task";
        taskId.value = "";
        taskStatus.value = "todo";
        taskPriority.value = "Medium";
    }

    taskModal.style.display = "flex";
    taskTitle.focus();
}

function closeTaskModal() {
    taskModal.style.display = "none";
    taskForm.reset();
    taskId.value = "";
}

function createTaskId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createTaskFromForm() {
    return {
        id: taskId.value || createTaskId(),
        title: taskTitle.value.trim(),
        description: taskDescription.value.trim(),
        priority: taskPriority.value,
        status: taskStatus.value,
        date: taskDate.value
    };
}

function handleFormSubmit(event) {
    event.preventDefault();

    const formTask = createTaskFromForm();
    const existingIndex = tasks.findIndex((task) => task.id === formTask.id);

    if (existingIndex >= 0) {
        tasks[existingIndex] = formTask;
    } else {
        tasks.push(formTask);
    }

    saveTasks();
    renderTasks();
    closeTaskModal();
}

function editTask(id) {
    const task = tasks.find((item) => item.id === id);

    if (task) {
        openTaskModal(task);
    }
}

function deleteTask(id) {
    const task = tasks.find((item) => item.id === id);

    if (!task || !confirm(`Delete "${task.title}"?`)) {
        return;
    }

    tasks = tasks.filter((item) => item.id !== id);
    saveTasks();
    renderTasks();
}

function applySavedTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);

    if (savedTheme === "dark") {
        document.body.classList.add("dark");
        themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        themeBtn.title = "Light Mode";
    }
}

function toggleTheme() {
    const isDark = document.body.classList.toggle("dark");

    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    themeBtn.innerHTML = isDark
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    themeBtn.title = isDark ? "Light Mode" : "Dark Mode";
}

openModalBtn.addEventListener("click", () => openTaskModal());
closeModal.addEventListener("click", closeTaskModal);
cancelBtn.addEventListener("click", closeTaskModal);
taskForm.addEventListener("submit", handleFormSubmit);
searchInput.addEventListener("input", renderTasks);
themeBtn.addEventListener("click", toggleTheme);

window.addEventListener("click", (event) => {
    if (event.target === taskModal) {
        closeTaskModal();
    }
});

window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && taskModal.style.display === "flex") {
        closeTaskModal();
    }
});

applySavedTheme();
renderTasks();
