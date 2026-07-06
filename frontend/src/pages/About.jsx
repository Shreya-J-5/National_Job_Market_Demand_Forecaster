import React from 'react';
import { Landmark, ShieldCheck, Sparkles, BookOpen, BrainCircuit } from 'lucide-react';

const About = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Ministry Logo Banner */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm text-center space-y-4">
        <Landmark className="w-12 h-12 text-gov-blue mx-auto" />
        <h1 className="text-2xl font-extrabold text-gov-navy">National Job Market Demand Forecaster</h1>
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Ministry of Labour & Employment, Government of India</p>
      </div>

      {/* Main Info Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center space-x-2 text-gov-navy font-extrabold">
            <BookOpen className="w-5 h-5 text-gov-blue" />
            <span>Platform Objective</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-semibold">
            NJMDF is an official web portal designed to address regional employment gap analysis and predict labor demand. Built as an advanced employment intelligence hub, it tracks historical employment rates, average packages, and active vacancies across the Gujarat state.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center space-x-2 text-gov-navy font-extrabold">
            <BrainCircuit className="w-5 h-5 text-orange-500" />
            <span>AI & Machine Learning Engine</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-semibold">
            Using Gradient Boosting Regressors and Random Forest models trained on regional datasets, NJMDF performs predictive forecasting of job demands, average salary brackets, skill mismatch indicators, and customized career trajectory roadmaps.
          </p>
        </div>
      </div>

      {/* Trust elements */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-md text-center space-y-3">
        <ShieldCheck className="w-8 h-8 text-green-400 mx-auto" />
        <h3 className="font-extrabold text-sm uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-green-400">Official Portal Security & Audit</h3>
        <p className="text-xs text-slate-300 max-w-xl mx-auto leading-relaxed">
          Security audited by the National Informatics Centre (NIC). All profile matching computations, role registries, and email logs are fully encrypted.
        </p>
      </div>
    </div>
  );
};

export default About;
