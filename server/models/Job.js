import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please enter job title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please enter job description'],
    },
    requirements: {
      type: String,
      required: [true, 'Please enter job requirements'],
    },
    responsibilities: {
      type: String,
      required: [true, 'Please enter job responsibilities'],
    },
    benefits: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      required: [true, 'Please enter job location'],
    },
    jobType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'],
      default: 'Full-time',
    },
    experienceLevel: {
      type: String,
      enum: ['Entry', 'Mid', 'Senior'],
      default: 'Entry',
    },
    salaryMin: {
      type: Number,
      default: 0,
    },
    salaryMax: {
      type: Number,
      default: 0,
    },
    skillsRequired: {
      type: [String],
      default: [],
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    }
  },
  {
    timestamps: true,
  }
);

// Index fields for fast text search (e.g. by title, description, skills)
jobSchema.index({ title: 'text', description: 'text', skillsRequired: 'text' });

const Job = mongoose.model('Job', jobSchema);
export default Job;
