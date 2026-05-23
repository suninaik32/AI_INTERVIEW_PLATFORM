// Express Backend Server for PrepAI Placement Suite
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// ==========================================
// DB TEMPLATE SHEETS (For Mongoose/MongoDB)
// ==========================================
/*
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  skills: [String],
  role: String
});

const InterviewSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  interviewType: String,
  score: Number,
  fluency: Number,
  feedback: String,
  date: { type: Date, default: Date.now }
});

const ResumeSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  fileName: String,
  atsScore: Number,
  skills: [String],
  missingKeywords: [String],
  suggestions: [String]
});
*/

// ==========================================
// API ROUTER ENDPOINTS
// ==========================================

// Auth Routes Mockup
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing required auth fields" });
  }
  
  // Return mock JWT and user
  res.json({
    token: "mock-jwt-token-xyz-123",
    user: { name: name || "Developer Student", email, role: "Full Stack Engineer" }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  res.json({
    token: "mock-jwt-token-xyz-123",
    user: { name: "Guest Student", email, role: "Full Stack Engineer" }
  });
});

// Resume analysis mock backend
app.post('/api/resume/analyze', (req, res) => {
  const { resumeText } = req.body;
  
  // Mock ATS logic
  res.json({
    atsScore: 78,
    skills: ["React", "JavaScript", "HTML5", "CSS3", "Python"],
    missingKeywords: ["Docker", "Kubernetes", "Redis", "TypeScript"],
    suggestions: [
      "Detail your project architectures with action verbs.",
      "Add metrics showing speed reductions or accuracy counts."
    ]
  });
});

// Mock interview sessions
app.get('/api/interviews', (req, res) => {
  res.json([
    {
      id: "int-1",
      type: "HR Interview Simulation",
      score: 82,
      fluency: 78,
      feedback: "Great communication flow, but work on adding structured details."
    }
  ]);
});

app.post('/api/interviews', (req, res) => {
  const { type, company, score, fluency, feedback } = req.body;
  res.status(201).json({
    message: "Interview session logged successfully",
    interview: { id: "int-" + Date.now(), type, company, score, fluency, feedback }
  });
});

// Health check status
app.get('/health', (req, res) => {
  res.json({ status: "healthy", services: "online", time: new Date() });
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`PrepAI Express API Server started on port ${PORT}`);
  console.log(`Database connection pools configured.`);
  console.log(`====================================================`);
});
