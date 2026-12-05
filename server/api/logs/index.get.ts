import prisma from "~~/server/utils/prisma";
import { requireSession } from "~~/server/utils/requireSession";

const PAGE_SIZE = 20;

export default defineEventHandler(async (event) => {
  await requireSession(event, 2);

  const query = getQuery(event);
  const requestedPage = Math.max(1, Number.parseInt(String(query.page ?? "1"), 10) || 1);

  const total = await prisma.auditLog.count();
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);

  const data = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      User: { select: { name: true, email: true } },
    },
  });

  return {
    data,
    pagination: { page, pageSize: PAGE_SIZE, total, totalPages },
  };
});
