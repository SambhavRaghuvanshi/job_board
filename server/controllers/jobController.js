import Job from '../models/Job.js';
import Company from '../models/Company.js';

// @desc    Get all jobs (with search, filtering, sorting, pagination)
// @route   GET /api/jobs
// @access  Public
export const getJobs = async (req, res) => {
  try {
    const {
      search,
      location,
      salaryMin,
      experienceLevel,
      jobType,
      companyId,
      skills,
      sort,
      page = 1,
      limit = 10,
    } = req.query;

    const query = { isActive: true };

    // Search query (Text search or regex)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skillsRequired: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Location filter
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Salary filter
    if (salaryMin) {
      query.salaryMax = { $gte: Number(salaryMin) };
    }

    // Experience filter
    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }

    // Job Type filter
    if (jobType) {
      query.jobType = jobType;
    }

    // Company filter
    if (companyId) {
      query.company = companyId;
    }

    // Skills filter (comma-separated string in query)
    if (skills) {
      const skillsArr = skills.split(',').map(s => s.trim());
      query.skillsRequired = { $in: skillsArr.map(s => new RegExp(s, 'i')) };
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Sorting
    let sortQuery = { createdAt: -1 }; // Default: Newest first
    if (sort === 'oldest') {
      sortQuery = { createdAt: 1 };
    } else if (sort === 'salary_desc') {
      sortQuery = { salaryMax: -1 };
    } else if (sort === 'salary_asc') {
      sortQuery = { salaryMin: 1 };
    }

    const jobs = await Job.find(query)
      .populate('company', 'name logo location industry rating')
      .sort(sortQuery)
      .skip(skip)
      .limit(Number(limit));

    const total = await Job.countDocuments(query);

    res.status(200).json({
      success: true,
      count: jobs.length,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      totalJobs: total,
      jobs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single job details
// @route   GET /api/jobs/:id
// @access  Public
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate({
        path: 'company',
        select: 'name logo website industry description size location rating ratingCount owner'
      })
      .populate('postedBy', 'name email');

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found' });
    }

    res.status(200).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new job listing
// @route   POST /api/jobs
// @access  Private (Employer & Admin only)
export const createJob = async (req, res) => {
  try {
    // If not Admin, ensure the user has registered a company
    let company;
    if (req.user.role === 'employer') {
      company = await Company.findOne({ owner: req.user._id });
      if (!company) {
        return res.status(400).json({
          success: false,
          message: 'You must register a company profile before posting a job.',
        });
      }
    } else if (req.user.role === 'admin') {
      // Admins should specify company in request body
      if (!req.body.company) {
        return res.status(400).json({ success: false, message: 'Please specify a company ID for the job' });
      }
      company = await Company.findById(req.body.company);
    }

    const {
      title,
      description,
      requirements,
      responsibilities,
      benefits,
      location,
      jobType,
      experienceLevel,
      salaryMin,
      salaryMax,
      skillsRequired,
    } = req.body;

    const jobData = {
      title,
      description,
      requirements,
      responsibilities,
      benefits,
      location,
      jobType,
      experienceLevel,
      salaryMin: Number(salaryMin) || 0,
      salaryMax: Number(salaryMax) || 0,
      skillsRequired: Array.isArray(skillsRequired) 
        ? skillsRequired 
        : (skillsRequired ? skillsRequired.split(',').map(s => s.trim()) : []),
      company: company._id,
      postedBy: req.user._id,
    };

    const job = await Job.create(jobData);
    res.status(201).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a job listing
// @route   PUT /api/jobs/:id
// @access  Private (Employer & Admin only)
export const updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Make sure owner or admin is updating
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this job listing' });
    }

    const { skillsRequired, ...otherFields } = req.body;
    
    const updateData = { ...otherFields };
    if (skillsRequired) {
      updateData.skillsRequired = Array.isArray(skillsRequired) 
        ? skillsRequired 
        : skillsRequired.split(',').map(s => s.trim());
    }

    job = await Job.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a job listing
// @route   DELETE /api/jobs/:id
// @access  Private (Employer & Admin only)
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found' });
    }

    // Make sure owner or admin is deleting
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this job listing' });
    }

    await job.deleteOne();

    res.status(200).json({ success: true, message: 'Job listing deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
