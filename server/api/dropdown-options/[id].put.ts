import prisma from "~~/server/utils/prisma";
import { requireSession } from "~~/server/utils/requireSession";
import { isDropdownCategory, renameInRecords } from "~~/server/utils/dropdownCategories";

export default defineEventHandler(async (event) => {
  await requireSession(event, 2);
  const id = getRouterParam(event, "id");
  const body = await readBody(event);
  const value = typeof body?.value === "string" ? body.value.trim() : "";
  if (!id || !value) {
    throw createError({ statusCode: 400, statusMessage: "New value is required" });
  }

  const option = await prisma.dropdownOption.findUnique({ where: { id } });
  if (!option || !isDropdownCategory(option.category)) {
    throw createError({ statusCode: 404, statusMessage: "Option not found" });
  }
  if (option.value === value) {
    return { success: true, statusCode: 200, data: option };
  }

  const duplicate = await prisma.dropdownOption.findUnique({
    where: { category_value: { category: option.category, value } },
  });
  if (duplicate) {
    throw createError({ statusCode: 409, statusMessage: "That option already exists" });
  }

  const category = option.category;
  const updated = await prisma.$transaction(async (tx) => {
    const saved = await tx.dropdownOption.update({ where: { id }, data: { value } });
    if (body.updateRecords === true) {
      await renameInRecords(tx, category, option.value, value);
    }
    return saved;
  });
  return { success: true, statusCode: 200, data: updated };
});