ALTER TABLE action_items ADD COLUMN recommendationKey TEXT;
ALTER TABLE action_items ADD COLUMN route TEXT NOT NULL DEFAULT 'actions';
ALTER TABLE action_items ADD COLUMN reminderVersion INTEGER NOT NULL DEFAULT 0;
ALTER TABLE action_items ADD COLUMN reminderDeliveredVersion INTEGER NOT NULL DEFAULT -1;
CREATE UNIQUE INDEX action_items_recommendation ON action_items(userId,recommendationKey);
CREATE INDEX action_items_due ON action_items(status,scheduledAt);
