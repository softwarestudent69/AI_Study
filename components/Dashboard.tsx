import React, { useState, useEffect } from 'react';
import { User, Page, Course } from '../types';
import Button from './Button';
import { Upload, MessageSquare, Zap, Lightbulb, PlayCircle, Plus } from 'lucide-react';
import { coursesAPI } from '../services/api';

interface DashboardProps {
  user: User | null;
  onNavigate: (page: Page) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [creatingCourse, setCreatingCourse] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await coursesAPI.getAll();
      setCourses(data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;

    setCreatingCourse(true);
    try {
      const colors = ['#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#F59E0B'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      await coursesAPI.create(newCourseTitle, randomColor);
      setNewCourseTitle('');
      setShowCreateCourse(false);
      await fetchCourses();
    } catch (error) {
      console.error('Failed to create course:', error);
    } finally {
      setCreatingCourse(false);
    }
  };

  const getColorClass = (color: string) => {
    const colorMap: Record<string, string> = {
      '#3B82F6': 'bg-blue-500',
      '#6366F1': 'bg-indigo-500',
      '#8B5CF6': 'bg-purple-500',
      '#EC4899': 'bg-pink-500',
      '#F59E0B': 'bg-amber-500',
    };
    return colorMap[color] || 'bg-blue-500';
  };

  return (
    <div className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-3xl p-8 mb-10 shadow-sm relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">
            Welcome back, {user?.name.split(' ')[0]}.
          </h2>
          <p className="text-slate-600 mb-8 max-w-xl">
            Continue your learning journey. You have {courses.length} active course{courses.length !== 1 ? 's' : ''}.
          </p>
          <div className="flex flex-wrap gap-4">
             <Button variant="primary" size="lg" className="rounded-full shadow-lg shadow-blue-200" onClick={() => setShowCreateCourse(!showCreateCourse)}>
                <Plus className="h-5 w-5 mr-2" /> Create New Course
             </Button>
             {courses.length > 0 && (
               <Button variant="secondary" size="lg" className="rounded-full border-blue-200 text-blue-700 hover:bg-white" onClick={() => onNavigate('study')}>
                  <MessageSquare className="h-5 w-5 mr-2" /> Start Studying
               </Button>
             )}
          </div>
          {showCreateCourse && (
            <form onSubmit={handleCreateCourse} className="mt-6 flex gap-3">
              <input
                type="text"
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
                placeholder="Enter course title..."
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={creatingCourse}
              />
              <Button type="submit" disabled={creatingCourse || !newCourseTitle.trim()}>
                {creatingCourse ? 'Creating...' : 'Create'}
              </Button>
              <Button variant="secondary" onClick={() => setShowCreateCourse(false)} type="button">
                Cancel
              </Button>
            </form>
          )}
        </div>
        {/* Abstract decorative circles */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-200 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute top-1/2 -right-12 w-48 h-48 bg-purple-200 rounded-full opacity-30 blur-2xl"></div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Study Sessions */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Your Courses</h3>
          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading courses...</div>
          ) : courses.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-100">
              <p className="text-slate-500 mb-4">No courses yet. Create your first course to get started!</p>
              <Button onClick={() => setShowCreateCourse(true)}>
                <Plus className="h-4 w-4 mr-2" /> Create Course
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {courses.map((course) => (
                <div key={course.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                   <div>
                     <h4 className="font-bold text-lg text-slate-900 mb-4">{course.title}</h4>
                     <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
                       <span>Progress</span>
                       <span className="font-medium">{course.progress}%</span>
                     </div>
                     <div className="w-full bg-slate-100 rounded-full h-2 mb-6">
                       <div
                         className={`${getColorClass(course.color)} h-2 rounded-full transition-all duration-500`}
                         style={{ width: `${course.progress}%` }}
                       ></div>
                     </div>
                   </div>
                   <Button variant="outline" fullWidth onClick={() => onNavigate('study')}>
                     Start Studying
                   </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Tools & Insights */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Quick Tools & Insights</h3>
          
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start space-x-4 cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => onNavigate('study')}>
            <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900">Generate Flashcards</h4>
              <p className="text-sm text-slate-500 mt-1">Review your recent notes and create a new deck.</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start space-x-4">
             <div className="bg-purple-100 p-3 rounded-xl text-purple-600">
              <Lightbulb className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900">AI Insights</h4>
              <p className="text-sm text-slate-500 mt-1">Based on your chat, focus on "Mitosis" in Biology.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
