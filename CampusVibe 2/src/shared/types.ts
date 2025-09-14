import z from "zod";

export const MoodEntrySchema = z.object({
  id: z.number(),
  user_id: z.string(),
  mood: z.enum(['happy', 'sad', 'stressed', 'neutral', 'excited', 'anxious']),
  notes: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const SOSAlertSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  user_name: z.string().optional(),
  user_email: z.string().optional(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  message: z.string().nullable(),
  is_resolved: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const EcoActionSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  action_type: z.enum(['energy_saved', 'waste_reduced', 'used_bicycle', 'recycled', 'water_saved']),
  description: z.string().nullable(),
  points_earned: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const UserBadgeSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  badge_type: z.string(),
  badge_name: z.string(),
  earned_at: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const UserProfileSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().nullable(),
  total_points: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
  badges: z.array(UserBadgeSchema),
  stats: z.object({
    mood_count: z.number(),
    eco_count: z.number(),
    sos_count: z.number(),
  }),
});

export const LeaderboardEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  total_points: z.number(),
});

export type MoodEntry = z.infer<typeof MoodEntrySchema>;
export type SOSAlert = z.infer<typeof SOSAlertSchema>;
export type EcoAction = z.infer<typeof EcoActionSchema>;
export type UserBadge = z.infer<typeof UserBadgeSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;

export type MoodType = MoodEntry['mood'];
export type EcoActionType = EcoAction['action_type'];
