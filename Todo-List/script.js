let tasks = [];
let lang = localStorage.getItem("lang") || "en";

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

function applyLanguage() {
    const container = document.getElementById("main-container");
    container.style.direction = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    document.getElementById("page-title").innerText = lang === "ar" ? "مهامي" : "My Tasks";
    document.getElementById("switch-lang").innerText = lang === "ar" ? "English" : "العربية";
}

function getTasksFromStorage() {
    try {
        const stored = localStorage.getItem("tasks");
        const parsed = stored ? JSON.parse(stored) : [];
        tasks = Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        tasks = [];
    }
}

function storeTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function fillTasksOnThePage() {
    const tasksContainer = document.getElementById("tasks");
    tasksContainer.innerHTML = "";

    if (tasks.length === 0) {
        tasksContainer.innerHTML = `
            <div class="empty-state">
                ${lang === "ar" ? "لا توجد مهام حالياً. اضغط على + لإضافة مهمة جديدة." : "No tasks yet. Click + to add a new task."}
            </div>
        `;
        return;
    }

    tasks.forEach((task, index) => {
        const safeTitle = escapeHtml(task.title);
        const safeDate = escapeHtml(task.date);

        const content = `
        <div class="task ${task.isDone ? "done" : ""}">
            <div class="task-title">
                <h4 title="${safeTitle}">${safeTitle}</h4>
                <div class="task-date">
                    <span class="material-symbols-outlined">calendar_month</span>
                    <span>${safeDate}</span>
                </div>
            </div>
            <div class="task-actions">
                <button onclick="deleteTask(${index})" class="circular btn-delete" aria-label="Delete">
                    <span class="material-symbols-outlined">delete</span>
                </button>
                ${task.isDone
                    ? `<button onclick="toggleTaskCompletion(${index})" class="circular btn-undo" aria-label="Undo">
                        <span class="material-symbols-outlined">close</span>
                       </button>`
                    : `<button onclick="toggleTaskCompletion(${index})" class="circular btn-done" aria-label="Complete">
                        <span class="material-symbols-outlined">check</span>
                       </button>`
                }
                <button onclick="editTask(${index})" class="circular btn-edit" aria-label="Edit">
                    <span class="material-symbols-outlined">edit</span>
                </button>
            </div>
        </div>
        `;
        tasksContainer.innerHTML += content;
    });
}

function toggleTaskCompletion(index) {
    if (!tasks[index]) return;
    tasks[index].isDone = !tasks[index].isDone;
    storeTasks();
    fillTasksOnThePage();
}

function deleteTask(index) {
    if (!tasks[index]) return;
    const confirmMsg = lang === "ar"
        ? `هل أنت متأكد من حذف مهمة "${tasks[index].title}" ؟`
        : `Are you sure you want to delete task "${tasks[index].title}"?`;

    if (confirm(confirmMsg)) {
        tasks.splice(index, 1);
        storeTasks();
        fillTasksOnThePage();
    }
}

function editTask(index) {
    if (!tasks[index]) return;
    const promptMsg = lang === "ar" ? "أدخل عنوان المهمة الجديد" : "Enter new task title";
    const newTitle = prompt(promptMsg, tasks[index].title);
    if (newTitle !== null && newTitle.trim() !== "") {
        tasks[index].title = newTitle.trim();
        storeTasks();
        fillTasksOnThePage();
    }
}

document.getElementById("add-btn").addEventListener("click", function () {
    const promptMsg = lang === "ar" ? "الرجاء إدخال عنوان المهمة" : "Please enter task title";
    const rawTitle = prompt(promptMsg);
    if (rawTitle === null || rawTitle.trim() === "") return;

    const now = new Date();
    const taskDate =
        now.getDate().toString().padStart(2, "0") + "/" +
        (now.getMonth() + 1).toString().padStart(2, "0") + "/" +
        now.getFullYear() + " | " +
        now.getHours().toString().padStart(2, "0") + ":" +
        now.getMinutes().toString().padStart(2, "0");

    tasks.push({
        title: rawTitle.trim(),
        date: taskDate,
        isDone: false
    });

    storeTasks();
    fillTasksOnThePage();
});

document.getElementById("switch-lang").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    localStorage.setItem("lang", lang);
    applyLanguage();
    fillTasksOnThePage();
});

getTasksFromStorage();
applyLanguage();
fillTasksOnThePage();