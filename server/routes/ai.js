const router  = require('express').Router();
const Job     = require('../models/Job');

const callClaude = async (prompt) => {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Claude API error');
  return data.content[0].text;
};

// POST /api/ai/fit  — analyze job fit against user resume
router.post('/fit', async (req, res) => {
  const { jobId } = req.body;
  const job  = await Job.findOne({ _id: jobId, user: req.user._id });
  if (!job) return res.status(404).json({ message: 'Job not found' });

  const resumeText = req.user.resumeText;
  if (!resumeText) return res.status(400).json({ message: 'Please save your resume text first in Settings' });
  if (!job.jobDescription) return res.status(400).json({ message: 'Job description is required for analysis' });

  const prompt = `You are a technical recruiter. Analyze how well this candidate fits the job.

RESUME:
${resumeText}

JOB DESCRIPTION:
${job.jobDescription}

Respond ONLY with valid JSON (no markdown, no extra text):
{
  "score": <number 0-100>,
  "summary": "<2-3 sentence honest assessment>",
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "tips": ["tip1", "tip2"]
}`;

  const text = await callClaude(prompt);
  const clean = text.replace(/```json|```/g, '').trim();
  const result = JSON.parse(clean);

  await Job.findByIdAndUpdate(jobId, {
    fitScore:      result.score,
    fitSummary:    result.summary,
    matchedSkills: result.matchedSkills,
    missingSkills: result.missingSkills,
  });

  res.json(result);
});

// POST /api/ai/cover-letter
router.post('/cover-letter', async (req, res) => {
  const { jobId } = req.body;
  const job = await Job.findOne({ _id: jobId, user: req.user._id });
  if (!job) return res.status(404).json({ message: 'Job not found' });

  const resumeText = req.user.resumeText;
  if (!resumeText) return res.status(400).json({ message: 'Please save your resume text first in Settings' });

  const prompt = `Write a concise, professional cover letter for this job application.

CANDIDATE RESUME:
${resumeText}

JOB:
Company: ${job.company}
Role: ${job.role}
${job.jobDescription ? 'Description:\n' + job.jobDescription : ''}

Requirements:
- 3 short paragraphs max
- Specific, not generic
- Highlight 2-3 relevant skills/achievements
- Professional but human tone
- No "To Whom It May Concern" — use "Hiring Team" if no name known
- End with a clear call to action

Return ONLY the cover letter text, no subject line, no extra commentary.`;

  const coverLetter = await callClaude(prompt);
  await Job.findByIdAndUpdate(jobId, { coverLetter });
  res.json({ coverLetter });
});

module.exports = router;
