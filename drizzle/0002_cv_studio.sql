-- Existing CV text and file references remain intact.
ALTER TABLE cvs ADD COLUMN template TEXT NOT NULL DEFAULT 'classic';
ALTER TABLE cvs ADD COLUMN language TEXT NOT NULL DEFAULT 'en';
ALTER TABLE cvs ADD COLUMN jobTarget TEXT NOT NULL DEFAULT '';
