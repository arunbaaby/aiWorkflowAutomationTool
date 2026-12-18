import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import workflowRouter from './routes/workflow.routes.js';
import catalogRouter from './routes/catalog.routes.js';
import authRouter from './routes/auth.routes.js';

const app = express();
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/workflows', workflowRouter);
app.use('/api', catalogRouter);

app.listen(3001, () => {
  console.log('Server running on port 3001');
});
