CREATE TABLE visitors (id TEXT PRIMARY KEY, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE visits (id TEXT PRIMARY KEY, visitor_id TEXT NOT NULL REFERENCES visitors(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE reads (visitor_id TEXT NOT NULL REFERENCES visitors(id), lesson INTEGER NOT NULL CHECK(lesson BETWEEN 1 AND 100), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(visitor_id,lesson));
--> statement-breakpoint
CREATE TABLE answers (visitor_id TEXT NOT NULL REFERENCES visitors(id), lesson INTEGER NOT NULL CHECK(lesson BETWEEN 1 AND 100), choice INTEGER NOT NULL CHECK(choice BETWEEN 1 AND 4), correct INTEGER NOT NULL CHECK(correct IN (0,1)), updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(visitor_id,lesson));
--> statement-breakpoint
CREATE TABLE completions (visitor_id TEXT PRIMARY KEY REFERENCES visitors(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
