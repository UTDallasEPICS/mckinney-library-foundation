<template>
  <div
    class="w-[90vw] sm:w-[80vw] lg:w-[700px] max-h-[90vh] overflow-y-auto rounded-lg bg-[#e5e9ec] p-4 sm:p-6"
  >
    <h1 class="form-title mb-6">Donation Information</h1>

    <UForm
      :schema="schema"
      :state="form"
      class="w-full space-y-5"
      @submit="handleSubmit"
    >
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <UFormField label="Donor" name="donorName" required>
          <div class="relative">
            <UInput
              v-model="form.donorName"
              :disabled="viewOnly"
              placeholder="Type a donor's name"
              autocomplete="off"
              class="w-full"
              @focus="isDonorDropdownOpen = true"
              @blur="closeDonorDropdown"
            />

            <div
              v-if="showDonorDropdown"
              class="absolute left-0 right-0 mt-1 z-30 max-h-40 overflow-y-auto rounded border border-gray-300 bg-white shadow-sm"
            >
              <button
                v-for="donor in filteredDonorOptions"
                :key="donor.donor.id"
                type="button"
                class="block w-full px-3 py-2 text-left text-[#2d3e4d] hover:bg-gray-100"
                @mousedown.prevent="selectExistingDonor(donor.donor.name)"
              >
                {{ getDonorExtras(donor.donor) }}
              </button>

              <button
                v-if="showCreateDonorOption"
                type="button"
                class="block w-full border-t border-gray-200 px-3 py-2 text-left text-[#2d3e4d] hover:bg-gray-100"
                @mousedown.prevent="requestCreateDonor"
              >
                Create Donor
              </button>
            </div>
          </div>
        </UFormField>

        <UFormField label="Event Name" name="event">
          <div class="relative">
            <UInput
              v-model="form.event"
              :disabled="viewOnly"
              placeholder="Type an event name"
              autocomplete="off"
              class="w-full"
              @update:model-value="handleEventInput"
              @focus="isEventDropdownOpen = true"
              @blur="closeEventDropdown"
            />

            <div
              v-if="showEventDropdown"
              class="absolute left-0 right-0 mt-1 z-30 max-h-40 overflow-y-auto rounded border border-gray-300 bg-white shadow-sm"
            >
              <button
                v-for="eventName in filteredEventOptions"
                :key="eventName"
                type="button"
                class="block w-full px-3 py-2 text-left text-[#2d3e4d] hover:bg-gray-100"
                @mousedown.prevent="selectExistingEvent(eventName)"
              >
                {{ eventName }}
              </button>

              <button
                v-if="showCreateEventOption"
                type="button"
                class="block w-full border-t border-gray-200 px-3 py-2 text-left text-[#2d3e4d] hover:bg-gray-100"
                @mousedown.prevent="requestCreateEvent"
              >
                Create Event
              </button>
            </div>
          </div>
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

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <UFormField label="Method" name="method" required>
          <UInput
            v-model="form.method"
            list="donation-method-list"
            :disabled="viewOnly"
            class="w-full"
          />

          <datalist id="donation-method-list">
            <option v-for="method in methods" :key="method" :value="method" />
          </datalist>
        </UFormField>

        <UFormField label="Status" name="status" required>
          <USelect
            v-model="form.status"
            :items="statusOptions"
            value-key="value"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Received Date"
          name="receivedDate"
          :required="form.status === '1'"
        >
          <UInput
            v-model="form.receivedDate"
            type="date"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>
      </div>

      <UFormField label="Donation Frequency" name="frequency">
        <USelect
          v-model="form.frequency"
          :items="frequencyOptions"
          value-key="value"
          :disabled="viewOnly"
          class="w-full"
        />
      </UFormField>

      <UFormField label="Notes" name="notes">
        <UTextarea
          v-model="form.notes"
          :disabled="viewOnly"
          :rows="4"
          class="w-full"
        />
      </UFormField>

      <UFormField label="Reason" name="reason">
        <UTextarea
          v-model="form.reason"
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
import type { Donation, Donor } from "~~/server/utils/generated/prisma/browser";
import type { FormSubmitEvent } from "@nuxt/ui";
import * as yup from "yup";

const props = defineProps<{
  cancelSubmisison: () => void;
  submitDonation: (values: Record<string, any>) => Promise<void>;
  viewOnly: boolean;
  index?: number;
  events: string[];
  eventDateLookup?: Record<string, string>;
  methods: string[];
  donors: { donor: Donor; donations: Donation[] }[];
  data?: {
    donation: Donation;
    boardMember: { name: string } | null;
    donor: { name: string | null } | null;
  };
}>();

const emit = defineEmits<{
  (e: "request-create-event"): void;
  (e: "request-create-donor"): void;
}>();

const toasts = useToast();

const statusOptions = [
  { label: "Pending", value: "0" },
  { label: "Received", value: "1" },
];

const frequencyOptions = [
  { label: "One Time", value: "ONE_TIME" },
  { label: "Monthly", value: "MONTHLY" },
  { label: "Quarterly", value: "QUARTERLY" },
  { label: "Annually", value: "ANNUALLY" },
];

const form = reactive({
  id: props.data?.donation.id ?? "",
  index: props.index,
  donorName: props.data?.donor?.name ?? "",
  event: props.data?.donation.Event?.eventName ?? "",
  monetaryAmount:
    props.data?.donation.monetaryAmount != null
      ? String(props.data.donation.monetaryAmount)
      : "",
  nonMonetaryAmount: props.data?.donation.nonMonetaryAmount ?? "",
  method: props.data?.donation.method ?? "",
  status: String(props.data?.donation.status ?? 0),
  frequency: props.data?.donation.frequency ?? "ONE_TIME",
  notes: props.data?.donation.notes ?? "",
  reason: props.data?.donation.reason ?? "",
  receivedDate: props.data?.donation.receivedDate
    ? (new Date(props.data.donation.receivedDate).toISOString().split("T")[0] ??
      "")
    : "",
});

// Donor dropdown
const isDonorDropdownOpen = ref(false);

const filteredDonorOptions = computed(() => {
  const normalized = form.donorName.trim().toLowerCase();

  if (!normalized) return props.donors;

  return props.donors.filter((donor) =>
    donor.donor.name.toLowerCase().includes(normalized),
  );
});

const showCreateDonorOption = computed(() => {
  const normalized = form.donorName.trim().toLowerCase();

  if (props.viewOnly || !normalized) return false;

  return !props.donors.some(
    (donor) => donor.donor.name.trim().toLowerCase() === normalized,
  );
});

const showDonorDropdown = computed(
  () =>
    !props.viewOnly &&
    isDonorDropdownOpen.value &&
    form.donorName.trim().length > 0,
);

function selectExistingDonor(name: string) {
  form.donorName = name;
  isDonorDropdownOpen.value = false;
}

function requestCreateDonor() {
  form.donorName = "";
  isDonorDropdownOpen.value = false;
  emit("request-create-donor");
}

function closeDonorDropdown() {
  setTimeout(() => {
    isDonorDropdownOpen.value = false;
  }, 100);
}

function getDonorExtras(donor: Donor) {
  let hasMultiple = false;
  filteredDonorOptions.value.forEach((entry) => {
    if (entry.donor.name === donor.name && entry.donor.id !== donor.id) {
      hasMultiple = true;
      return;
    }
  });
  if (hasMultiple) {
    let extra = donor?.organization || donor?.phone || donor?.email || donor?.webLink || donor?.address;
    if (donor.preferredCommunication == "1") { // prefers email
      extra = donor?.organization || donor?.email || donor?.phone || donor?.webLink || donor?.address;
    }
    if (extra) {
      return donor.name + " (" + extra + ")";
    }
  }
  return donor.name;
}

// Event dropdown
const isEventDropdownOpen = ref(false);

const filteredEventOptions = computed(() => {
  const normalized = form.event.trim().toLowerCase();

  if (!normalized) return props.events;

  return props.events.filter((event) =>
    event.toLowerCase().includes(normalized),
  );
});

const showCreateEventOption = computed(() => {
  const normalized = form.event.trim().toLowerCase();

  if (props.viewOnly || !normalized) return false;

  return !props.events.some(
    (event) => event.trim().toLowerCase() === normalized,
  );
});

const showEventDropdown = computed(
  () =>
    !props.viewOnly &&
    isEventDropdownOpen.value &&
    form.event.trim().length > 0,
);

function getMatchingEventName(value: string) {
  const normalized = value.trim().toLowerCase();

  if (!normalized) return undefined;

  return props.events.find(
    (event) => event.trim().toLowerCase() === normalized,
  );
}

function setReceivedDateFromEvent(eventName: string) {
  const lookup = props.eventDateLookup ?? {};

  const lookupKey = Object.keys(lookup).find(
    (name) => name.trim().toLowerCase() === eventName.trim().toLowerCase(),
  );

  const eventDate = lookupKey ? lookup[lookupKey] : undefined;

  if (eventDate && !form.receivedDate) {
    form.receivedDate = eventDate;
  }
}

function handleEventInput(value: string | number) {
  const matchedEventName = getMatchingEventName(String(value));

  if (matchedEventName) {
    setReceivedDateFromEvent(matchedEventName);
  }
}

function selectExistingEvent(eventName: string) {
  form.event = eventName;
  setReceivedDateFromEvent(eventName);
  isEventDropdownOpen.value = false;
}

function requestCreateEvent() {
  form.event = "";
  isEventDropdownOpen.value = false;
  emit("request-create-event");
}

function closeEventDropdown() {
  setTimeout(() => {
    isEventDropdownOpen.value = false;
  }, 100);
}

// Yup validation
const schema = yup.object({
  donorName: yup.string().required("Enter anonymous if donor unknown"),

  event: yup.string().nullable(),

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
      "Donation must include either monetary or non-monetary amount",
      function (value) {
        const { monetaryAmount } = this.parent;

        return (value != null && value.trim() !== "") || monetaryAmount != null;
      },
    ),

  method: yup.string().required("Must enter payment method"),

  status: yup.string().oneOf(["0", "1"]).required("Must enter status"),

  frequency: yup
    .string()
    .oneOf(["ONE_TIME", "MONTHLY", "ANNUALLY"])
    .required("Select a donation frequency"),

  receivedDate: yup
    .string()
    .test(
      "valid-date",
      "Must be a valid date",
      (value) =>
        !value ||
        (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))),
    )
    .when("status", {
      is: "1",
      then: (schema) =>
        schema.required("Received donations must have a received date"),
    }),

  notes: yup.string().nullable(),
  reason: yup.string().nullable(),
});

type DonationFormValues = yup.InferType<typeof schema>;

const isSubmitting = ref(false);

async function handleSubmit(event: FormSubmitEvent<DonationFormValues>) {
  if (props.viewOnly || isSubmitting.value) return;

  const eventValue = (event.data.event ?? "").trim();

  if (eventValue) {
    const matchedEventName = getMatchingEventName(eventValue);

    if (!matchedEventName) {
      toasts.add({
        title: "[ERROR] Invalid event",
      });
      return;
    }
  }

  isSubmitting.value = true;

  try {
    await props.submitDonation({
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
