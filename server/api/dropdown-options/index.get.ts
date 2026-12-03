import prisma from "~~/server/utils/prisma";
import { requireSession } from "~~/server/utils/requireSession";
import { isDropdownCategory } from "~~/server/utils/dropdownCategories";

export default defineEventHandler(async (event) => {
  await requireSession(event, 0);
  const { category } = getQuery(event);
  if (!isDropdownCategory(category)) {
    throw createError({ statusCode: 400, statusMessage: "Invalid category" });
  }
  const options = await prisma.dropdownOption.findMany({
    where: { category, active: true },
    orderBy: [{ sortOrder: "asc" }, { value: "asc" }],
  });
  return { success: true, statusCode: 200, data: options };
});