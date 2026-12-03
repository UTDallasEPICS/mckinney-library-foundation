import prisma from "~~/server/utils/prisma";
import { requireSession } from "~~/server/utils/requireSession";

export default defineEventHandler(async (event) => {
  await requireSession(event, 2);
  const id = getRouterParam(event, "id");
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "Option id is required" });
  }
  const option = await prisma.dropdownOption.update({ where: { id }, data: { active: false } });
  return { success: true, statusCode: 200, data: option };
});