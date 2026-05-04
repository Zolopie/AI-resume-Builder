const API_ANALYZE = "http://localhost:5000/api/analyze";
const chatMessages = document.getElementById("chatMessages");
const messageInput = document.getElementById("messageInput");
const fileInput = document.getElementById("fileInput");
const sendButton = document.getElementById("sendButton");

let uploadedFile = null;
let jobDescription = "";
let isAnalyzing = false;
let conversationHistory = [];

function addMessage(content, isUser = false, actions = null) {
  const messageDiv = document.createElement("div");
  messageDiv.className = `message ${isUser ? "user-message" : "bot-message"}`;

  const avatarDiv = document.createElement("div");
  avatarDiv.className = "message-avatar";
  avatarDiv.innerHTML = isUser ? "👤" : "🤖";

  const contentDiv = document.createElement("div");
  contentDiv.className = "message-content";
  contentDiv.innerHTML = content;

  messageDiv.appendChild(avatarDiv);
  messageDiv.appendChild(contentDiv);

  if (actions && actions.length > 0) {
    const actionsDiv = document.createElement("div");
    actionsDiv.className = "message-actions";
    actionsDiv.style.marginTop = "12px";
    actionsDiv.style.display = "flex";
    actionsDiv.style.flexWrap = "wrap";
    actionsDiv.style.gap = "8px";

    actions.forEach(action => {
      const button = document.createElement("button");
      button.className = "action-btn";
      button.textContent = action.label;
      button.onclick = action.handler;
      button.style.padding = "8px 16px";
      button.style.background = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
      button.style.color = "white";
      button.style.border = "none";
      button.style.borderRadius = "16px";
      button.style.cursor = "pointer";
      button.style.fontSize = "14px";
      button.style.fontWeight = "500";
      button.style.transition = "all 0.2s ease";
      button.onmouseover = () => button.style.transform = "translateY(-1px)";
      button.onmouseout = () => button.style.transform = "translateY(0)";
      actionsDiv.appendChild(button);
    });

    contentDiv.appendChild(actionsDiv);
  }

  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return messageDiv;
}

function showTypingIndicator() {
  const indicator = document.createElement("div");
  indicator.className = "message bot-message typing";
  indicator.innerHTML = `
    <div class="message-avatar">
      🤖
    </div>
    <div class="message-content">
      <div class="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  `;
  chatMessages.appendChild(indicator);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return indicator;
}

function removeTypingIndicator(indicator) {
  if (indicator && indicator.parentNode) {
    indicator.parentNode.removeChild(indicator);
  }
}

function sendMessage() {
  const text = messageInput.value.trim();
  if (!text && !uploadedFile) return;

  if (text) {
    addMessage(text, true);
    conversationHistory.push({ role: "user", content: text });
    processUserInput(text);
    messageInput.value = "";
  }

  if (uploadedFile) {
    addMessage(`📎 Uploaded: ${uploadedFile.name}`, true);
  }
}

function processUserInput(text) {
  if (isAnalyzing) return;
  isAnalyzing = true;

  const typingIndicator = showTypingIndicator();

  setTimeout(() => {
    removeTypingIndicator(typingIndicator);

    // Check for job description
    if (text.toLowerCase().includes("job") || text.length > 100) {
      jobDescription = text;
      handleJobDescription();
    } else if (uploadedFile && jobDescription) {
      analyzeResume();
    } else if (uploadedFile && !jobDescription) {
      addMessage("Great! I've received your CV. Now please share the job description you'd like me to analyze it against, or I can help you generate a resume template.", false, [
        { label: "Paste Job Description", handler: () => messageInput.focus() },
        { label: "Generate Resume", handler: () => generateResume() }
      ]);
    } else {
      handleGeneralQuery(text);
    }

    isAnalyzing = false;
  }, 800 + Math.random() * 400); // Random delay for more natural feel
}

function handleJobDescription() {
  if (uploadedFile) {
    addMessage("Perfect! I have both your CV and job description. Let me analyze how well they match.", false, [
      { label: "Analyze Now", handler: () => analyzeResume() },
      { label: "Cancel", handler: () => { jobDescription = ""; addMessage("Analysis cancelled. What else can I help you with?"); } }
    ]);
  } else {
    addMessage("Thanks for sharing the job description! Now please upload your CV so I can analyze the match.", false, [
      { label: "Upload CV", handler: () => fileInput.click() },
      { label: "Generate Resume Template", handler: () => generateResume() }
    ]);
  }
}

function handleGeneralQuery(text) {
  const lowerText = text.toLowerCase();

  if (lowerText.includes("help") || lowerText.includes("what can you do")) {
    addMessage(`
      <h3>🤖 I'm here to help with your career!</h3>
      <p>I can assist you with:</p>
      <ul>
        <li><strong>Resume Analysis:</strong> Upload your CV and paste a job description for detailed feedback</li>
        <li><strong>Resume Generation:</strong> Create tailored resume templates based on job postings</li>
        <li><strong>Career Tips:</strong> Get advice on resume optimization and interview preparation</li>
        <li><strong>Skill Assessment:</strong> Identify gaps and suggest improvements</li>
      </ul>
      <p>What would you like to work on?</p>
    `, false, [
      { label: "Analyze Resume", handler: () => addMessage("Please upload your CV and paste the job description you'd like me to analyze.", false) },
      { label: "Generate Resume", handler: () => addMessage("Please paste the job description you want a resume template for.", false) },
      { label: "Resume Tips", handler: () => provideResumeTips() }
    ]);
  } else if (lowerText.includes("tip") || lowerText.includes("advice")) {
    provideResumeTips();
  } else if (lowerText.includes("interview")) {
    provideInterviewTips();
  } else {
    addMessage(`
      <p>I understand you're asking about "${text}". While I'm specialized in resume and career assistance, let me help you with that!</p>
      <p>Would you like me to:</p>
    `, false, [
      { label: "Analyze Your Resume", handler: () => addMessage("Please upload your CV and share the job description.", false) },
      { label: "Create Resume Template", handler: () => addMessage("Please paste the job description you need a resume for.", false) },
      { label: "General Resume Tips", handler: () => provideResumeTips() }
    ]);
  }
}

function provideResumeTips() {
  addMessage(`
    <h3>💡 Resume Optimization Tips</h3>
    <ul>
      <li><strong>Quantify Achievements:</strong> Use numbers to show impact (e.g., "Increased sales by 40%")</li>
      <li><strong>Action Verbs:</strong> Start bullet points with strong verbs like "Developed," "Managed," "Optimized"</li>
      <li><strong>Keywords:</strong> Include industry-specific terms from the job description</li>
      <li><strong>Length:</strong> Keep it to 1-2 pages, focus on recent and relevant experience</li>
      <li><strong>Format:</strong> Use clean, professional formatting with consistent fonts and spacing</li>
      <li><strong>Tailor Each Application:</strong> Customize your resume for each job you apply to</li>
    </ul>
    <p>Need help with a specific section or want me to analyze your current resume?</p>
  `, false, [
    { label: "Upload Resume for Review", handler: () => fileInput.click() },
    { label: "More Interview Tips", handler: () => provideInterviewTips() }
  ]);
}

function provideInterviewTips() {
  addMessage(`
    <h3>🎯 Interview Preparation Tips</h3>
    <ul>
      <li><strong>Research the Company:</strong> Understand their mission, values, and recent news</li>
      <li><strong>Prepare STAR Stories:</strong> Use Situation-Task-Action-Result format for behavioral questions</li>
      <li><strong>Practice Common Questions:</strong> "Tell me about yourself," "Why this company?," "What are your weaknesses?"</li>
      <li><strong>Ask Smart Questions:</strong> Show interest by asking about team dynamics, challenges, growth opportunities</li>
      <li><strong>Follow Up:</strong> Send a thank-you email within 24 hours</li>
      <li><strong>Body Language:</strong> Maintain eye contact, good posture, and confident handshake</li>
    </ul>
    <p>Ready to practice or need help with your resume first?</p>
  `, false, [
    { label: "Back to Resume Help", handler: () => provideResumeTips() },
    { label: "Upload Resume", handler: () => fileInput.click() }
  ]);
}

async function analyzeResume() {
  try {
    const formData = new FormData();
    formData.append("resume", uploadedFile);
    formData.append("jobDescription", jobDescription);

    const response = await fetch(API_ANALYZE, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Analysis failed. Please try again.");
    }

    const data = await response.json();

    const score = data.matchScore || 0;
    const matched = (data.matchedSkills || []).join(", ");
    const missing = (data.missingSkills || []).join(", ");
    const suggestions = (data.suggestions || []).map(s => `<li>${s}</li>`).join("");

    addMessage(`
      <h3>📊 Analysis Results</h3>
      <div style="background: linear-gradient(135deg, #e6fffa 0%, #b2f5ea 100%); padding: 16px; border-radius: 12px; margin: 12px 0;">
        <p style="font-size: 24px; font-weight: bold; color: #2d3748; margin: 0;">${score}% Match</p>
        <p style="color: #4a5568; margin: 4px 0 0 0; font-size: 14px;">
          ${score >= 80 ? "🎉 Excellent match!" : score >= 60 ? "👍 Good match" : "⚠️ Needs improvement"}
        </p>
      </div>
      <p><strong>✅ Matched Skills:</strong> ${matched || "None detected"}</p>
      <p><strong>❌ Missing Skills:</strong> ${missing || "None"}</p>
      <p><strong>💡 Recommendations:</strong></p>
      <ul style="background: #f7fafc; padding: 12px; border-radius: 8px; border-left: 4px solid #667eea;">${suggestions || "<li>Review and update your resume based on the job requirements.</li>"}</ul>
    `, false, [
      { label: "Get Resume Tips", handler: () => provideResumeTips() },
      { label: "Interview Prep", handler: () => provideInterviewTips() },
      { label: "Start Over", handler: () => resetConversation() }
    ]);
  } catch (error) {
    addMessage("❌ Sorry, I couldn't analyze your resume right now. Please try again later.", false, [
      { label: "Try Again", handler: () => analyzeResume() },
      { label: "Get Help", handler: () => handleGeneralQuery("help") }
    ]);
  } finally {
    uploadedFile = null;
    jobDescription = "";
  }
}

async function generateResume() {
  // Enhanced resume generation based on job description
  const jobKeywords = extractKeywords(jobDescription);
  const suggestedSkills = generateSkillSuggestions(jobKeywords);

  addMessage(`
    <h3>📝 Tailored Resume Template</h3>
    <p>Based on the job description you provided, here's a customized resume structure with relevant keywords and suggestions:</p>

    <div style="background: linear-gradient(135deg, #ebf8ff 0%, #bee3f8 100%); padding: 16px; border-radius: 12px; margin: 12px 0;">
      <h4 style="margin-top: 0; color: #2d3748;">🎯 Key Skills to Highlight</h4>
      <p style="margin-bottom: 0; font-weight: 500;">${suggestedSkills.join(", ")}</p>
    </div>

    <h4>Contact Information</h4>
    <p>[Your Full Name]<br>[Phone Number] | [Email Address] | [LinkedIn/Profile] | [Location]</p>

    <h4>Professional Summary</h4>
    <p>[Write a compelling 2-3 sentence summary incorporating keywords like: ${jobKeywords.slice(0, 3).join(", ")}]</p>

    <h4>Skills</h4>
    <p>[List technical and soft skills relevant to the role: ${suggestedSkills.slice(0, 5).join(", ")}]</p>

    <h4>Professional Experience</h4>
    <p><strong>[Job Title] - [Company Name], [Location]</strong><br>
    [Dates of Employment]<br>
    • [Action verb] [specific achievement with metrics]<br>
    • [Action verb] [responsibility or accomplishment]<br>
    • [Action verb] [relevant project or task]</p>

    <h4>Education</h4>
    <p>[Degree], [Field of Study]<br>[University Name], [Graduation Year]</p>

    <p><em style="color: #718096;">💡 Pro Tip: Incorporate keywords from the job description naturally throughout your resume to pass ATS filters.</em></p>
  `, false, [
    { label: "Download Template", handler: () => downloadResumeTemplate() },
    { label: "More Resume Tips", handler: () => provideResumeTips() },
    { label: "Start Over", handler: () => resetConversation() }
  ]);

  jobDescription = "";
}

function extractKeywords(text) {
  // Simple keyword extraction - in a real app, this would be more sophisticated
  const commonSkills = ["javascript", "react", "node", "python", "java", "sql", "api", "aws", "docker", "git", "agile", "scrum"];
  const words = text.toLowerCase().split(/\W+/);
  return commonSkills.filter(skill => words.includes(skill));
}

function generateSkillSuggestions(keywords) {
  const skillMap = {
    javascript: ["ES6+", "React", "Node.js", "Express", "TypeScript"],
    python: ["Django", "Flask", "FastAPI", "Pandas", "NumPy"],
    java: ["Spring Boot", "Hibernate", "Microservices", "JUnit"],
    react: ["Redux", "Hooks", "Context API", "Next.js"],
    node: ["Express", "MongoDB", "REST APIs", "GraphQL"],
    sql: ["PostgreSQL", "MySQL", "Database Design", "Query Optimization"],
    aws: ["EC2", "S3", "Lambda", "CloudFormation"],
    docker: ["Containerization", "Kubernetes", "Docker Compose"]
  };

  let suggestions = [];
  keywords.forEach(keyword => {
    if (skillMap[keyword]) {
      suggestions.push(...skillMap[keyword]);
    }
  });

  return [...new Set(suggestions)]; // Remove duplicates
}

function downloadResumeTemplate() {
  // In a real app, this would generate and download a file
  addMessage("📄 Resume template download feature coming soon! For now, copy the template above and customize it with your information.", false, [
    { label: "Copy Template", handler: () => navigator.clipboard.writeText("Resume template copied to clipboard!") },
    { label: "Get More Help", handler: () => handleGeneralQuery("help") }
  ]);
}

function resetConversation() {
  uploadedFile = null;
  jobDescription = "";
  conversationHistory = [];
  addMessage("🔄 Conversation reset! How can I help you with your resume today?", false, [
    { label: "Analyze Resume", handler: () => addMessage("Please upload your CV and paste the job description.", false) },
    { label: "Generate Resume", handler: () => addMessage("Please paste the job description you want a resume template for.", false) },
    { label: "Get Tips", handler: () => provideResumeTips() }
  ]);
}

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (file) {
    uploadedFile = file;
    addMessage(`📎 File selected: ${file.name}`, true);
    // Auto-trigger analysis if we have both file and job description
    if (jobDescription) {
      setTimeout(() => addMessage("Perfect! I have both your CV and job description. Ready to analyze?", false, [
        { label: "Analyze Now", handler: () => analyzeResume() }
      ]), 500);
    }
  }
}

function adjustTextareaHeight() {
  messageInput.style.height = "auto";
  messageInput.style.height = messageInput.scrollHeight + "px";
}

messageInput.addEventListener("input", adjustTextareaHeight);
messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

sendButton.addEventListener("click", sendMessage);
fileInput.addEventListener("change", handleFileUpload);

// Initial setup
adjustTextareaHeight();