<template>
<div class="pt-6 pb-2 px-8">
  <div class="flex items-center gap-3 max-w-7xl mx-auto">
    <button
      class="bg-white border border-gray-300 text-[#2c3e50] px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition shadow-sm form-button"
      @click="navigateTo('/settings/accounts')"
    >
      Manage Accounts
    </button>
    <button
      class="bg-white border border-gray-300 text-[#2c3e50] px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition shadow-sm form-button"
      @click="navigateTo('/settings/roles')"
    >
      View Roles
    </button>
    <button
      class="bg-white border border-gray-300 text-[#2c3e50] px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition shadow-sm form-button"
      @click="navigateTo('/settings/logs')"
    >
      View Audit Log
    </button>
    <button
      class="bg-[#2c3e50] text-white px-4 py-2 rounded-md font-medium shadow-sm cursor-default form-button"
      disabled
    >
      Manage Dropdowns
    </button>
  </div>
</div>

<div class="px-8 pt-4 pb-8">
  <div class="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
    <div class="flex flex-wrap gap-2 mb-4">
      <button
        v-for="c in categories"
        :key="c.key"
        :class="category === c.key ? 'bg-[#2c3e50] text-white' : 'bg-white text-[#2c3e50] border border-gray-300 hover:bg-gray-50'"
        class="px-4 py-2 rounded-md font-medium"
        @click="category = c.key"
      >
        {{ c.label }}
      </button>
    </div>

    <form class="flex gap-2 mb-4" @submit.prevent="addOption">
      <input
        v-model="newValue"
        autocomplete="off"
        placeholder="New option..."
        class="flex-1 px-3 py-2 bg-white border border-gray-300 rounded text-[#2d3e4d] focus:outline-none focus:ring-2 focus:ring-[#5a6a77]"
      />
      <button
        type="submit"
        :disabled="!newValue.trim()"
        class="bg-[#2c3e50] text-white px-4 py-2 rounded-md font-medium disabled:opacity-50"
      >
        + Add
      </button>
    </form>

    <p v-if="options.length === 0" class="text-[#5a6a77]">No options yet.</p>
    <ul v-else class="divide-y divide-gray-200">
      <li v-for="option in options" :key="option.id" class="flex items-center justify-between py-2">
        <span class="text-[#2d3e4d]">{{ option.value }}</span>
        <div class="flex gap-2">
          <button
            class="bg-white border border-gray-300 text-[#2c3e50] px-3 py-1 rounded-md text-sm hover:bg-gray-50"
            @click="openForm('rename', option)"
          >
            Rename
          </button>
          <button
            class="bg-white border border-red-300 text-red-600 px-3 py-1 rounded-md text-sm hover:bg-red-50"
            @click="openForm('delete', option)"
          >
            Delete
          </button>
        </div>
      </li>
    </ul>
  </div>
</div>

<div v-if="selected" class="fixed top-0 left-0 w-full h-full flex justify-center items-center z-20 bg-black/50">
  <DropdownOptionForm
    :key="selected.id + mode"
    :mode="mode"
    :option="selected"
    :record-label="recordLabel"
    :submit="submitForm"
    :cancel="closeForm"
  />
</div>
</template>

<script setup lang="ts">
import DropdownOptionForm from '~/components/Forms/DropdownOptionForm.vue';
import { useAuth } from '~/composables/useAuth';
import { useDropdownOptions, type DropdownCategory } from '~/composables/useDropdownOptions';

const { data: session } = await useAuth();
if (!session.value?.user) {
  await navigateTo("/");
} else if (session.value.user.permission < 2) {
  await navigateTo("/dashboard");
}

const toasts = useToast();

const categories: { key: DropdownCategory; label: string; records: string }[] = [
  { key: 'grantPurpose', label: 'Grant Purpose', records: 'grants' },
  { key: 'grantMethod', label: 'Grant Method', records: 'grants' },
  { key: 'donationMethod', label: 'Donation Method', records: 'donations' },
];

const category = ref<DropdownCategory>('grantPurpose');
const { options, refresh } = useDropdownOptions(category);

const newValue = ref('');
const mode = ref<'rename' | 'delete'>('rename');
const selected = ref<{ id: string; value: string } | null>(null);
const recordLabel = computed(() => categories.find((c) => c.key === category.value)?.records ?? 'records');

async function addOption() {
  try {
    await $fetch('/api/dropdown-options', {
      method: 'POST',
      body: { category: category.value, value: newValue.value },
    });
    newValue.value = '';
    await refresh();
  } catch (error: any) {
    toasts.add({ title: error?.data?.statusMessage ?? 'Failed to add option', color: 'error' });
  }
}

function openForm(newMode: 'rename' | 'delete', option: { id: string; value: string }) {
  mode.value = newMode;
  selected.value = option;
}

function closeForm() {
  selected.value = null;
}

async function submitForm(value: string, updateRecords: boolean) {
  if (!selected.value) return;
  try {
    if (mode.value === 'rename') {
      await $fetch(`/api/dropdown-options/${selected.value.id}`, {
        method: 'PUT',
        body: { value, updateRecords },
      });
    } else {
      await $fetch(`/api/dropdown-options/${selected.value.id}`, { method: 'DELETE' });
    }
    closeForm();
    await refresh();
  } catch (error: any) {
    toasts.add({ title: error?.data?.statusMessage ?? 'Something went wrong', color: 'error' });
  }
}
</script>