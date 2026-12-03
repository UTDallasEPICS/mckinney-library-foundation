import prisma from "~~/server/utils/prisma";
import { requireSession } from "~~/server/utils/requireSession";
import { isDropdownCategory } from "~~/server/utils/dropdownCategories";

export default defineEventHandler(async (event) => {
  await requireSession(event, 2);
  const body = await readBody(event);
  const value = typeof body?.value === "string" ? body.value.trim() : "";
  if (!isDropdownCategory(body?.category) || !value) {
    throw createError({ statusCode: 400, statusMessage: "Category and value are required" });
  }
  const option = await prisma.dropdownOption.upsert({
    where: { category_value: { category: body.category, value } },
    update: { active: true },
    create: { category: body.category, value },
  });
  return { success: true, statusCode: 200, data: option };
});