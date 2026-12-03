import type { Prisma } from "~~/server/utils/generated/prisma/client";

export const DROPDOWN_CATEGORIES = ["grantPurpose", "grantMethod", "donationMethod"] as const;
export type DropdownCategory = (typeof DROPDOWN_CATEGORIES)[number];

export function isDropdownCategory(value: unknown): value is DropdownCategory {
  return typeof value === "string" && (DROPDOWN_CATEGORIES as readonly string[]).includes(value);
}

// Adds a value typed into a grant/donation form to the managed dropdown list.
// An option an admin deleted stays deleted: `update: {}` never reactivates it.
export async function registerDropdownValue(
  tx: Prisma.TransactionClient,
  category: DropdownCategory,
  value: unknown,
) {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) return;
  await tx.dropdownOption.upsert({
    where: { category_value: { category, value: trimmed } },
    update: {},
    create: { category, value: trimmed },
  });
}

export async function renameInRecords(
  tx: Prisma.TransactionClient,
  category: DropdownCategory,
  oldValue: string,
  newValue: string,
) {
  if (category === "grantPurpose") {
    return tx.grant.updateMany({ where: { purpose: oldValue }, data: { purpose: newValue } });
  }
  if (category === "grantMethod") {
    return tx.grant.updateMany({ where: { method: oldValue }, data: { method: newValue } });
  }
  return tx.donation.updateMany({ where: { method: oldValue }, data: { method: newValue } });
}