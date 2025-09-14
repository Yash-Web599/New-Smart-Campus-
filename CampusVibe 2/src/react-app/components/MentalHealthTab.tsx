import { useState, useEffect } from 'react';
import { Heart, MessageCircle, TrendingUp, Smile, Frown, Meh, Zap, AlertTriangle, Brain } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAPI } from '@/react-app/hooks/useAPI';
import { MoodEntry, MoodType } from '@/shared/types';

const moodOptions: { value: MoodType; label: string; icon: any; color: string }[] = [
  { value: 'happy', label: 'Happy', icon: Smile, color: 'text-green-600' },
  { value: 'excited', label: 'Excited', icon: Zap, color: 'text-yellow-600' },
  { value: 'neutral', label: 'Neutral', icon: Meh, color: 'text-gray-600' },
  { value: 'sad', label: 'Sad', icon: Frown, color: 'text-blue-600' },
  { value: 'stressed', label: 'Stressed', icon: AlertTriangle, color: 'text-orange-600' },
  { value: 'anxious', label: 'Anxious', icon: Brain, color: 'text-red-600' },
];

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export default function MentalHealthTab() {
  const { submitMood, fetchMoods } = useAPI();
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [notes, setNotes] = useState('');
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hi! I\'m your AI assistant. I can help with anything - mental health, academics, campus life, or just general questions. What would you like to talk about?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    loadMoods();
  }, []);

  const loadMoods = async () => {
    try {
      const moodData = await fetchMoods();
      setMoods(moodData);
    } catch (error) {
      console.error('Failed to load moods:', error);
    }
  };

  const handleSubmitMood = async () => {
    if (!selectedMood) return;

    setIsSubmitting(true);
    try {
      await submitMood(selectedMood, notes);
      setSelectedMood(null);
      setNotes('');
      loadMoods();
    } catch (error) {
      console.error('Failed to submit mood:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendMessage = async () => {
    if (!currentMessage.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: currentMessage,
      timestamp: new Date().toISOString()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          message: currentMessage,
          conversation: chatMessages.slice(-10) // Send last 10 messages for context
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.response,
        timestamp: data.timestamp
      };

      setChatMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'Sorry, I\'m having trouble connecting right now. Please try again in a moment.',
        timestamp: new Date().toISOString()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Prepare chart data
  const chartData = moods.slice(-14).map((mood, index) => ({
    day: `Day ${index + 1}`,
    mood: moodOptions.findIndex(m => m.value === mood.mood) + 1,
    date: new Date(mood.created_at).toLocaleDateString(),
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Heart className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Mental Health Tracker</h2>
        <p className="text-gray-600">Monitor your wellbeing and get personalized support</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Mood Logger */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
          <h3 className="text-xl font-bold text-gray-900 mb-6">How are you feeling today?</h3>
          
          <div className="grid grid-cols-3 gap-4 mb-6">
            {moodOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedMood === option.value;
              
              return (
                <button
                  key={option.value}
                  onClick={() => setSelectedMood(option.value)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    isSelected 
                      ? 'border-purple-500 bg-purple-50 transform scale-105' 
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <Icon className={`w-6 h-6 mx-auto mb-2 ${option.color}`} />
                  <p className="text-sm font-medium text-gray-900">{option.label}</p>
                </button>
              );
            })}
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional notes about your mood? (optional)"
            className="w-full p-4 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            rows={3}
          />

          <button
            onClick={handleSubmitMood}
            disabled={!selectedMood || isSubmitting}
            className="w-full mt-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all"
          >
            {isSubmitting ? 'Saving...' : 'Log Mood (+5 points)'}
          </button>
        </div>

        {/* AI Chat Assistant */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50 flex flex-col h-96">
          <div className="flex items-center space-x-3 mb-4">
            <MessageCircle className="w-6 h-6 text-purple-600" />
            <h3 className="text-xl font-bold text-gray-900">AI Assistant</h3>
            <div className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-2 py-1 rounded-full text-xs font-medium">
              ChatGPT-Style
            </div>
          </div>
          
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto mb-4 space-y-3 max-h-64">
            {chatMessages.map((message, index) => (
              <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                  message.role === 'user' 
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-900'
                }`}>
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p className={`text-xs mt-1 ${message.role === 'user' ? 'text-purple-100' : 'text-gray-500'}`}>
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-4 py-2 rounded-2xl">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <div className="flex space-x-2">
            <textarea
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything..."
              className="flex-1 p-3 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              rows={2}
              disabled={isTyping}
            />
            <button
              onClick={sendMessage}
              disabled={!currentMessage.trim() || isTyping}
              className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-3 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all self-end"
            >
              Send
            </button>
          </div>
        </div>
      </div>

      {/* Mood Chart */}
      {chartData.length > 0 && (
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-6 h-6 text-purple-600" />
              <h3 className="text-xl font-bold text-gray-900">Your Mood Trends</h3>
            </div>
            <div className="bg-purple-100 px-3 py-1 rounded-full">
              <span className="text-purple-700 text-sm font-medium">📈 Live Updates</span>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg mb-4">
            <p className="text-purple-800 font-medium">🎯 Hackathon Feature</p>
            <p className="text-purple-700 text-sm">Watch the chart update in real-time as you log moods - perfect for live demos!</p>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis 
                  domain={[1, 6]} 
                  tickFormatter={(value) => moodOptions[value - 1]?.label || ''}
                />
                <Tooltip 
                  formatter={(value: number) => [moodOptions[value - 1]?.label || '', 'Mood']}
                  labelFormatter={(label, payload) => {
                    if (payload && payload[0]) {
                      return payload[0].payload.date;
                    }
                    return label;
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="mood" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 flex items-center justify-center space-x-6 text-sm">
            {moodOptions.map((option, index) => (
              <div key={option.value} className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-purple-500 rounded-full" style={{ opacity: 0.7 + (index * 0.1) }} />
                <span className="text-gray-600">{option.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Demo Chart for First Time Users */}
      {chartData.length === 0 && (
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
          <div className="flex items-center space-x-3 mb-6">
            <TrendingUp className="w-6 h-6 text-purple-600" />
            <h3 className="text-xl font-bold text-gray-900">Your Mood Trends</h3>
          </div>
          
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-purple-600" />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Start tracking your mood!</h4>
            <p className="text-gray-600 mb-4">Log your first mood entry above to see your personalized trend chart appear here.</p>
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg">
              <p className="text-purple-700 text-sm">💡 Perfect for demos: Chart updates instantly when you log moods!</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
