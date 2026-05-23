# PrepAI - AI-Powered Interview Preparation & Placement Platform

PrepAI is a futuristic, highly interactive, and beautiful placement training suite designed to help students elevate their placement readiness across Technical Interviews, HR Rounds, Aptitude, Coding Rounds, Resume structures, and Career Guidance.

## Core Features
1. **Interactive Analytics Dashboard**: Beautiful custom SVG progress timelines, circular gauge trackers, and 5-point radar maps highlighting student aptitude and coding metrics.
2. **AI Mock Interview Arena**: Real-time webcam overlay with virtual facial scan tracking. Features Speech-to-Text (STT) mic inputs and Voice Text-to-Speech (TTS) readouts. Grades speech velocity (WPM), counts verbal pauses ("um", "uh", "like"), and compiles structural AI reviews.
3. **Resume ATS Analyzer**: Scans resume texts to compute alignment scoring, extracts skillset keys, detects missing target phrases, and suggests corrective projects.
4. **Placement Aptitude MCQs**: Timed subject exams (Logic, Quant, Verbal, Coding) with instant evaluations and math/logic explanations.
5. **DSA Code Playground**: A side-by-side IDE panel featuring Javascript compilations in the browser, custom test case summaries, code boilerplate presets, and step-by-step AI coaching hints.
6. **Career Guidance Bot**: Personalized mentorship chatting tailored to student goals, proposing roadmap steps and certifications.

---

## Folder Architecture
```
ai-interview-platform/
├── frontend/                     # React Vite Application
│   ├── public/
│   ├── src/
│   │   ├── components/           # Header, WebcamMock, CodeEditor, SVG Charts
│   │   ├── pages/                # Dashboard, MockInterview, Resume, Aptitude, Coding, Career, Login
│   │   ├── services/             # speech.js (STT/TTS), mockDb.js (localStorage DB), gemini.js (Gemini SDK fetch)
│   │   ├── App.jsx               # Navigation flow manager
│   │   ├── index.css             # Unified cyberpunk/glassmorphic stylesheet
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── backend/                      # Node.js + Express API
    ├── server.js                 # API server routers and Mongoose model schema guides
    └── package.json
```

---

## Installation & Running Guide

### 1. Run the Frontend (React Vite App)
From the frontend directory:
```bash
cd frontend
npm install
npm run dev
```
The application will launch on: [http://localhost:3000](http://localhost:3000)

### 2. Run the Express Backend Server
From the backend directory:
```bash
cd backend
npm install
npm start
```
The server API endpoints will load on: [http://localhost:5000](http://localhost:5000)

---

## ⚡ Gemini API Key Setup
PrepAI features a **Double-Mode execution layout**:
- **Simulated Offline Fallback (Default)**: If no API key is specified, the application uses local pattern matching and mock generators. All modules are 100% active, allowing testing immediately without billing setups!
- **Live Google Gemini API**: To activate live Gemini analysis:
  1. Click the **Gear (⚙️)** settings icon in the top right header.
  2. Input your **Google Gemini API Key** and save.
  3. The platform will automatically perform live HTTP fetch requests to evaluate mock interviews, grade resumes, and issue coding hints!
