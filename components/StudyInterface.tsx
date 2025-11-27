import React, { useState, useRef, useEffect } from 'react';
import { FileText, Send, Sparkles, RefreshCw, X, UploadCloud, ChevronLeft, Trash2 } from 'lucide-react';
import Button from './Button';
import { ChatMessage, Flashcard, Resource, Course } from '../types';
import { documentsAPI, chatAPI, coursesAPI } from '../services/api';

interface StudyInterfaceProps {
  onBack: () => void;
}

const StudyInterface: React.FC<StudyInterfaceProps> = ({ onBack }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [isGeneratingCards, setIsGeneratingCards] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingDocs, setLoadingDocs] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load courses on mount
  useEffect(() => {
    fetchCourses();
  }, []);

  // Load documents and chat history when course is selected
  useEffect(() => {
    if (selectedCourseId) {
      fetchDocuments();
      fetchChatHistory();
      fetchFlashcards();
    }
  }, [selectedCourseId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchCourses = async () => {
    try {
      const data = await coursesAPI.getAll();
      setCourses(data);
      if (data.length > 0) {
        setSelectedCourseId(data[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoadingCourses(false);
    }
  };

  const fetchDocuments = async () => {
    if (!selectedCourseId) return;
    setLoadingDocs(true);
    try {
      const data = await documentsAPI.getByCourse(selectedCourseId);
      setResources(data);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoadingDocs(false);
    }
  };

  const fetchChatHistory = async () => {
    if (!selectedCourseId) return;
    try {
      const data = await chatAPI.getHistory(selectedCourseId);
      const formattedMessages = data.map((msg: any) => ({
        id: msg.id,
        role: msg.role,
        text: msg.content,
        timestamp: new Date(msg.created_at).getTime()
      }));

      if (formattedMessages.length === 0) {
        setMessages([{
          id: 'welcome',
          role: 'model',
          text: 'Hello! I am your AI Study Buddy. Upload some study materials and I can help you understand them. What would you like to study today?',
          timestamp: Date.now()
        }]);
      } else {
        setMessages(formattedMessages);
      }
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
      setMessages([{
        id: 'welcome',
        role: 'model',
        text: 'Hello! I am your AI Study Buddy. Upload some study materials and I can help you understand them. What would you like to study today?',
        timestamp: Date.now()
      }]);
    }
  };

  const fetchFlashcards = async () => {
    if (!selectedCourseId) return;
    try {
      const data = await chatAPI.getFlashcards(selectedCourseId);
      const formattedCards = data.map((card: any) => ({
        id: card.id,
        front: card.front,
        back: card.back,
        isFlipped: false
      }));
      setFlashcards(formattedCards);
    } catch (error) {
      console.error('Failed to fetch flashcards:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !selectedCourseId) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        text: msg.text
      }));

      const responseText = await chatAPI.sendMessage(input, selectedCourseId, conversationHistory);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error: any) {
      console.error('Failed to send message:', error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: `Sorry, I encountered an error: ${error.message}. Please try again.`,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    if (!selectedCourseId) return;

    setIsGeneratingCards(true);
    try {
      const data = await chatAPI.generateFlashcards(selectedCourseId, 5);
      const formattedCards = data.map((card: any) => ({
        id: card.id,
        front: card.front,
        back: card.back,
        isFlipped: false
      }));
      setFlashcards([...formattedCards, ...flashcards]);
    } catch (error: any) {
      console.error('Failed to generate flashcards:', error);
      alert(error.message || 'Failed to generate flashcards. Make sure you have uploaded documents first.');
    } finally {
      setIsGeneratingCards(false);
    }
  };

  const toggleFlip = (id: string) => {
    setFlashcards(prev => prev.map(card =>
      card.id === id ? { ...card, isFlipped: !card.isFlipped } : card
    ));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !selectedCourseId) return;

    const file = e.target.files[0];
    setIsUploadingFile(true);

    try {
      const data = await documentsAPI.upload(file, selectedCourseId);
      setResources([...resources, data]);
      alert('Document uploaded successfully!');
    } catch (error: any) {
      console.error('Failed to upload document:', error);
      alert(error.message || 'Failed to upload document. Please try again.');
    } finally {
      setIsUploadingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteDocument = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      await documentsAPI.delete(id);
      setResources(resources.filter(r => r.id !== id));
    } catch (error: any) {
      console.error('Failed to delete document:', error);
      alert(error.message || 'Failed to delete document. Please try again.');
    }
  };

  const selectedCourse = courses.find(c => c.id === selectedCourseId);

  if (loadingCourses) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-slate-600">Loading...</div>
        </div>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-slate-600 mb-4">No courses available. Create a course first!</p>
          <Button onClick={onBack}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-slate-100">
      {/* Sub-header */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <select
            value={selectedCourseId || ''}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="font-bold text-lg text-slate-800 border-0 focus:ring-0 bg-transparent cursor-pointer"
          >
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-grow overflow-hidden">
        {/* LEFT: Resources */}
        <div className="w-80 bg-white border-r border-slate-200 flex flex-col hidden lg:flex">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-700 mb-4">My Resources</h3>
            {loadingDocs ? (
              <div className="text-center text-slate-400 py-4">Loading...</div>
            ) : resources.length === 0 ? (
              <div className="text-center text-slate-400 py-4 text-sm">
                No documents uploaded yet.
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {resources.map(res => (
                  <div key={res.id} className="flex items-center p-3 rounded-lg border border-slate-100 hover:bg-blue-50 hover:border-blue-100 transition-colors group">
                    <FileText className="h-5 w-5 text-slate-400 group-hover:text-blue-500 mr-3 flex-shrink-0" />
                    <span className="text-sm font-medium text-slate-700 group-hover:text-blue-700 truncate flex-1">{res.name}</span>
                    <button
                      onClick={() => handleDeleteDocument(res.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 rounded transition-all"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="p-4 mt-auto">
             <label className={`flex flex-col items-center justify-center w-full h-24 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors ${isUploadingFile ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadCloud className="w-8 h-8 mb-2 text-slate-400" />
                    <p className="text-xs text-slate-500">
                      {isUploadingFile ? 'Uploading...' : 'Click to upload resource'}
                    </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={isUploadingFile}
                  accept=".pdf,.txt,.doc,.docx"
                />
            </label>
          </div>
        </div>

        {/* MIDDLE: Chat */}
        <div className="flex-1 flex flex-col bg-slate-50 relative">
          <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
                }`}>
                  {msg.role === 'model' && (
                    <div className="flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider opacity-70">
                       <Sparkles className="h-3 w-3" /> AI Tutor
                    </div>
                  )}
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none p-4 shadow-sm">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-white border-t border-slate-200">
            <div className="max-w-3xl mx-auto relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask anything about your materials..."
                className="w-full pl-4 pr-12 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
              />
              <button
                onClick={handleSendMessage}
                disabled={!input.trim() || isTyping}
                className="absolute right-2 top-2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Flashcards */}
        <div className="w-80 bg-white border-l border-slate-200 flex flex-col hidden xl:flex">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center">
             <h3 className="font-bold text-slate-700">Flashcards</h3>
             <Button
               size="sm"
               variant="primary"
               onClick={handleGenerateFlashcards}
               disabled={isGeneratingCards || resources.length === 0}
             >
               {isGeneratingCards ? 'Generating...' : 'Make Cards'}
             </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 scrollbar-thin">
            {flashcards.length === 0 ? (
               <div className="text-center text-slate-400 mt-10">
                 <RefreshCw className="h-8 w-8 mx-auto mb-2 opacity-50" />
                 <p className="text-sm">No flashcards yet.</p>
                 <p className="text-xs mt-1">Upload documents then click "Make Cards"</p>
               </div>
            ) : (
              flashcards.map((card) => (
                <div
                  key={card.id}
                  className="cursor-pointer h-40 group"
                  onClick={() => toggleFlip(card.id)}
                  style={{ perspective: '1000px' }}
                >
                  <div
                    className="relative w-full h-full transition-all duration-500"
                    style={{
                      transformStyle: 'preserve-3d',
                      transform: card.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                    }}
                  >
                    {/* Front */}
                    <div
                      className="absolute w-full h-full bg-white border border-slate-200 p-4 rounded-xl shadow-sm hover:shadow-md flex flex-col justify-between"
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden'
                      }}
                    >
                      <div>
                        <span className="text-xs font-bold text-blue-500 uppercase tracking-wide">Question</span>
                        <p className="font-medium text-slate-800 mt-2">{card.front}</p>
                      </div>
                      <div className="text-xs text-slate-400 flex items-center justify-center gap-1">
                        <RefreshCw className="h-3 w-3" /> Click to flip
                      </div>
                    </div>

                    {/* Back */}
                    <div
                      className="absolute w-full h-full bg-blue-50 border border-blue-200 p-4 rounded-xl shadow-sm flex flex-col justify-between"
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)'
                      }}
                    >
                       <div>
                        <span className="text-xs font-bold text-indigo-500 uppercase tracking-wide">Answer</span>
                        <p className="font-medium text-slate-800 mt-2">{card.back}</p>
                      </div>
                       <div className="text-xs text-slate-400 flex items-center justify-center gap-1">
                        <RefreshCw className="h-3 w-3" /> Click to flip
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyInterface;
