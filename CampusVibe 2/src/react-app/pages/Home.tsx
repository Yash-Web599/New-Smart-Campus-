import { useAuth } from '@getmocha/users-service/react';
import { useNavigate } from 'react-router';
import { useEffect } from 'react';
import { 
  Heart, 
  Leaf, 
  Trophy, 
  ArrowRight,
  Brain,
  MapPin,
  Recycle
} from 'lucide-react';

export default function Home() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !isPending) {
      navigate('/dashboard');
    }
  }, [user, isPending, navigate]);

  const handleSignIn = () => {
    // For demo purposes, navigate directly to demo login
    navigate('/demo-login');
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50 flex items-center justify-center">
        <div className="animate-spin">
          <Heart className="w-12 h-12 text-purple-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50">
      {/* Header */}
      <header className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">CampusVibe</h1>
          </div>
          <button
            onClick={handleSignIn}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg transition-all duration-300 flex items-center space-x-2"
          >
            <span>Sign In with Google</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-6 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Your Smart Campus
            <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-green-600 bg-clip-text text-transparent"> Wellbeing Hub</span>
          </h2>
          <p className="text-xl text-gray-600 mb-12 leading-relaxed">
            Track your mental health, stay safe on campus, and contribute to sustainability goals. 
            Earn points, unlock badges, and build a better campus community together.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border border-white/50">
            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl flex items-center justify-center mb-6">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Mental Health</h3>
            <p className="text-gray-600 mb-6">
              Track your daily mood, access wellness resources, and get support when you need it most.
            </p>
            <ul className="text-sm text-gray-500 space-y-2">
              <li>• Mood tracking with insights</li>
              <li>• AI-powered wellness chatbot</li>
              <li>• Progress visualization</li>
            </ul>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border border-white/50">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6">
              <MapPin className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Campus Safety</h3>
            <p className="text-gray-600 mb-6">
              Emergency SOS alerts with location tracking to keep you and your community safe.
            </p>
            <ul className="text-sm text-gray-500 space-y-2">
              <li>• One-tap SOS emergency alerts</li>
              <li>• GPS location sharing</li>
              <li>• Real-time incident tracking</li>
            </ul>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border border-white/50">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mb-6">
              <Recycle className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Sustainability</h3>
            <p className="text-gray-600 mb-6">
              Log eco-friendly actions, compete on leaderboards, and make campus more sustainable.
            </p>
            <ul className="text-sm text-gray-500 space-y-2">
              <li>• Eco-action logging</li>
              <li>• Campus leaderboards</li>
              <li>• Sustainability challenges</li>
            </ul>
          </div>
        </div>

        {/* Gamification Preview */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/50 mb-16">
          <div className="text-center">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-6" />
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Gamified Experience</h3>
            <p className="text-xl text-gray-600 mb-8">
              Earn points for every positive action, unlock achievements, and climb the leaderboards!
            </p>
            <div className="flex justify-center items-center space-x-8">
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-2">
                  <Heart className="w-6 h-6 text-purple-600" />
                </div>
                <p className="text-sm font-semibold text-gray-700">5 pts</p>
                <p className="text-xs text-gray-500">Mood Check</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
                  <Leaf className="w-6 h-6 text-green-600" />
                </div>
                <p className="text-sm font-semibold text-gray-700">15 pts</p>
                <p className="text-xs text-gray-500">Eco Action</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mb-2">
                  <Trophy className="w-6 h-6 text-yellow-600" />
                </div>
                <p className="text-sm font-semibold text-gray-700">Badges</p>
                <p className="text-xs text-gray-500">Achievements</p>
              </div>
            </div>
          </div>
        </div>

        {/* Demo Flow Preview */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/50 mb-16">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-8">🎯 Hackathon Demo Flow</h3>
          <div className="grid md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-gradient-to-b from-purple-50 to-purple-100 rounded-lg">
              <div className="w-12 h-12 bg-purple-500 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">1</div>
              <h4 className="font-semibold text-gray-900 mb-1">Sign In</h4>
              <p className="text-xs text-gray-600">Google OAuth login</p>
            </div>
            <div className="text-center p-4 bg-gradient-to-b from-pink-50 to-pink-100 rounded-lg">
              <div className="w-12 h-12 bg-pink-500 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">2</div>
              <h4 className="font-semibold text-gray-900 mb-1">Log Mood</h4>
              <p className="text-xs text-gray-600">Chart updates live</p>
            </div>
            <div className="text-center p-4 bg-gradient-to-b from-blue-50 to-blue-100 rounded-lg">
              <div className="w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">3</div>
              <h4 className="font-semibold text-gray-900 mb-1">SOS Alert</h4>
              <p className="text-xs text-gray-600">Appears on map</p>
            </div>
            <div className="text-center p-4 bg-gradient-to-b from-green-50 to-green-100 rounded-lg">
              <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">4</div>
              <h4 className="font-semibold text-gray-900 mb-1">Eco Action</h4>
              <p className="text-xs text-gray-600">Leaderboard updates</p>
            </div>
            <div className="text-center p-4 bg-gradient-to-b from-yellow-50 to-yellow-100 rounded-lg">
              <div className="w-12 h-12 bg-yellow-500 text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">5</div>
              <h4 className="font-semibold text-gray-900 mb-1">Badges</h4>
              <p className="text-xs text-gray-600">Achievements unlock</p>
            </div>
          </div>
          <div className="text-center mt-6">
            <p className="text-gray-600 italic">🏆 Complete demo in under 5 minutes - judges love the interactivity!</p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <button
            onClick={handleSignIn}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-12 py-4 rounded-full text-xl font-semibold hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
          >
            🚀 Start Demo - Sign In Now
          </button>
          <p className="text-gray-500 mt-4">Perfect for hackathon judges and campus communities!</p>
        </div>
      </main>
    </div>
  );
}
