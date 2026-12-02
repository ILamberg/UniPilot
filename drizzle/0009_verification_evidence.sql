CREATE TABLE IF NOT EXISTS verification_evidence (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES users(id),
  kind TEXT NOT NULL CHECK(kind IN ('university','employer')),
  storageKey TEXT NOT NULL UNIQUE,
  filename TEXT NOT NULL,
  mimeType TEXT NOT NULL,
  sizeBytes INTEGER NOT NULL,
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  submittedAt TEXT NOT NULL,
  reviewedBy TEXT REFERENCES users(id),
  reviewedAt TEXT,
  decisionReason TEXT
);
CREATE INDEX IF NOT EXISTS verification_evidence_user ON verification_evidence(userId,submittedAt);
CREATE INDEX IF NOT EXISTS verification_evidence_pending ON verification_evidence(status,kind,submittedAt);
