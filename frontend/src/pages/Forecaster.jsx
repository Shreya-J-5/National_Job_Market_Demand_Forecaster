import React, { useState, useEffect } from 'react';
import { Sparkles, BrainCircuit, Landmark, HelpCircle, TrendingUp, DollarSign, Award, Target, Bot } from 'lucide-react';
import api from '../services/api';

const Forecaster = () => {
  const [activeTab, setActiveTab] = useState('demand');
  
  // States for forms and results
  // 1. Job Demand Forecast
  const [demandForm, setDemandForm] = useState({ year: 2026, month: 1, industry: 'Information Technology', district: 'Ahmedabad' });
  const [demandResult, setDemandResult] = useState(null);
  
  // 2. Salary Predictor
  const [salaryForm, setSalaryForm] = useState({ experience: 2, education: 'Bachelor', industry: 'Information Technology', location: 'Ahmedabad', num_skills: 5 });
  const [salaryResult, setSalaryResult] = useState(null);

  // 3. Skill Recommender
  const [skillForm, setSkillForm] = useState({ current_skills: '', target_industry: 'Information Technology' });
  const [skillResult, setSkillResult] = useState(null);

  // 4. Career Recommender
  const [careerForm, setCareerForm] = useState({ skills: '', education: 'Bachelor', experience: 2, preferred_industry: 'Information Technology' });
  const [careerResult, setCareerResult] = useState(null);

  // 5. AI Bot
  const [botResult, setBotResult] = useState(null);

  // 6. Industry Growth
  const [industryGrowth, setIndustryGrowth] = useState(null);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchIndustryGrowth();
    fetchAIBotAnalysis();
  }, []);

  const fetchIndustryGrowth = async () => {
    try {
      const res = await api.get('ml/industry-growth/');
      setIndustryGrowth(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAIBotAnalysis = async () => {
    try {
      const res = await api.get('ml/analysis/?type=trends');
      setBotResult(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDemandForecast = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('ml/predict/job-demand/', demandForm);
      setDemandResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSalaryPredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('ml/predict/salary/', salaryForm);
      setSalaryResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSkillRecommend = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('ml/predict/skills/', {
        current_skills: skillForm.current_skills.split(',').map(s => s.trim()).filter(Boolean),
        target_industry: skillForm.target_industry
      });
      setSkillResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCareerRecommend = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('ml/predict/career/', {
        skills: careerForm.skills.split(',').map(s => s.trim()).filter(Boolean),
        education: careerForm.education,
        experience: careerForm.experience,
        preferred_industry: careerForm.preferred_industry
      });
      setCareerResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gov-navy flex items-center">
            <BrainCircuit className="w-7 h-7 text-gov-blue mr-2" />
            AI Employment Prediction Engine
          </h1>
          <p className="text-sm text-slate-500 font-semibold mt-1">
            Official machine learning models for forecasting workforce demands and career planning.
          </p>
        </div>
        <div className="flex space-x-2">
          <span className="bg-orange-100 text-orange-800 text-xs font-bold px-3 py-1 rounded-full border border-orange-200">
            Model Version: 1.0.0
          </span>
          <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full border border-green-200">
            Status: Active
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-px">
        {[
          { id: 'demand', label: 'Job Demand Forecasting', icon: TrendingUp },
          { id: 'salary', label: 'Salary Predictor', icon: DollarSign },
          { id: 'skills', label: 'Skill Recommendations', icon: Award },
          { id: 'career', label: 'Career Planner', icon: Target },
          { id: 'bot', label: 'AI Government Agent', icon: Bot },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-5 py-3 rounded-t-xl text-sm font-bold border-t border-x transition-all ${
                activeTab === tab.id
                  ? 'border-slate-200 bg-white text-gov-blue border-b-2 border-b-gov-blue'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm min-h-[400px]">
        {/* 1. Demand Forecasting */}
        {activeTab === 'demand' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-extrabold text-lg text-gov-navy">Job Demand Predictor</h3>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                Enter your target industry, district, and time period to run an AI forecasting model based on historical employment statistics.
              </p>
              
              <form onSubmit={handleDemandForecast} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Target Year</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                      value={demandForm.year}
                      onChange={(e) => setDemandForm({ ...demandForm, year: parseInt(e.target.value) })}
                    >
                      <option value="2026">2026</option>
                      <option value="2027">2027</option>
                      <option value="2028">2028</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Month</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                      value={demandForm.month}
                      onChange={(e) => setDemandForm({ ...demandForm, month: parseInt(e.target.value) })}
                    >
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('en', { month: 'long' })}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Industry / Sector</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                    value={demandForm.industry}
                    onChange={(e) => setDemandForm({ ...demandForm, industry: e.target.value })}
                  >
                    <option value="Information Technology">Information Technology</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Education">Education</option>
                    <option value="Finance & Banking">Finance & Banking</option>
                    <option value="Pharmaceuticals">Pharmaceuticals</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Gujarat District</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                    value={demandForm.district}
                    onChange={(e) => setDemandForm({ ...demandForm, district: e.target.value })}
                  >
                    <option value="Ahmedabad">Ahmedabad</option>
                    <option value="Surat">Surat</option>
                    <option value="Vadodara">Vadodara</option>
                    <option value="Rajkot">Rajkot</option>
                    <option value="Gandhinagar">Gandhinagar</option>
                  </select>
                </div>

                <button type="submit" disabled={loading} className="bg-gov-blue hover:bg-gov-navy text-white text-sm font-bold py-2.5 px-6 rounded-xl transition-all shadow disabled:opacity-50">
                  {loading ? 'Forecasting...' : 'Predict Demand'}
                </button>
              </form>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 flex flex-col justify-center items-center text-center">
              {demandResult ? (
                <div className="space-y-4">
                  <h4 className="text-slate-500 text-xs font-extrabold uppercase tracking-wider">AI Forecast Result</h4>
                  <div className="text-5xl font-extrabold text-gov-blue">{demandResult.predicted_demand}</div>
                  <p className="text-xs text-slate-600 font-semibold max-w-xs mx-auto">
                    Predicted active vacancies in {demandForm.industry} sector for {demandForm.district} in {new Date(0, demandForm.month - 1).toLocaleString('en', { month: 'long' })} {demandForm.year}.
                  </p>
                  <div className="bg-green-100 text-green-800 text-[10px] font-bold px-3 py-1 rounded-full inline-block border border-green-200">
                    Confidence Interval: {(demandResult.confidence * 100).toFixed(0)}%
                  </div>
                </div>
              ) : (
                <div className="text-slate-400 text-sm italic font-semibold">Submit parameters to see AI predictions.</div>
              )}
            </div>
          </div>
        )}

        {/* 2. Salary Predictor */}
        {activeTab === 'salary' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-extrabold text-lg text-gov-navy">Salary Trend Predictor</h3>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                Predict average salary brackets in Gujarat based on experience level, qualifications, industry type, and number of tech skills.
              </p>
              
              <form onSubmit={handleSalaryPredict} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Years of Experience</label>
                    <input 
                      type="number" 
                      min="0"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                      value={salaryForm.experience}
                      onChange={(e) => setSalaryForm({ ...salaryForm, experience: parseInt(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Number of Skills</label>
                    <input 
                      type="number" 
                      min="1"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                      value={salaryForm.num_skills}
                      onChange={(e) => setSalaryForm({ ...salaryForm, num_skills: parseInt(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Highest Education</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                    value={salaryForm.education}
                    onChange={(e) => setSalaryForm({ ...salaryForm, education: e.target.value })}
                  >
                    <option value="Bachelor">Bachelor Degree</option>
                    <option value="Master">Master Degree</option>
                    <option value="Diploma">Diploma / Vocational</option>
                    <option value="PhD">Doctorate (PhD)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Industry Sector</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                    value={salaryForm.industry}
                    onChange={(e) => setSalaryForm({ ...salaryForm, industry: e.target.value })}
                  >
                    <option value="Information Technology">Information Technology</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Finance & Banking">Finance & Banking</option>
                    <option value="Pharmaceuticals">Pharmaceuticals</option>
                  </select>
                </div>

                <button type="submit" disabled={loading} className="bg-gov-blue hover:bg-gov-navy text-white text-sm font-bold py-2.5 px-6 rounded-xl transition-all shadow disabled:opacity-50">
                  {loading ? 'Analyzing...' : 'Predict Salary'}
                </button>
              </form>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 flex flex-col justify-center items-center text-center">
              {salaryResult ? (
                <div className="space-y-4">
                  <h4 className="text-slate-500 text-xs font-extrabold uppercase tracking-wider">Estimated Monthly Salary</h4>
                  <div className="text-4xl font-extrabold text-gov-blue flex items-center justify-center">
                    <DollarSign className="w-8 h-8 text-gov-blue" />
                    <span>{salaryResult.predicted_salary.toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold">
                    Expected Salary Range: ₹{salaryResult.salary_range?.min.toLocaleString('en-IN')} - ₹{salaryResult.salary_range?.max.toLocaleString('en-IN')}
                  </p>
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-3 py-1 rounded-full font-bold">
                    Gujarat Region Analysis
                  </span>
                </div>
              ) : (
                <div className="text-slate-400 text-sm italic font-semibold">Submit parameters to see AI predictions.</div>
              )}
            </div>
          </div>
        )}

        {/* 3. Skill Recommendations */}
        {activeTab === 'skills' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-extrabold text-lg text-gov-navy">AI Skill Gap Analyser</h3>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                Add your current skills and target sector to identify educational gaps and receive certified skill recommendations.
              </p>
              
              <form onSubmit={handleSkillRecommend} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Current Skills (comma-separated)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Python, SQL, Excel"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                    value={skillForm.current_skills}
                    onChange={(e) => setSkillForm({ ...skillForm, current_skills: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Target Industry</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                    value={skillForm.target_industry}
                    onChange={(e) => setSkillForm({ ...skillForm, target_industry: e.target.value })}
                  >
                    <option value="Information Technology">Information Technology</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Finance & Banking">Finance & Banking</option>
                    <option value="Pharmaceuticals">Pharmaceuticals</option>
                  </select>
                </div>

                <button type="submit" disabled={loading} className="bg-gov-blue hover:bg-gov-navy text-white text-sm font-bold py-2.5 px-6 rounded-xl transition-all shadow disabled:opacity-50">
                  {loading ? 'Analyzing gaps...' : 'Analyze Gaps'}
                </button>
              </form>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 space-y-4">
              {skillResult ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-slate-800 text-sm font-bold">Skills In Demand for {skillForm.target_industry}</h4>
                    <p className="text-[11px] text-slate-500">Skills recommended to make your profile standout:</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {skillResult.recommended_skills?.map((sk, idx) => (
                      <span key={idx} className="bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-1 rounded-full border border-indigo-200">
                        {sk}
                      </span>
                    ))}
                  </div>

                  <div className="border-t border-slate-200 pt-4">
                    <h4 className="text-slate-800 text-sm font-bold mb-2">Overall Profile Match</h4>
                    <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                      <div className="bg-gov-blue h-full" style={{ width: `${skillResult.match_percentage}%` }}></div>
                    </div>
                    <span className="text-xs text-slate-500 font-semibold mt-1 block">Your current profile matches {skillResult.match_percentage}% of target roles.</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-400 text-sm italic font-semibold">Submit details to analyze profile gaps.</div>
              )}
            </div>
          </div>
        )}

        {/* 4. Career Planner */}
        {activeTab === 'career' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-extrabold text-lg text-gov-navy">AI Career Path Planner</h3>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                Let the AI recommend optimal career paths, growth prospects, and potential roles based on your education and experience.
              </p>
              
              <form onSubmit={handleCareerRecommend} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Skills (comma-separated)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Python, AWS, Docker"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                    value={careerForm.skills}
                    onChange={(e) => setCareerForm({ ...careerForm, skills: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Education</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                      value={careerForm.education}
                      onChange={(e) => setCareerForm({ ...careerForm, education: e.target.value })}
                    >
                      <option value="Bachelor">Bachelor Degree</option>
                      <option value="Master">Master Degree</option>
                      <option value="PhD">PhD</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Experience (years)</label>
                    <input 
                      type="number" 
                      min="0"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                      value={careerForm.experience}
                      onChange={(e) => setCareerForm({ ...careerForm, experience: parseInt(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Preferred Sector</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue"
                    value={careerForm.preferred_industry}
                    onChange={(e) => setCareerForm({ ...careerForm, preferred_industry: e.target.value })}
                  >
                    <option value="Information Technology">Information Technology</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Finance & Banking">Finance & Banking</option>
                  </select>
                </div>

                <button type="submit" disabled={loading} className="bg-gov-blue hover:bg-gov-navy text-white text-sm font-bold py-2.5 px-6 rounded-xl transition-all shadow disabled:opacity-50">
                  {loading ? 'Generating roadmap...' : 'Generate Career Paths'}
                </button>
              </form>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 space-y-4">
              {careerResult ? (
                <div className="space-y-4">
                  <h4 className="text-slate-800 text-sm font-bold border-b border-slate-200 pb-2">Recommended Roles in {careerForm.preferred_industry}</h4>
                  <div className="space-y-3">
                    {careerResult.career_paths?.map((path, idx) => (
                      <div key={idx} className="bg-white p-3.5 rounded-xl border border-slate-200 flex justify-between items-center shadow-sm">
                        <div>
                          <h5 className="font-bold text-xs text-slate-800">{path.role}</h5>
                          <span className="text-[10px] text-slate-400 font-semibold">Growth Potential: <strong className="text-gov-blue">{path.growth}</strong></span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-extrabold text-gov-green">Suitability: {(path.suitability * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-400 text-sm italic font-semibold">Submit parameters to plan career trajectory.</div>
              )}
            </div>
          </div>
        )}

        {/* 5. AI Government Agent */}
        {activeTab === 'bot' && (
          <div className="space-y-6">
            <div className="flex items-center space-x-2 text-gov-navy border-b border-slate-200 pb-3">
              <Bot className="w-6 h-6 text-gov-blue animate-bounce" />
              <h3 className="font-extrabold text-lg">AI Employment Analysis Bot</h3>
            </div>
            
            {botResult ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100">
                    <h4 className="font-bold text-sm text-gov-navy mb-2">Executive Summary</h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-semibold">{botResult.summary}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-bold text-sm text-gov-navy">Key AI Insights</h4>
                    <ul className="list-disc list-inside text-xs text-slate-600 space-y-2.5 font-medium pl-2">
                      {botResult.insights?.map((ins, idx) => (
                        <li key={idx} className="leading-relaxed">{ins}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-orange-50/50 p-5 rounded-2xl border border-orange-100 space-y-3">
                    <h4 className="font-bold text-sm text-orange-800">Policy Recommendations</h4>
                    <div className="space-y-2.5">
                      {botResult.recommendations?.map((rec, idx) => (
                        <div key={idx} className="text-xs text-slate-600 leading-relaxed font-medium">
                          <strong>{idx + 1}.</strong> {rec}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                    <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wider">State Statistics Summary</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Employment</span>
                        <span className="text-sm font-extrabold text-gov-green">{botResult.key_metrics?.employment_rate}%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Unemployment</span>
                        <span className="text-sm font-extrabold text-red-500">{botResult.key_metrics?.unemployment_rate}%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">New Jobs</span>
                        <span className="text-sm font-extrabold text-slate-700">{botResult.key_metrics?.new_jobs_created?.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">GDP Growth</span>
                        <span className="text-sm font-extrabold text-gov-blue">{botResult.key_metrics?.gdp_growth}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 italic font-semibold">Loading AI Report Insights...</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Forecaster;
