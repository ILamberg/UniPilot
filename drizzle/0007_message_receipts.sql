CREATE TABLE message_receipts (
  messageId TEXT NOT NULL REFERENCES messages(id),
  recipientId TEXT NOT NULL REFERENCES users(id),
  deliveredAt TEXT,
  seenAt TEXT,
  PRIMARY KEY (messageId,recipientId)
);
CREATE INDEX message_receipts_recipient ON message_receipts(recipientId,messageId);
INSERT OR IGNORE INTO message_receipts (messageId,recipientId,deliveredAt,seenAt)
SELECT m.id,p.userId,
  CASE WHEN p.lastReadAt IS NOT NULL AND p.lastReadAt>=m.createdAt THEN p.lastReadAt ELSE NULL END,
  CASE WHEN p.lastReadAt IS NOT NULL AND p.lastReadAt>=m.createdAt THEN p.lastReadAt ELSE NULL END
FROM messages m JOIN conversation_participants p ON p.conversationId=m.conversationId
WHERE p.userId<>m.senderId;
