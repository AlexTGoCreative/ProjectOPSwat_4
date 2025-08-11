import fs from 'fs';
import Task from './model.js';

const DATA_FILE = 'tasks.txt';
const LOG_FILE = 'log.txt';

function logMessage(message) {
    try {
        const timestamp = new Date().toISOString();
        fs.appendFileSync(LOG_FILE, `[${timestamp}] ${message}\n`);
    } catch (e) {
        console.error('Logging failed:', e);
    }
}

function loadTasks() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const data = fs.readFileSync(DATA_FILE, 'utf8');
            const arr = data ? JSON.parse(data) : [];
            return arr.map(t => new Task(t.id, t.title, t.done, t.delays, t.timestamp));
        }
    } catch (e) {
        logMessage(`Error loading tasks: ${e.message}`);
    }
    return [];
}

function saveTasks(tasks) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(tasks));
    } catch (e) {
        logMessage(`Error saving tasks: ${e.message}`);
    }
}

const scheduledTimeouts = new Map();

function scheduleTaskAutoComplete(task) {
    try {
        if (task.done || task.delays === null || task.delays <= 0) {

            if (scheduledTimeouts.has(task.id)) {
                clearTimeout(scheduledTimeouts.get(task.id));
                scheduledTimeouts.delete(task.id);
            }
            return;
        }
        
        if (scheduledTimeouts.has(task.id)) {
            clearTimeout(scheduledTimeouts.get(task.id));
        }
        
        const timeout = setTimeout(() => {
            try {
                task.done = true;
                scheduledTimeouts.delete(task.id); // Clean up the timeout reference
                saveTasks(tasks);
                logMessage(`Task auto-completed: id=${task.id}, title="${task.title}"`);
            } catch (e) {
                logMessage(`Error in auto-complete timeout: ${e.message}`);
            }
        }, task.delays * 1000);
        
        scheduledTimeouts.set(task.id, timeout);
        logMessage(`Task scheduled for auto-completion: id=${task.id}, title="${task.title}", delays=${task.delays}s`);
    } catch (e) {
        logMessage(`Error scheduling auto-complete: ${e.message}`);
    }
}

function updateTaskDelay(task) {
    try {
        if (task.timestamp && task.delays !== null && !task.done) {
            const now = Date.now();
            const elapsed = Math.floor((now - task.timestamp) / 1000);
            const remaining = task.delays - elapsed;
            if (remaining <= 0) {
                task.delays = 0;
                task.done = true;
                saveTasks(tasks);
            } else {
                task.delays = remaining;
            }
        }
    } catch (e) {
        logMessage(`Error updating task delay: ${e.message}`);
    }
}

let tasks = loadTasks();
let nextId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;

tasks.forEach(scheduleTaskAutoComplete);

export function getAll() {
    try {
        tasks.forEach(updateTaskDelay);
        return tasks;
    } catch (e) {
        logMessage(`Error in getAll: ${e.message}`);
        return [];
    }
}

export function getById(id) {
    try {
        const task = tasks.find(t => t.id === id);
        if (task) updateTaskDelay(task);
        return task;
    } catch (e) {
        logMessage(`Error in getById: ${e.message}`);
        return null;
    }
}

export function add(title, delays) {
    try {
        const timestamp = Date.now();
        const task = new Task(nextId++, title, false, delays, timestamp);
        //verify parameters
        if (typeof title !== 'string' || typeof delays !== 'number') {
            logMessage(`Invalid task parameters: title="${title}", delays="${delays}"`);
            return null;
        }
        if (delays < 0) {
            logMessage(`Invalid task parameters: delays="${delays}"`);
            return null;
        }
        tasks.push(task);
        saveTasks(tasks);
        logMessage(`Task created: id=${task.id}, title="${task.title}", delays=${task.delays}s`);
        scheduleTaskAutoComplete(task);
        return task;
    } catch (e) {
        logMessage(`Error adding task: ${e.message}`);
        return null;
    }
}

export function remove(id) {
    try {
        const idx = tasks.findIndex(t => t.id === id);
        if (idx !== -1) {
            // Clear any scheduled timeout when removing the task
            if (scheduledTimeouts.has(id)) {
                clearTimeout(scheduledTimeouts.get(id));
                scheduledTimeouts.delete(id);
            }
            tasks.splice(idx, 1);
            saveTasks(tasks);
            logMessage(`Task removed: id=${id}`);
            return true;
        }
        return false;
    } catch (e) {
        logMessage(`Error removing task: ${e.message}`);
        return false;
    }
}

export function markComplete(id) {
    try {
        const task = getById(id);
        if (task) {
            task.done = true;
            // Clear any scheduled timeout when manually marking as complete
            if (scheduledTimeouts.has(task.id)) {
                clearTimeout(scheduledTimeouts.get(task.id));
                scheduledTimeouts.delete(task.id);
            }
            saveTasks(tasks);
            logMessage(`Task manually marked complete: id=${id}`);
            return true;
        }
        return false;
    } catch (e) {
        logMessage(`Error marking task complete: ${e.message}`);
        return false;
    }
}

export function update(id, fields) {
    const task = getById(id);
    if (!task) return null;
    if (fields.title !== undefined) task.title = fields.title;
    if (fields.done !== undefined) task.done = fields.done;
    if (fields.delays !== undefined) {
        task.delays = fields.delays;
        task.timestamp = Date.now(); // Reset timestamp when delays change
        if (task.done) {
            task.done = false; // Reset done status when delays change
        }
        scheduleTaskAutoComplete(task); // Reschedule auto-completion
    }
    saveTasks(tasks);
    return task;
}
