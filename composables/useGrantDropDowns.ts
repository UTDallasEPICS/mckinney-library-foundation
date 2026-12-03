import type { Grant, Grantor } from "~~/server/utils/generated/prisma/browser";
import { useDropdownOptions } from "./useDropdownOptions";

export const useGrantsDropDown = (grants:{grant:Grant, boardMember:{name:string}| null, grantor: {name: string} | null}[]) => {
    const grantPurposes: ComputedRef<string[]> = computed(() => {
    if (grants) {
        const uniquePurposes = new Set(
            grants.map((row) => row.grant.purpose).filter((purpose) => purpose != null)
        )
        return Array.from(uniquePurposes)
    }
    return []
})
    const grantMethods:ComputedRef<string[]> = computed(() => {
        if (grants) {
            const uniqueMethods = new Set(
                grants.map(row => row.grant.method).filter((method) => method != null)
            )
            return Array.from(uniqueMethods)
        }
        return []
    }) 

    const managedPurposes = useDropdownOptions('grantPurpose').values
    const managedMethods = useDropdownOptions('grantMethod').values
    return {
        grantPurposes: computed(() => managedPurposes.value.length > 0 ? managedPurposes.value : grantPurposes.value),
        grantMethods: computed(() => managedMethods.value.length > 0 ? managedMethods.value : grantMethods.value)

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