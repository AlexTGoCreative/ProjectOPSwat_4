import controller from './controller.js';

function send(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
}

export async function handleRequest(req, res) {
    if (req.method === 'GET' && req.url === '/tasks') {
        send(res, 200, controller.getAllTasks());
        return;
    }

    if (req.method === 'POST' && req.url === '/tasks') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const { title, delays } = JSON.parse(body);
                if (!title || delays === undefined) return send(res, 400, { error: 'Missing title or delays' });
                const task = controller.createTask(title, delays);
                send(res, 201, task);
            } catch {
                send(res, 400, { error: 'Invalid JSON' });
            }
        });
        return;
    }

    if (req.method === 'DELETE' && req.url.startsWith('/tasks/')) {
        const id = req.url.split('/')[2];
        const ok = controller.deleteTask(id);
        send(res, ok ? 200 : 404, ok ? { success: true } : { error: 'Not found' });
        return;
    }

    if (req.method === 'PATCH' && req.url.startsWith('/tasks/')) {
        const id = req.url.split('/')[2];
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const fields = JSON.parse(body);
                const updated = controller.updateTask(id, fields);
                if (!updated) return send(res, 404, { error: 'Not found' });
                send(res, 200, updated);
            } catch {
                send(res, 400, { error: 'Invalid JSON' });
            }
        });
        return;
    }
    if (req.method === 'GET' && req.url.startsWith('/tasks/')) {
        const id = req.url.split('/')[2];
        // Check if it's a delay status request
        if (req.url.includes('/delay-status')) {
            const actualId = req.url.split('/')[2];
            const status = controller.getTaskDelayStatus(actualId);
            if (!status) return send(res, 404, { error: 'Not found' });
            send(res, 200, status);
            return;
        }
        
        const task = controller.getTask(id);
        if (!task) return send(res, 404, { error: 'Not found' });
        send(res, 200, task);
        return;
    }


    send(res, 404, { error: 'Not found' });
}
