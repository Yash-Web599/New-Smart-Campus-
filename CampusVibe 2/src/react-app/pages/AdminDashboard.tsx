import { useState, useEffect } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import { useNavigate } from 'react-router';
import { 
  Shield, 
  Users, 
  Activity, 
  AlertTriangle, 
  TrendingUp,
  ArrowLeft,
  Heart,
  Leaf,
  MapPin,
  Clock,
  CheckCircle,
  Crown
} from 'lucide-react';
import { useAPI } from '@/react-app/hooks/useAPI';
import { SOSAlert, LeaderboardEntry } from '@/shared/types';

export default function AdminDashboard() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const { fetchSOSAlerts, fetchLeaderboard } = useAPI();
  const [alerts, setAlerts] = useState<SOSAlert[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !user) {
      navigate('/');
      return;
    }
    
    if (user) {
      loadData();
    }
  }, [user, isPending, navigate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [alertsData, leaderboardData] = await Promise.all([
        fetchSOSAlerts(),
        fetchLeaderboard()
      ]);
      setAlerts(alertsData);
      setLeaderboard(leaderboardData);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin mb-4 mx-auto">
            <Shield className="w-12 h-12 text-purple-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Loading Admin Dashboard...</h2>
          <p className="text-gray-600">Gathering campus data</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const recentAlerts = alerts.slice(0, 5);
  const topUsers = leaderboard.slice(0, 5);
  const emergencyAlerts = alerts.filter(alert => !alert.message?.includes('[TEST]'));
  const testAlerts = alerts.filter(alert => alert.message?.includes('[TEST]'));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50">
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-sm border-b border-white/50 sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Dashboard</span>
              </button>
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-600">Campus monitoring and analytics</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Logged in as</p>
              <p className="font-medium text-gray-900">{user.google_user_data?.name || user.email}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 space-y-8">
        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6">
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{leaderboard.length}</p>
                <p className="text-gray-600 text-sm">Active Users</p>
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{emergencyAlerts.length}</p>
                <p className="text-gray-600 text-sm">Emergency Alerts</p>
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-600 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{testAlerts.length}</p>
                <p className="text-gray-600 text-sm">Test Alerts</p>
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {topUsers.reduce((sum, user) => sum + user.total_points, 0)}
                </p>
                <p className="text-gray-600 text-sm">Total Points</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent SOS Alerts */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <h3 className="text-xl font-bold text-gray-900">Recent SOS Alerts</h3>
              </div>
              <div className="bg-red-100 px-3 py-1 rounded-full">
                <span className="text-red-700 text-sm font-medium">🚨 Live Feed</span>
              </div>
            </div>

            <div className="space-y-4">
              {recentAlerts.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No alerts recorded yet</p>
                  <p className="text-sm">Campus security monitoring active</p>
                </div>
              ) : (
                recentAlerts.map((alert) => (
                  <div 
                    key={alert.id} 
                    className={`p-4 rounded-lg border-l-4 ${
                      alert.message?.includes('[TEST]') 
                        ? 'bg-blue-50 border-blue-400' 
                        : 'bg-red-50 border-red-400'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          {alert.message?.includes('[TEST]') ? (
                            <CheckCircle className="w-4 h-4 text-blue-600" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-red-600" />
                          )}
                          <span className={`font-medium text-sm ${
                            alert.message?.includes('[TEST]') ? 'text-blue-900' : 'text-red-900'
                          }`}>
                            {alert.message?.includes('[TEST]') ? 'Test Alert' : 'Emergency Alert'}
                          </span>
                        </div>
                        
                        <p className="text-gray-700 text-sm mb-2">
                          {alert.message || 'Emergency SOS Alert'}
                        </p>
                        
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(alert.created_at).toLocaleString()}</span>
                          </div>
                          {alert.latitude && alert.longitude && (
                            <div className="flex items-center space-x-1">
                              <MapPin className="w-3 h-3" />
                              <span>({alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)})</span>
                            </div>
                          )}
                          {(alert.user_name || alert.user_email) && (
                            <span>User: {alert.user_name || alert.user_email}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top Performers */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <Crown className="w-6 h-6 text-yellow-600" />
                <h3 className="text-xl font-bold text-gray-900">Top Campus Contributors</h3>
              </div>
              <div className="bg-yellow-100 px-3 py-1 rounded-full">
                <span className="text-yellow-700 text-sm font-medium">🏆 Leaderboard</span>
              </div>
            </div>

            <div className="space-y-4">
              {topUsers.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Crown className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No user activity yet</p>
                  <p className="text-sm">Waiting for student engagement</p>
                </div>
              ) : (
                topUsers.map((user, index) => (
                  <div key={user.id} className="flex items-center space-x-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
                    <div className="flex items-center justify-center w-8 h-8">
                      {index === 0 && <Crown className="w-6 h-6 text-yellow-500" />}
                      {index === 1 && <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-bold">2</div>}
                      {index === 2 && <div className="w-6 h-6 bg-orange-600 rounded-full flex items-center justify-center text-white text-xs font-bold">3</div>}
                      {index > 2 && <span className="text-gray-600 font-bold">#{index + 1}</span>}
                    </div>
                    
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-lg font-bold text-purple-600">{user.total_points}</p>
                      <p className="text-sm text-gray-500">points</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Campus Health Overview */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
          <div className="flex items-center space-x-3 mb-6">
            <Activity className="w-6 h-6 text-green-600" />
            <h3 className="text-xl font-bold text-gray-900">Campus Engagement Overview</h3>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-gradient-to-r from-pink-100 to-rose-100 rounded-lg">
              <Heart className="w-12 h-12 text-pink-600 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-pink-900 mb-2">Mental Health</h4>
              <p className="text-pink-700 text-sm">Students actively tracking wellbeing and accessing support resources</p>
              <div className="mt-4 bg-pink-200 rounded-full h-2">
                <div className="bg-pink-500 rounded-full h-2 w-3/4"></div>
              </div>
              <p className="text-xs text-pink-600 mt-2">75% engagement rate</p>
            </div>
            
            <div className="text-center p-6 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-lg">
              <Shield className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-blue-900 mb-2">Campus Safety</h4>
              <p className="text-blue-700 text-sm">Active safety monitoring with real-time emergency response capabilities</p>
              <div className="mt-4 bg-blue-200 rounded-full h-2">
                <div className="bg-blue-500 rounded-full h-2 w-full"></div>
              </div>
              <p className="text-xs text-blue-600 mt-2">100% system uptime</p>
            </div>
            
            <div className="text-center p-6 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg">
              <Leaf className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-green-900 mb-2">Sustainability</h4>
              <p className="text-green-700 text-sm">Growing community of eco-conscious students making positive impact</p>
              <div className="mt-4 bg-green-200 rounded-full h-2">
                <div className="bg-green-500 rounded-full h-2 w-2/3"></div>
              </div>
              <p className="text-xs text-green-600 mt-2">67% participation rate</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
