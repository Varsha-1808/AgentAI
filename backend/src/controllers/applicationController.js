const asyncHandler = require('../utils/asyncHandler');
const dbService = require('../services/demoDatabaseService');
const Application = require('../models/Application');

exports.getApplications = asyncHandler(async (req, res) => {
  if (dbService.isDemoMode()) {
    const apps = dbService.demoStore.findByField('applications', 'user', req.user.userId);
    const populated = apps.map(app => {
      const opp = dbService.demoStore.getById('opportunities', app.opportunity);
      return { ...app, opportunity: opp };
    });
    return res.json({ success: true, data: populated });
  }

  const applications = await Application.find({ user: req.user.userId })
    .populate('opportunity')
    .sort({ updatedAt: -1 });

  res.json({ success: true, data: applications });
});

exports.createApplication = asyncHandler(async (req, res) => {
  const { opportunityId, opportunity, status, notes, appliedDate, nextAction, nextActionDate, interviewDate } = req.body;
  const oppId = opportunityId || opportunity;

  if (!oppId) {
    return res.status(400).json({ success: false, message: 'Opportunity ID is required' });
  }

  if (dbService.isDemoMode()) {
    const allApps = dbService.demoStore.findByField('applications', 'user', req.user.userId);
    const exists = allApps.find(a => a.opportunity === oppId);
    
    if (exists) {
      return res.status(400).json({ success: false, message: 'Application already exists for this opportunity' });
    }

    const app = dbService.demoStore.create('applications', {
      user: req.user.userId,
      opportunity: oppId,
      status: status || 'Saved',
      notes: notes || '',
      nextAction: nextAction || '',
      nextActionDate: nextActionDate || null,
      interviewDate: interviewDate || null,
      appliedDate: appliedDate || (status && status !== 'Saved' ? new Date().toISOString() : null)
    });

    const populatedOpp = dbService.demoStore.getById('opportunities', oppId);
    return res.status(201).json({ 
      success: true, 
      message: 'Application created successfully', 
      data: { ...app, opportunity: populatedOpp } 
    });
  }

  const exists = await Application.findOne({ user: req.user.userId, opportunity: oppId });
  if (exists) {
    return res.status(400).json({ success: false, message: 'Application already exists for this opportunity' });
  }

  const app = await Application.create({
    user: req.user.userId,
    opportunity: oppId,
    status: status || 'Saved',
    notes,
    nextAction,
    nextActionDate,
    interviewDate,
    appliedDate: appliedDate || (status && status !== 'Saved' ? new Date() : null)
  });

  const populated = await app.populate('opportunity');
  res.status(201).json({ success: true, message: 'Application created successfully', data: populated });
});

exports.updateApplication = asyncHandler(async (req, res) => {
  if (dbService.isDemoMode()) {
    const app = dbService.demoStore.getById('applications', req.params.id);
    if (!app || app.user !== req.user.userId) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    
    if (req.body.status === 'Applied' && app.status !== 'Applied' && !app.appliedDate) {
      req.body.appliedDate = new Date().toISOString();
    }
    
    const updated = dbService.demoStore.update('applications', req.params.id, req.body);
    const opp = dbService.demoStore.getById('opportunities', updated.opportunity);
    return res.json({ success: true, data: { ...updated, opportunity: opp } });
  }

  const app = await Application.findOne({ _id: req.params.id, user: req.user.userId });
  if (!app) {
    return res.status(404).json({ success: false, message: 'Application not found' });
  }

  if (req.body.status !== 'Saved' && !app.appliedDate) {
    req.body.appliedDate = new Date();
  }

  Object.assign(app, req.body);
  await app.save();
  await app.populate('opportunity');

  res.json({ success: true, data: app });
});

exports.deleteApplication = asyncHandler(async (req, res) => {
  if (dbService.isDemoMode()) {
    const app = dbService.demoStore.getById('applications', req.params.id);
    if (!app || app.user !== req.user.userId) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    dbService.demoStore.delete('applications', req.params.id);
    return res.json({ success: true, message: 'Deleted successfully' });
  }

  const app = await Application.findOneAndDelete({ _id: req.params.id, user: req.user.userId });
  if (!app) {
    return res.status(404).json({ success: false, message: 'Application not found' });
  }

  res.json({ success: true, message: 'Deleted successfully' });
});
