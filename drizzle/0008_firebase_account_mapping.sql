ALTER TABLE users ADD COLUMN firebaseUid TEXT;
ALTER TABLE users ADD COLUMN accountType TEXT NOT NULL DEFAULT 'individual' CHECK(accountType IN ('individual','employer','university'));
ALTER TABLE users ADD COLUMN accountStatus TEXT NOT NULL DEFAULT 'registered' CHECK(accountStatus IN ('registered','email_pending','identity_pending','under_review','approved','active','rejected','suspended'));
UPDATE users SET accountType='employer' WHERE role='employer' OR (role NOT IN ('employer','university') AND EXISTS (SELECT 1 FROM access_requests r WHERE r.userId=users.id AND r.kind='employer') AND NOT EXISTS (SELECT 1 FROM access_requests r WHERE r.userId=users.id AND r.kind='university'));
UPDATE users SET accountType='university' WHERE role='university' OR (role NOT IN ('employer','university') AND EXISTS (SELECT 1 FROM access_requests r WHERE r.userId=users.id AND r.kind='university') AND NOT EXISTS (SELECT 1 FROM access_requests r WHERE r.userId=users.id AND r.kind='employer'));
UPDATE users SET accountStatus='under_review' WHERE demo=0 AND role NOT IN ('employer','university') AND EXISTS (SELECT 1 FROM access_requests r WHERE r.userId=users.id AND r.kind='employer') AND EXISTS (SELECT 1 FROM access_requests r WHERE r.userId=users.id AND r.kind='university');
UPDATE users SET accountStatus='active' WHERE demo=1;
CREATE UNIQUE INDEX users_firebase_uid ON users(firebaseUid) WHERE firebaseUid IS NOT NULL;
