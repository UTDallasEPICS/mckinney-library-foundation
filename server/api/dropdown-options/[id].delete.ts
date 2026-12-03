import prisma from "~~/server/utils/prisma";
import { requireSession } from "~~/server/utils/requireSession";
import { writeAuditLog } from "~~/server/utils/auditLog";

export default defineEventHandler(async (event) => {
  const session = await requireSession(event, 2);
  const id = getRouterParam(event, "id");
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "Option id is required" });
  }

  const existing = await prisma.dropdownOption.findUnique({ where: { id } });
  if (!existing || !existing.active) {
    throw createError({ statusCode: 404, statusMessage: "Option not found" });
  }

  // Soft delete: existing grants/donations keep the value, it just leaves the dropdown.
  const option = await prisma.$transaction(async (tx) => {
    const saved = await tx.dropdownOption.update({ where: { id }, data: { active: false } });
    await writeAuditLog(
      tx,
      session.user.id,
      "DELETE",
      "DROPDOWN_OPTION",
      id,
      { category: existing.category, value: existing.value },
      {},
    );
    return saved;
  });
  return { success: true, statusCode: 200, data: option };
});
