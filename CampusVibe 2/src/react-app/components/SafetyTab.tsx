import { useState, useEffect, useRef } from 'react';
import { Shield, AlertTriangle, MapPin, Clock, CheckCircle, Phone, MessageSquare, Map } from 'lucide-react';
import { useAPI } from '@/react-app/hooks/useAPI';
import { SOSAlert } from '@/shared/types';
import { Loader } from '@googlemaps/js-api-loader';

export default function SafetyTab() {
  const { submitSOS, fetchSOSAlerts } = useAPI();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [message, setMessage] = useState('');
  const [alerts, setAlerts] = useState<SOSAlert[]>([]);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const [googleMap, setGoogleMap] = useState<any>(null);

  useEffect(() => {
    loadAlerts();
    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.log('Location access denied or unavailable:', error);
          // Use a default campus location for demo purposes
          setLocation({
            lat: 37.7749, // San Francisco coordinates for demo
            lng: -122.4194,
          });
        }
      );
    } else {
      // Fallback location for demo
      setLocation({
        lat: 37.7749,
        lng: -122.4194,
      });
    }
  }, []);

  const initializeMap = async () => {
    if (!mapRef.current) return;

    try {
      const loader = new Loader({
        apiKey: 'demo-key', // For demo purposes - would be replaced with real API key
        version: 'weekly',
        libraries: ['maps', 'marker']
      });

      await loader.load();

      // Use campus center or default location
      const center = location || { lat: 37.7749, lng: -122.4194 };
      
      const map = new (window as any).google.maps.Map(mapRef.current, {
        zoom: 15,
        center,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });

      // Add markers for SOS alerts
      alerts.forEach((alert, index) => {
        if (alert.latitude && alert.longitude) {
          const marker = new (window as any).google.maps.Marker({
            position: { lat: alert.latitude, lng: alert.longitude },
            map,
            title: `SOS Alert ${index + 1}`,
            icon: {
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="16" cy="16" r="12" fill="${alert.message?.includes('[TEST]') ? '#3B82F6' : '#EF4444'}" stroke="white" stroke-width="2"/>
                  <text x="16" y="20" text-anchor="middle" fill="white" font-size="16" font-weight="bold">!</text>
                </svg>
              `),
              scaledSize: new (window as any).google.maps.Size(32, 32)
            }
          });

          const infoWindow = new (window as any).google.maps.InfoWindow({
            content: `
              <div style="padding: 8px; max-width: 250px;">
                <h3 style="margin: 0 0 8px 0; color: #1f2937; font-weight: bold;">
                  ${alert.message?.includes('[TEST]') ? 'Test Alert' : 'Emergency Alert'}
                </h3>
                <p style="margin: 0 0 4px 0; color: #4b5563; font-size: 14px;">${alert.message || 'Emergency SOS Alert'}</p>
                <p style="margin: 0; color: #6b7280; font-size: 12px;">
                  ${new Date(alert.created_at).toLocaleString()}
                </p>
              </div>
            `
          });

          marker.addListener('click', () => {
            infoWindow.open(map, marker);
          });
        }
      });

      setGoogleMap(map);
    } catch (error) {
      console.log('Google Maps failed to load, showing demo instead:', error);
      // Show a demo map interface for hackathon purposes
    }
  };

  const loadAlerts = async () => {
    try {
      const alertData = await fetchSOSAlerts();
      setAlerts(alertData);
    } catch (error) {
      console.error('Failed to load SOS alerts:', error);
    }
  };

  const handleEmergencySOS = async () => {
    setIsSubmitting(true);
    try {
      await submitSOS(location?.lat, location?.lng, message || 'Emergency SOS Alert');
      setMessage('');
      alert('🚨 Emergency alert sent successfully! Campus security has been notified.');
      loadAlerts();
    } catch (error) {
      console.error('Failed to send SOS:', error);
      alert('Failed to send emergency alert. Please try again or call campus security directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTestSOS = async () => {
    setIsSubmitting(true);
    try {
      await submitSOS(location?.lat, location?.lng, '[TEST] This is a test alert - ' + (message || 'Testing SOS system'));
      setMessage('');
      alert('✅ Test alert sent successfully! The system is working properly.');
      loadAlerts();
    } catch (error) {
      console.error('Failed to send test SOS:', error);
      alert('Failed to send test alert. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Shield className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Campus Safety Center</h2>
        <p className="text-gray-600">Emergency alerts and safety monitoring for peace of mind</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Emergency SOS */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
          <div className="flex items-center space-x-3 mb-6">
            <AlertTriangle className="w-6 h-6 text-red-600" />
            <h3 className="text-xl font-bold text-gray-900">Emergency SOS</h3>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800 font-medium mb-2">🚨 Emergency Use Only</p>
            <p className="text-red-700 text-sm">Use this button only for real emergencies. Campus security will be immediately notified of your location and situation.</p>
          </div>

          {location ? (
            <div className="flex items-center space-x-2 text-green-600 mb-4">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">Location detected and ready</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-yellow-600 mb-4">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">Enable location for better emergency response</span>
            </div>
          )}

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Optional: Describe your emergency situation..."
            className="w-full p-4 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-red-500 focus:border-transparent mb-4"
            rows={3}
          />

          <button
            onClick={handleEmergencySOS}
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-4 rounded-xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all mb-3 transform hover:scale-105"
          >
            {isSubmitting ? '📡 SENDING ALERT...' : '🚨 EMERGENCY SOS'}
          </button>

          <button
            onClick={handleTestSOS}
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-2 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all"
          >
            {isSubmitting ? 'Sending Test...' : 'Send Test Alert'}
          </button>
        </div>

        {/* Emergency Contacts */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
          <div className="flex items-center space-x-3 mb-6">
            <Phone className="w-6 h-6 text-green-600" />
            <h3 className="text-xl font-bold text-gray-900">Emergency Contacts</h3>
          </div>

          <div className="space-y-4">
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-red-900">Emergency Services</p>
                  <p className="text-red-700 text-sm">Life-threatening emergencies</p>
                </div>
                <a 
                  href="tel:911" 
                  className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                >
                  Call 911
                </a>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-blue-900">Campus Security</p>
                  <p className="text-blue-700 text-sm">Non-emergency campus issues</p>
                </div>
                <a 
                  href="tel:555-CAMPUS" 
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Call Security
                </a>
              </div>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-green-900">Crisis Hotline</p>
                  <p className="text-green-700 text-sm">Mental health support 24/7</p>
                </div>
                <a 
                  href="tel:988" 
                  className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                >
                  Call 988
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Map */}
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Map className="w-6 h-6 text-blue-600" />
            <h3 className="text-xl font-bold text-gray-900">Campus Alert Map</h3>
          </div>
          <button
            onClick={() => {
              setShowMap(!showMap);
              if (!showMap && !googleMap) {
                setTimeout(initializeMap, 100);
              }
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            {showMap ? 'Hide Map' : 'Show Alert Map'}
          </button>
        </div>

        {showMap && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 font-medium mb-2">🗺️ Live Campus Safety Map</p>
              <p className="text-blue-700 text-sm">View all SOS alerts across campus in real-time. Red markers indicate emergency alerts, blue markers show test alerts.</p>
            </div>
            
            <div 
              ref={mapRef} 
              className="w-full h-96 rounded-lg border border-gray-300 bg-gray-100 flex items-center justify-center"
              style={{ minHeight: '384px' }}
            >
              {!googleMap && (
                <div className="text-center">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium">Loading Campus Map...</p>
                  <p className="text-gray-500 text-sm">Showing SOS alert locations</p>
                  
                  {/* Demo map for hackathon */}
                  <div className="mt-6 grid grid-cols-2 gap-4 max-w-md mx-auto">
                    {alerts.slice(0, 4).map((alert, index) => (
                      <div key={alert.id} className="bg-white p-3 rounded-lg shadow border">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className={`w-3 h-3 rounded-full ${
                            alert.message?.includes('[TEST]') ? 'bg-blue-500' : 'bg-red-500'
                          }`} />
                          <span className="text-sm font-medium">
                            Alert #{index + 1}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">
                          {alert.latitude && alert.longitude ? 
                            `${alert.latitude.toFixed(4)}, ${alert.longitude.toFixed(4)}` : 
                            'Location unavailable'
                          }
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(alert.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-red-500 rounded-full" />
                <span className="text-gray-700">Emergency Alerts</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-blue-500 rounded-full" />
                <span className="text-gray-700">Test Alerts</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent Alerts Dashboard */}
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <MessageSquare className="w-6 h-6 text-purple-600" />
            <h3 className="text-xl font-bold text-gray-900">Alert Dashboard</h3>
          </div>
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className="text-purple-600 hover:text-purple-700 font-medium"
          >
            {showAlerts ? 'Hide' : 'Show'} Recent Alerts
          </button>
        </div>

        {showAlerts && (
          <div className="space-y-4">
            {alerts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No alerts recorded yet</p>
              </div>
            ) : (
              alerts.slice(0, 5).map((alert) => (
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
                        <span className={`font-medium ${
                          alert.message?.includes('[TEST]') ? 'text-blue-900' : 'text-red-900'
                        }`}>
                          {alert.message?.includes('[TEST]') ? 'Test Alert' : 'Emergency Alert'}
                        </span>
                      </div>
                      
                      <p className="text-gray-700 text-sm mb-2">
                        {alert.message}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(alert.created_at).toLocaleString()}</span>
                        </div>
                        {alert.latitude && alert.longitude && (
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span>Location: {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}</span>
                          </div>
                        )}
                        {alert.user_name && (
                          <span>User: {alert.user_name}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
