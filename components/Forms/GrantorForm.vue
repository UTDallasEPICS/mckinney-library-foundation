<template>
  <div
    class="w-[90vw] sm:w-[80vw] lg:w-[700px] max-h-[90vh] overflow-y-auto rounded-lg bg-[#e5e9ec] p-4 sm:p-6"
  >
    <h1 class="form-title mb-6">Grantor Information</h1>

    <UForm
      :schema="schema"
      :state="form"
      class="w-full space-y-5"
      @submit="handleSubmit"
    >
      <UFormField label="Grantor" name="grantorName" required>
        <UInput
          v-model="form.grantorName"
          :disabled="viewOnly"
          class="w-full"
        />
      </UFormField>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <UFormField label="Phone" name="phone">
          <UInput
            v-model="form.phone"
            type="tel"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Email" name="email">
          <UInput
            v-model="form.email"
            type="email"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Communication Preference"
          name="preferredCommunication"
        >
          <USelect
            v-model="form.preferredCommunication"
            :items="communicationOptions"
            value-key="value"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <UFormField label="Organization" name="organization">
          <UInput
            v-model="form.organization"
            list="organization-list"
            :disabled="viewOnly"
            class="w-full"
          />
          <datalist id="organization-list">
            <option
              v-for="organization in organizations"
              :key="organization"
              :value="organization"
            />
          </datalist>
        </UFormField>

        <UFormField label="Address" name="address">
          <UInput v-model="form.address" :disabled="viewOnly" class="w-full" />
        </UFormField>

        <UFormField label="Web Link" name="webLink">
          <UInput
            v-model="form.webLink"
            type="url"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>
      </div>

      <UFormField label="Notes" name="notes">
        <UTextarea
          v-model="form.notes"
          :disabled="viewOnly"
          :rows="4"
          class="w-full"
        />
      </UFormField>

      <div class="flex flex-col-reverse sm:flex-row justify-center gap-3 pt-4">
        <UButton
          type="button"
          color="neutral"
          variant="outline"
          :disabled="isSubmitting"
          class="justify-center"
          @click="cancelSubmisison"
        >
          {{ viewOnly ? "Close" : "Cancel" }}
        </UButton>

        <UButton
          v-if="!viewOnly"
          type="submit"
          :loading="isSubmitting"
          class="justify-center"
        >
          Submit
        </UButton>
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
import type { Grantor } from "~~/server/utils/generated/prisma/browser";
import type { FormSubmitEvent } from "@nuxt/ui";
import * as yup from "yup";

const props = defineProps<{
  grantor?: Grantor;
  cancelSubmisison: () => void;
  submitGrantor: (values: Record<string, any>) => Promise<void>;
  organizations: string[];
  viewOnly: boolean;
  index?: number;
}>();

const communicationOptions = [
  { label: "None", value: "none" },
  { label: "Phone", value: "0" },
  { label: "Email", value: "1" },
];

const form = reactive({
  id: props.grantor?.id ?? "",
  index: props.index,
  grantorName: props.grantor?.name ?? "",
  organization: props.grantor?.organization ?? "",
  email: props.grantor?.email ?? "",
  phone: props.grantor?.phone ?? "",
  address: props.grantor?.address ?? "",
  preferredCommunication: props.grantor?.preferredCommunication || "none",
  notes: props.grantor?.notes ?? "",
  webLink: props.grantor?.webLink ?? "",
});

const schema = yup.object({
  grantorName: yup.string().required("Enter anonymous if grantor unknown"),

  organization: yup.string().defined(),
  email: yup.string().email("Enter a valid email address").defined(),
  phone: yup.string().defined(),
  address: yup.string().defined(),
  preferredCommunication: yup.string().defined(),
  notes: yup.string().defined(),
  webLink: yup.string().defined(),
});

type GrantorFormValues = yup.InferType<typeof schema>;

const isSubmitting = ref(false);

async function handleSubmit(event: FormSubmitEvent<GrantorFormValues>) {
  if (props.viewOnly || isSubmitting.value) return;

  isSubmitting.value = true;

  try {
    await props.submitGrantor({
      ...event.data,
      id: form.id,
      index: form.index,
      preferredCommunication:
        event.data.preferredCommunication === "none"
          ? ""
          : event.data.preferredCommunication,
    });
  } finally {
    isSubmitting.value = false;
  }
}
</script>
