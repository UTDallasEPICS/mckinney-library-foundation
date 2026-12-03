import prisma from '~~/server/utils/prisma'
import { requireSession } from "~~/server/utils/requireSession";

export default defineEventHandler(async (event) =>{
    try{
        await requireSession(event, 1);
        const users = await prisma.user.findMany({
            include: {
                _count: {
                    select: {
                        donations: true,
                        donors: true,
                        grants: true,
                        grantors: true,
                        Events: true,
                    },
                },
            },
        });
        const data = users.map(({ _count, ...user }) => ({
            ...user,
            hasCreatedData: Object.values(_count).some((count) => count > 0),
        }));
        return{
            data:data,
            success:true,
            statusCode:200
        } 
    }catch (error) {
        console.error(error);
        return { 
            success: false,
            statusCode: 500,
            message: "Failed to get users",
            error: error, 
            data:null
        }
    }
});
