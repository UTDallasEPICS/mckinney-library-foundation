-- CreateTable
CREATE TABLE "DropdownOption" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "category" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "DropdownOption_category_value_key" ON "DropdownOption"("category", "value");

-- Seed options from values already used in existing records
INSERT INTO "DropdownOption" ("id", "category", "value")
SELECT lower(hex(randomblob(12))), 'grantPurpose', "purpose"
FROM (SELECT DISTINCT "purpose" FROM "Grant" WHERE "purpose" IS NOT NULL AND trim("purpose") <> '');

INSERT INTO "DropdownOption" ("id", "category", "value")
SELECT lower(hex(randomblob(12))), 'grantMethod', "method"
FROM (SELECT DISTINCT "method" FROM "Grant" WHERE "method" IS NOT NULL AND trim("method") <> '');

INSERT INTO "DropdownOption" ("id", "category", "value")
SELECT lower(hex(randomblob(12))), 'donationMethod', "method"
FROM (SELECT DISTINCT "method" FROM "Donation" WHERE "method" IS NOT NULL AND trim("method") <> '');
