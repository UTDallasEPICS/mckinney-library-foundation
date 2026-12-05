<template>
  <div
    class="w-[90vw] sm:w-[80vw] lg:w-[700px] max-h-[90vh] overflow-y-auto rounded-lg bg-[#e5e9ec] p-4 sm:p-6"
  >
    <h1 class="form-title mb-6">Donor Information</h1>

    <UForm
      :schema="schema"
      :state="form"
      class="w-full space-y-5"
      @submit="handleSubmit"
    >
      <UFormField label="Donor" name="donorName" required>
        <UInput
          v-model="form.donorName"
          :disabled="viewOnly"
          autocomplete="off"
          class="w-full"
        />
      </UFormField>

      <UFormField name="isAuthor">
        <UCheckbox
          v-model="form.isAuthor"
          label="Is this donor an author?"
          :disabled="viewOnly"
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
            list="donor-organization-list"
            :disabled="viewOnly"
            autocomplete="off"
            class="w-full"
          />

          <datalist id="donor-organization-list">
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
          <UInput v-model="form.webLink" :disabled="viewOnly" class="w-full" />
        </UFormField>
      </div>

      <UFormField v-if="viewOnly" label="Completed Donations">
        <div
          class="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-[#2d3e4d]"
        >
          {{ donor?.donationCount ?? 0 }}
        </div>
      </UFormField>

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
import type { Donor } from "~~/server/utils/generated/prisma/browser";
import type { FormSubmitEvent } from "@nuxt/ui";
import * as yup from "yup";

type DonorWithCount = Donor & {
  donationCount?: number;
  isAuthor?: boolean;
};

const props = defineProps<{
  donor?: DonorWithCount;
  cancelSubmisison: () => void;
  submitDonor: (values: Record<string, any>) => Promise<void>;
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
  id: props.donor?.id ?? "",
  index: props.index,
  donorName: props.donor?.name ?? "",
  isAuthor: Boolean(props.donor?.isAuthor),
  phone: props.donor?.phone ?? "",
  email: props.donor?.email ?? "",
  preferredCommunication:
    props.donor?.preferredCommunication == null ||
    props.donor.preferredCommunication === ""
      ? "none"
      : String(props.donor.preferredCommunication),
  organization: props.donor?.organization ?? "",
  address: props.donor?.address ?? "",
  webLink: props.donor?.webLink ?? "",
  notes: props.donor?.notes ?? "",
});

const schema = yup.object({
  donorName: yup.string().required("Name is required"),

  isAuthor: yup.boolean().required(),

  phone: yup.string().nullable(),

  email: yup.string().nullable().email("Please enter a valid email address"),

  preferredCommunication: yup
    .string()
    .oneOf(["none", "0", "1"])
    .required("Select a communication preference"),

  organization: yup.string().nullable(),
  address: yup.string().nullable(),
  webLink: yup.string().nullable(),
  notes: yup.string().nullable(),
});

type DonorFormValues = yup.InferType<typeof schema>;

const isSubmitting = ref(false);

async function handleSubmit(event: FormSubmitEvent<DonorFormValues>) {
  if (props.viewOnly || isSubmitting.value) return;

  isSubmitting.value = true;

  try {
    await props.submitDonor({
      ...form,
      ...event.data,
      id: form.id,
      index: form.index,
      preferredCommunication:
        event.data.preferredCommunication === "none"
          ? null
          : event.data.preferredCommunication,
    });
  } finally {
    isSubmitting.value = false;
  }
}
</script>
