import type { Grant, Grantor } from "~~/server/utils/generated/prisma/browser";
import { useDropdownOptions } from "./useDropdownOptions";

export const useGrantsDropDown = (grants:{grant:Grant, boardMember:{name:string}| null, grantor: {name: string} | null}[]) => {
    // Options come only from the managed DropdownOption table (seeded from existing
    // records by the migration, and extended whenever a form saves a new value).
    // No fallback to record values, or deleted options would reappear.
    return {
        grantPurposes: useDropdownOptions('grantPurpose').values,
        grantMethods: useDropdownOptions('grantMethod').values,
    }
}

export const useGrantorDropDown = (grantors:MaybeRefOrGetter<{grantor:Grantor, grants:Grant[],boardMember:{name:string}|null}[]>) => {
    const grantorOrganizations:ComputedRef<string[]> = computed(() => {
        const rows = toValue(grantors)
        if (rows) {
            const uniqueOrgs = new Set(
                rows.filter((row) => row.grantor != null).map((row) => row.grantor.organization).filter((organization) => organization != null)
            )
            return Array.from(uniqueOrgs)
        }
        return []
    })
    return {
        grantorOrganizations
    }
}