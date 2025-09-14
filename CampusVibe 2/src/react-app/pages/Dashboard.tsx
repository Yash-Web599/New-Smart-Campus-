import { useState } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import { useNavigate } from 'react-router';
import { 
  Heart, 
  Shield, 
  Leaf, 
  LogOut, 
  User
} from 'lucide-react';
import MentalHealthTab from '@/react-app/components/MentalHealthTab';
import SafetyTab from '@/react-app/components/SafetyTab';
import SustainabilityTab from '@/react-app/components/SustainabilityTab';
import ProfileTab from '@/react-app/components/ProfileTab';

type TabType = 'mental-health' | 'safety' | 'sustainability' | 'profile';

export default function Dashboard() {
  const { user, logout, isPending } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('mental-health');

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Show loading state while pending
  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin mb-4 mx-auto">
            <Heart className="w-12 h-12 text-purple-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Loading Dashboard...</h2>
          <p className="text-gray-600">Setting up your campus experience</p>
        </div>
      </div>
    );
  }

  // For demo purposes, create a mock user if none exists
  const demoUser = user || {
    id: 'demo-user',
    email: 'demo@campusvibe.com',
    google_user_data: {
      given_name: 'Demo',
      name: 'Demo Student'
    }
  };

  const tabs = [
    { id: 'mental-health' as TabType, label: 'Mental Health', icon: Heart, color: 'from-pink-500 to-rose-500' },
    { id: 'safety' as TabType, label: 'Campus Safety', icon: Shield, color: 'from-blue-500 to-cyan-500' },
    { id: 'sustainability' as TabType, label: 'Sustainability', icon: Leaf, color: 'from-green-500 to-emerald-500' },
    { id: 'profile' as TabType, label: 'Profile', icon: User, color: 'from-purple-500 to-indigo-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50">
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-sm border-b border-white/50 sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">CampusVibe</h1>
                <p className="text-sm text-gray-600">Welcome back, {demoUser.google_user_data?.given_name || demoUser.email}!</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/admin')}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700 transition-colors"
              >
                Admin View
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white/70 backdrop-blur-sm border-b border-white/50">
        <div className="container mx-auto px-6">
          <div className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                    isActive 
                      ? 'border-purple-600 text-purple-600' 
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Tab Content */}
      <main className="container mx-auto px-6 py-8">
        {activeTab === 'mental-health' && <MentalHealthTab />}
        {activeTab === 'safety' && <SafetyTab />}
        {activeTab === 'sustainability' && <SustainabilityTab />}
        {activeTab === 'profile' && <ProfileTab />}
      </main>
    </div>
  );
}
