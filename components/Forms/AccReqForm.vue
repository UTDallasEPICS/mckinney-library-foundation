<template>
  <UForm
    :schema="AccReqFormSchema"
    :state="form"
    class="w-full space-y-5"
    @submit="handleSubmit"
  >
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <UFormField label="First Name" name="fName" required>
        <UInput
          v-model="form.fName"
          placeholder="First"
          autocomplete="given-name"
          class="w-full"
        />
      </UFormField>

      <UFormField label="Last Name" name="lName" required>
        <UInput
          v-model="form.lName"
          placeholder="Last"
          autocomplete="family-name"
          class="w-full"
        />
      </UFormField>
    </div>

    <UFormField label="Email" name="email" required>
      <UInput
        v-model="form.email"
        type="email"
        placeholder="Email"
        autocomplete="email"
        class="w-full"
      />
    </UFormField>

    <UFormField v-if="type" label="Role" name="permission">
      <USelect
        v-model="form.permission"
        :items="permissionOptions"
        value-key="value"
        class="w-full"
      />
    </UFormField>

    <div class="flex flex-col gap-3 pt-4">
      <UButton
        type="submit"
        :loading="isSubmitting"
        class="w-full justify-center bg-gradient-to-r from-[#4a5f7a] to-[#3d4d5c]"
      >
        {{ buttonText }}
      </UButton>

      <UButton
        v-if="account"
        type="button"
        color="neutral"
        variant="outline"
        :disabled="isSubmitting"
        class="w-full justify-center"
        @click="cancelFunciton?.()"
      >
        Cancel
      </UButton>
    </div>
  </UForm>
</template>

<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import * as yup from "yup";

const props = defineProps<{
  function: (values: Record<string, any>) => Promise<void>;
  type: boolean;
  buttonText: string;
  account?: {
    id: string;
    name: string;
    email: string;
    permission: number;
  };
  cancelFunciton?: () => void;
}>();

const permissionOptions = [
  { label: "Viewer", value: "0" },
  { label: "Editor", value: "1" },
  { label: "Admin", value: "2" },
  { label: "Main Admin", value: "3" },
];

const nameParts = props.account?.name.trim().split(/\s+/) ?? [];

const form = reactive({
  fName: nameParts[0] ?? "",
  lName: nameParts.slice(1).join(" "),
  email: props.account?.email ?? "",
  permission: String(props.account?.permission ?? 0),
});

const AccReqFormSchema = yup.object({
  fName: yup.string().required("First name required"),

  lName: yup.string().required("Last name required"),

  email: yup
    .string()
    .required("Email is required")
    .email("Please enter a valid email address (example@domain.com)"),

  permission: yup.string().required("Role is required"),
});

type AccReqFormValues = yup.InferType<typeof AccReqFormSchema>;

const isSubmitting = ref(false);

async function handleSubmit(event: FormSubmitEvent<AccReqFormValues>) {
  if (isSubmitting.value) return;

  isSubmitting.value = true;

  try {
    await props.function({
      ...event.data,
      permission: Number(event.data.permission),
    });
  } finally {
    isSubmitting.value = false;
  }
}
</script>
