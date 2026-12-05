<template>
  <div class="bg-[#e5e9ec] rounded-md p-6 w-[480px] max-w-[90vw]">
    <h1 class="form-title mb-4">{{ mode === 'rename' ? 'Rename Option' : 'Delete Option' }}</h1>

    <template v-if="mode === 'rename'">
      <h2 class="form-field-label">New name</h2>
      <input v-model="newValue" autocomplete="off"
        class="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-[#2d3e4d] focus:outline-none focus:ring-2 focus:ring-[#5a6a77]" />
      <label class="flex items-center gap-2 mt-3 text-sm text-[#2d3e4d]">
        <input v-model="updateRecords" type="checkbox" />
        Also change existing {{ recordLabel }} that use "{{ option.value }}"
      </label>
    </template>

    <p v-else class="text-[#2d3e4d]">
      Remove "{{ option.value }}" from the dropdown? Existing {{ recordLabel }} will keep this value.
    </p>

    <div class="flex justify-end gap-2 mt-6">
      <button class="bg-white border border-gray-300 text-[#2c3e50] px-4 py-2 rounded-md font-medium hover:bg-gray-50"
        @click="cancel">
        Cancel
      </button>
      <button
        :disabled="mode === 'rename' && !newValue.trim()"
        :class="mode === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-[#2c3e50] hover:bg-[#1f2d3a]'"
        class="text-white px-4 py-2 rounded-md font-medium disabled:opacity-50"
        @click="submit(newValue.trim(), updateRecords)"
      >
        {{ mode === 'rename' ? 'Save' : 'Delete' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  mode: 'rename' | 'delete'
  option: { id: string; value: string }
  recordLabel: string
  submit: (value: string, updateRecords: boolean) => void
  cancel: () => void
}>()

const newValue = ref(props.option.value)
const updateRecords = ref(false)
</script>