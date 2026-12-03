import prisma from "~~/server/utils/prisma";
import { requireSession } from "~~/server/utils/requireSession";
import { writeAuditLog } from "~~/server/utils/auditLog";
import { isDropdownCategory } from "~~/server/utils/dropdownCategories";

export default defineEventHandler(async (event) => {
  const session = await requireSession(event, 2);
  const body = await readBody(event);
  const value = typeof body?.value === "string" ? body.value.trim() : "";
  if (!isDropdownCategory(body?.category) || !value) {
    throw createError({ statusCode: 400, statusMessage: "Category and value are required" });
  }
  const category = body.category;

  const option = await prisma.$transaction(async (tx) => {
    const existing = await tx.dropdownOption.findUnique({
      where: { category_value: { category, value } },
    });
    if (existing?.active) {
      throw createError({ statusCode: 409, statusMessage: "That option already exists" });
    }
    // Re-adding a deleted option brings it back instead of creating a duplicate row.
    const saved = existing
      ? await tx.dropdownOption.update({ where: { id: existing.id }, data: { active: true } })
      : await tx.dropdownOption.create({ data: { category, value } });
    await writeAuditLog(tx, session.user.id, "CREATE", "DROPDOWN_OPTION", saved.id, {}, { category, value });
    return saved;
  });
  return { success: true, statusCode: 200, data: option };
});
