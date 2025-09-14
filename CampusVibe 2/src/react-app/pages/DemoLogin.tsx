import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Heart } from 'lucide-react';

export default function DemoLogin() {
  const navigate = useNavigate();

  useEffect(() => {
    // Simulate login process and redirect to dashboard
    const timer = setTimeout(() => {
      navigate('/dashboard');
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin mb-4 mx-auto">
          <Heart className="w-12 h-12 text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Signing you in...</h2>
        <p className="text-gray-600">Redirecting to your dashboard</p>
      </div>
    </div>
  );
}
