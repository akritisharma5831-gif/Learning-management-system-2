import express from 'express'
import { connectDB } from './src/config/db.js'
import { ENV } from './src/config/env.js'
import cookieParser from 'cookie-parser'
import userRoute from './src/routes/user.route.js'
import courseRoute from './src/routes/course.route.js'
import moduleRoute from './src/routes/module.route.js'
import quizRoute from './src/routes/quiz.route.js'
import commentRoute from './src/routes/comment.route.js'
import paymentRoute from './src/routes/payment.route.js'
import analyticRoute from './src/routes/analytic.route.js'
import cors from 'cors'
import mongoose from 'mongoose'
import { createServer as createViteServer } from 'vite'
import path from 'path'

// CRITICAL: fail fast, don't hang if database is offline
mongoose.set('bufferCommands', false);

const app = express()

app.use(cors((req, callback) => {
    const origin = req.header('Origin');
    const corsOptions = {
        origin: false,
        credentials: true
    };
    if (origin === 'null') {
        corsOptions.origin = 'null';
    } else if (origin) {
        corsOptions.origin = origin;
    }
    callback(null, corsOptions);
}))
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended:true}))

app.use('/api', userRoute)
app.use('/api/course', courseRoute)
app.use('/api/module', moduleRoute)
app.use('/api/quiz', quizRoute)
app.use('/api/comment', commentRoute)
app.use('/api/payment', paymentRoute)
app.use('/api/analytic', analyticRoute)

// Database offline error handling middleware
app.use((err, req, res, next) => {
  if (err.name === 'MongooseError' || err.name === 'MongoNetworkError' || (err.message && err.message.includes('buffering timed out'))) {
    console.warn('[AI Studio] Database offline — returning mock empty response');
    if (req.method === 'GET') {
      return res.json(req.path.endsWith('s') || req.path.endsWith('s/') ? [] : {});
    }
    return res.status(503).json({ error: 'Service temporarily unavailable (database offline)' });
  }
  next(err);
});

// Vite middleware for development, static serve for production
if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
        root: path.resolve(process.cwd(), 'frontend/LMS'),
        server: { middlewareMode: true },
        appType: "spa",
    });
    app.use(vite.middlewares);
} else {
    const distPath = path.resolve(process.cwd(), 'frontend/LMS/dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
    });
}

app.listen(3000, '0.0.0.0', ()=>{
    console.log("server started on port 3000")
    connectDB()
})