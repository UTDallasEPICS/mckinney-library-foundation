<template>
  <div
    class="w-[90vw] sm:w-[80vw] lg:w-[600px] max-h-[90vh] overflow-y-auto rounded-lg bg-[#e5e9ec] p-4 sm:p-6"
  >
    <h1 class="form-title mb-6">Event Information</h1>

    <UForm
      :schema="schema"
      :state="form"
      class="w-full space-y-5"
      @submit="handleSubmit"
    >
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <UFormField label="Event Name" name="eventName" required>
          <UInput
            v-model="form.eventName"
            :disabled="viewOnly"
            placeholder="Enter event name"
            autocomplete="off"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Event Date" name="eventDate" required>
          <UInput
            v-model="form.eventDate"
            type="date"
            :disabled="viewOnly"
            class="w-full"
          />
        </UFormField>
      </div>

      <UFormField label="Description" name="description">
        <UTextarea
          v-model="form.description"
          :disabled="viewOnly"
          placeholder="Add a description for this event"
          :rows="5"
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
          @click="cancelSubmisison?.()"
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
import type { FormSubmitEvent } from "@nuxt/ui";
import * as yup from "yup";

const props = defineProps<{
  cancelSubmisison?: () => void;
  submitEvent?: (values: Record<string, any>) => Promise<void>;
  viewOnly?: boolean;
  index?: number;
  data?: {
    event: {
      id: string;
      eventName: string;
      eventDate: Date | null;
      description: string | null;
    };
    boardMember?: { name: string } | null;
  };
}>();

const viewOnly = props.viewOnly ?? false;

const form = reactive({
  id: props.data?.event.id ?? "",
  index: props.index,
  eventName: props.data?.event.eventName ?? "",
  eventDate: props.data?.event.eventDate
    ? (new Date(props.data.event.eventDate).toISOString().split("T")[0] ?? "")
    : "",
  description: props.data?.event.description ?? "",
});

const schema = yup.object({
  eventName: yup.string().required("Event name is required"),

  eventDate: yup
    .string()
    .required("Event date is required")
    .test("valid-date", "Must enter a valid date", (value) => {
      if (!value) return true;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(`${value}T00:00:00Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }),

  description: yup.string().nullable(),
});

type EventFormValues = yup.InferType<typeof schema>;

const isSubmitting = ref(false);

async function handleSubmit(event: FormSubmitEvent<EventFormValues>) {
  if (viewOnly || isSubmitting.value) return;

  isSubmitting.value = true;

  try {
    await props.submitEvent?.({
      ...event.data,
      id: form.id,
      index: form.index,
    });
  } finally {
    isSubmitting.value = false;
  }
}
</script>
