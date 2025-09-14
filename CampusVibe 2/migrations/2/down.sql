
-- Remove demo data
DELETE FROM sos_alerts WHERE user_id IN ('demo-user-1', 'demo-user-2', 'demo-user-3');
DELETE FROM eco_actions WHERE user_id IN ('demo-user-1', 'demo-user-2', 'demo-user-3');
DELETE FROM mood_entries WHERE user_id IN ('demo-user-1', 'demo-user-2', 'demo-user-3');
DELETE FROM users WHERE id IN ('demo-user-1', 'demo-user-2', 'demo-user-3');
