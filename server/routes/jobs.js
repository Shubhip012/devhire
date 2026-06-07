const router = require('express').Router();
const Job    = require('../models/Job');

// GET /api/jobs — all jobs for current user
router.get('/', async (req, res) => {
  const { status, search } = req.query;
  const filter = { user: req.user._id };
  if (status && status !== 'all') filter.status = status;
  if (search) {
    filter.$or = [
      { company: { $regex: search, $options: 'i' } },
      { role:    { $regex: search, $options: 'i' } },
    ];
  }
  const jobs = await Job.find(filter).sort({ createdAt: -1 });
  res.json({ jobs });
});

// GET /api/jobs/stats — dashboard numbers
router.get('/stats', async (req, res) => {
  const userId = req.user._id;
  const [counts, recentJobs] = await Promise.all([
    Job.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Job.find({ user: userId }).sort({ createdAt: -1 }).limit(30).select('createdAt status'),
  ]);

  const stats = { wishlist: 0, applied: 0, interview: 0, offer: 0, rejected: 0 };
  counts.forEach(c => { stats[c._id] = c.count; });

  const total = Object.values(stats).reduce((a, b) => a + b, 0);
  const responseRate = total
    ? Math.round(((stats.interview + stats.offer) / total) * 100)
    : 0;

  res.json({ stats, total, responseRate, recentJobs });
});

// POST /api/jobs
router.post('/', async (req, res) => {
  const job = await Job.create({ ...req.body, user: req.user._id });
  res.status(201).json({ job });
});

// GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, user: req.user._id });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ job });
});

// PATCH /api/jobs/:id
router.patch('/:id', async (req, res) => {
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ job });
});

// DELETE /api/jobs/:id
router.delete('/:id', async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
