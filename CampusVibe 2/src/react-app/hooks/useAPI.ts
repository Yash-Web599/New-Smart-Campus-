import { useState, useCallback } from 'react';
import { 
  MoodEntry, 
  SOSAlert, 
  UserProfile, 
  LeaderboardEntry,
  MoodType,
  EcoActionType
} from '@/shared/types';

interface APIResponse<T = any> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface UseAPIReturn {
  // Mood endpoints
  submitMood: (mood: MoodType, notes?: string) => Promise<void>;
  fetchMoods: () => Promise<MoodEntry[]>;
  
  // SOS endpoints
  submitSOS: (latitude?: number, longitude?: number, message?: string) => Promise<void>;
  fetchSOSAlerts: () => Promise<SOSAlert[]>;
  
  // Eco action endpoints  
  submitEcoAction: (action_type: EcoActionType, description?: string) => Promise<void>;
  
  // Leaderboard
  fetchLeaderboard: () => Promise<LeaderboardEntry[]>;
  
  // Profile
  fetchProfile: () => Promise<UserProfile>;
  
  // AI Chat
  sendChatMessage: (message: string, conversation?: Array<{role: 'user' | 'assistant', content: string}>) => Promise<{response: string, timestamp: string}>;
}

export function useAPI(): UseAPIReturn {

  const apiCall = useCallback(async <T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> => {
    const response = await fetch(endpoint, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data as T;
  }, []);

  const submitMood = useCallback(async (mood: MoodType, notes?: string): Promise<void> => {
    await apiCall('/api/moods', {
      method: 'POST',
      body: JSON.stringify({ mood, notes }),
    });
  }, [apiCall]);

  const fetchMoods = useCallback(async (): Promise<MoodEntry[]> => {
    return apiCall<MoodEntry[]>('/api/moods');
  }, [apiCall]);

  const submitSOS = useCallback(async (
    latitude?: number, 
    longitude?: number, 
    message?: string
  ): Promise<void> => {
    await apiCall('/api/sos', {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude, message }),
    });
  }, [apiCall]);

  const fetchSOSAlerts = useCallback(async (): Promise<SOSAlert[]> => {
    return apiCall<SOSAlert[]>('/api/sos');
  }, [apiCall]);

  const submitEcoAction = useCallback(async (
    action_type: EcoActionType, 
    description?: string
  ): Promise<void> => {
    await apiCall('/api/eco-actions', {
      method: 'POST',
      body: JSON.stringify({ action_type, description }),
    });
  }, [apiCall]);

  const fetchLeaderboard = useCallback(async (): Promise<LeaderboardEntry[]> => {
    return apiCall<LeaderboardEntry[]>('/api/leaderboard');
  }, [apiCall]);

  const fetchProfile = useCallback(async (): Promise<UserProfile> => {
    return apiCall<UserProfile>('/api/profile');
  }, [apiCall]);

  const sendChatMessage = useCallback(async (
    message: string, 
    conversation?: Array<{role: 'user' | 'assistant', content: string}>
  ): Promise<{response: string, timestamp: string}> => {
    return apiCall<{response: string, timestamp: string}>('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message, conversation }),
    });
  }, [apiCall]);

  return {
    submitMood,
    fetchMoods,
    submitSOS,
    fetchSOSAlerts,
    submitEcoAction,
    fetchLeaderboard,
    fetchProfile,
    sendChatMessage,
  };
}

export function useAPIState<T>(initialData: T | null = null): APIResponse<T> & {
  setData: (data: T | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
} {
  const [data, setData] = useState<T | null>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return {
    data,
    loading,
    error,
    setData,
    setLoading,
    setError,
  };
}
