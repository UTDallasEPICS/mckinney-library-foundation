import type { Donation, Donor } from "~~/server/utils/generated/prisma/browser";
import { useDropdownOptions } from "./useDropdownOptions";

export const useDonationDropDown = (donations:{donation: Donation,boardMember: {name: string;} | null;donor: {name: string | null;} | null;}[]) => {
    const donationEvents: ComputedRef<string[]> = computed(() => {
        if (donations) {
            const uniqueEvents = new Set(
                donations.map((row) => row.donation.event).filter((event) => event != null)
            )
            return Array.from(uniqueEvents)
        }
        return []
    })
    const donationMethods:ComputedRef<string[]> = computed(() => {
        if (donations) {
            const uniqueMethods = new Set(
                donations.map(row => row.donation.method).filter((method) => method != null)
            )
            return Array.from(uniqueMethods)
        }
        return []
    }) 
    const managedMethods = useDropdownOptions('donationMethod').values
    return {
        donationEvents,
        donationMethods: computed(() => managedMethods.value.length > 0 ? managedMethods.value : donationMethods.value)
    }
}

export const useDonorDropDown = (donors:MaybeRefOrGetter<{donor:Donor, donations:Donation[],boardMember:{name:string}|null}[]>) => {
    const donorOrganizations:ComputedRef<string[]> = computed(() => {
        const rows = toValue(donors)
        if (rows) {
            const uniqueOrgs = new Set(
                rows.filter((row) => row.donor != null).map((row) => row.donor.organization).filter((organization) => organization != null)
            )
            return Array.from(uniqueOrgs)
        }
        return []
    })
    return {
        donorOrganizations
    }
}

