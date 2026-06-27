UPDATE "Company" SET "status" = 'APPROVED', "approvedAt" = CURRENT_TIMESTAMP WHERE "status" IS NULL OR "status" = 'PENDING_APPROVAL';
UPDATE "User" SET "companyRole" = CASE
  WHEN "role" IN ('ADMIN','COMPANY_ADMIN') THEN 'COMPANY_ADMIN'
  WHEN "role" = 'OFFICE' THEN 'OFFICE'
  WHEN "role" = 'DRIVER' THEN 'DRIVER'
  ELSE 'CONSULTANT'
END
WHERE "companyId" IS NOT NULL AND "companyRole" IS NULL;
UPDATE "User" SET "active" = 1 WHERE "companyId" IN (SELECT "id" FROM "Company" WHERE "status" = 'APPROVED');
