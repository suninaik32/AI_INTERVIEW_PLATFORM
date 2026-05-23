// LocalStorage based mock Database for PrepAI

const APTITUDE_QUESTIONS = [
  {
    id: 1,
    category: "quantitative",
    question: "A train running at the speed of 60 km/hr crosses a pole in 9 seconds. What is the length of the train?",
    options: ["120 metres", "180 metres", "324 metres", "150 metres"],
    correct: 3, // index of "150 metres"
    explanation: "Speed = 60 * (5/18) m/sec = 50/3 m/sec.\nLength of the train = (Speed * Time) = (50/3 * 9) = 150 metres."
  },
  {
    id: 2,
    category: "quantitative",
    question: "The average of 20 numbers is zero. Of them, at the most, how many may be greater than zero?",
    options: ["0", "1", "10", "19"],
    correct: 3, // 19
    explanation: "Average of 20 numbers = 0. Therefore, sum of 20 numbers = 0.\nTo make the sum 0, we can have at most 19 positive numbers, and the 20th number can be a large negative number equal to the sum of the other 19 numbers."
  },
  {
    id: 3,
    category: "logical",
    question: "Find the missing number in the series: 3, 5, 9, 17, 33, ...",
    options: ["55", "65", "49", "60"],
    correct: 1, // 65
    explanation: "The pattern is: each number is obtained by doubling the previous and subtracting 1. (3*2-1=5, 5*2-1=9, etc.) or adding powers of 2 (+2, +4, +8, +16, +32). Next is 33 + 32 = 65."
  },
  {
    id: 4,
    category: "logical",
    question: "If in a certain language, MADRAS is coded as NBESBT, how is BOMBAY coded in that code?",
    options: ["CPNCBX", "CPNCBZ", "CPOCBZ", "CQOCBZ"],
    correct: 1, // CPNCBZ
    explanation: "Each letter in MADRAS is shifted by one place forward (+1) to form the code. B(+1)=C, O(+1)=P, M(+1)=N, B(+1)=C, A(+1)=B, Y(+1)=Z. Thus, CPNCBZ."
  },
  {
    id: 5,
    category: "verbal",
    question: "Choose the synonym for 'ABANDON':",
    options: ["Keep", "Forsake", "Adopt", "Cherish"],
    correct: 1, // Forsake
    explanation: "Abandon means to leave completely or desert. Forsake means the exact same thing."
  },
  {
    id: 6,
    category: "verbal",
    question: "Fill in the blank: The boss was so angry that he ________ the meeting.",
    options: ["called off", "called out", "called for", "called in"],
    correct: 0, // called off
    explanation: "'Called off' is a phrasal verb meaning to cancel something, which fits the angry response."
  },
  {
    id: 7,
    category: "coding",
    question: "What is the time complexity of searching in a Balanced Binary Search Tree (like AVL tree)?",
    options: ["O(N)", "O(1)", "O(log N)", "O(N log N)"],
    correct: 2, // O(log N)
    explanation: "In a balanced BST, the height is logarithmic in terms of nodes. Since we divide search space by half at each level, lookup is O(log N)."
  },
  {
    id: 8,
    category: "coding",
    question: "Which data structure works on LIFO (Last In First Out) principle?",
    options: ["Queue", "Stack", "Heap", "Linked List"],
    correct: 1, // Stack
    explanation: "A Stack adds elements at the top and removes them from the top (LIFO). Queue is FIFO (First In First Out)."
  }
];

const CODING_QUESTIONS = [
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.",
    boilerplates: {
      javascript: `function twoSum(nums, target) {\n  // Write your code here\n  \n}`,
      python: `def two_sum(nums, target):\n    # Write your code here\n    pass`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        \n    }\n};`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        \n    }\n}`
    },
    testCases: [
      { input: "[2, 7, 11, 15], 9", expected: "[0, 1]" },
      { input: "[3, 2, 4], 6", expected: "[1, 2]" },
      { input: "[3, 3], 6", expected: "[0, 1]" }
    ],
    verifyJs: (codeStr) => {
      try {
        // Evaluate user function
        const fn = new Function("return " + codeStr)();
        const test1 = fn([2, 7, 11, 15], 9);
        const test2 = fn([3, 2, 4], 6);
        const test3 = fn([3, 3], 6);
        
        const ok1 = Array.isArray(test1) && test1[0] === 0 && test1[1] === 1;
        const ok2 = Array.isArray(test2) && test2[0] === 1 && test2[1] === 2;
        const ok3 = Array.isArray(test3) && test3[0] === 0 && test3[1] === 1;
        
        return {
          success: ok1 && ok2 && ok3,
          results: [
            { case: "Case 1", passed: ok1, got: JSON.stringify(test1) },
            { case: "Case 2", passed: ok2, got: JSON.stringify(test2) },
            { case: "Case 3", passed: ok3, got: JSON.stringify(test3) }
          ]
        };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    description: "Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input string is valid.\n\nAn input string is valid if open brackets are closed by the same type of brackets, and closed in correct order.",
    boilerplates: {
      javascript: `function isValid(s) {\n  // Write your code here\n  \n}`,
      python: `def is_valid(s):\n    # Write your code here\n    pass`,
      cpp: `#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isValid(string s) {\n        \n    }\n};`,
      java: `class Solution {\n    public boolean isValid(String s) {\n        \n    }\n}`
    },
    testCases: [
      { input: '"()"', expected: "true" },
      { input: '"()[]{}"', expected: "true" },
      { input: '"(]"', expected: "false" }
    ],
    verifyJs: (codeStr) => {
      try {
        const fn = new Function("return " + codeStr)();
        const t1 = fn("()");
        const t2 = fn("()[]{}");
        const t3 = fn("(]");
        
        const ok1 = t1 === true;
        const ok2 = t2 === true;
        const ok3 = t3 === false;
        
        return {
          success: ok1 && ok2 && ok3,
          results: [
            { case: "Case 1", passed: ok1, got: String(t1) },
            { case: "Case 2", passed: ok2, got: String(t2) },
            { case: "Case 3", passed: ok3, got: String(t3) }
          ]
        };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
  }
];

const INTERVIEW_PRESETS = {
  hr: [
    "Tell me about yourself, your background, and why you are interested in this role.",
    "Describe a challenging project you worked on. What difficulties did you face, and how did you resolve them?",
    "What are your greatest professional strengths, and what is one area you are working to improve (weakness)?",
    "Where do you see yourself in five years? What are your short-term and long-term career goals?",
    "Why should we hire you over other candidates? What unique value do you bring?"
  ],
  technical: [
    "What is the difference between a process and a thread in an operating system?",
    "Explain the concept of RESTful APIs. What are the key HTTP methods and their idempotency?",
    "How does a hash map work internally? What are collision resolution techniques?",
    "What is the difference between SQL and NoSQL databases, and when would you use each?",
    "Can you explain the difference between Object-Oriented Programming and Functional Programming?"
  ],
  frontend: [
    "Explain the React component lifecycle and the purpose of the useEffect hook.",
    "What is the Event Loop in JavaScript, and how does it handle asynchronous tasks?",
    "Describe CSS Flexbox vs. CSS Grid. In what scenarios would you choose one over the other?",
    "What is client-side routing, and how does it differ from traditional server-side rendering?",
    "Explain Virtual DOM and how React optimizes re-renders."
  ]
};

// Initial database seeding if empty
const initDb = () => {
  if (!localStorage.getItem("prepai_user")) {
    const defaultUser = {
      name: "Guest Student",
      email: "student@college.edu",
      skills: ["JavaScript", "HTML", "CSS", "Python", "SQL"],
      role: "Software Engineering Intern",
      profilePic: "https://api.dicebear.com/7.x/bottts/svg?seed=prepai"
    };
    localStorage.setItem("prepai_user", JSON.stringify(defaultUser));
  }
  
  if (!localStorage.getItem("prepai_interviews")) {
    const defaultInterviews = [
      {
        id: "int-1",
        date: "2026-05-18",
        type: "HR Interview Simulation",
        company: "General Mock",
        score: 78,
        fluency: 74,
        feedback: "Good structured speaking, but used 'like' and 'uh' 8 times. Answers to technical details could be deeper."
      },
      {
        id: "int-2",
        date: "2026-05-20",
        type: "Frontend Interview Simulation",
        company: "Wipro Pattern",
        score: 85,
        fluency: 82,
        feedback: "Excellent knowledge of React hooks. Strong verbal expression, proper pacing. Work on explaining CSS styling concepts clearly."
      }
    ];
    localStorage.setItem("prepai_interviews", JSON.stringify(defaultInterviews));
  }

  if (!localStorage.getItem("prepai_resumes")) {
    const defaultResumes = [
      {
        id: "res-1",
        date: "2026-05-19",
        fileName: "Software_Developer_Resume.pdf",
        atsScore: 72,
        skills: ["React", "JavaScript", "HTML", "CSS", "Node.js", "Python"],
        missingKeywords: ["Docker", "TypeScript", "CI/CD", "Jest", "MongoDB"],
        suggestions: [
          "Include quantitative metrics (e.g. 'Improved efficiency by 15%').",
          "Add cloud platform keywords if you have experience (AWS / GCP / Azure).",
          "Ensure your professional summary highlights your software developer target."
        ],
        projects: [
          "Deploy a scalable MERN application with Docker configurations to learn containerization.",
          "Write unit tests using Jest/React Testing Library on a current project to satisfy testing criteria."
        ]
      }
    ];
    localStorage.setItem("prepai_resumes", JSON.stringify(defaultResumes));
  }

  if (!localStorage.getItem("prepai_tests")) {
    const defaultTests = {
      aptitude: { solved: 15, accuracy: 78, score: 320 },
      coding: { solved: 6, accuracy: 66, score: 250 }
    };
    localStorage.setItem("prepai_tests", JSON.stringify(defaultTests));
  }
};

initDb();

export const mockDb = {
  getUser: () => JSON.parse(localStorage.getItem("prepai_user")),
  updateUser: (user) => {
    localStorage.setItem("prepai_user", JSON.stringify(user));
    return user;
  },
  
  getInterviews: () => JSON.parse(localStorage.getItem("prepai_interviews")),
  addInterview: (interview) => {
    const interviews = mockDb.getInterviews();
    const newInt = { id: "int-" + Date.now(), date: new Date().toISOString().split('T')[0], ...interview };
    interviews.unshift(newInt);
    localStorage.setItem("prepai_interviews", JSON.stringify(interviews));
    return newInt;
  },

  getResumes: () => JSON.parse(localStorage.getItem("prepai_resumes")),
  addResume: (resume) => {
    const resumes = mockDb.getResumes();
    const newRes = { id: "res-" + Date.now(), date: new Date().toISOString().split('T')[0], ...resume };
    resumes.unshift(newRes);
    localStorage.setItem("prepai_resumes", JSON.stringify(resumes));
    return newRes;
  },

  getTestStats: () => JSON.parse(localStorage.getItem("prepai_tests")),
  updateTestStats: (type, solvedInc, correctInc, scoreInc) => {
    const stats = mockDb.getTestStats();
    stats[type].solved += solvedInc;
    stats[type].score += scoreInc;
    // Recalculate accuracy
    const totalAttempted = stats[type].solved * 1.25; // mock total attempts
    const correctAnswers = stats[type].solved + correctInc;
    stats[type].accuracy = Math.min(Math.round((correctAnswers / totalAttempted) * 100), 100);
    localStorage.setItem("prepai_tests", JSON.stringify(stats));
    return stats;
  },

  getAptitudeQuestions: (category) => {
    if (!category || category === "all") return APTITUDE_QUESTIONS;
    return APTITUDE_QUESTIONS.filter(q => q.category === category);
  },

  getCodingQuestions: () => CODING_QUESTIONS,
  getCodingQuestionById: (id) => CODING_QUESTIONS.find(q => q.id === id),

  getInterviewQuestions: (type) => {
    const key = type.toLowerCase().includes("hr") ? "hr" : 
                type.toLowerCase().includes("front") ? "frontend" : "technical";
    return INTERVIEW_PRESETS[key] || INTERVIEW_PRESETS.technical;
  },

  getApiKey: () => localStorage.getItem("prepai_gemini_key") || "",
  setApiKey: (key) => localStorage.setItem("prepai_gemini_key", key),
  
  clearAll: () => {
    localStorage.removeItem("prepai_user");
    localStorage.removeItem("prepai_interviews");
    localStorage.removeItem("prepai_resumes");
    localStorage.removeItem("prepai_tests");
    localStorage.removeItem("prepai_gemini_key");
    initDb();
  }
};
