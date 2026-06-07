const mongoose = require('mongoose');

const STATUS = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];

const jobSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  company:     { type: String, required: true, trim: true },
  role:        { type: String, required: true, trim: true },
  location:    { type: String, default: 'Remote' },
  jobUrl:      { type: String, default: '' },
  salary:      { type: String, default: '' },
  status:      { type: String, enum: STATUS, default: 'applied' },
  priority:    { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },

  jobDescription: { type: String, default: '' },
  notes:          { type: String, default: '' },
  coverLetter:    { type: String, default: '' },

  // AI fields
  fitScore:       { type: Number, default: null },   // 0-100
  fitSummary:     { type: String, default: '' },
  matchedSkills:  [String],
  missingSkills:  [String],

  appliedDate:    { type: Date, default: Date.now },
  interviewDate:  { type: Date, default: null },
}, { timestamps: true });

// Index for fast user queries
jobSchema.index({ user: 1, status: 1 });
jobSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Job', jobSchema);
