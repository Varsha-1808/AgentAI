const asyncHandler = require('../utils/asyncHandler');
const dbService = require('../services/demoDatabaseService');
const Opportunity = require('../models/Opportunity');

exports.getOpportunities = asyncHandler(async (req, res) => {
  const { search, type, isRemote, page = 1, limit = 10 } = req.query;

  if (dbService.isDemoMode()) {
    let opportunities = dbService.demoStore.getAll('opportunities');
    
    if (search) {
      const searchLower = search.toLowerCase();
      opportunities = opportunities.filter(o => 
        o.title.toLowerCase().includes(searchLower) || 
        o.organization.toLowerCase().includes(searchLower) ||
        o.description.toLowerCase().includes(searchLower)
      );
    }
    if (type) {
      opportunities = opportunities.filter(o => o.opportunityType === type);
    }
    if (isRemote !== undefined) {
      opportunities = opportunities.filter(o => o.isRemote === (isRemote === 'true'));
    }

    const total = opportunities.length;
    const startIndex = (page - 1) * limit;
    const paginated = opportunities.slice(startIndex, startIndex + parseInt(limit));

    return res.json({
      success: true,
      data: paginated,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  }

  const query = {};
  if (search) {
    query.$text = { $search: search };
  }
  if (type) query.opportunityType = type;
  if (isRemote !== undefined) query.isRemote = isRemote === 'true';

  const total = await Opportunity.countDocuments(query);
  const opportunities = await Opportunity.find(query)
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .sort({ postedDate: -1 });

  res.json({
    success: true,
    data: opportunities,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    }
  });
});

exports.getOpportunity = asyncHandler(async (req, res) => {
  if (dbService.isDemoMode()) {
    const opportunity = dbService.demoStore.getById('opportunities', req.params.id);
    if (!opportunity) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: opportunity });
  }

  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) return res.status(404).json({ success: false, message: 'Not found' });
  res.json({ success: true, data: opportunity });
});

exports.createOpportunity = asyncHandler(async (req, res) => {
  if (dbService.isDemoMode()) {
    const opp = dbService.demoStore.create('opportunities', req.body);
    return res.status(201).json({ success: true, data: opp });
  }

  const opp = await Opportunity.create(req.body);
  res.status(201).json({ success: true, data: opp });
});

exports.updateOpportunity = asyncHandler(async (req, res) => {
  if (dbService.isDemoMode()) {
    const opp = dbService.demoStore.update('opportunities', req.params.id, req.body);
    if (!opp) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: opp });
  }

  const opp = await Opportunity.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!opp) return res.status(404).json({ success: false, message: 'Not found' });
  res.json({ success: true, data: opp });
});

exports.deleteOpportunity = asyncHandler(async (req, res) => {
  if (dbService.isDemoMode()) {
    const success = dbService.demoStore.delete('opportunities', req.params.id);
    if (!success) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, message: 'Deleted successfully' });
  }

  const opp = await Opportunity.findByIdAndDelete(req.params.id);
  if (!opp) return res.status(404).json({ success: false, message: 'Not found' });
  res.json({ success: true, message: 'Deleted successfully' });
});
