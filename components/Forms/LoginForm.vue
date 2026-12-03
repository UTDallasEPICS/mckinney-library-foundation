<template>
  <div class="w-full">
    <UForm
      :schema="validation"
      :state="form"
      class="w-full space-y-5"
      @submit="handleSubmit"
    >
      <UFormField :label="message" :name="fieldName" required>
        <UInput
          v-model="form[fieldName]"
          :type="fieldType"
          :placeholder="placeholderTxt"
          autocomplete="off"
          class="w-full"
        />
      </UFormField>

      <UButton
        type="submit"
        :loading="isSubmitting"
        class="w-full h-12 justify-center cursor-pointer bg-gradient-to-r from-[#4a5f7a] to-[#3d4d5c] text-white"
      >
        Submit
      </UButton>
    </UForm>
  </div>
</template>

<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import * as yup from "yup";

const props = defineProps<{
  message: string;
  placeholderTxt: string;
  fieldName: string;
  fieldType: string;
  validation: yup.AnySchema;
  function: (values: Record<string, any>) => Promise<void>;
}>();

const form = reactive<Record<string, string>>({
  [props.fieldName]: "",
});

const isSubmitting = ref(false);

watch(
  () => props.fieldName,
  (newFieldName) => {
    for (const key of Object.keys(form)) {
      delete form[key];
    }

    form[newFieldName] = "";
  },
);

async function handleSubmit(event: FormSubmitEvent<Record<string, string>>) {
  if (isSubmitting.value) return;

  isSubmitting.value = true;

  try {
    await props.function(event.data);
  } finally {
    isSubmitting.value = false;
  }
}
</script>
