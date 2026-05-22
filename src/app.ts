import express from 'express';
import cors from 'cors';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Learners Backend' });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

export default app;
