<template>
    <div class="flex min-h-44 w-full max-w-160 flex-col justify-center rounded-xl bg-[#406080] p-6 text-white shadow-lg">
        <div class="flex items-center justify-between mb-2">
            <h3 class="text-lg font-semibold">{{title}}</h3>
        </div>
        <div class="text-3xl font-semibold mb-1">{{ value }}</div>
        <p class="text-base text-white/70">{{ description }}</p>
    </div>
</template>

<script setup lang="ts">
const props = defineProps<{
    title: string,
    value: string,
    description: string
}>()

</script>