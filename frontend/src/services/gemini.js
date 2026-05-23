// Gemini API Client Service for PrepAI

import { mockDb } from './mockDb';

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

async function callGemini(prompt, systemInstruction = "") {
  const apiKey = mockDb.getApiKey();
  
  if (!apiKey) {
    throw new Error("No API Key found. Using mock fallback mode.");
  }

  const payload = {
    contents: [{ parts: [{ text: prompt }] }]
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "Failed to communicate with Gemini API");
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated";
}

// 1. Resume Analyzer
export async function analyzeResumeWithGemini(resumeText) {
  try {
    const prompt = `Analyze this resume and provide feedback in JSON format.
Your output must be a single parseable JSON object with no markdown syntax. Do not wrap in \`\`\`json.
JSON Schema:
{
  "atsScore": number (between 50 and 100),
  "skills": ["skill1", "skill2", ...],
  "missingKeywords": ["missing1", "missing2", ...],
  "suggestions": ["improvement1", "improvement2", ...],
  "projects": ["suggestedProject1", "suggestedProject2", ...]
}
Resume Text:
${resumeText}`;

    const jsonText = await callGemini(prompt, "You are a professional resume writer and ATS specialist. Return only valid raw JSON.");
    // Clean JSON text (sometimes LLM wraps it in markdown despite instruction)
    const cleaned = jsonText.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.warn("Gemini Resume Analysis failed or key missing. Using simulated local NLP.", err);
    // Simulating resume parsing using regex keywords
    const lowercaseText = resumeText.toLowerCase();
    const skillsList = ["javascript", "react", "node", "express", "mongodb", "python", "java", "html", "css", "sql", "c++", "django", "git", "docker"];
    const foundSkills = skillsList.filter(skill => lowercaseText.includes(skill));
    
    // Capitalize found skills
    const extractedSkills = foundSkills.map(s => s === "css" || s === "sql" || s === "html" ? s.toUpperCase() : s.charAt(0).toUpperCase() + s.slice(1));
    const missingKeywords = skillsList
      .filter(skill => !lowercaseText.includes(skill))
      .slice(0, 4)
      .map(s => s.toUpperCase());

    const atsScore = Math.min(50 + (extractedSkills.length * 7) + Math.floor(Math.random() * 10), 98);
    
    return {
      atsScore,
      skills: extractedSkills.length > 0 ? extractedSkills : ["HTML", "CSS", "General Skills"],
      missingKeywords,
      suggestions: [
        "Include more action verbs at the start of your experience descriptions.",
        "Add measurable accomplishments, e.g., 'reduced render time by 20%' or 'increased clicks by 12%'.",
        "Introduce modern deployment technologies (Docker, AWS) to enhance resume value."
      ],
      projects: [
        `Build a secure Full-Stack application containing state-management tools and modern API endpoints using ${missingKeywords[0] || 'Docker'}.`,
        `Optimize query and database storage configurations utilizing ${missingKeywords[1] || 'MongoDB'} and draft benchmark reports.`
      ]
    };
  }
}

// 2. AI Mock Interview Evaluator
export async function evaluateInterviewWithGemini(interviewType, history) {
  // Extract filler words in client
  let fillerCount = 0;
  let wordCount = 0;
  
  history.forEach(h => {
    if (h.sender === "user") {
      const words = h.text.toLowerCase().split(/\s+/);
      wordCount += words.length;
      words.forEach(w => {
        if (["um", "uh", "like", "actually", "basically", "so"].includes(w.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,""))) {
          fillerCount++;
        }
      });
    }
  });

  const durationSec = history.length * 15; // mock time duration
  const wpm = wordCount > 0 ? Math.round(wordCount / (durationSec / 60)) : 110;

  try {
    const chatHistory = history.map(h => `${h.sender === 'ai' ? 'Interviewer' : 'Candidate'}: ${h.text}`).join("\n");
    const prompt = `Analyze this mock interview transcript for the role: ${interviewType}.
Your response must be a single parseable JSON object with no markdown syntax. Do not wrap in \`\`\`json.
JSON Schema:
{
  "score": number (between 40 and 100),
  "feedback": "Detailed overall structural feedback on subjects, pacing, and answers.",
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "modelAnswers": [
    {
      "question": "Question text from transcript",
      "modelAnswer": "How a high-level candidate should answer this question"
    }
  ]
}
Transcript:
${chatHistory}`;

    const jsonText = await callGemini(prompt, "You are a senior tech recruiter and communication coach. Analyze answers critically. Return only valid raw JSON.");
    const cleaned = jsonText.replace(/```json/g, "").replace(/```/g, "").trim();
    const result = JSON.parse(cleaned);
    
    return {
      score: result.score || 75,
      fluency: Math.max(95 - (fillerCount * 3), 45),
      wpm,
      fillerCount,
      feedback: result.feedback || "Good job! Make sure to speak clearly and expand on your database optimization details.",
      strengths: result.strengths || ["Maintained logical flow", "Demonstrated basic concept awareness"],
      improvements: result.improvements || ["Needs cleaner code explanations", "Reduce usage of filler words"],
      modelAnswers: result.modelAnswers || []
    };
  } catch (err) {
    console.warn("Gemini interview grading failed. Using simulated engine.", err);
    // Local fallback analysis
    const isGood = wordCount > 80;
    const score = isGood ? Math.min(80 + Math.floor(Math.random() * 15), 98) : 60 + Math.floor(Math.random() * 15);
    
    return {
      score,
      fluency: Math.max(92 - (fillerCount * 4), 50),
      wpm,
      fillerCount,
      feedback: "You handled the questions with a good baseline of structure. However, there is room to improve in the technical detailing of your projects and avoiding filler pauses.",
      strengths: [
        "Structured answers using chronological background.",
        "Demonstrated solid fundamental skills relevant to the role."
      ],
      improvements: [
        `Reduce use of filler words. You used ${fillerCount} filler phrases in this dialogue.`,
        "Try using the STAR method (Situation, Task, Action, Result) for behavioral questions."
      ],
      modelAnswers: history
        .filter(h => h.sender === 'ai')
        .map(h => ({
          question: h.text,
          modelAnswer: `For '${h.text}', a strong candidate would state: 'In my experience, I tackle this by starting with the core system requirements, defining standard APIs, and executing structured development cycles...'`
        }))
    };
  }
}

// 3. Coding Hints
export async function getCodeHintWithGemini(questionTitle, problemDescription, userCode) {
  try {
    const prompt = `Review this coding problem and the user's current code. Give a short, helpful hint (max 3 sentences) to guide the developer. Do not give the complete code solution!
Problem: ${questionTitle}
Description: ${problemDescription}
User's Code:
${userCode}`;

    return await callGemini(prompt, "You are a helpful software engineering mentor. Provide hints, not complete solutions.");
  } catch (err) {
    // Local fallback hint
    if (questionTitle.includes("Two Sum")) {
      return "Hint: Think about using a Hash Map to store numbers you have already visited and their indices. That way, you can look up (target - current_number) in O(1) time!";
    }
    return "Hint: Think about a stack data structure to track brackets/elements sequentially, or check for boundary/empty list cases first.";
  }
}

// 4. Career Guidance Chatbot
export async function getCareerGuidanceWithGemini(userProfile, chatHistory) {
  try {
    const formattedHistory = chatHistory.map(h => `${h.role === 'user' ? 'Student' : 'Advisor'}: ${h.text}`).join("\n");
    const prompt = `You are a Placement Advisor guiding a student.
Student Profile:
Name: ${userProfile.name}
Interests/Target Role: ${userProfile.role}
Skills: ${userProfile.skills.join(", ")}

Chat History:
${formattedHistory}

Give a structured, helpful, encouraging reply suggesting steps, certifications, or project directions to help them succeed. Keep it under 150 words.`;

    return await callGemini(prompt, "You are a supportive university career guidance counselor.");
  } catch (err) {
    // Local fallback replies based on target role
    const lastMsg = chatHistory[chatHistory.length - 1]?.text?.toLowerCase() || "";
    if (lastMsg.includes("resume") || lastMsg.includes("skills")) {
      return `To improve your prospects as a ${userProfile.role}, I highly suggest learning cloud basics (AWS/Docker) and developing 2 full-scale GitHub projects. Let's make sure these are listed clearly on your resume!`;
    }
    if (lastMsg.includes("interview") || lastMsg.includes("mock")) {
      return "Doing daily mock interviews is the best strategy! Target Wipro or TCS specific patterns in our Mock Interview section, and use voice-recognition to boost your verbal fluency.";
    }
    return `Hello ${userProfile.name}! As a target ${userProfile.role}, I recommend focusing on Data Structures & Algorithms (specifically Trees & Dynamic Programming) and building a responsive web portal to showcase your skills. What area do you feel most hesitant about?`;
  }
}
