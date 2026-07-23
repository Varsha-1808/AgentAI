const asyncHandler = require('../utils/asyncHandler');
const dbService = require('../services/demoDatabaseService');
const calculateProfileCompletion = require('../utils/calculateProfileCompletion');
const Profile = require('../models/Profile');

exports.getProfile = asyncHandler(async (req, res) => {
  if (dbService.isDemoMode()) {
    const profile = dbService.demoStore.findOneByField('profiles', 'user', req.user.userId);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    return res.json({ success: true, data: profile });
  }

  const profile = await Profile.findOne({ user: req.user.userId });
  if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
  res.json({ success: true, data: profile });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const updateData = req.body;
  delete updateData.user;
  delete updateData.profileCompletion;

  if (dbService.isDemoMode()) {
    let profile = dbService.demoStore.findOneByField('profiles', 'user', req.user.userId);
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    
    const mergedProfile = { ...profile, ...updateData };
    mergedProfile.profileCompletion = calculateProfileCompletion(mergedProfile);
    
    const updatedProfile = dbService.demoStore.update('profiles', profile._id, mergedProfile);
    return res.json({ success: true, message: 'Profile updated', data: updatedProfile });
  }

  let profile = await Profile.findOne({ user: req.user.userId });
  if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

  Object.assign(profile, updateData);
  profile.profileCompletion = calculateProfileCompletion(profile);
  
  await profile.save();
  res.json({ success: true, message: 'Profile updated', data: profile });
});
