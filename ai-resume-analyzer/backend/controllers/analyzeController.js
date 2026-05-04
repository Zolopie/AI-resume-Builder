const fs = require('fs');
const pdf = require('pdf-parse');

exports.analyzeResume = async (req, res) => {
  try {
    const filePath = req.file.path;
    const fileType = req.file.mimetype;

    let resumeText = "";

    if (fileType === "application/pdf") {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdf(dataBuffer);
      resumeText = data.text.toLowerCase();
    } else {
      resumeText = fs.readFileSync(filePath, "utf-8").toLowerCase();
    }

    const { jobDescription } = req.body;
    const jobText = jobDescription.toLowerCase();

    // 🔥 Define skills list
    const skills = [
      "javascript", "react", "node", "express",
      "api", "sql", "mongodb", "html", "css"
    ];

    let matched = [];
    let missing = [];

    skills.forEach(skill => {
      if (resumeText.includes(skill) && jobText.includes(skill)) {
        matched.push(skill);
      } else if (jobText.includes(skill)) {
        missing.push(skill);
      }
    });

    // 🎯 Match score
    const requiredSkills = skills.filter(skill => jobText.includes(skill));
const score = requiredSkills.length > 0
  ? Math.round((matched.length / requiredSkills.length) * 100)
  : 0;
    // 💡 Suggestions
    let suggestions = [];

    if (missing.length > 0) {
      suggestions.push("Add missing skills: " + missing.join(", "));
    }

    if (!resumeText.includes("project")) {
      suggestions.push("Include project experience");
    }

    if (!resumeText.includes("experience")) {
      suggestions.push("Add work experience section");
    }

    // 💥 Final result
    res.json({
      matchScore: score,
      matchedSkills: matched,
      missingSkills: missing,
      suggestions: suggestions,
      message: "Analysis complete (mock AI)"
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};