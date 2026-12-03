import prisma from "~~/server/utils/prisma";
import { requireSession } from "~~/server/utils/requireSession";
import { writeAuditLog } from "~~/server/utils/auditLog";
import { isDropdownCategory, renameInRecords } from "~~/server/utils/dropdownCategories";

export default defineEventHandler(async (event) => {
  const session = await requireSession(event, 2);
  const id = getRouterParam(event, "id");
  const body = await readBody(event);
  const value = typeof body?.value === "string" ? body.value.trim() : "";
  if (!id || !value) {
    throw createError({ statusCode: 400, statusMessage: "New value is required" });
  }

  const option = await prisma.dropdownOption.findUnique({ where: { id } });
  if (!option || !option.active || !isDropdownCategory(option.category)) {
    throw createError({ statusCode: 404, statusMessage: "Option not found" });
  }
  if (option.value === value) {
    return { success: true, statusCode: 200, data: option };
  }

  const duplicate = await prisma.dropdownOption.findUnique({
    where: { category_value: { category: option.category, value } },
  });
  // Only a visible option blocks the rename; a deleted one with that name is cleared below.
  if (duplicate?.active) {
    throw createError({ statusCode: 409, statusMessage: "That option already exists" });
  }

  const category = option.category;
  const updateRecords = body.updateRecords === true;
  const updated = await prisma.$transaction(async (tx) => {
    if (duplicate) {
      await tx.dropdownOption.delete({ where: { id: duplicate.id } });
    }
    const saved = await tx.dropdownOption.update({ where: { id }, data: { value } });
    const renamed = updateRecords
      ? await renameInRecords(tx, category, option.value, value)
      : { count: 0 };
    await writeAuditLog(
      tx,
      session.user.id,
      "UPDATE",
      "DROPDOWN_OPTION",
      id,
      { category, value: option.value },
      { category, value, recordsUpdated: renamed.count },
    );
    return saved;
  });
  return { success: true, statusCode: 200, data: updated };
});
