import React from 'react';
import { Link } from 'react-router-dom';
import { Brain, FileText, Bell, ChevronRight, ArrowRight, Star, Target, Zap } from 'lucide-react';
import Navbar from '../components/Navbar';

const Landing = () => {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-100 rounded-full blur-3xl opacity-50 pointer-events-none -z-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 text-primary-700 font-medium text-sm mb-8 animate-fade-in border border-primary-100">
            <span className="flex h-2 w-2 rounded-full bg-primary-600 animate-pulse"></span>
            Meet CareerPilot AI 2.0
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-extrabold text-gray-900 tracking-tight mb-6 animate-slide-up">
            Navigate Your Career with <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-accent-600">AI-Powered</span> Guidance
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Discover tailored opportunities, optimize your resume for ATS, and track your applications all in one smart platform built for ambitious professionals.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/signup" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2 text-lg">
              Get Started for Free <ArrowRight size={20} />
            </Link>
            <Link to="/opportunities" className="w-full sm:w-auto px-8 py-4 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 text-lg">
              Browse Opportunities
            </Link>
          </div>

          <div className="mt-20 pt-10 border-t border-gray-100 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <p className="text-sm font-medium text-gray-400 mb-6 uppercase tracking-wider">Trusted by professionals at</p>
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
              {['Google', 'Microsoft', 'Amazon', 'Meta', 'Apple'].map(company => (
                <div key={company} className="text-xl font-display font-bold text-gray-800">{company}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">A Suite of AI Agents Working for You</h2>
            <p className="text-lg text-gray-600">Our intelligent agents work around the clock to analyze, match, and notify you about the best steps for your career.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                color: 'text-primary-600',
                bg: 'bg-primary-100',
                title: 'Career Match Agent',
                description: 'Analyzes your profile against thousands of opportunities to find the perfect fit with high precision.'
              },
              {
                icon: FileText,
                color: 'text-accent-600',
                bg: 'bg-accent-100',
                title: 'Resume AI Agent',
                description: 'Critiques your resume line-by-line, suggesting ATS-friendly improvements for specific roles.'
              },
              {
                icon: Bell,
                color: 'text-success-600',
                bg: 'bg-success-100',
                title: 'Notification Agent',
                description: 'Keeps track of application deadlines and sends smart reminders so you never miss an opportunity.'
              }
            ].map((feature, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-card-hover transition-all duration-300 border border-gray-100">
                <div className={`w-14 h-14 rounded-xl ${feature.bg} ${feature.color} flex items-center justify-center mb-6`}>
                  <feature.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">How CareerPilot Works</h2>
            <p className="text-lg text-gray-600">Your journey to your dream job, simplified and supercharged.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gray-100 -z-10"></div>
            
            {[
              { num: '01', title: 'Create Profile', desc: 'Tell us about your skills, experience, and career goals.' },
              { num: '02', title: 'Get Matches', desc: 'Our AI finds opportunities with high match scores just for you.' },
              { num: '03', title: 'Optimize Resume', desc: 'Tailor your resume for specific roles using AI feedback.' },
              { num: '04', title: 'Track & Apply', desc: 'Manage deadlines and application statuses in one dashboard.' }
            ].map((step, i) => (
              <div key={i} className="relative flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-white border-4 border-primary-50 text-primary-600 font-display font-bold text-xl flex items-center justify-center mb-6 shadow-sm">
                  {step.num}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gray-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900 to-accent-900 opacity-50"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: 'Opportunities', value: '10,000+' },
              { label: 'Match Accuracy', value: '95%' },
              { label: 'Partner Companies', value: '500+' },
              { label: 'AI Support', value: '24/7' }
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-4xl md:text-5xl font-display font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300">{stat.value}</div>
                <div className="text-gray-400 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-primary-600 to-accent-600 rounded-3xl p-10 md:p-16 text-center text-white relative shadow-xl">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 rounded-3xl"></div>
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-6 relative z-10">Ready to Launch Your Career?</h2>
            <p className="text-lg md:text-xl text-primary-100 mb-10 max-w-2xl mx-auto relative z-10">Join thousands of professionals who have accelerated their career growth with CareerPilot AI.</p>
            <Link to="/signup" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-primary-700 font-bold hover:bg-gray-50 transition-colors shadow-lg relative z-10 text-lg">
              Create Your Free Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-xl font-display font-bold text-gray-900">
            CareerPilot<span className="text-primary-600">.ai</span>
          </div>
          <div className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} CareerPilot AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
