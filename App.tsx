import React, { useState } from 'react';
import { Page, User } from './types';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import Dashboard from './components/Dashboard';
import StudyInterface from './components/StudyInterface';
import { BookOpen, LogOut, Menu, X } from 'lucide-react';
import Button from './components/Button';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogin = (name: string) => {
    setUser({ name, email: `${name.toLowerCase().replace(' ', '.')}@example.com` });
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('landing');
  };

  // Simple Router Switch
  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        // Get Started leads to Signup now
        return <LandingPage onGetStarted={() => setCurrentPage('signup')} />;
      case 'login':
        return <LoginPage onLogin={handleLogin} onBack={() => setCurrentPage('landing')} onSignupClick={() => setCurrentPage('signup')} />;
      case 'signup':
        return <SignupPage onSignup={handleLogin} onLoginClick={() => setCurrentPage('login')} />;
      case 'dashboard':
        return <Dashboard user={user} onNavigate={setCurrentPage} />;
      case 'study':
        return <StudyInterface onBack={() => setCurrentPage('dashboard')} />;
      default:
        return <LandingPage onGetStarted={() => setCurrentPage('signup')} />;
    }
  };

  const isAuthPage = currentPage === 'dashboard' || currentPage === 'study';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div 
              className="flex items-center cursor-pointer gap-2" 
              onClick={() => setCurrentPage(user ? 'dashboard' : 'landing')}
            >
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-xl text-slate-900">StudyFlow AI</span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-4">
              {!user ? (
                <>
                  <Button variant="ghost" onClick={() => setCurrentPage('landing')}>Features</Button>
                  <Button variant="ghost" onClick={() => setCurrentPage('landing')}>Pricing</Button>
                  <Button variant="secondary" onClick={() => setCurrentPage('login')}>Log In</Button>
                  <Button variant="primary" onClick={() => setCurrentPage('signup')}>Sign Up for Free</Button>
                </>
              ) : (
                <>
                  <span className="text-sm text-slate-600 mr-2">Welcome, {user.name}</span>
                  {currentPage !== 'dashboard' && (
                    <Button variant="ghost" size="sm" onClick={() => setCurrentPage('dashboard')}>Dashboard</Button>
                  )}
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" /> Log Out
                  </Button>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-500 hover:text-slate-700 focus:outline-none"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 p-4 space-y-2 shadow-lg">
            {!user ? (
              <>
                <Button fullWidth variant="ghost" onClick={() => { setCurrentPage('landing'); setIsMobileMenuOpen(false); }}>Features</Button>
                <Button fullWidth variant="secondary" onClick={() => { setCurrentPage('login'); setIsMobileMenuOpen(false); }}>Log In</Button>
                <Button fullWidth variant="primary" onClick={() => { setCurrentPage('signup'); setIsMobileMenuOpen(false); }}>Sign Up</Button>
              </>
            ) : (
              <>
                <div className="px-2 py-2 text-sm text-slate-600">Signed in as {user.name}</div>
                <Button fullWidth variant="ghost" onClick={() => { setCurrentPage('dashboard'); setIsMobileMenuOpen(false); }}>Dashboard</Button>
                <Button fullWidth variant="outline" onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}>Log Out</Button>
              </>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col">
        {renderPage()}
      </main>

      {/* Footer (only on landing) */}
      {!isAuthPage && (
        <footer className="bg-white border-t border-slate-200 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-sm">
            <p>&copy; 2024 StudyFlow AI. All rights reserved.</p>
            <div className="mt-4 space-x-4">
              <a href="#" className="hover:text-slate-900">Privacy Policy</a>
              <a href="#" className="hover:text-slate-900">Terms of Service</a>
              <a href="#" className="hover:text-slate-900">Contact Us</a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default App;