import User from '../models/User.js';
import Company from '../models/Company.js';
import SavedJob from '../models/SavedJob.js';
import Notification from '../models/Notification.js';
import { uploadToCloudinary } from '../config/cloudinary.js';

// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let company = null;
    if (user.role === 'employer') {
      company = await Company.findOne({ owner: user._id });
    }

    res.status(200).json({ success: true, user, company });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile & handle file uploads (avatar / resume)
// @route   PUT /api/users/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const {
      name,
      title,
      bio,
      location,
      skills,
      website,
      github,
      linkedin,
      experience,
      education,
      companyName,
      companyIndustry,
      companyDescription,
      companyLocation,
      companySize,
      companyWebsite,
    } = req.body;

    // Handle user basic fields
    if (name) user.name = name;
    if (title !== undefined) user.title = title;
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;
    if (website !== undefined) user.website = website;
    if (github !== undefined) user.github = github;
    if (linkedin !== undefined) user.linkedin = linkedin;
    if (experience !== undefined) user.experience = experience;
    if (education !== undefined) user.education = education;

    // Skills array conversion
    if (skills !== undefined) {
      user.skills = Array.isArray(skills)
        ? skills
        : skills.split(',').map((s) => s.trim()).filter(Boolean);
    }

    // Process files if any
    if (req.files) {
      if (req.files.avatar) {
        const avatarUrl = await uploadToCloudinary(req.files.avatar[0].path, 'avatars');
        user.avatar = avatarUrl;
      }
      if (req.files.resume) {
        const resumeUrl = await uploadToCloudinary(req.files.resume[0].path, 'resumes');
        user.resume = resumeUrl;
      }
    }

    await user.save();

    // If employer and company details are sent, update or create company
    let company = null;
    if (user.role === 'employer' && companyName) {
      company = await Company.findOne({ owner: user._id });

      let logoUrl = company ? company.logo : '';
      if (req.files && req.files.logo) {
        logoUrl = await uploadToCloudinary(req.files.logo[0].path, 'logos');
      }

      const companyData = {
        name: companyName,
        industry: companyIndustry || 'General',
        description: companyDescription || '',
        location: companyLocation || location || 'Remote',
        size: companySize || '1-10',
        website: companyWebsite || '',
        logo: logoUrl,
        owner: user._id,
      };

      if (company) {
        company = await Company.findByIdAndUpdate(company._id, companyData, {
          new: true,
          runValidators: true,
        });
      } else {
        company = await Company.create(companyData);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
        resume: user.resume,
        title: user.title,
        bio: user.bio,
        location: user.location,
        skills: user.skills,
        experience: user.experience,
        education: user.education,
        website: user.website,
        github: user.github,
        linkedin: user.linkedin,
      },
      company,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle Save/Bookmark Job
// @route   POST /api/users/save-job/:jobId
// @access  Private (Candidate only)
export const toggleSaveJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const existing = await SavedJob.findOne({ user: req.user._id, job: jobId });

    if (existing) {
      await existing.deleteOne();
      return res.status(200).json({ success: true, saved: false, message: 'Job unsaved successfully' });
    } else {
      await SavedJob.create({ user: req.user._id, job: jobId });
      return res.status(201).json({ success: true, saved: true, message: 'Job saved successfully' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Saved Jobs
// @route   GET /api/users/saved-jobs
// @access  Private (Candidate only)
export const getSavedJobs = async (req, res) => {
  try {
    const saved = await SavedJob.find({ user: req.user._id })
      .populate({
        path: 'job',
        populate: { path: 'company', select: 'name logo location rating' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: saved.length, savedJobs: saved });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get User Notifications
// @route   GET /api/users/notifications
// @access  Private
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark Notification as Read
// @route   PUT /api/users/notifications/:id/read
// @access  Private
export const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    if (notification.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    notification.read = true;
    await notification.save();

    res.status(200).json({ success: true, notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
