export type DropdownCategory = "grantPurpose" | "grantMethod" | "donationMethod";
export type DropdownOptionRow = { id: string; category: string; value: string; active: boolean; sortOrder: number };

export const useDropdownOptions = (category: MaybeRefOrGetter<DropdownCategory>) => {
    const categoryRef = computed(() => toValue(category));

    // query is reactive: switching category refetches automatically
    const { data, refresh } = useFetch("/api/dropdown-options", { query: { category: categoryRef } });

    const options = computed<DropdownOptionRow[]>(() => (data.value?.data as DropdownOptionRow[] | undefined) ?? []);
    const values = computed<string[]>(() => options.value.map((option) => option.value));

    return { options, values, refresh };
}