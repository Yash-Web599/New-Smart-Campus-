
-- Add some demo data for testing
INSERT OR IGNORE INTO users (id, email, name, total_points) VALUES 
('demo-user-1', 'demo@campusvibe.com', 'Demo Student', 75),
('demo-user-2', 'alice@university.edu', 'Alice Johnson', 120),
('demo-user-3', 'bob@university.edu', 'Bob Wilson', 95);

INSERT OR IGNORE INTO mood_entries (user_id, mood, notes) VALUES 
('demo-user-1', 'happy', 'Great day today!'),
('demo-user-1', 'excited', 'Looking forward to the weekend'),
('demo-user-2', 'neutral', 'Just a regular day'),
('demo-user-3', 'stressed', 'Lots of assignments due');

INSERT OR IGNORE INTO eco_actions (user_id, action_type, description, points_earned) VALUES 
('demo-user-1', 'energy_saved', 'Turned off lights in dorm room', 15),
('demo-user-1', 'used_bicycle', 'Biked to class instead of driving', 15),
('demo-user-2', 'recycled', 'Sorted all recyclables properly', 15),
('demo-user-2', 'waste_reduced', 'Used reusable water bottle', 15);

INSERT OR IGNORE INTO sos_alerts (user_id, latitude, longitude, message, is_resolved) VALUES 
('demo-user-1', 37.7749, -122.4194, '[TEST] Testing SOS system functionality', TRUE),
('demo-user-2', 37.7849, -122.4094, 'Emergency alert - need assistance', FALSE);
