-- Runs once, when the database volume is first created. Order matters: schema, then demo data.
\set ON_ERROR_STOP on
\i /app-db/database_schema.sql
\i /app-db/seed.sql
\i /app-db/seed_extra.sql
\i /app-db/seed_enrolments.sql
