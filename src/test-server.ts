import express from 'express';
import cors from 'cors';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.post('/api/test', (req, res) => {
    console.log('Received test request:', req.body);
    res.json({ message: 'Server is working!', received: req.body });
});

const server = app.listen(port, () => {
    console.log(`✅ Simple test server running on port ${port}`);
    console.log(`Try: http://localhost:${port}/api/health`);
});

// Keep the process alive
process.on('SIGTERM', () => {
    console.log('SIGTERM received, closing server...');
    server.close();
});

process.on('SIGINT', () => {
    console.log('SIGINT received, closing server...');
    server.close();
});

console.log('Server setup complete, process should stay alive...');
