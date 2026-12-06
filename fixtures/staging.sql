-- Invented fixture only. Never apply to a production database.
INSERT INTO archive_authors VALUES ('aaaaaaaaaaaaaaaaaaaaaaaa','example','Example author',NULL);
INSERT INTO archive_posts VALUES ('bbbbbbbbbbbbbbbbbbbbbbbb','aaaaaaaaaaaaaaaaaaaaaaaa','An example post for the staging archive.','[]','2026-12-01T12:00:00Z',0);
INSERT INTO archive_comments VALUES ('cccccccccccccccccccccccc','bbbbbbbbbbbbbbbbbbbbbbbb','aaaaaaaaaaaaaaaaaaaaaaaa','A staging reply.');
