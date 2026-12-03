-- Runs right before 20261015211519_migration, which adds unique indexes on
-- Donor.phone and Donor.email. Databases created before that migration
-- (stage, prod) can hold duplicate values, which makes the index fail.
-- Blank values become NULL; for each repeated value the first donor keeps it
-- and the rest are set to NULL. Safe to re-run: a no-op when there are no dupes.

UPDATE "Donor" SET "phone" = NULL WHERE TRIM("phone") = '';
UPDATE "Donor" SET "email" = NULL WHERE TRIM("email") = '';

UPDATE "Donor" SET "phone" = NULL
WHERE "phone" IS NOT NULL
  AND rowid NOT IN (SELECT MIN(rowid) FROM "Donor" WHERE "phone" IS NOT NULL GROUP BY "phone");

UPDATE "Donor" SET "email" = NULL
WHERE "email" IS NOT NULL
  AND rowid NOT IN (SELECT MIN(rowid) FROM "Donor" WHERE "email" IS NOT NULL GROUP BY "email");
