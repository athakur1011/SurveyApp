import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useParams } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ClipboardList, 
  UserCircle, 
  Settings, 
  Plus, 
  Save, 
  Send, 
  Smartphone, 
  Globe, 
  ChevronRight, 
  LogOut,
  BarChart3,
  FileText,
  Database,
  Layers,
  CheckCircle2,
  AlertCircle,
  Wifi,
  WifiOff,
  Trash2,
  Download,
  Search
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface User {
  id: string;
  email: string;
  role: 'super_admin' | 'tenant_admin' | 'survey_designer' | 'supervisor' | 'surveyor';
  tenantId: string;
}

interface Survey {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'published' | 'closed';
  created_at: string;
}

interface FormField {
  id: string;
  type: 'text' | 'number' | 'dropdown' | 'radio' | 'checkbox' | 'date' | 'gps' | 'photo';
  label: string;
  required: boolean;
  options?: string[];
}

// --- Auth Context Mock ---
const useAuth = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('survey_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('survey_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('survey_user');
  };

  return { user, login, logout };
};

// --- Components ---

const Sidebar = ({ role }: { role: string }) => {
  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin', roles: ['tenant_admin', 'super_admin'] },
    { icon: FileText, label: 'Surveys', path: '/admin/surveys', roles: ['tenant_admin', 'survey_designer'] },
    { icon: UserCircle, label: 'Users', path: '/admin/users', roles: ['tenant_admin'] },
    { icon: BarChart3, label: 'Analytics', path: '/admin/analytics', roles: ['tenant_admin'] },
    { icon: Smartphone, label: 'Mobile View', path: '/mobile', roles: ['surveyor', 'tenant_admin'] },
  ];

  return (
    <div className="w-64 bg-zinc-900 text-white h-screen fixed left-0 top-0 flex flex-col border-r border-white/10">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <Database className="w-6 h-6 text-emerald-500" />
          GovSurvey Pro
        </h1>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.filter(item => item.roles.includes(role)).map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-zinc-400 hover:text-white group"
          >
            <item.icon className="w-5 h-5 group-hover:text-emerald-500 transition-colors" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10">
        <button 
          onClick={() => { localStorage.removeItem('survey_user'); window.location.href = '/'; }}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl hover:bg-red-500/10 text-zinc-400 hover:text-red-500 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

// --- Pages ---

const LoginPage = ({ onLogin }: { onLogin: (u: User) => void }) => {
  const [email, setEmail] = useState('admin@mota.gov.in');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.success) {
      onLogin(data.user);
    } else {
      setError(data.message);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-zinc-200/50 p-8 border border-zinc-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Database className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900">Welcome Back</h2>
          <p className="text-zinc-500 mt-2">Sign in to manage your surveys</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
              required
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full bg-zinc-900 text-white py-3 rounded-xl font-semibold hover:bg-zinc-800 transition-colors shadow-lg shadow-zinc-900/20"
          >
            Sign In
          </button>
        </form>
        <div className="mt-6 pt-6 border-t border-zinc-100 text-center">
          <p className="text-xs text-zinc-400 uppercase tracking-widest font-bold">Ministry of Tribal Affairs</p>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = ({ user }: { user: User }) => {
  const [surveys, setSurveys] = useState<Survey[]>([]);

  useEffect(() => {
    fetch(`/api/surveys?tenantId=${user.tenantId}`)
      .then(res => res.json())
      .then(setSurveys);
  }, [user.tenantId]);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Dashboard</h1>
          <p className="text-zinc-500">Overview of your ministry's survey activities</p>
        </div>
        <Link 
          to="/admin/builder/new"
          className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20"
        >
          <Plus className="w-5 h-5" />
          New Survey
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { label: 'Active Surveys', value: surveys.length, icon: ClipboardList, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Total Responses', value: '1,284', icon: BarChart3, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Active Surveyors', value: '42', icon: UserCircle, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
            <div className="flex items-center gap-4">
              <div className={cn("p-3 rounded-2xl", stat.bg, stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-500">{stat.label}</p>
                <p className="text-2xl font-bold text-zinc-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-zinc-900">Recent Surveys</h2>
          <Link to="/admin/surveys" className="text-emerald-600 text-sm font-semibold hover:underline">View All</Link>
        </div>
        <div className="divide-y divide-zinc-100">
          {surveys.map((survey) => (
            <div key={survey.id} className="p-6 flex items-center justify-between hover:bg-zinc-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-zinc-100 rounded-2xl flex items-center justify-center text-zinc-500">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900">{survey.title}</h3>
                  <p className="text-sm text-zinc-500">{survey.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={cn(
                  "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                  survey.status === 'published' ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-600"
                )}>
                  {survey.status}
                </span>
                <Link 
                  to={`/admin/builder/${survey.id}`}
                  className="p-2 hover:bg-zinc-200 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-zinc-400" />
                </Link>
              </div>
            </div>
          ))}
          {surveys.length === 0 && (
            <div className="p-12 text-center text-zinc-500">
              No surveys created yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const FormBuilder = ({ user }: { user: User }) => {
  const { surveyId } = useParams();
  const navigate = useNavigate();
  const [fields, setFields] = useState<FormField[]>([]);
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (surveyId && surveyId !== 'new') {
      fetch(`/api/surveys/${surveyId}/form`)
        .then(res => res.json())
        .then(data => {
          setFields(JSON.parse(data.schema || '[]'));
        });
      
      fetch(`/api/surveys?tenantId=${user.tenantId}`)
        .then(res => res.json())
        .then(surveys => {
          const s = surveys.find((x: any) => x.id === surveyId);
          if (s) setTitle(s.title);
        });
    }
  }, [surveyId, user.tenantId]);

  const addField = (type: FormField['type']) => {
    const newField: FormField = {
      id: uuidv4(),
      type,
      label: `New ${type} field`,
      required: false,
      options: type === 'dropdown' || type === 'radio' || type === 'checkbox' ? ['Option 1'] : undefined
    };
    setFields([...fields, newField]);
  };

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const removeField = (id: string) => {
    setFields(fields.filter(f => f.id !== id));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      let currentId = surveyId;
      if (surveyId === 'new') {
        const newId = uuidv4();
        await fetch('/api/surveys', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: newId,
            tenantId: user.tenantId,
            title: title || 'Untitled Survey',
            description: 'Created via form builder'
          })
        });
        currentId = newId;
      }

      await fetch(`/api/surveys/${currentId}/form`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schema: JSON.stringify(fields),
          version: 1
        })
      });
      
      if (surveyId === 'new') {
        navigate(`/admin/builder/${currentId}`);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div className="flex-1 mr-4">
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Survey Title"
            className="text-3xl font-bold text-zinc-900 bg-transparent border-none outline-none w-full focus:ring-0 placeholder:text-zinc-300"
          />
          <p className="text-zinc-500">Design your survey form below</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleSave}
            disabled={saving}
            className="bg-zinc-900 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : 'Save Draft'}
          </button>
          <button className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20">
            <Send className="w-5 h-5" />
            Publish
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm sticky top-8">
            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Add Fields</h3>
            <div className="grid grid-cols-1 gap-2">
              {[
                { type: 'text', label: 'Short Text', icon: FileText },
                { type: 'number', label: 'Number', icon: BarChart3 },
                { type: 'dropdown', label: 'Dropdown', icon: Layers },
                { type: 'date', label: 'Date', icon: ClipboardList },
                { type: 'gps', label: 'GPS Location', icon: Globe },
                { type: 'photo', label: 'Photo Capture', icon: Smartphone },
              ].map((item) => (
                <button
                  key={item.type}
                  onClick={() => addField(item.type as any)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-zinc-50 border border-transparent hover:border-zinc-200 transition-all text-zinc-700 font-medium text-sm text-left"
                >
                  <item.icon className="w-4 h-4 text-emerald-500" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          {fields.map((field, index) => (
            <div key={field.id} className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm group relative">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-zinc-100 rounded-full flex items-center justify-center text-xs font-bold text-zinc-500">
                    {index + 1}
                  </span>
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">{field.type}</span>
                </div>
                <button 
                  onClick={() => removeField(field.id)}
                  className="p-2 text-zinc-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-4">
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) => updateField(field.id, { label: e.target.value })}
                  className="text-lg font-semibold text-zinc-900 w-full border-b border-zinc-100 focus:border-emerald-500 outline-none pb-2 transition-colors"
                  placeholder="Field Label"
                />
                
                {(field.type === 'dropdown' || field.type === 'radio' || field.type === 'checkbox') && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Options</p>
                    {field.options?.map((opt, i) => (
                      <div key={i} className="flex gap-2">
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const newOpts = [...(field.options || [])];
                            newOpts[i] = e.target.value;
                            updateField(field.id, { options: newOpts });
                          }}
                          className="flex-1 px-3 py-2 rounded-lg border border-zinc-100 text-sm"
                        />
                      </div>
                    ))}
                    <button 
                      onClick={() => updateField(field.id, { options: [...(field.options || []), `Option ${(field.options?.length || 0) + 1}`] })}
                      className="text-xs text-emerald-600 font-bold hover:underline"
                    >
                      + Add Option
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(e) => updateField(field.id, { required: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-sm text-zinc-500">Required</span>
                  </label>
                </div>
              </div>
            </div>
          ))}
          {fields.length === 0 && (
            <div className="bg-zinc-50 border-2 border-dashed border-zinc-200 rounded-3xl p-12 text-center">
              <div className="w-16 h-16 bg-zinc-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-zinc-400">
                <Plus className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900">Start building your form</h3>
              <p className="text-zinc-500">Add fields from the sidebar to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Mobile Surveyor App ---

const MobileApp = ({ user }: { user: User }) => {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncing, setSyncing] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [outbox, setOutbox] = useState<any[]>(() => {
    const saved = localStorage.getItem('survey_outbox');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    fetch(`/api/assignments?userId=${user.id}`)
      .then(res => res.json())
      .then(setAssignments);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [user.id]);

  const handleSync = async () => {
    if (outbox.length === 0) return;
    setSyncing(true);
    try {
      const res = await fetch('/api/sync/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responses: outbox }),
      });
      if (res.ok) {
        setOutbox([]);
        localStorage.removeItem('survey_outbox');
      }
    } finally {
      setSyncing(false);
    }
  };

  const submitResponse = (surveyId: string) => {
    const response = {
      id: uuidv4(),
      surveyId,
      userId: user.id,
      data: formData,
      timestamp: new Date().toISOString()
    };
    
    const newOutbox = [...outbox, response];
    setOutbox(newOutbox);
    localStorage.setItem('survey_outbox', JSON.stringify(newOutbox));
    setSelectedSurvey(null);
    setFormData({});
    
    if (isOnline) {
      handleSync();
    }
  };

  if (selectedSurvey) {
    return (
      <div className="min-h-screen bg-white">
        <div className="bg-zinc-900 text-white p-4 flex items-center gap-4 sticky top-0 z-10">
          <button onClick={() => setSelectedSurvey(null)} className="p-2 hover:bg-white/10 rounded-full">
            <ChevronRight className="w-6 h-6 rotate-180" />
          </button>
          <h1 className="font-bold truncate">{selectedSurvey.title}</h1>
        </div>
        <div className="p-6 space-y-6">
          {selectedSurvey.fields?.map((field: FormField) => (
            <div key={field.id} className="space-y-2">
              <label className="block font-bold text-zinc-900">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>
              {field.type === 'text' && (
                <input 
                  type="text" 
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500"
                  onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                />
              )}
              {field.type === 'number' && (
                <input 
                  type="number" 
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500"
                  onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                />
              )}
              {field.type === 'dropdown' && (
                <select 
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500"
                  onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                >
                  <option value="">Select option</option>
                  {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              )}
            </div>
          ))}
          <button 
            onClick={() => submitResponse(selectedSurvey.id)}
            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20"
          >
            Submit Response
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      <div className="bg-zinc-900 text-white p-6 rounded-b-[40px] shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center">
              <UserCircle className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Surveyor</p>
              <h2 className="font-bold">{user.email.split('@')[0]}</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isOnline ? (
              <div className="flex items-center gap-1 bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold">
                <Wifi className="w-3 h-3" /> Online
              </div>
            ) : (
              <div className="flex items-center gap-1 bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-xs font-bold">
                <WifiOff className="w-3 h-3" /> Offline
              </div>
            )}
          </div>
        </div>
        
        <div className="bg-white/10 p-4 rounded-3xl backdrop-blur-md border border-white/10">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-zinc-400 text-sm">Pending Sync</p>
              <p className="text-2xl font-bold">{outbox.length} Responses</p>
            </div>
            <button 
              onClick={handleSync}
              disabled={!isOnline || outbox.length === 0 || syncing}
              className="bg-white text-zinc-900 p-3 rounded-2xl shadow-lg disabled:opacity-50"
            >
              <Download className={cn("w-6 h-6", syncing && "animate-bounce")} />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest px-2">Assigned Surveys</h3>
        {assignments.map((assignment) => (
          <button
            key={assignment.id}
            onClick={async () => {
              const res = await fetch(`/api/surveys/${assignment.survey_id}/form`);
              const data = await res.json();
              setSelectedSurvey({
                id: assignment.survey_id,
                title: assignment.title,
                fields: JSON.parse(data.schema || '[]')
              });
            }}
            className="w-full bg-white p-6 rounded-[32px] border border-zinc-100 shadow-sm flex items-center justify-between text-left group active:scale-95 transition-transform"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-zinc-50 rounded-2xl flex items-center justify-center text-zinc-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                <FileText className="w-7 h-7" />
              </div>
              <div>
                <h4 className="font-bold text-zinc-900">{assignment.title}</h4>
                <p className="text-sm text-zinc-500">{assignment.description}</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-zinc-300" />
          </button>
        ))}
        {assignments.length === 0 && (
          <div className="py-12 text-center">
            <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-300">
              <ClipboardList className="w-10 h-10" />
            </div>
            <p className="text-zinc-500 font-medium">No assignments found</p>
          </div>
        )}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-100 p-4 flex justify-around items-center rounded-t-[32px] shadow-2xl">
        <button className="p-2 text-emerald-600"><LayoutDashboard className="w-6 h-6" /></button>
        <button className="p-2 text-zinc-300"><ClipboardList className="w-6 h-6" /></button>
        <button className="p-2 text-zinc-300"><UserCircle className="w-6 h-6" /></button>
        <button className="p-2 text-zinc-300"><Settings className="w-6 h-6" /></button>
      </nav>
    </div>
  );
};

// --- Public Collector ---

const PublicCollector = () => {
  const { surveyId } = useParams();
  const [survey, setSurvey] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (surveyId) {
      fetch(`/api/surveys/default-tenant/surveys`) // Mocking tenant for public
        .then(res => res.json())
        .then(surveys => {
          const s = surveys.find((x: any) => x.id === surveyId);
          if (s) {
            fetch(`/api/surveys/${surveyId}/form`)
              .then(res => res.json())
              .then(data => {
                setSurvey({ ...s, fields: JSON.parse(data.schema || '[]') });
              });
          }
        });
    }
  }, [surveyId]);

  const handleSubmit = async () => {
    await fetch('/api/sync/push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        responses: [{
          id: uuidv4(),
          surveyId,
          userId: 'public',
          data: formData,
          timestamp: new Date().toISOString()
        }]
      }),
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
        <div className="bg-white p-12 rounded-[40px] shadow-xl text-center max-w-md border border-zinc-100">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900">Thank You!</h2>
          <p className="text-zinc-500 mt-2">Your response has been successfully recorded.</p>
        </div>
      </div>
    );
  }

  if (!survey) return <div className="p-12 text-center text-zinc-500">Loading survey...</div>;

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white p-8 rounded-[40px] shadow-xl border border-zinc-100 mb-8">
          <h1 className="text-3xl font-bold text-zinc-900 mb-2">{survey.title}</h1>
          <p className="text-zinc-500">{survey.description}</p>
        </div>
        <div className="space-y-6">
          {survey.fields?.map((field: FormField) => (
            <div key={field.id} className="bg-white p-8 rounded-[32px] border border-zinc-100 shadow-sm space-y-3">
              <label className="block text-lg font-bold text-zinc-900">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>
              {field.type === 'text' && (
                <input 
                  type="text" 
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500"
                  onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                />
              )}
              {field.type === 'number' && (
                <input 
                  type="number" 
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500"
                  onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                />
              )}
              {field.type === 'dropdown' && (
                <select 
                  className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500"
                  onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                >
                  <option value="">Select option</option>
                  {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              )}
            </div>
          ))}
          <button 
            onClick={handleSubmit}
            className="w-full bg-zinc-900 text-white py-5 rounded-[32px] font-bold text-lg shadow-xl shadow-zinc-900/20 hover:bg-zinc-800 transition-colors"
          >
            Submit Response
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const { user, login } = useAuth();

  if (!user) {
    return <LoginPage onLogin={login} />;
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-zinc-50">
        {user.role !== 'surveyor' ? (
          <>
            <Sidebar role={user.role} />
            <main className="ml-64 min-h-screen">
              <Routes>
                <Route path="/admin" element={<AdminDashboard user={user} />} />
                <Route path="/admin/surveys" element={<AdminDashboard user={user} />} />
                <Route path="/admin/builder/:surveyId" element={<FormBuilder user={user} />} />
                <Route path="/collect/:surveyId" element={<PublicCollector />} />
                <Route path="/mobile" element={<MobileApp user={user} />} />
                <Route path="*" element={<Navigate to="/admin" />} />
              </Routes>
            </main>
          </>
        ) : (
          <Routes>
            <Route path="/mobile" element={<MobileApp user={user} />} />
            <Route path="*" element={<Navigate to="/mobile" />} />
          </Routes>
        )}
      </div>
    </BrowserRouter>
  );
}
