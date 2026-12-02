ALTER TABLE social_posts ADD COLUMN sourceNewsId TEXT REFERENCES university_news(id);
CREATE UNIQUE INDEX social_posts_source_news ON social_posts(sourceNewsId) WHERE sourceNewsId IS NOT NULL;
CREATE INDEX social_posts_official_feed ON social_posts(tenant,sourceNewsId,createdAt);
INSERT OR IGNORE INTO users (id,tenant,email,name,role,verified,demo,createdAt,accountType,accountStatus)
VALUES ('official-source:najah','official','official-source+najah@unipilot.invalid','An-Najah official website (imported)','university',0,0,datetime('now'),'university','registered');
INSERT OR IGNORE INTO social_posts (id,tenant,authorId,body,kind,link,status,createdAt,updatedAt,sourceNewsId)
SELECT 'official-news:' || id,'official','official-source:najah',body,'announcement',canonicalUrl,'published',COALESCE(publishedAt,createdAt),COALESCE(lastChecked,createdAt),id
FROM university_news WHERE tenant='official' AND universityId='najah' AND verificationKind='official-source' AND canonicalUrl IS NOT NULL;
CREATE TABLE role_corrections (id TEXT PRIMARY KEY, actorId TEXT NOT NULL REFERENCES users(id), userId TEXT NOT NULL REFERENCES users(id), previousRole TEXT NOT NULL, approvedRole TEXT NOT NULL, reason TEXT NOT NULL, createdAt TEXT NOT NULL);
CREATE INDEX role_corrections_user ON role_corrections(userId,createdAt);
