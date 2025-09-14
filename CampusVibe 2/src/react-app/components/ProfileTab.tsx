import { useState, useEffect } from 'react';
import { User, Trophy, Calendar, Mail, Award, Crown, Target } from 'lucide-react';
import { useAPI } from '@/react-app/hooks/useAPI';
import { useAuth } from '@getmocha/users-service/react';
import { UserProfile } from '@/shared/types';

export default function ProfileTab() {
  const { user } = useAuth();
  const { fetchProfile } = useAPI();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const profileData = await fetchProfile();
      setProfile(profileData);
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Loading Profile...</h2>
          <p className="text-gray-600">Please wait while we fetch your data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <User className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Profile</h2>
        <p className="text-gray-600">Track your campus engagement and achievements</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Profile Info */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
          <div className="flex items-center space-x-3 mb-6">
            <User className="w-6 h-6 text-purple-600" />
            <h3 className="text-xl font-bold text-gray-900">Profile Information</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold text-xl">
                {user?.google_user_data?.given_name?.[0] || user?.email?.[0].toUpperCase()}
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900">
                  {user?.google_user_data?.name || profile?.name || 'Campus Student'}
                </h4>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm">{user?.email}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-purple-100 to-blue-100 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-900 font-semibold">Total Points</p>
                  <p className="text-purple-700 text-sm">Campus engagement score</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-purple-600">{profile?.total_points || 0}</p>
                  <p className="text-sm text-purple-500">points</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-pink-50 p-3 rounded-lg text-center">
                <p className="text-lg font-bold text-pink-600">{profile?.stats?.mood_count || 0}</p>
                <p className="text-xs text-pink-500">Moods Logged</p>
              </div>
              <div className="bg-green-50 p-3 rounded-lg text-center">
                <p className="text-lg font-bold text-green-600">{profile?.stats?.eco_count || 0}</p>
                <p className="text-xs text-green-500">Eco Actions</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg text-center">
                <p className="text-lg font-bold text-blue-600">{profile?.stats?.sos_count || 0}</p>
                <p className="text-xs text-blue-500">SOS Alerts</p>
              </div>
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
          <div className="flex items-center space-x-3 mb-6">
            <Trophy className="w-6 h-6 text-yellow-600" />
            <h3 className="text-xl font-bold text-gray-900">Achievements</h3>
          </div>
          
          {profile?.badges && profile.badges.length > 0 ? (
            <div className="space-y-4">
              {profile.badges.map((badge) => (
                <div key={badge.id} className="flex items-center space-x-4 p-4 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-lg">
                  <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                    {badge.badge_type === 'mood_tracker' && <Award className="w-6 h-6 text-white" />}
                    {badge.badge_type === 'eco_warrior' && <Crown className="w-6 h-6 text-white" />}
                    {badge.badge_type === 'safety_champion' && <Target className="w-6 h-6 text-white" />}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{badge.badge_name}</h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="w-3 h-3" />
                      <span>Earned {new Date(badge.earned_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-600 mb-2">No badges yet!</h4>
              <p className="text-gray-500 text-sm mb-4">Start engaging with the campus community to earn your first badge.</p>
              
              <div className="space-y-3">
                <div className="bg-pink-50 p-3 rounded-lg">
                  <p className="font-medium text-pink-900">🏆 Mood Master</p>
                  <p className="text-sm text-pink-700">Log 5 mood entries</p>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <p className="font-medium text-green-900">🌱 Eco Champion</p>
                  <p className="text-sm text-green-700">Complete 3 eco-actions</p>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="font-medium text-blue-900">🛡️ Safety Hero</p>
                  <p className="text-sm text-blue-700">Help with campus safety initiatives</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Activity Summary */}
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
        <div className="flex items-center space-x-3 mb-6">
          <Calendar className="w-6 h-6 text-blue-600" />
          <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
        </div>
        
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
          <div className="text-center">
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Welcome to CampusVibe!</h4>
            <p className="text-gray-600 mb-4">Start engaging with the platform to see your activity timeline here.</p>
            
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h5 className="font-semibold text-pink-600 mb-2">Mental Health</h5>
                <p className="text-sm text-gray-600">Track your daily mood and get wellness support</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h5 className="font-semibold text-blue-600 mb-2">Campus Safety</h5>
                <p className="text-sm text-gray-600">Stay safe with emergency alerts and monitoring</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h5 className="font-semibold text-green-600 mb-2">Sustainability</h5>
                <p className="text-sm text-gray-600">Log eco-actions and compete on leaderboards</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
