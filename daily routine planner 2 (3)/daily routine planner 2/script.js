let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

let tasks = [];
let habits = [];
let calendarDate = new Date();

function saveUsers() {
    localStorage.setItem("users", JSON.stringify(users));
}

function saveData() {
    if (!currentUser) return;

    localStorage.setItem("tasks_" + currentUser.email, JSON.stringify(tasks));
    localStorage.setItem("habits_" + currentUser.email, JSON.stringify(habits));
}

function showRegister() {
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("registerForm").classList.remove("hidden");
}

function showLogin() {
    document.getElementById("registerForm").classList.add("hidden");
    document.getElementById("loginForm").classList.remove("hidden");
}

function register() {
    let name = document.getElementById("regName").value.trim();
    let email = document.getElementById("regEmail").value.trim().toLowerCase();
    let password = document.getElementById("regPassword").value;

    if (!name || !email || !password) {
        alert("Please fill all fields!");
        return;
    }

    if (password.length < 6) {
        alert("Password must contain at least 6 characters.");
        return;
    }

    if (users.some(user => user.email === email)) {
        alert("This email already exists!");
        return;
    }

    users.push({ name, email, password });
    saveUsers();

    alert("Account created successfully!");
    showLogin();
}

function login() {
    let email = document.getElementById("loginEmail").value.trim().toLowerCase();
    let password = document.getElementById("loginPassword").value;

    let user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        alert("Incorrect email or password!");
        return;
    }

    currentUser = user;
    localStorage.setItem("currentUser", JSON.stringify(user));

    startApp();
}

function logout() {
    currentUser = null;
    localStorage.removeItem("currentUser");

    document.getElementById("mainApp").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");
}

function startApp() {
    if (!currentUser) return;

    tasks = JSON.parse(localStorage.getItem("tasks_" + currentUser.email)) || [];
    habits = JSON.parse(localStorage.getItem("habits_" + currentUser.email)) || [];

    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("mainApp").classList.remove("hidden");

    document.getElementById("welcome").textContent =
        "Welcome, " + currentUser.name + " 🌸";

    document.getElementById("profileName").textContent = currentUser.name;
    document.getElementById("profileEmail").textContent = currentUser.email;

    document.getElementById("currentDate").textContent =
        new Date().toDateString();

    updateDashboard();
    renderTasks();
    renderWeekly();
    renderCalendar();
    renderHabits();
}

function showPage(page) {
    document.querySelectorAll(".page").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    if (page === "calendar") renderCalendar();
    if (page === "weekly") renderWeekly();
    if (page === "progress") updateDashboard();
}

function addTask() {
    let name = document.getElementById("taskName").value.trim();
    let date = document.getElementById("taskDate").value;
    let time = document.getElementById("taskTime").value;
    let priority = document.getElementById("taskPriority").value;

    if (!name || !date) {
        alert("Enter a task name and date!");
        return;
    }

    tasks.push({
        id: Date.now(),
        name,
        date,
        time,
        priority,
        completed: false
    });

    saveData();

    document.getElementById("taskName").value = "";
    document.getElementById("taskTime").value = "";

    renderTasks();
    updateDashboard();
    renderWeekly();
    renderCalendar();
}

function renderTasks() {
    let list = document.getElementById("taskList");
    let dashboard = document.getElementById("dashboardTasks");

    list.innerHTML = "";
    dashboard.innerHTML = "";

    if (tasks.length === 0) {
        list.innerHTML = "<p>No tasks yet. Add your first task! 🌸</p>";
        dashboard.innerHTML = "<p>No tasks planned yet.</p>";
        return;
    }

    tasks.forEach(task => {
        let html = `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <div>
                <div class="task-title">${escapeHTML(task.name)}</div>
                <div class="task-meta">
                    ${task.date} ${task.time || ""} · ${task.priority} priority
                </div>
            </div>

            <button onclick="completeTask(${task.id})">
                ${task.completed ? "Undo" : "Done"}
            </button>

            <button class="delete" onclick="deleteTask(${task.id})">
                Delete
            </button>
        </div>`;

        list.innerHTML += html;
    });

    let today = new Date().toISOString().slice(0, 10);

    let todayTasks = tasks.filter(task => task.date === today);

    dashboard.innerHTML = todayTasks.length
        ? todayTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}">
                <span class="task-title">${escapeHTML(task.name)}</span>
                <button onclick="completeTask(${task.id})">
                    ${task.completed ? "Undo" : "Done"}
                </button>
            </div>
        `).join("")
        : "<p>No tasks for today. Enjoy your day! 💜</p>";
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function completeTask(id) {
    let task = tasks.find(t => t.id === id);

    if (task) {
        task.completed = !task.completed;
    }

    saveData();
    renderTasks();
    updateDashboard();
    renderWeekly();
    renderCalendar();
}

function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) return;

    tasks = tasks.filter(task => task.id !== id);

    saveData();
    renderTasks();
    updateDashboard();
    renderWeekly();
    renderCalendar();
}

function updateDashboard() {
    let total = tasks.length;
    let completed = tasks.filter(t => t.completed).length;
    let pending = total - completed;

    let percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("progressPercent").textContent = percentage + "%";

    document.getElementById("progressBar").style.width = percentage + "%";
    document.getElementById("progressText").textContent = percentage + "%";
}

function renderWeekly() {
    let container = document.getElementById("weeklyPlanner");

    let days = [
        "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday", "Sunday"
    ];

    let today = new Date();
    let monday = new Date(today);

    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

    container.innerHTML = "";

    days.forEach((day, index) => {
        let date = new Date(monday);
        date.setDate(monday.getDate() + index);

        let dateString = date.toISOString().slice(0, 10);

        let dayTasks = tasks.filter(t => t.date === dateString);

        container.innerHTML += `
            <div class="week-day">
                <h3>${day} — ${dateString}</h3>
                ${
                    dayTasks.length
                    ? dayTasks.map(t => `<p>${t.completed ? "✓" : "○"} ${escapeHTML(t.name)}</p>`).join("")
                    : "<p>No activities planned.</p>"
                }
            </div>
        `;
    });
}

function renderCalendar() {
    let year = calendarDate.getFullYear();
    let month = calendarDate.getMonth();

    let firstDay = new Date(year, month, 1).getDay();
    let days = new Date(year, month + 1, 0).getDate();

    let grid = document.getElementById("calendarGrid");

    document.getElementById("monthTitle").textContent =
        calendarDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

    grid.innerHTML = "";

    let names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    names.forEach(name => {
        grid.innerHTML += `<div class="calendar-cell">${name}</div>`;
    });

    for (let i = 0; i < firstDay; i++) {
        grid.innerHTML += "<div></div>";
    }

    for (let day = 1; day <= days; day++) {
        let date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        let hasTask = tasks.some(t => t.date === date);
        let today = date === new Date().toISOString().slice(0, 10);

        grid.innerHTML += `
            <div class="calendar-cell ${hasTask ? "has-task" : ""} ${today ? "today" : ""}"
                 onclick="showCalendarTasks('${date}')">
                ${day}
                ${hasTask ? "•" : ""}
            </div>
        `;
    }
}

function changeMonth(direction) {
    calendarDate.setMonth(calendarDate.getMonth() + direction);
    renderCalendar();
}

function showCalendarTasks(date) {
    let selected = tasks.filter(t => t.date === date);

    document.getElementById("calendarTasks").innerHTML = `
        <h3 style="margin-top:20px">${date}</h3>
        ${
            selected.length
            ? selected.map(t => `<p>${escapeHTML(t.name)} — ${t.time || "No time set"}</p>`).join("")
            : "<p>No tasks for this date.</p>"
        }
    `;
}

function addHabit() {
    let name = document.getElementById("habitName").value.trim();

    if (!name) {
        alert("Enter a habit name!");
        return;
    }

    habits.push({
        id: Date.now(),
        name,
        completed: false
    });

    saveData();

    document.getElementById("habitName").value = "";

    renderHabits();
}

function renderHabits() {
    let container = document.getElementById("habitList");

    container.innerHTML = "";

    if (habits.length === 0) {
        container.innerHTML = "<p>No habits added yet.</p>";
        return;
    }

    habits.forEach(habit => {
        container.innerHTML += `
            <div class="habit-item">
                <span>${escapeHTML(habit.name)}</span>
                <button onclick="completeHabit(${habit.id})">
                    ${habit.completed ? "Completed ✓" : "Mark Done"}
                </button>
                <button onclick="deleteHabit(${habit.id})">Delete</button>
            </div>
        `;
    });
}

function completeHabit(id) {
    let habit = habits.find(h => h.id === id);

    if (habit) {
        habit.completed = !habit.completed;
    }

    saveData();
    renderHabits();
}

function deleteHabit(id) {
    habits = habits.filter(h => h.id !== id);

    saveData();
    renderHabits();
}

function toggleDarkMode() {
    document.body.classList.toggle("dark");

    localStorage.setItem(
        "darkMode",
        document.body.classList.contains("dark") ? "on" : "off"
    );
}

if (localStorage.getItem("darkMode") === "on") {
    document.body.classList.add("dark");
}

// Automatically open the correct screen
if (currentUser) {
    startApp();
} else {
    document.getElementById("loginPage").classList.remove("hidden");
    document.getElementById("mainApp").classList.add("hidden");
}