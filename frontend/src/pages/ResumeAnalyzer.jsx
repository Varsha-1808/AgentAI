import React, { useState } from 'react';
import { resumeApi } from '../services/api';
import PageHeader from '../components/PageHeader';
import ResumeScoreCard from '../components/ResumeScoreCard';
import { UploadCloud, FileText, CheckCircle2, XCircle, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

const ResumeAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (id) => {
    setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) setFile(e.target.files[0]);
  };

  const handleAnalyze = async () => {
    if (!file && !resumeText.trim()) {
      toast.error('Please upload a file or paste your resume text');
      return;
    }
    if (!targetRole.trim()) {
      toast.error('Target role is required');
      return;
    }

    setAnalyzing(true);
    setResults(null);
    try {
      const formData = new FormData();
      if (file) formData.append('resumeFile', file);
      if (resumeText) formData.append('resumeText', resumeText);
      formData.append('targetRole', targetRole);
      if (jobDescription) formData.append('jobDescription', jobDescription);

      const res = await resumeApi.analyze(formData);
      setResults(res.data.data.analysis);
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to analyze resume');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="animate-fade-in pb-12">
      <PageHeader 
        title="Resume AI Agent" 
        description="Get instant, ATS-style feedback to optimize your resume for specific roles."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Section */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="font-display font-bold text-gray-900 mb-4">Provide Details</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Role *</label>
                <input 
                  type="text" 
                  value={targetRole} 
                  onChange={e => setTargetRole(e.target.value)}
                  placeholder="e.g. Frontend Developer"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Upload Resume</label>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary-500 transition-colors bg-gray-50">
                  <input type="file" id="resume" className="hidden" accept=".pdf,.docx,.txt" onChange={handleFileChange} />
                  <label htmlFor="resume" className="cursor-pointer flex flex-col items-center">
                    <UploadCloud className="text-gray-400 mb-2" size={32} />
                    <span className="text-sm font-medium text-primary-600">Click to upload</span>
                    <span className="text-xs text-gray-500 mt-1">PDF, DOCX, TXT (Max 5MB)</span>
                  </label>
                  {file && <div className="mt-3 text-sm text-gray-900 font-medium bg-white p-2 rounded border border-gray-200 truncate">{file.name}</div>}
                </div>
              </div>

              <div className="text-center text-xs text-gray-500 font-medium my-2 uppercase tracking-wide">OR PASTE TEXT</div>

              <div>
                <textarea 
                  value={resumeText} 
                  onChange={e => setResumeText(e.target.value)}
                  placeholder="Paste your resume text here..."
                  rows="4"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Description (Optional)</label>
                <textarea 
                  value={jobDescription} 
                  onChange={e => setJobDescription(e.target.value)}
                  placeholder="Paste JD for tailored feedback..."
                  rows="3"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                ></textarea>
              </div>

              <button 
                onClick={handleAnalyze} 
                disabled={analyzing}
                className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition-colors shadow-sm disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {analyzing ? (
                  <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Analyzing...</>
                ) : (
                  <>Analyze Resume</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2">
          {analyzing ? (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 h-full flex flex-col items-center justify-center min-h-[400px]">
              <div className="relative w-20 h-20 mb-6">
                <div className="absolute inset-0 border-4 border-primary-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                <FileText className="absolute inset-0 m-auto text-primary-500 animate-pulse" size={24} />
              </div>
              <h3 className="text-xl font-display font-bold text-gray-900 mb-2">AI is reviewing your resume</h3>
              <p className="text-gray-500 text-center max-w-sm">Simulating ATS parsing, checking formatting, and matching keywords against the target role...</p>
            </div>
          ) : results ? (
            <div className="space-y-6 animate-slide-up">
              {/* Scores */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <ResumeScoreCard label="Overall Score" score={results.overallScore} interpretation="ATS Estimate" />
                <ResumeScoreCard label="Content" score={results.scores.content} interpretation="Impact & metrics" />
                <ResumeScoreCard label="Formatting" score={results.scores.formatting} interpretation="Readability" />
                <ResumeScoreCard label="Keywords" score={results.scores.keywords} interpretation="Role alignment" />
              </div>

              {/* Insights */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-lg font-display font-bold text-gray-900">Key Insights</h3>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><CheckCircle2 className="text-success-500" size={18}/> Strengths</h4>
                    <ul className="space-y-3">
                      {results.strengths.map((s, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-success-500 mt-1.5 shrink-0"></span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><XCircle className="text-red-500" size={18}/> Weaknesses</h4>
                    <ul className="space-y-3">
                      {results.weaknesses.map((w, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0"></span> {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Keywords */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-display font-bold text-gray-900 mb-4">Keyword Analysis</h3>
                <div className="space-y-4">
                  <div>
                    <span className="text-sm font-medium text-gray-500 mb-2 block">Found in Resume</span>
                    <div className="flex flex-wrap gap-2">
                      {results.keywords.matched.map(k => (
                        <span key={k} className="px-2.5 py-1 bg-success-50 text-success-700 text-xs font-medium rounded-md border border-success-200">{k}</span>
                      ))}
                    </div>
                  </div>
                  {results.keywords.missing.length > 0 && (
                    <div>
                      <span className="text-sm font-medium text-gray-500 mb-2 block">Missing (Consider Adding)</span>
                      <div className="flex flex-wrap gap-2">
                        {results.keywords.missing.map(k => (
                          <span key={k} className="px-2.5 py-1 bg-red-50 text-red-700 text-xs font-medium rounded-md border border-red-200">{k}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Plan */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-display font-bold text-gray-900 mb-4">Action Plan</h3>
                <div className="space-y-4">
                  {results.actionPlan.map((action, i) => (
                    <div key={i} className="flex gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                      <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center shrink-0">{i + 1}</div>
                      <p className="text-gray-700 pt-1">{action}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Improved Summary */}
              {results.improvedSummary && (
                <div className="bg-gradient-to-br from-primary-50 to-indigo-50 rounded-2xl border border-primary-100 p-6 relative group">
                  <h3 className="text-lg font-display font-bold text-primary-900 mb-3">AI Suggested Summary</h3>
                  <p className="text-primary-800 text-sm leading-relaxed pr-8">{results.improvedSummary}</p>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(results.improvedSummary);
                      toast.success('Copied to clipboard!');
                    }}
                    className="absolute top-6 right-6 p-2 rounded-lg bg-white/50 text-primary-600 hover:bg-white opacity-0 group-hover:opacity-100 transition-all shadow-sm"
                    title="Copy to clipboard"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 h-full flex flex-col items-center justify-center text-center min-h-[400px]">
              <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 mb-6">
                <FileText size={32} />
              </div>
              <h3 className="text-xl font-display font-bold text-gray-900 mb-2">Ready to optimize?</h3>
              <p className="text-gray-500 max-w-sm">Upload your resume and provide a target role to get actionable AI feedback and improve your callback rate.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalyzer;
