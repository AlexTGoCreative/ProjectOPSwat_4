import { getAll, getById, add, remove, update } from './utils.js';

function getAllTasks() {
    const tasks = getAll();
    if (!tasks) return { error: 'Could not retrieve tasks' };
    return tasks;
}

function getTask(id) {
    if (isNaN(id)) return { error: 'Invalid id' };
    const task = getById(Number(id));
    if (!task) return { error: 'Task not found' };
    return task;
}

function createTask(title, delays) {
    if (!title || typeof title !== 'string') return { error: 'Invalid or missing title' };
    if (delays === undefined || typeof delays !== 'number' || delays < 0) return { error: 'Invalid or missing delays' };
    const task = add(title, delays);
    if (!task) return { error: 'Could not create task' };
    return task;
}

function deleteTask(id) {
    if (isNaN(id)) return { error: 'Invalid id' };
    const ok = remove(Number(id));
    if (!ok) return { error: 'Task not found' };
    return { success: true };
}

function updateTask(id, fields) {
    if (isNaN(id)) return { error: 'Invalid id' };
    const updated = update(Number(id), fields);
    if (!updated) return { error: 'Task not found or update failed' };
    return updated;
}

export default {
    getAllTasks,
    getTask,
    createTask,
    deleteTask,
    updateTask
};
