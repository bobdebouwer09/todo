import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "JOUW_API_KEY",
    authDomain: "JOUW_PROJECT.firebaseapp.com",
    projectId: "JOUW_PROJECT_ID",
    storageBucket: "JOUW_PROJECT.appspot.com",
    messagingSenderId: "JOUW_SENDER_ID",
    appId: "JOUW_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const username = localStorage.getItem('todo_username');

if (!username) {
    window.location.href = 'index.html';
} else {
    document.getElementById('welcomeMessage').textContent = `Lijst van ${username}`;
    listenToTasks();
}

document.getElementById('logoutBtn').addEventListener('click', function() {
    localStorage.removeItem('todo_username');
    window.location.href = 'index.html';
});

document.getElementById('addBtn').addEventListener('click', addTask);
document.getElementById('taskInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') { addTask(); }
});

let currentTasks = [];

function addTask() {
    const input = document.getElementById('taskInput');
    const taskText = input.value.trim();

    if (taskText === "") {
        alert("Typ eerst een taak!");
        return;
    }

    currentTasks.push({ text: taskText, completed: false });
    saveTasksToFirebase();
    input.value = "";
}

async function saveTasksToFirebase() {
    await setDoc(doc(db, "tasks", username), { todoList: currentTasks });
}

function listenToTasks() {
    onSnapshot(doc(db, "tasks", username), (docSnap) => {
        const ul = document.getElementById('taskList');
        ul.innerHTML = "";
        
        if (docSnap.exists()) {
            currentTasks = docSnap.data().todoList || [];
            
            currentTasks.forEach((task, index) => {
                const li = document.createElement('li');
                li.textContent = task.text;
                
                if (task.completed) { li.classList.add('completed'); }
                
                li.addEventListener('click', () => {
                    currentTasks[index].completed = !currentTasks[index].completed;
                    saveTasksToFirebase();
                });
                
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'X';
                deleteBtn.className = 'delete-btn';
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    currentTasks.splice(index, 1);
                    saveTasksToFirebase();
                });
                
                li.appendChild(deleteBtn);
                ul.appendChild(li);
            });
        }
    });
}