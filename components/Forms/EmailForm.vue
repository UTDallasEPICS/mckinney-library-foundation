<template>
  <div
    class="w-[90vw] sm:w-[80vw] lg:w-[600px] max-h-[90vh] overflow-y-auto rounded-lg bg-[#e5e9ec] p-4 sm:p-6"
  >
    <h1 class="form-title mb-6">
      Send Email to {{ emailList.length }} {{ userName }}
    </h1>

    <UForm
      :schema="groupEmailSchema"
      :state="form"
      class="w-full space-y-5"
      @submit="handleSubmit"
    >
      <div class="rounded-md bg-[#f5f5f5] p-3">
        <p class="text-sm break-words">
          <span class="font-semibold">Recipients:</span>
          {{ nameList }}
        </p>
      </div>

      <UFormField label="Subject" name="Subject" required>
        <UInput
          v-model="form.Subject"
          autocomplete="off"
          placeholder="Enter email subject"
          class="w-full"
        />
      </UFormField>

      <UFormField label="Message" name="Message" required>
        <UTextarea
          v-model="form.Message"
          placeholder="Enter your message"
          :rows="6"
          class="w-full"
        />
      </UFormField>

      <div class="flex flex-col-reverse sm:flex-row justify-center gap-3 pt-4">
        <UButton
          type="button"
          color="error"
          variant="outline"
          :disabled="isSubmitting"
          class="justify-center"
          @click="cancelEmail"
        >
          Cancel
        </UButton>

        <UButton type="submit" :loading="isSubmitting" class="justify-center">
          Send Email
        </UButton>
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import * as yup from "yup";

const props = defineProps<{
  nameList: string;
  emailList: string[];
  groupEmail: (values: Record<string, any>) => Promise<void>;
  cancelEmail: () => void;
  userName: string;
}>();

const form = reactive({
  Subject: "",
  Message: "",
});

const groupEmailSchema = yup.object({
  Subject: yup.string().trim().required("Must enter a subject"),

  Message: yup.string().trim().required("Must enter a message"),
});

type EmailFormValues = yup.InferType<typeof groupEmailSchema>;

const isSubmitting = ref(false);

async function handleSubmit(event: FormSubmitEvent<EmailFormValues>) {
  if (isSubmitting.value) return;

  isSubmitting.value = true;

  try {
    await props.groupEmail(event.data);
  } finally {
    isSubmitting.value = false;
  }
}
</script>
