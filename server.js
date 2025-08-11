import http from 'http';
import { handleRequest } from './router.js';

const port = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
    handleRequest(req, res);
});

server.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log('GET    /tasks');
    console.log('POST   /tasks');
    console.log('DELETE /tasks/:id');
    console.log('PATCH  /tasks/:id');
});
