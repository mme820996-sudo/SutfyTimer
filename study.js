
// Connects JavaScript to HTML
const timerShow = document.getElementById("timerDisplay");
const currentlyStudying = document.getElementById("currentSubject");
const subjectStatus = document.getElementById("subjectStatus");
const sessionTime = document.getElementById("sessionMinutes");
const sessionMax = document.getElementById("sessionTotal");
const progressFill = document.getElementById("progressFill");
const remainingTime = document.getElementById("remainingLabel");
const subjectOrganize = document.getElementById("subjectRows");
const spreadWarning = document.getElementById("spreadWarning");
const goalList = document.getElementById("goalsList");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const goalInput = document.getElementById("goalInput");
const saveGoalBtn = document.getElementById("saveGoalBtn");
const addGoalBtn = document.getElementById("addGoalBtn");

// Stores subjects and goals
let subjects = [
    { id: 1, name: "Calculus", priority: "high", minutes: 30, done: false },
    { id: 2, name: "Physics", priority: "medium", minutes: 20, done: false },
    { id: 3, name: "Computer Science", priority: "low", minutes: 10, done: false }
];

let Goals = [
    { id: 1, text: "Finish Calculus Review", done: false },
    { id: 2, text: "Complete Physics Homework", done: false },
    { id: 3, text: "Study for CS Exam", done: false }
];

let totalTime = 3600;
let timeLeft = 3600;
let passedTime = 0;
let timerInterval = null;
let going = false;
let draggedgoalName = null;

// Timer functions
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secondsLeft = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secondsLeft).padStart(2, "0")}`;
}

// Sorts and organizes subjects
function getSubjects() {
    const priorityOrder = {
        high: 1,
        medium: 2,
        low: 3
    };

    return [...subjects].sort((a, b) => {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}

function getSpreadSeconds() {
    return subjects.reduce((total, subject) => {
        return total + Number(subject.minutes) * 60;
    }, 0);
}

function getCurrentSubject() {
    return getSubjects().find(subject => !subject.done) || null;
}

// Displays and updates subjects
function renderSubjects() {
    subjectOrganize.innerHTML = "";

    getSubjects().forEach(subject => {
        const subjectRow = document.createElement("div");
        subjectRow.className = "subject-row";

        subjectRow.innerHTML = `
            <input type="checkbox" class="subject-check" data-id="${subject.id}" ${subject.done ? "checked" : ""}>
            <input type="text" class="subject-name" data-id="${subject.id}" value="${escapeHtml(subject.name)}">
            <select class="subject-priority" data-id="${subject.id}">
                <option value="high" ${subject.priority === "high" ? "selected" : ""}>High</option>
                <option value="medium" ${subject.priority === "medium" ? "selected" : ""}>Medium</option>
                <option value="low" ${subject.priority === "low" ? "selected" : ""}>Low</option>
            </select>
            <input type="number" class="subject-minutes" data-id="${subject.id}" min="1" value="${subject.minutes}">
            <button class="delete-subject" data-id="${subject.id}">×</button>
        `;

        subjectOrganize.appendChild(subjectRow);
    });
}

function updatePlanner() {
    const spreadSeconds = getSpreadSeconds();

    sessionTime.textContent = Math.floor(spreadSeconds / 60);
    sessionMax.textContent = Math.floor(totalTime / 60);

    if (spreadSeconds > totalTime) {
        spreadWarning.textContent = "Your allocated study time is greater than your available time.";
    } else {
        spreadWarning.textContent = "";
    }

    const currentSubject = getCurrentSubject();

    currentlyStudying.textContent = currentSubject ? currentSubject.name : "All subjects completed";

    const completedSubjects = subjects.filter(subject => subject.done).length;
    subjectStatus.textContent = `${completedSubjects}/${subjects.length} completed`;

    remainingTime.textContent = formatTime(timeLeft);

    renderSubjects();
}

// Updates the timer display
function updateTimer() {
    timerShow.textContent = formatTime(timeLeft);

    const progress = totalTime > 0
        ? (passedTime / totalTime) * 100
        : 0;

    progressFill.style.width = `${Math.min(progress, 100)}%`;

    remainingTime.textContent = formatTime(timeLeft);

    const currentSubject = getCurrentSubject();
    currentlyStudying.textContent = currentSubject ? currentSubject.name : "All subjects completed";
}

function startTimer() {
    if (going || timeLeft <= 0) return;

    going = true;

    timerInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            passedTime++;
            updateTimer();
        } else {
            pauseTimer();
        }
    }, 1000);
}

function pauseTimer() {
    going = false;
    clearInterval(timerInterval);
    timerInterval = null;
}

function resetTimer() {
    pauseTimer();

    timeLeft = totalTime;
    passedTime = 0;

    updateTimer();
}

// Displays and manages goals
function renderGoals() {
    goalList.innerHTML = "";

    Goals.forEach(goal => {
        const goalItem = document.createElement("div");
        goalItem.className = "goal-item";
        goalItem.draggable = true;
        goalItem.dataset.goalId = goal.id;

        goalItem.innerHTML = `
            <input type="checkbox" class="goal-check" data-id="${goal.id}" ${goal.done ? "checked" : ""}>
            <span class="${goal.done ? "completed" : ""}">${escapeHtml(goal.text)}</span>
            <button class="delete-goal" data-id="${goal.id}">×</button>
        `;

        goalItem.addEventListener("dragstart", () => {
            draggedgoalName = goal.id;
            goalItem.classList.add("dragging");
        });

        goalItem.addEventListener("dragend", () => {
            draggedgoalName = null;
            goalItem.classList.remove("dragging");

            document.querySelectorAll(".goal-item").forEach(item => {
                item.classList.remove("drag-over");
            });
        });

        goalItem.addEventListener("dragover", event => {
            event.preventDefault();
            goalItem.classList.add("drag-over");
        });

        goalItem.addEventListener("dragleave", () => {
            goalItem.classList.remove("drag-over");
        });

        goalItem.addEventListener("drop", event => {
            event.preventDefault();
            goalItem.classList.remove("drag-over");

            if (draggedgoalName === null || draggedgoalName === goal.id) return;

            const draggedIndex = Goals.findIndex(item => item.id === draggedgoalName);
            const targetIndex = Goals.findIndex(item => item.id === goal.id);

            const movedGoal = Goals.splice(draggedIndex, 1)[0];
            Goals.splice(targetIndex, 0, movedGoal);

            renderGoals();
        });

        goalList.appendChild(goalItem);
    });
}

function addGoal() {
    const goalText = goalInput.value.trim();

    if (goalText === "") return;

    Goals.push({
        id: Date.now(),
        text: goalText,
        done: false
    });

    goalInput.value = "";
    renderGoals();
}

// Makes entered text safe to display
function escapeHtml(text) {
    const element = document.createElement("div");
    element.textContent = text;
    return element.innerHTML;
}

// Handles button clicks and user input
startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);

addGoalBtn.addEventListener("click", addGoal);
saveGoalBtn.addEventListener("click", addGoal);

subjectOrganize.addEventListener("change", event => {
    const id = Number(event.target.dataset.id);
    const subject = subjects.find(item => item.id === id);

    if (!subject) return;

    if (event.target.classList.contains("subject-check")) {
        subject.done = event.target.checked;
    }

    if (event.target.classList.contains("subject-priority")) {
        subject.priority = event.target.value;
    }

    if (event.target.classList.contains("subject-minutes")) {
        subject.minutes = Math.max(1, Number(event.target.value));
    }

    updatePlanner();
});

subjectOrganize.addEventListener("input", event => {
    if (!event.target.classList.contains("subject-name")) return;

    const id = Number(event.target.dataset.id);
    const subject = subjects.find(item => item.id === id);

    if (subject) {
        subject.name = event.target.value;
        updateTimer();
    }
});

subjectOrganize.addEventListener("click", event => {
    if (!event.target.classList.contains("delete-subject")) return;

    const id = Number(event.target.dataset.id);
    subjects = subjects.filter(subject => subject.id !== id);

    updatePlanner();
});

goalList.addEventListener("change", event => {
    if (!event.target.classList.contains("goal-check")) return;

    const id = Number(event.target.dataset.id);
    const goal = Goals.find(item => item.id === id);

    if (goal) {
        goal.done = event.target.checked;
        renderGoals();
    }
});

goalList.addEventListener("click", event => {
    if (!event.target.classList.contains("delete-goal")) return;

    const id = Number(event.target.dataset.id);
    Goals = Goals.filter(goal => goal.id !== id);

    renderGoals();
});

// Loads the planner when the page opens
renderSubjects();
renderGoals();
updatePlanner();
updateTimer();
