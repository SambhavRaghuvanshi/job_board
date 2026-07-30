import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';

// @desc    Get dashboard metrics & statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCompanies = await Company.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    // User breakdown
    const candidateCount = await User.countDocuments({ role: 'candidate' });
    const employerCount = await User.countDocuments({ role: 'employer' });
    const adminCount = await User.countDocuments({ role: 'admin' });

    // Job Types breakdown
    const jobTypes = await Job.aggregate([
      { $group: { _id: '$jobType', count: { $sum: 1 } } }
    ]);

    // Application status breakdown
    const appStatuses = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Fetch recent additions
    const recentJobs = await Job.find()
      .populate('company', 'name logo')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentUsers = await User.find().select('-password').sort({ createdAt: -1 }).limit(5);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalCompanies,
        totalJobs,
        totalApplications,
        usersBreakdown: { candidate: candidateCount, employer: employerCount, admin: adminCount },
        jobTypes,
        appStatuses,
        recentJobs,
        recentUsers,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get users list
// @route   GET /api/admin/users
// @access  Private (Admin only)
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle block/unblock user
// @route   PUT /api/admin/users/:id/block
// @access  Private (Admin only)
export const toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot block administrative accounts' });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User account has been successfully ${user.isBlocked ? 'blocked' : 'activated'}`,
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get companies list
// @route   GET /api/admin/companies
// @access  Private (Admin only)
export const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().populate('owner', 'name email').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: companies.length, companies });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete company
// @route   DELETE /api/admin/companies/:id
// @access  Private (Admin only)
export const deleteCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    // Delete all jobs and applications associated with company
    const jobs = await Job.find({ company: company._id });
    const jobIds = jobs.map(j => j._id);
    
    await Application.deleteMany({ job: { $in: jobIds } });
    await Job.deleteMany({ company: company._id });
    await company.deleteOne();

    res.status(200).json({ success: true, message: 'Company and associated jobs deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
