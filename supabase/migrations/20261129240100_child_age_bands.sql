-- Younger age bands for parent-managed child profiles (7-12).
--
-- These are added in their own migration, on purpose: Postgres forbids
-- using a new enum value in the same transaction that adds it, so no table
-- or row here may reference '7-9' or '10-12'. The children table and its
-- functions live in the next migration.

alter type public.age_band add value if not exists '7-9';
alter type public.age_band add value if not exists '10-12';
