import express from 'express';
import cors from 'cors';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const server = app.listen(port, () => {
    console.log(`Simple server running on port ${port}`);
});

// Keep alive
server.on('error', (err) => {
    console.error('Server error:', err);
});
