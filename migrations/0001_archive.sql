-- Archive rows must be approved for public display before import.
CREATE TABLE archive_authors (id TEXT PRIMARY KEY, handle TEXT NOT NULL UNIQUE, name TEXT NOT NULL, pfp TEXT);
CREATE TABLE archive_posts (id TEXT PRIMARY KEY, author TEXT NOT NULL REFERENCES archive_authors(id), content TEXT NOT NULL, images TEXT NOT NULL, created TEXT NOT NULL, likes INTEGER NOT NULL);
CREATE TABLE archive_comments (id TEXT PRIMARY KEY, post TEXT NOT NULL REFERENCES archive_posts(id), author TEXT NOT NULL REFERENCES archive_authors(id), content TEXT NOT NULL);
CREATE INDEX archive_posts_date ON archive_posts(created DESC,id DESC);
CREATE INDEX archive_comments_post ON archive_comments(post);
