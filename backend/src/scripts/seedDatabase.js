require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dbService = require('../services/demoDatabaseService');
const User = require('../models/User');
const Profile = require('../models/Profile');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const Recommendation = require('../models/Recommendation');
const { seedOpportunities } = require('../data/seedOpportunities');
const { generateRecommendations } = require('../services/careerAgentService');

const initDemoData = async () => {
  // Clear any existing store data
  dbService.demoStore.store.users = [];
  dbService.demoStore.store.profiles = [];
  dbService.demoStore.store.opportunities = [];
  dbService.demoStore.store.recommendations = [];
  dbService.demoStore.store.applications = [];
  dbService.demoStore.store.resumeAnalyses = [];
  dbService.demoStore.store.notificationLogs = [];

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@careerpilot.demo';
  const adminPassword = process.env.ADMIN_PASSWORD || 'DemoAdmin123!';
  const adminName = process.env.ADMIN_NAME || 'CareerPilot Admin';

  const userEmail = 'demo@careerpilot.demo';
  const userPassword = 'DemoUser123!';

  // Create admin user
  const adminSalt = await bcrypt.genSalt(10);
  const adminHash = await bcrypt.hash(adminPassword, adminSalt);
  const adminUser = dbService.demoStore.create('users', {
    name: adminName,
    email: adminEmail.toLowerCase(),
    passwordHash: adminHash,
    role: 'admin',
    isActive: true,
    lastLogin: new Date().toISOString()
  });

  // Create demo user
  const demoSalt = await bcrypt.genSalt(10);
  const demoHash = await bcrypt.hash(userPassword, demoSalt);
  const demoUser = dbService.demoStore.create('users', {
    name: 'Demo User',
    email: userEmail.toLowerCase(),
    passwordHash: demoHash,
    role: 'user',
    isActive: true,
    lastLogin: new Date().toISOString()
  });

  // Create demo profile
  const demoProfile = dbService.demoStore.create('profiles', {
    user: demoUser._id,
    headline: 'Software Engineering Student',
    bio: 'Passionate about building scalable web applications and AI tools.',
    phone: '+1 (555) 019-2834',
    location: 'San Francisco, CA',
    education: 'Bachelor of Science',
    institution: 'University of California, Berkeley',
    graduationYear: 2027,
    experienceLevel: 'Entry',
    yearsOfExperience: 1,
    preferredRoles: ['Software Engineer', 'Full Stack Developer', 'Frontend Developer', 'AI/ML Engineer'],
    preferredLocations: ['San Francisco, CA', 'Remote', 'New York, NY'],
    preferredOpportunityTypes: ['Internship', 'Job', 'Graduate Program'],
    skills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'TypeScript', 'Tailwind CSS'],
    interests: ['Web Development', 'Artificial Intelligence', 'Cloud Computing', 'Open Source'],
    careerGoals: 'To become a senior full-stack engineer and build impactful AI-powered products.',
    linkedinUrl: 'https://linkedin.com/in/demouser',
    githubUrl: 'https://github.com/demouser',
    portfolioUrl: 'https://demouser.dev',
    whatsappOptIn: true,
    emailOptIn: true,
    profileCompletion: 90
  });

  // Seed opportunities
  for (const opp of seedOpportunities) {
    dbService.demoStore.create('opportunities', opp);
  }
  const opportunities = dbService.demoStore.getAll('opportunities');

  // Create 4 sample applications
  if (opportunities.length >= 4) {
    const today = new Date();

    dbService.demoStore.create('applications', {
      user: demoUser._id,
      opportunity: opportunities[0]._id,
      status: 'Applied',
      appliedDate: new Date(today.getTime() - 5 * 84600000).toISOString(),
      nextAction: 'Follow up with recruiter',
      nextActionDate: new Date(today.getTime() + 3 * 84600000).toISOString(),
      notes: 'Applied through Google Careers portal. Referral submitted.'
    });

    dbService.demoStore.create('applications', {
      user: demoUser._id,
      opportunity: opportunities[1]._id,
      status: 'Assessment',
      appliedDate: new Date(today.getTime() - 10 * 84600000).toISOString(),
      nextAction: 'Complete online coding assessment',
      nextActionDate: new Date(today.getTime() + 2 * 84600000).toISOString(),
      notes: 'HackerRank test link received.'
    });

    dbService.demoStore.create('applications', {
      user: demoUser._id,
      opportunity: opportunities[7]._id,
      status: 'Interview',
      appliedDate: new Date(today.getTime() - 14 * 84600000).toISOString(),
      nextAction: 'Technical round 1',
      nextActionDate: new Date(today.getTime() + 4 * 84600000).toISOString(),
      interviewDate: new Date(today.getTime() + 4 * 84600000).toISOString(),
      notes: 'System design and React deep dive.'
    });

    dbService.demoStore.create('applications', {
      user: demoUser._id,
      opportunity: opportunities[2]._id,
      status: 'Saved',
      notes: 'Interested in AI research role. Refining resume.'
    });
  }

  // Generate recommendations
  const recs = await generateRecommendations(demoProfile, opportunities);
  for (const rec of recs) {
    dbService.demoStore.create('recommendations', {
      user: demoUser._id,
      opportunity: rec.opportunity._id,
      matchScore: rec.matchScore,
      matchingSkills: rec.matchingSkills,
      missingSkills: rec.missingSkills,
      reasons: rec.reasons,
      nextSteps: rec.nextSteps
    });
  }

  console.log('CareerPilot demo seed initialized');
  console.log(`Users: ${dbService.demoStore.getAll('users').length}`);
  console.log(`Opportunities: ${opportunities.length}`);
  console.log(`Applications: ${dbService.demoStore.getAll('applications').length}`);
  console.log('Recommendations generated');
  console.log('Demo mode ready');
};

const seedMongoDb = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGODB_URI is required when DEMO_MODE=false');
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected.');

    // Clear existing data
    await User.deleteMany({});
    await Profile.deleteMany({});
    await Opportunity.deleteMany({});
    await Application.deleteMany({});
    await Recommendation.deleteMany({});

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@careerpilot.demo';
    const adminPassword = process.env.ADMIN_PASSWORD || 'DemoAdmin123!';
    const adminName = process.env.ADMIN_NAME || 'CareerPilot Admin';

    const userEmail = 'demo@careerpilot.demo';
    const userPassword = 'DemoUser123!';

    // Create Admin
    const adminSalt = await bcrypt.genSalt(10);
    const adminHash = await bcrypt.hash(adminPassword, adminSalt);
    await User.create({
      name: adminName,
      email: adminEmail.toLowerCase(),
      passwordHash: adminHash,
      role: 'admin',
      isActive: true
    });

    // Create Demo User
    const demoSalt = await bcrypt.genSalt(10);
    const demoHash = await bcrypt.hash(userPassword, demoSalt);
    const demoUser = await User.create({
      name: 'Demo User',
      email: userEmail.toLowerCase(),
      passwordHash: demoHash,
      role: 'user',
      isActive: true
    });

    // Create Demo Profile
    const demoProfile = await Profile.create({
      user: demoUser._id,
      headline: 'Software Engineering Student',
      bio: 'Passionate about building scalable web applications and AI tools.',
      phone: '+1 (555) 019-2834',
      location: 'San Francisco, CA',
      education: 'Bachelor of Science',
      institution: 'University of California, Berkeley',
      graduationYear: 2027,
      experienceLevel: 'Entry',
      yearsOfExperience: 1,
      preferredRoles: ['Software Engineer', 'Full Stack Developer', 'Frontend Developer', 'AI/ML Engineer'],
      preferredLocations: ['San Francisco, CA', 'Remote', 'New York, NY'],
      preferredOpportunityTypes: ['Internship', 'Job', 'Graduate Program'],
      skills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'TypeScript', 'Tailwind CSS'],
      interests: ['Web Development', 'Artificial Intelligence', 'Cloud Computing', 'Open Source'],
      careerGoals: 'To become a senior full-stack engineer and build impactful AI-powered products.',
      linkedinUrl: 'https://linkedin.com/in/demouser',
      githubUrl: 'https://github.com/demouser',
      portfolioUrl: 'https://demouser.dev',
      whatsappOptIn: true,
      emailOptIn: true,
      profileCompletion: 90
    });

    // Seed Opportunities
    const createdOpps = await Opportunity.insertMany(seedOpportunities);

    // Create Applications
    if (createdOpps.length >= 4) {
      const today = new Date();

      await Application.create({
        user: demoUser._id,
        opportunity: createdOpps[0]._id,
        status: 'Applied',
        appliedDate: new Date(today.getTime() - 5 * 84600000),
        nextAction: 'Follow up with recruiter',
        nextActionDate: new Date(today.getTime() + 3 * 84600000),
        notes: 'Applied through Google Careers portal. Referral submitted.'
      });

      await Application.create({
        user: demoUser._id,
        opportunity: createdOpps[1]._id,
        status: 'Assessment',
        appliedDate: new Date(today.getTime() - 10 * 84600000),
        nextAction: 'Complete online coding assessment',
        nextActionDate: new Date(today.getTime() + 2 * 84600000),
        notes: 'HackerRank test link received.'
      });

      await Application.create({
        user: demoUser._id,
        opportunity: createdOpps[7]._id,
        status: 'Interview',
        appliedDate: new Date(today.getTime() - 14 * 84600000),
        nextAction: 'Technical round 1',
        nextActionDate: new Date(today.getTime() + 4 * 84600000),
        interviewDate: new Date(today.getTime() + 4 * 84600000),
        notes: 'System design and React deep dive.'
      });

      await Application.create({
        user: demoUser._id,
        opportunity: createdOpps[2]._id,
        status: 'Saved',
        notes: 'Interested in AI research role. Refining resume.'
      });
    }

    console.log('Generating recommendations...');
    const recs = await generateRecommendations(demoProfile, createdOpps);
    for (const rec of recs) {
      await Recommendation.create({
        user: demoUser._id,
        opportunity: rec.opportunity._id,
        matchScore: rec.matchScore,
        matchingSkills: rec.matchingSkills,
        missingSkills: rec.missingSkills,
        reasons: rec.reasons,
        nextSteps: rec.nextSteps
      });
    }

    console.log('CareerPilot MongoDB seed complete');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding DB: ${error.message}`);
    process.exit(1);
  }
};

if (require.main === module) {
  if (process.env.DEMO_MODE === 'true') {
    initDemoData().then(() => {
      process.exit(0);
    });
  } else {
    seedMongoDb();
  }
}

module.exports = { initDemoData, seedMongoDb };
