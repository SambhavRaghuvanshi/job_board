import Application from '../models/Application.js';
import Job from '../models/Job.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { uploadToCloudinary } from '../config/cloudinary.js';
import { sendEmail } from '../utils/sendEmail.js';

// @desc    Apply for a job
// @route   POST /api/applications/apply
// @access  Private (Candidate only)
export const applyJob = async (req, res) => {
  try {
    const { jobId, coverLetter, portfolioUrl, linkedinUrl } = req.body;

    // Check if job exists and is active
    const job = await Job.findById(jobId).populate('postedBy', 'name email');
    if (!job || !job.isActive) {
      return res.status(404).json({ success: false, message: 'Job is either closed or does not exist.' });
    }

    // Check if user already applied
    const alreadyApplied = await Application.findOne({ job: jobId, candidate: req.user._id });
    if (alreadyApplied) {
      return res.status(400).json({ success: false, message: 'You have already applied for this job.' });
    }

    // Handle resume file path
    let resumeUrl = '';
    if (req.file) {
      // Upload using helper (auto-falls back to local static route if Cloudinary is not configured)
      resumeUrl = await uploadToCloudinary(req.file.path, 'resumes');
    } else if (req.user.resume) {
      // Fall back to candidate's profile resume
      resumeUrl = req.user.resume;
    }

    if (!resumeUrl) {
      return res.status(400).json({ success: false, message: 'Please upload a resume or add one to your profile first.' });
    }

    const application = await Application.create({
      job: jobId,
      candidate: req.user._id,
      resume: resumeUrl,
      coverLetter: coverLetter || '',
      portfolioUrl: portfolioUrl || '',
      linkedinUrl: linkedinUrl || '',
    });

    // Create a notification for the employer
    await Notification.create({
      user: job.postedBy._id,
      title: 'New Applicant',
      message: `A candidate (${req.user.name}) has applied for your job listing: "${job.title}".`,
      type: 'application',
    });

    // Send emails
    const candidateMailOptions = {
      email: req.user.email,
      subject: `Application Received: ${job.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #4f46e5;">Application Confirmed!</h2>
          <p>Hi ${req.user.name},</p>
          <p>Thank you for applying to the <strong>${job.title}</strong> role on CareerHub. We have forwarded your profile and resume to the employer.</p>
          <p>You can track the status of your application anytime on your Candidate Dashboard.</p>
          <hr style="border:0; border-top:1px solid #eee; margin: 20px 0;">
          <p style="font-size:12px; color:#888;">Sincerely,<br>The CareerHub Team</p>
        </div>
      `
    };

    const employerMailOptions = {
      email: job.postedBy.email,
      subject: `New Application for ${job.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #4f46e5;">New Candidate Applied</h2>
          <p>Hi there,</p>
          <p>A new applicant, <strong>${req.user.name}</strong>, has applied for your job listing <strong>${job.title}</strong>.</p>
          <p>Log in to your Employer Dashboard to review their resume, cover letter, and candidate profile.</p>
          <hr style="border:0; border-top:1px solid #eee; margin: 20px 0;">
          <p style="font-size:12px; color:#888;">CareerHub Recruiting Alerts</p>
        </div>
      `
    };

    // Trigger emails asynchronously
    sendEmail(candidateMailOptions);
    sendEmail(employerMailOptions);

    res.status(201).json({ success: true, message: 'Application submitted successfully', application });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get applications list (Candidate's own OR Employer's job applicants OR Admin list)
// @route   GET /api/applications
// @access  Private
export const getApplications = async (req, res) => {
  try {
    let applications;

    if (req.user.role === 'candidate') {
      // Get candidate's own applications
      applications = await Application.find({ candidate: req.user._id })
        .populate({
          path: 'job',
          select: 'title location jobType salaryMin salaryMax company',
          populate: { path: 'company', select: 'name logo' }
        })
        .sort({ createdAt: -1 });
    } else if (req.user.role === 'employer') {
      // Find all jobs posted by this employer
      const jobs = await Job.find({ postedBy: req.user._id });
      const jobIds = jobs.map(j => j._id);

      // Get applications for these jobs
      applications = await Application.find({ job: { $in: jobIds } })
        .populate('candidate', 'name email avatar skills location title experience education')
        .populate('job', 'title location jobType')
        .sort({ createdAt: -1 });
    } else if (req.user.role === 'admin') {
      // Admin sees all applications
      applications = await Application.find()
        .populate('candidate', 'name email')
        .populate({
          path: 'job',
          select: 'title company',
          populate: { path: 'company', select: 'name' }
        })
        .sort({ createdAt: -1 });
    }

    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Application Status (Accept/Reject/Review)
// @route   PUT /api/applications/:id
// @access  Private (Employer & Admin only)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['reviewing', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status state' });
    }

    const application = await Application.findById(req.params.id)
      .populate('candidate', 'name email')
      .populate({
        path: 'job',
        select: 'title postedBy',
        populate: { path: 'company', select: 'name' }
      });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Verify authorized user
    if (application.job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this application status' });
    }

    application.status = status;
    await application.save();

    // Notify candidate
    await Notification.create({
      user: application.candidate._id,
      title: 'Application Status Update',
      message: `Your application status for "${application.job.title}" has been updated to "${status}".`,
      type: 'status',
    });

    // Send email alert to candidate
    const statusMessages = {
      reviewing: 'is currently being reviewed by the hiring manager',
      accepted: 'has been accepted! The employer will contact you shortly for next steps',
      rejected: 'is not moving forward at this time. We wish you the best in your search'
    };

    const statusMailOptions = {
      email: application.candidate.email,
      subject: `Update on your application: ${application.job.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #4f46e5;">Application Update</h2>
          <p>Hi ${application.candidate.name},</p>
          <p>We wanted to let you know that your application for the <strong>${application.job.title}</strong> role at <strong>${application.job.company.name}</strong> ${statusMessages[status]}.</p>
          <p>Visit your CareerHub candidate profile dashboard for details.</p>
          <hr style="border:0; border-top:1px solid #eee; margin: 20px 0;">
          <p style="font-size:12px; color:#888;">Best regards,<br>The CareerHub Team</p>
        </div>
      `
    };
    sendEmail(statusMailOptions);

    res.status(200).json({ success: true, message: `Status updated to ${status}`, application });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
