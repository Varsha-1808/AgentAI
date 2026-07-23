import React, { useState, useEffect } from 'react';
import { profileApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { Save, Plus, X } from 'lucide-react';

const TagInput = ({ tags = [], onChange, placeholder }) => {
  const [input, setInput] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = input.trim();
      if (val && !tags.includes(val)) {
        onChange([...tags, val]);
        setInput('');
      }
    }
  };

  const removeTag = (tagToRemove) => {
    onChange(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((tag, index) => (
          <span key={index} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary-50 text-primary-700 text-sm font-medium border border-primary-100">
            {tag}
            <button type="button" onClick={() => removeTag(tag)} className="text-primary-400 hover:text-primary-600 focus:outline-none">
              <X size={14} />
            </button>
          </span>
        ))}
      </div>
      <input
        type="text"
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || "Type and press enter"}
        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
      />
    </div>
  );
};

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    personal: { headline: '', bio: '', phone: '', location: '' },
    education: { level: '', institution: '', fieldOfStudy: '', graduationYear: '' },
    career: { experienceLevel: '', yearsOfExperience: 0, preferredRoles: [], preferredLocations: [], openToRelocation: false },
    skillsAndInterests: { skills: [], interests: [], careerGoals: '' },
    social: { linkedin: '', github: '', portfolio: '' },
    preferences: { emailOptIn: true, whatsappOptIn: false }
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await profileApi.getProfile();
        if (res.data.data) {
          // Merge with initial state to avoid missing nested properties
          const p = res.data.data;
          setFormData({
            personal: { ...formData.personal, ...p.personal },
            education: { ...formData.education, ...p.education },
            career: { ...formData.career, ...p.career },
            skillsAndInterests: { ...formData.skillsAndInterests, ...p.skillsAndInterests },
            social: { ...formData.social, ...p.social },
            preferences: { ...formData.preferences, ...p.preferences }
          });
        }
      } catch (error) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await profileApi.updateProfile(formData);
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-fade-in">
      <PageHeader 
        title="Your Profile" 
        description="Update your details to get better AI recommendations."
        action={
          <button 
            onClick={handleSave} 
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg shadow-sm transition-colors disabled:opacity-50"
          >
            {saving ? <LoadingSpinner message="" /> : <Save size={18} />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        }
      />

      <div className="space-y-8">
        {/* Personal Info */}
        <section className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-display font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Personal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Headline</label>
              <input type="text" value={formData.personal.headline} onChange={e => handleChange('personal', 'headline', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500" placeholder="e.g. Aspiring Software Engineer" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input type="text" value={formData.personal.phone} onChange={e => handleChange('personal', 'phone', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input type="text" value={formData.personal.location} onChange={e => handleChange('personal', 'location', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500" placeholder="City, Country" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea value={formData.personal.bio} onChange={e => handleChange('personal', 'bio', e.target.value)} rows="3" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"></textarea>
            </div>
          </div>
        </section>

        {/* Career & Skills */}
        <section className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-display font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Career & Skills</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Experience Level</label>
              <select value={formData.career.experienceLevel} onChange={e => handleChange('career', 'experienceLevel', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 bg-white">
                <option value="">Select level</option>
                <option value="Student">Student</option>
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior">Senior</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
              <input type="number" min="0" value={formData.career.yearsOfExperience} onChange={e => handleChange('career', 'yearsOfExperience', Number(e.target.value))} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Roles</label>
              <TagInput tags={formData.career.preferredRoles} onChange={tags => handleChange('career', 'preferredRoles', tags)} placeholder="Add a role (e.g. Frontend Developer)" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Skills</label>
              <TagInput tags={formData.skillsAndInterests.skills} onChange={tags => handleChange('skillsAndInterests', 'skills', tags)} placeholder="Add a skill (e.g. React, Python)" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Career Goals</label>
              <textarea value={formData.skillsAndInterests.careerGoals} onChange={e => handleChange('skillsAndInterests', 'careerGoals', e.target.value)} rows="2" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500" placeholder="What are your main career objectives?"></textarea>
            </div>
          </div>
        </section>

        {/* Education & Social */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-display font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Education</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Institution</label>
                <input type="text" value={formData.education.institution} onChange={e => handleChange('education', 'institution', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
                  <input type="text" value={formData.education.level} onChange={e => handleChange('education', 'level', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500" placeholder="BSc, MSc, etc." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Grad Year</label>
                  <input type="number" value={formData.education.graduationYear} onChange={e => handleChange('education', 'graduationYear', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-display font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Social Links</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn URL</label>
                <input type="url" value={formData.social.linkedin} onChange={e => handleChange('social', 'linkedin', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">GitHub URL</label>
                <input type="url" value={formData.social.github} onChange={e => handleChange('social', 'github', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Profile;
