<template>
    <div class="bg-[#e5e9ec] rounded-md p-6 flex justify-center items-start">
        <VeeForm :initial-values="initValues" :validation-schema="schema" class= "w-full sm:w-[700px] max-h-[80vh] overflow-y-auto" @submit="submitDonationForm" v-slot="{ values: formValues }">
            <div class = "px-6 pt-6 pb-5">
              <h1 class = "form-title"> Donation Information</h1>
            </div>
            <VeeField hidden name="id"></VeeField>
            <VeeField  hidden name="index"></VeeField> 
            <div class="grid grid-cols-2 gap-6 px-6 mb-4">
                <div>
                    <h2 class="form-field-label mb-2">Donor <span class = "text-red-500">*</span></h2>
                    <VeeField autocomplete="off" v-slot="{field}" :disabled="viewOnly" name="donorName" class="form-input focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]">
                        <div class="relative">
                        <input
                            ref="donorInputEl"
                            :disabled="viewOnly"
                            autocomplete="off"
                            v-bind="field"
                            placeholder="Type a donor's name"
                            class="w-full px-3 py-2 bg-white border border-gray-300 rounded text-[#2d3e4d] focus:outline-none focus:ring-2 focus:ring-[#5a6a77]"
                            @input="handleDonorInput(($event.target as HTMLInputElement).value)"
                            @focus="isDonorDropdownOpen = true"
                            @blur="closeDonorDropdown()"
                        >
                        </input>
                        <div
                            v-if="showDonorDropdown"
                            class="absolute left-0 right-0 mt-1 z-10 bg-white border border-gray-300 rounded shadow-sm max-h-40 overflow-y-auto"
                        >
                            <button
                                v-for="donor in filteredDonorOptions"
                                :key="donor.donor.name"
                                type="button"
                                class="block w-full text-left px-3 py-2 text-[#2d3e4d] hover:bg-gray-100"
                                @mousedown.prevent="selectExistingDonor(donor.donor.name)"
                            >
                                {{ getDonorExtras(donor.donor) }}
                            </button>

                            <button
                                v-if="showCreateDonorOption"
                                type="button"
                                title="Create Donor"
                                class="block w-full text-left px-3 py-2 text-[#2d3e4d] hover:bg-gray-100 border-t border-gray-200"
                                @mousedown.prevent="requestCreateDonor()"
                            >
                                Create Donor
                            </button>
                        </div>
                    </div>
                    </VeeField> 
                    <VeeErrorMessage class="text-red-500 text-sm"  name="donorName" /> 
                </div>

                <div>
                    <h2 class="form-field-label mb-2">Event Name</h2>
                    <VeeField autocomplete="off" :disabled="viewOnly" v-slot="{field}" name="event" class="form-input focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]">
                    <div class="relative">
                        <input
                            ref="eventInputEl"
                            :disabled="viewOnly"
                            autocomplete="off"
                            v-bind="field"
                            placeholder="Type an event name"
                            class="w-full px-3 py-2 bg-white border border-gray-300 rounded text-[#2d3e4d] focus:outline-none focus:ring-2 focus:ring-[#5a6a77]"
                            @input="handleEventInput(($event.target as HTMLInputElement).value)"
                            @focus="isEventDropdownOpen = true"
                            @blur="closeEventDropdown()"
                        >
                        </input>

                        <div
                            v-if="showEventDropdown"
                            class="absolute left-0 right-0 mt-1 z-10 bg-white border border-gray-300 rounded shadow-sm max-h-40 overflow-y-auto"
                        >
                            <button
                                v-for="eventName in filteredEventOptions"
                                :key="eventName"
                                type="button"
                                class="block w-full text-left px-3 py-2 text-[#2d3e4d] hover:bg-gray-100"
                                @mousedown.prevent="selectExistingEvent(eventName)"
                            >
                                {{ eventName }}
                            </button>

                            <button
                                v-if="showCreateEventOption"
                                type="button"
                                class="block w-full text-left px-3 py-2 text-[#2d3e4d] hover:bg-gray-100 border-t border-gray-200"
                                @mousedown.prevent="requestCreateEvent()"
                            >
                                Create Event
                            </button>
                        </div>
                    </div>
                    </VeeField> 
                    <VeeErrorMessage class="text-red-500 text-sm"  name="event" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-6 px-6 mb-4">
                <div>
                    <h2 class="form-field-label mb-2">Monetary Amount</h2>
                    <VeeField autocomplete="off" :disabled="viewOnly" class="form-input focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]" name="monetaryAmount"/>
                    <VeeErrorMessage class="text-red-500 text-sm"  name="monetaryAmount" />
                </div>
                <div>
                    <h2 class="form-field-label mb-2">Non-Monetary Amount</h2>
                    <VeeField autocomplete="off" :disabled="viewOnly" class="form-input focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]" name="nonMonetaryAmount"/>
                    <VeeErrorMessage class="text-red-500 text-sm"  name="nonMonetaryAmount" />
                </div>
            </div>
            <div class="grid grid-cols-3 gap-6 px-6 mb-4">
                <div>
                    <h2 class="form-field-label mb-2">Method <span class = "text-red-500">*</span></h2>
                    <VeeField v-slot="{field}" autocomplete="off" :disabled="viewOnly"name="method" class="form-input focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]">
                        <input :disabled="viewOnly" autocomplete="off" v-bind="field" list="method-list" class="w-full px-3 py-2 bg-white border border-gray-300 rounded text-[#2d3e4d] focus:outline-none focus:ring-2 focus:ring-[#5a6a77]">
                            <datalist id="method-list">
                                <option></option>
                                <option v-if="methods.length > 0" v-for="method in methods" :value="method"></option>
                            </datalist>
                        </input>
                    </VeeField>
                    <VeeErrorMessage class="text-red-500 text-sm"  name="method" />
                </div>
                <div>
                    <h2 class="form-field-label mb-2">Status<span class = "text-red-500">*</span></h2>
                    <VeeField autocomplete="off" :disabled="viewOnly" v-slot="{field}" class="form-input focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]" name="status">
                        <select :disabled="viewOnly" v-bind="field" class="w-full px-3 py-2 bg-white border border-gray-300 rounded text-[#2d3e4d] focus:outline-none focus:ring-2 focus:ring-[#5a6a77] cursor-pointer">
                            <option :disabled="viewOnly" value = 0> Pending </option>
                            <option :disabled="viewOnly" value = 1> Received </option>
                        </select>
                    </VeeField>
                    <VeeErrorMessage class="text-red-500 text-sm"  name="status" />
                </div>
                <div>
                    <h2 class="form-field-label mb-2">Received Date<span v-if="formValues.status == 1" class = "text-red-500">*</span></h2>
                    <VeeField v-slot="{field}" autocomplete="off" :disabled="viewOnly" class="form-input focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]" name="receivedDate">
                        <input ref="receivedDateInputEl" id="reqDate"  autocomplete="off" :disabled="viewOnly" v-bind="field" type="date" class="w-full px-3 py-2 bg-white border border-gray-300 rounded text-[#2d3e4d] focus:outline-none focus:ring-2 focus:ring-[#5a6a77] cursor-pointer"></input>
                    </VeeField>
                    <VeeErrorMessage class="text-red-500 text-sm" name="receivedDate" />
                </div>
            </div>
            <div class="px-6 mb-6">
                <h2 class="form-field-label mb-2">Donation Frequency</h2>
                <VeeField v-slot="{field}" name="frequency">
                    <select
                        v-bind="field"
                        :disabled="viewOnly"
                        class="w-full px-3 py-2 bg-white border border-gray-300 rounded text-[#2d3e4d] focus:outline-none focus:ring-2 focus:ring-[#5a6a77] cursor-pointer"
                    >
                        <option value="ONE_TIME">One Time</option>
                        <option value="MONTHLY">Monthly</option>
                        <option value="ANNUALLY">Annually</option>
                    </select>
                    <VeeErrorMessage class="text-red-500 text-sm" name="frequency" />
                </VeeField>
            </div>
            <div class="px-6 mb-6">
                <h2 class="form-field-label mb-2">Notes</h2>
                <VeeField autocomplete="off" :disabled="viewOnly" v-slot="{field}" name="notes">
                    <textarea v-bind="field" :disabled="viewOnly" class="form-field focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"></textarea>
                </VeeField>
            </div>
            <div class="px-6 mb-5">
                <h2 class="form-field-label mb-2">Reason</h2>
                <VeeField autocomplete="off" :disabled="viewOnly" v-slot="{field}" name="reason">
                    <textarea v-bind="field" :disabled="viewOnly" class="form-field focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"></textarea>
                </VeeField>
            </div>
            <div class="flex justify-center gap-4 pb-6">
                <button class="form-button bg-gray-600 hover:bg-gray-700" @click="cancelSubmisison">Cancel</button>
                <button v-if="!viewOnly" class ="form-button bg-blue-600 hover:bg-blue-700">Submit </button>
            </div>           
        </VeeForm>
    </div>
</template>

<script setup lang="ts">
import type { Donation, Donor } from '~~/server/utils/generated/prisma/browser';
import * as yup from 'yup';

const props = defineProps<{
    cancelSubmisison:() => void,
    submitDonation: (values: Record<string,any>) => Promise<void>         
    viewOnly: boolean
    index?:number,
    events: string[],
    eventDateLookup?: Record<string, string>,
    methods: string[],
    donors:{donor:Donor, donations:Donation[]}[]
    data?:{donation:Donation,boardMember:{name:string}| null, donor: {name: string | null} | null}
}>();

const emit = defineEmits<{
    (e: 'request-create-event'): void
    (e: 'request-create-donor'): void
}>();

const toasts = useToast();
const donorInputEl = ref<HTMLInputElement | null>(null);
const currentDonorInput = ref('');
const isDonorDropdownOpen = ref(false);
const eventInputEl = ref<HTMLInputElement | null>(null);
const receivedDateInputEl = ref<HTMLInputElement | null>(null);
const currentEventInput = ref('');
const isEventDropdownOpen = ref(false);

// donor dropdown
const filteredDonorOptions = computed(() => {
    const normalized = currentDonorInput.value.trim().toLowerCase();
    if (!normalized) {
        return props.donors;
    }
    return props.donors.filter((donor) => donor.donor.name.toLowerCase().includes(normalized));
});

const showCreateDonorOption = computed(() => {
    const normalized = currentDonorInput.value.trim().toLowerCase();
    if (props.viewOnly || normalized.length === 0) {
        return false;
    }
    const donorExists = props.donors.some((donor) => donor.donor.name.trim().toLowerCase() === normalized);
    return !donorExists;
});

const showDonorDropdown = computed(() => {
    return !props.viewOnly && isDonorDropdownOpen.value && currentDonorInput.value.trim().length > 0;
});

function handleDonorInput(value: string) {
    currentDonorInput.value = value;
    isDonorDropdownOpen.value = true;
    setNameFromDonor(value);
}

function requestCreateDonor() {
    if (donorInputEl.value) {
        donorInputEl.value.value = '';
        donorInputEl.value.dispatchEvent(new Event('input', { bubbles: true }));
        donorInputEl.value.dispatchEvent(new Event('change', { bubbles: true }));
    }
    currentDonorInput.value = '';
    isDonorDropdownOpen.value = false;
    emit('request-create-donor');
}

function selectExistingDonor(donorName: string) {
    if (!donorInputEl.value) {
        return;
    }
    donorInputEl.value.value = donorName;
    currentDonorInput.value = donorName;
    donorInputEl.value.dispatchEvent(new Event('input', { bubbles: true }));
    donorInputEl.value.dispatchEvent(new Event('change', { bubbles: true }));
    setNameFromDonor(donorName);
    isDonorDropdownOpen.value = false;
}

function setNameFromDonor(donorName: string) {
    if (!donorInputEl.value) {
        return;
    }

    const lookup = props.donors ?? {};
    const lookupKey = Object.keys(lookup).find((donor) => donor.trim().toLowerCase() === donorName.trim().toLowerCase());
    const passedName = lookupKey ? lookup[lookupKey] : undefined;
    if (!passedName) {
        return;
    }

    donorInputEl.value.value = passedName;
    donorInputEl.value.dispatchEvent(new Event('input', { bubbles: true }));
    donorInputEl.value.dispatchEvent(new Event('change', { bubbles: true }));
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
            return donor.name + " (" +  extra + ")"
        }
    }
    return donor.name;
}

// event dropdown
const filteredEventOptions = computed(() => {
    const normalized = currentEventInput.value.trim().toLowerCase();
    if (!normalized) {
        return props.events;
    }
    return props.events.filter((event) => event.toLowerCase().includes(normalized));
});

const showCreateEventOption = computed(() => {
    const normalized = currentEventInput.value.trim().toLowerCase();
    if (props.viewOnly || normalized.length === 0) {
        return false;
    }
    const eventExists = props.events.some((event) => event.trim().toLowerCase() === normalized);
    return !eventExists;
});

const showEventDropdown = computed(() => {
    return !props.viewOnly && isEventDropdownOpen.value && currentEventInput.value.trim().length > 0;
});

function handleEventInput(value: string) {
    currentEventInput.value = value;
    isEventDropdownOpen.value = true;

    const matchedEventName = getMatchingEventName(value);
    if (matchedEventName) {
        setReceivedDateFromEvent(matchedEventName);
    }
}

function requestCreateEvent() {
    if (eventInputEl.value) {
        eventInputEl.value.value = '';
        eventInputEl.value.dispatchEvent(new Event('input', { bubbles: true }));
        eventInputEl.value.dispatchEvent(new Event('change', { bubbles: true }));
    }
    currentEventInput.value = '';
    isEventDropdownOpen.value = false;
    emit('request-create-event');
}

function selectExistingEvent(eventName: string) {
    if (!eventInputEl.value) {
        return;
    }
    eventInputEl.value.value = eventName;
    currentEventInput.value = eventName;
    eventInputEl.value.dispatchEvent(new Event('input', { bubbles: true }));
    eventInputEl.value.dispatchEvent(new Event('change', { bubbles: true }));
    setReceivedDateFromEvent(eventName);
    isEventDropdownOpen.value = false;
}

function getMatchingEventName(value: string) {
    const normalized = value.trim().toLowerCase();
    if (!normalized) {
        return undefined;
    }
    return props.events.find((event) => event.trim().toLowerCase() === normalized);
}

function setReceivedDateFromEvent(eventName: string) {
    if (!receivedDateInputEl.value) {
        return;
    }

    const lookup = props.eventDateLookup ?? {};
    const lookupKey = Object.keys(lookup).find((name) => name.trim().toLowerCase() === eventName.trim().toLowerCase());
    const eventDate = lookupKey ? lookup[lookupKey] : undefined;
    if (!eventDate) {
        return;
    }

    receivedDateInputEl.value.value = eventDate;
    receivedDateInputEl.value.dispatchEvent(new Event('input', { bubbles: true }));
    receivedDateInputEl.value.dispatchEvent(new Event('change', { bubbles: true }));
}

function closeEventDropdown() {
    setTimeout(() => {
        isEventDropdownOpen.value = false;
    }, 100);
}

async function submitDonationForm(values: Record<string, any>) {
    const eventValue = (values.event ?? '').toString().trim();
    if (eventValue.length > 0) {
        const matchedEventName = getMatchingEventName(eventValue);
        if (!matchedEventName) {
            toasts.add({
                title: "[ERROR] Invalid event",
            });
            return;
        }
        // Only autofill on submit when date is empty so manual user edits are preserved.
        if (!values.receivedDate) {
            setReceivedDateFromEvent(matchedEventName);
        }
    }
    await props.submitDonation(values);
}

const initValues: Record<string, any> | undefined = props.data ? {
    index:props.index, 
    id: props.data.donation.id,
    donorName: props.data.donor? props.data.donor.name : null,
    event: props.data.donation.event?.eventName ?? '',
    monetaryAmount: props.data.donation.monetaryAmount,
    nonMonetaryAmount:props.data.donation.nonMonetaryAmount,
    method:props.data.donation.method,
    status:props.data.donation.status,
    frequency: props.data.donation.frequency,
    notes:props.data.donation.notes,
    reason:props.data.donation.reason,
    receivedDate: props.data.donation.receivedDate ? new Date(props.data.donation.receivedDate).toISOString().split('T')[0] : '',
} : {
    frequency: 'ONE_TIME'
}

const schema = yup.object({
    donorName: yup.string().required('Enter anonymous if donor unknown'),
    event: yup.string().nullable(),
    monetaryAmount: yup.number().positive().nullable().min(0.01,"minimum is at least 0.01").typeError('must be a number'),
    nonMonetaryAmount: yup.string().nullable().test(
    'amount-not-empty',
    'Donation must include either monetary or non-monetary amount',
    function (value) {
        const {monetaryAmount} = this.parent
        return (value != null && value !== '') || (monetaryAmount != null && monetaryAmount !== '')
    }),
    method: yup.string().required('Must enter payment method'),
    status: yup.string().required('Must enter status'),
    frequency: yup.string().oneOf(['ONE_TIME', 'MONTHLY', 'ANNUALLY']).required('Select a donation frequency'),
    // a pending donation may not have arrived yet, so only received donations need a date
    receivedDate: yup.date().nullable().transform((value, original) => original === '' ? null : value).typeError('Must be a valid date').when('status', {
        is: (status: string | number) => status == 1,
        then: (schema) => schema.required('Received donations must have a received date'),
    })
})

</script>