<template>
  <div class="w-full bg-slate-700 text-white px-6 py-3 flex justify-center">
    <div class="w-[90vw] flex justify-between">
      <button
        v-if="user.permissionLevel > 0"
        @click="addDonation = true"
        class="px-3 py-1 rounded hover:bg-slate-600 transition cursor-pointer"
      >
        Add Donation
      </button>
      <NuxtLink to="/donations/" default>
        <button 
        class="disabled:bg-slate-600 disabled:cursor-default px-3 py-1 rounded hover:bg-slate-600 transition cursor-pointer"
        :disabled="route.path === '/donations/' || route.path === '/donations'"
        >
          View Donations
        </button>
      </NuxtLink>
      <NuxtLink to="/donations/donors">
        <button 
        class="disabled:bg-slate-600 disabled:cursor-default px-3 py-1 rounded hover:bg-slate-600 transition cursor-pointer"
        :disabled="route.path === '/donations/donors'"
        >
          View Donors
        </button>
      </NuxtLink>
      <button
        v-if="user.permissionLevel > 0"
        @click="addDonor = true"
        class="px-3 py-1 rounded hover:bg-slate-600 transition cursor-pointer"
      >
        Add Donor
      </button>
    </div>
  </div>
  <div
    v-if="addDonation || addDonor"
    class="fixed top-0 left-0 w-full h-full flex justify-center items-center z-20 bg-black/50"
  >
    <div v-if="addDonation">
      <DonationForm
        :donorInputEl="heldDonor"
        :submit-donation="createDonation"
        :cancel-submisison="cancelDonation"
        :view-only="false"
        :events="eventNames"
        :event-date-lookup="eventDateLookup"
        :donors="donors"
        :methods="donationMethods"
        @request-create-donor="openDonorFormFromDonation"
        @request-create-event="openEventFormFromDonation"
      />
    </div>
    <div v-if="addDonor">
      <DonorForm
        :submit-donor="createDonor"
        :cancel-submisison="cancelDonor"
        :view-only="false"
        :organizations="donorOrganizations"
      />
    </div>
  </div>

  <div 
    v-if="addDonorWithinDonation"
    class="fixed top-0 left-0 w-full h-full flex justify-center items-center z-20 bg-black/50">
      <DonorForm
        :submit-donor="createDonorFromDonation"
        :cancel-submisison="cancelDonorFormFromDonation"
        :view-only="false"
        :organizations="donorOrganizations"
      />
    </div>

  <div
    v-if="addEvent"
    class="fixed top-0 left-0 w-full h-full flex justify-center items-center z-20 bg-black/50"
  >
    <EventForm
      :submit-event="createEvent"
      :cancel-submisison="cancelEvent"
      :view-only="false"
    />
  </div>
</template>

<script setup lang="ts">
import type { Donation, Donor } from "~~/server/utils/generated/prisma/browser";
import DonationForm from "../Forms/DonationForm.vue";
import DonorForm from "../Forms/DonorForm.vue";
import EventForm from "../Forms/EventForm.vue";
import {
  useDonationDropDown,
  useDonorDropDown,
} from "~/composables/useDonationDropDown";
import { useDonation } from "~/composables/useDonation";
import { useDonor } from "~/composables/useDonor";
import { useEvent } from "~/composables/useEvent";
import { useEventDropDown } from "~/composables/useEventDropDown";

const { postDonation, donationsData } = useDonation();
const { postDonor, donors: donorData } = useDonor();
const { eventsData, postEvent } = useEvent();

const route = useRoute();
const heldDonor = ref();
const addDonation = ref(false);
const addDonor = ref(false);
const addEvent = ref(false);
const addDonorWithinDonation = ref(false);

const props = defineProps<{
  user: { id: string; permissionLevel: number };
  donors: {
    donor: Donor;
    donations: Donation[];
    boardMember: { name: string } | null;
  }[];
  donations: {
    donation: Donation;
    boardMember: { name: string } | null;
    donor: { name: string | null } | null;
  }[];
}>();

const { eventNames } = useEventDropDown(eventsData);
const { donationMethods } = useDonationDropDown(props.donations);
const { donorOrganizations } = useDonorDropDown(() => props.donors);
const toasts = useToast();
const eventDateLookup = computed<Record<string, string>>(() => {
  const lookup: Record<string, string> = {};
  eventsData.value.forEach((row) => {
    if (row.event.eventName && row.event.eventDate) {
      lookup[row.event.eventName] =
        row.event.eventDate.toISOString().split("T")[0] ?? "";
    }
  });
  return lookup;
});

async function createDonor(values: Record<string, any>) {
  const result = await postDonor(values, props.user);
  if (result.error?.code === "P2002") {
    toasts.add({
      title: "[ERROR] This contact information is already in use!",
    });
  } else if (result.data) {
    heldDonor.value = values.donor
    addDonor.value = false;
    addDonorWithinDonation.value = false;
  }
}
async function createDonorFromDonation(values: Record<string, any>) {
  createDonor(values);
}

function cancelDonor() {
  addDonor.value = false;
}
async function createDonation(values: Record<string, any>) {
  const result = await postDonation(values, props.user);
  if (result.data) {
    addDonation.value = false;
  } else {
    console.error(result.error);
  }
}
function cancelDonation() {
  addDonation.value = false;
}

async function createEvent(values: Record<string, any>) {
  const result = await postEvent(values, props.user);
  if (result.success) {
    addEvent.value = false;
  } else if (
    (result as any).error?.code === "EVENT_ALREADY_EXISTS" ||
    (result as any).message === "The event already exists"
  ) {
    toasts.add({
      title: "[ERROR] This event already exists",
    });
  }
}

function openDonorFormFromDonation() {
  addDonorWithinDonation.value = true;
}

function cancelDonorFormFromDonation() {
  addDonorWithinDonation.value = false;
}

function openEventFormFromDonation() {
  addEvent.value = true;
}

function cancelEvent() {
  addEvent.value = false;
}
</script>
