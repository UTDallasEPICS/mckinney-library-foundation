<template>
  <div
    class="w-[90vw] sm:w-[80vw] lg:w-[700px] max-h-[90vh] overflow-y-auto rounded-lg bg-[#e5e9ec] p-4 sm:p-6"
  >
    <h1 class="form-title mb-6">Grant Information</h1>
    <UForm
      :schema="schema"
      :state="form"
      class="w-full space-y-5"
      @submit="handleSubmit"
    >
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <UFormField label="Grantor" name="grantorName" required>
          <UInput
            v-model="form.grantorName"
            list="grantor-list"
            :disabled="viewOnly"
            class="w-full"
            @focus="isGrantorDropdownOpen = true"
            @blur="closeGrantorDropdown"
          />

          <div
              v-if="showGrantorDropdown"
              class="absolute left-0 right-0 mt-1 z-30 max-h-40 overflow-y-auto rounded border border-gray-300 bg-white shadow-sm"
            >
              <button
                v-for="grantor in filteredGrantorOptions"
                :key="grantor.grantor.id"
                type="button"
                class="block w-full px-3 py-2 text-left text-[#2d3e4d] hover:bg-gray-100"
                @mousedown.prevent="selectExistingGrantor(grantor.grantor.name)"
              >
                {{ getGrantorExtras(grantor.grantor) }}
              </button>

              <button
                v-if="showCreateGrantorOption"
                type="button"
                class="block w-full border-t border-gray-200 px-3 py-2 text-left text-[#2d3e4d] hover:bg-gray-100"
                @mousedown.prevent="requestCreateGrantor"
              >
                Create Grantor
              </button>
            </div>
        </UFormField>

        <UFormField label="Purpose" name="purpose" required>
          <UInput
            v-model="form.purpose"
            list="purpose-list"
            :disabled="viewOnly"
            class="w-full"
          />

          <datalist id="purpose-list">
            <option
              v-for="purpose in purposes"
              :key="purpose"
              :value="purpose"
            />
          </datalist>
        </UFormField>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <UFormField label="Monetary Amount" name="monetaryAmount">
          <UInput
            v-model="form.monetaryAmount"
            type="number"
            min="0"
            step="0.01"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Non-Monetary Amount" name="nonMonetaryAmount">
          <UInput
            v-model="form.nonMonetaryAmount"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <UFormField label="Method" name="method" required>
          <UInput
            v-model="form.method"
            list="method-list"
            :disabled="viewOnly"
            class="w-full"
          />

          <datalist id="method-list">
            <option v-for="method in methods" :key="method" :value="method" />
          </datalist>
        </UFormField>

        <UFormField label="Status" name="status" required>
          <USelect
            v-model="form.status"
            :items="[
              { label: 'Pending', value: '0' },
              { label: 'Received', value: '1' },
            ]"
            value-key="value"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <UFormField label="Proposed Date" name="proposedDate">
          <UInput
            v-model="form.proposedDate"
            type="date"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Received Date" name="receivedDate" required>
          <UInput
            v-model="form.receivedDate"
            type="date"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>
      </div>

      <div class="gap-4 px-6 mb-5">
        <UFormField name="reimburse">
          <UCheckbox
            v-model="form.reimburse"
            label="Will this grant reimburse MPLF?"
            :disabled="viewOnly"
          />
        </UFormField>
      </div>

      <div>
        <UFormField label="Notes" name="notes">
          <UTextarea
            v-model="form.notes"
            :disabled="viewOnly"
            :rows="4"
            class="w-full"
          />
        </UFormField>
      </div>

      <div class="cursor-pointer">
        <UFormField
          label="Grant Attachment"
          description="PDF, JPG, PNG, or WebP"
        >
          <UFileUpload
            v-model="selectedFile"
            :disabled="viewOnly"
            accept=".pdf, .jpg, .jpeg, .png, .webp"
            label="Upload grant document"
            class="w-full"
          />
        </UFormField>

        <p v-if="selectedFile" class="text-sm mt-2">
          Selected: {{ selectedFile.name }}
        </p>

        <a
          v-if="data?.grant.fileName"
          :href="`/api/grant/file?id=${encodeURIComponent(data.grant.id)}`"
          class="text-blue-600 hover:underline"
          >Download Attachment</a
        >
      </div>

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
import type { Grant, Grantor } from "~~/server/utils/generated/prisma/browser";
import type { FormSubmitEvent } from "@nuxt/ui";
import * as yup from "yup";

const props = defineProps<{
  cancelSubmisison: () => void;
  submitGrant: (values: Record<string, any>) => Promise<void>;
  viewOnly: boolean;
  index?: number;
  purposes: string[];
  methods: string[];
  grantors: { grantor: Grantor; grants: Grant[] }[];
  data?: {
    grant: Grant;
    boardMember: { name: string } | null;
    grantor: { name: string | null } | null;
  };
}>();

const selectedFile = defineModel<File | null>({
  default: null,
});
const grantorInputEl = ref<HTMLInputElement | null>(null);
const currentGrantorInput = ref("");
const isGrantorDropdownOpen = ref(false);
const initValues = props.data
  ? {
      index: props.index,
      id: props.data.grant.id,
      grantorName: props.data.grantor ? props.data.grantor.name : null,
      purpose: props.data.grant.purpose,
      monetaryAmount: props.data.grant.monetaryAmount,
      nonMonetaryAmount: props.data.grant.nonMonetaryAmount,
      method: props.data.grant.method,
      status: props.data.grant.status,
      notes: props.data.grant.notes,
      reimburse: Boolean(props.data?.grant.reimburse),
      //props.data?.grant.reimburse ?? false,
      // Boolean(props.data?.grant.reimburse),
      receivedDate: props.data.grant.receivedDate
        ? props.data.grant.receivedDate.toISOString().split("T")[0]
        : "",
      proposedDate: props.data.grant.proposedDate
        ? props.data.grant.proposedDate.toISOString().split("T")[0]
        : "",
    }
  : undefined;
const form = reactive({
  id: initValues?.id ?? "",
  index: initValues?.index,
  grantorName: initValues?.grantorName ?? "",
  purpose: initValues?.purpose ?? "",
  monetaryAmount:
    initValues?.monetaryAmount != null ? String(initValues.monetaryAmount) : "",
  nonMonetaryAmount: initValues?.nonMonetaryAmount ?? "",
  method: initValues?.method ?? "",
  status: String(initValues?.status ?? 0),
  receivedDate: initValues?.receivedDate ?? "",
  proposedDate: initValues?.proposedDate ?? "",
  reimburse: initValues?.reimburse ?? false,
  notes: initValues?.notes ?? "",
});

const emit = defineEmits<{
  (e: "request-create-grantor"): void;
}>();

// grantor dropdown
const filteredGrantorOptions = computed(() => {
const normalized = currentGrantorInput.value.trim().toLowerCase();
if (!normalized) {
  return props.grantors;
}
return props.grantors.filter((grantor) =>
  grantor.grantor.name.toLowerCase().includes(normalized),
);
});

const showCreateGrantorOption = computed(() => {
  const normalized = currentGrantorInput.value.trim().toLowerCase();
  if (props.viewOnly || normalized.length === 0) {
    return false;
  }
  const grantorExists = props.grantors.some(
   (grantor) => grantor.grantor.name.trim().toLowerCase() === normalized,
  );
  return !grantorExists;
});

const showGrantorDropdown = computed(() => {
  return (
    !props.viewOnly &&
    isGrantorDropdownOpen.value &&
    currentGrantorInput.value.trim().length > 0
  );
});

function handleGrantorInput(value: string) {
  currentGrantorInput.value = value;
  isGrantorDropdownOpen.value = true;
}

function requestCreateGrantor() {
  if (grantorInputEl.value) {
    grantorInputEl.value.value = "";
    grantorInputEl.value.dispatchEvent(new Event("input", { bubbles: true }));
    grantorInputEl.value.dispatchEvent(new Event("change", { bubbles: true }));
  }
  currentGrantorInput.value = "";
  isGrantorDropdownOpen.value = false;
  emit("request-create-grantor");
}

function selectExistingGrantor(donorName: string) {
  if (!grantorInputEl.value) {
    return;
  }
  grantorInputEl.value.value = donorName;
  currentGrantorInput.value = donorName;
  grantorInputEl.value.dispatchEvent(new Event("input", { bubbles: true }));
  grantorInputEl.value.dispatchEvent(new Event("change", { bubbles: true }));
  isGrantorDropdownOpen.value = false;
}

function closeGrantorDropdown() {
  setTimeout(() => {
    isGrantorDropdownOpen.value = false;
  }, 100);
}

function getGrantorExtras(grantor: Grantor) {
    let hasMultiple = false;
    props.grantors.forEach((entry) => {
        if (entry.grantor.name === grantor.name && entry.grantor.id !== grantor.id) {
            hasMultiple = true;
            return;
        }
    });
    if (hasMultiple) {
        let extra = grantor?.organization || grantor?.phone || grantor?.email || grantor?.webLink || grantor?.address;
        if (grantor.preferredCommunication == "1") { // prefers email
            extra = grantor?.organization || grantor?.email || grantor?.phone || grantor?.webLink || grantor?.address;
        }
        return grantor.name + " (" +  extra + ")"
    }
    return grantor.name;
}

const schema = yup.object({
  grantorName: yup.string().required("Enter anonymous if grantor unknown"),

  purpose: yup
    .string()
    .required('Enter "none" if not associated with a purpose'),

  monetaryAmount: yup
    .number()
    .transform((value, originalValue) =>
      originalValue === "" || originalValue == null ? null : value,
    )
    .nullable()
    .min(0.01, "Minimum is at least 0.01")
    .typeError("Must be a number"),

  nonMonetaryAmount: yup
    .string()
    .nullable()
    .test(
      "amount-not-empty",
      "Grant must include either monetary or non-monetary amount",
      function (value) {
        const { monetaryAmount } = this.parent;

        return (
          (value != null && value.trim() !== "") ||
          (monetaryAmount != null && monetaryAmount !== "")
        );
      },
    ),

  method: yup.string().required("Must enter payment method"),

  status: yup.string().required("Must enter status"),

  receivedDate: yup.string().required("Received date must be entered"),

  proposedDate: yup.string().nullable(),

  reimburse: yup.boolean(),

  notes: yup.string().nullable(),
});

type GrantFormValues = yup.InferType<typeof schema>;

const isSubmitting = ref(false);

async function handleSubmit(event: FormSubmitEvent<GrantFormValues>) {
  if (props.viewOnly || isSubmitting.value) return;

  isSubmitting.value = true;

  try {
    await props.submitGrant({
      ...event.data,
      id: form.id,
      index: form.index,
      monetaryAmount:
        event.data.monetaryAmount == null
          ? null
          : String(event.data.monetaryAmount),
    });
  } finally {
    isSubmitting.value = false;
  }
}
</script>
