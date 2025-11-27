import React from 'react';
import { MessageSquare, Zap, Layers } from 'lucide-react';
import Button from './Button';

interface LandingPageProps {
  onGetStarted: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 to-teal-500 text-white min-h-[calc(100vh-64px)] flex items-center justify-center rounded-br-[0px] md:rounded-b-[80px] relative overflow-hidden">
        
         {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-blue-400 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-teal-400 rounded-full blur-[100px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 flex flex-col items-center">
            <h1 className="text-6xl md:text-9xl font-bold leading-tight tracking-tight mb-8 drop-shadow-sm">
              Learn Anything
            </h1>
            <p className="text-xl md:text-3xl text-blue-50 max-w-3xl mx-auto opacity-90 mb-12 font-light leading-relaxed">
              Master your studies with our AI-powered learning companion.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-6 w-full max-w-md">
              <Button 
                variant="secondary" 
                size="lg" 
                onClick={onGetStarted}
                className="font-bold text-blue-700 border-none shadow-2xl hover:bg-blue-50 px-10 py-5 text-xl rounded-full w-full"
              >
                Get Started for Free
              </Button>
            </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900">Key Features</h2>
          <p className="mt-4 text-slate-600">Everything you need to excel in your classes.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<Layers className="h-8 w-8 text-blue-600" />}
            title="Smart Upload"
            description="Easily upload course materials, PDFs, and notes. Our AI analyzes and organizes everything."
          />
          <FeatureCard 
            icon={<MessageSquare className="h-8 w-8 text-teal-600" />}
            title="Interactive AI Chat"
            description="Chat with your personal AI tutor. Ask questions, get explanations, and deepen your understanding."
          />
          <FeatureCard 
            icon={<Zap className="h-8 w-8 text-indigo-600" />}
            title="Instant Flashcards"
            description="Generate study decks from your content automatically. Review efficiently with spaced repetition."
          />
        </div>
      </div>

      {/* How it works */}
      <div className="bg-white py-20 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-12">
             <Step number="1" title="Upload" desc="Upload your course PDFs or notes." />
             <Step number="2" title="Chat" desc="Ask the AI to explain complex topics." />
             <Step number="3" title="Master" desc="Test yourself with generated flashcards." />
          </div>
        </div>
      </div>
    </div>
  );
};

const FeatureCard: React.FC<{icon: React.ReactNode, title: string, description: string}> = ({ icon, title, description }) => (
  <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="bg-slate-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
    <p className="text-slate-600 leading-relaxed">{description}</p>
  </div>
);

const Step: React.FC<{number: string, title: string, desc: string}> = ({ number, title, desc }) => (
  <div className="flex flex-col items-center text-center">
    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-xl mb-4">
      {number}
    </div>
    <h4 className="font-bold text-lg mb-2">{title}</h4>
    <p className="text-slate-600">{desc}</p>
  </div>
);

export default LandingPage;