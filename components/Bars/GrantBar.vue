<template>
    <div class="w-full bg-slate-700 text-white px-6 py-3 flex justify-center ">
        <div class = "w-[90vw] flex justify-between">
            <button v-if="user.permissionLevel>0" @click="addGrant = true"
                class="px-3 py-1 rounded hover:bg-slate-600 transition cursor-pointer">
                Add Grant
            </button>
            <NuxtLink to = '/grants/'default>
                <button 
                class="disabled:bg-slate-600 disabled:cursor-default px-3 py-1 rounded hover:bg-slate-600 transition cursor-pointer"
                :disabled="route.path === '/grants/' || route.path === '/grants'"
                >
                    View Grants
                </button>
            </NuxtLink>
            <NuxtLink to="/grants/grantors">
                <button
                class="disabled:bg-slate-600 disabled:cursor-default px-3 py-1 rounded hover:bg-slate-600 transition cursor-pointer"
                :disabled="route.path === '/grants/grantors'"
                >
                    View Grantors
                </button>
            </NuxtLink>
            <button v-if="user.permissionLevel>0" @click="addGrantor = true"
                class="px-3 py-1 rounded hover:bg-slate-600 transition cursor-pointer">
                Add Grantor
            </button>
        </div>
  </div>
  <div v-if="addGrant || addGrantor" class="fixed top-0 left-0 w-full h-full flex justify-center items-center z-20 bg-black/50">
    <div v-if = "addGrant">
        <GrantForm
            v-model="selectedFile"
            :submit-grant="createGrant"
            :cancel-submisison="cancelGrant"
            :view-only="false"
            :purposes="grantPurposes"
            :grantors="grantors"
            :methods="grantMethods"
            @request-create-grantor="openGrantorWithinGrant"
        />
    </div>
    <div  v-if = "addGrantor"> 
        <GrantorForm
            :submit-grantor="createGrantor"
            :cancel-submisison="cancelGrantor"
            :view-only="false"
            :organizations="grantorOrganizations"
        />
    </div>
  </div> 

  <div v-if="addGrantorWithinGrant"
    class="fixed top-0 left-0 w-full h-full flex justify-center items-center z-20 bg-black/50">
        <GrantorForm
            :submit-grantor="createGrantor"
            :cancel-submisison="cancelGrantorWithinGrant"
            :view-only="false"
            :organizations="grantorOrganizations"
        />
    </div>
  
</template>

<script setup lang="ts">
import type { Grant, Grantor } from '~~/server/utils/generated/prisma/browser';
import GrantForm from '../Forms/GrantForm.vue';
import GrantorForm from '../Forms/GrantorForm.vue';

const { postGrant, grantsData, uploadGrantAttachment } = useGrant();
const { postGrantor, grantors: grantorData } = useGrantor();

const route = useRoute();
const addGrant = ref(false);
const addGrantor = ref(false);
const addGrantorWithinGrant = ref(false);
const selectedFile = ref<File | null>(null);

const props = defineProps<{
    user:{id:string, permissionLevel:number}
    grantors:{grantor:Grantor, grants:Grant[],boardMember:{name:string}|null}[],
    grants:{grant:Grant,boardMember:{name:string}| null, grantor: {name: string} | null,}[]
}>();

const {grantMethods,grantPurposes} = useGrantsDropDown(props.grants);
const {grantorOrganizations} = useGrantorDropDown(() => props.grantors);
const toasts = useToast()

async function createGrantor(values:Record<string,any>){
    const result = await postGrantor(values, props.user);
    if(result.error?.code === 'P2002'){
        toasts.add({
            title: "[ERROR] Grantor already exists"
        });
    }
    else if(result.data){
        addGrantor.value=false;
        addGrantorWithinGrant.value=false;
    }
}
function cancelGrantor(){
    addGrantor.value = false;
}
async function createGrant(values:Record<string,any>){
    const result = await postGrant(values,props.user);
    if(result.data){
        const grantId = result.data.id;

        if (selectedFile.value) {
            await uploadGrantAttachment(grantId, selectedFile.value)
        }

        selectedFile.value = null;
        addGrant.value = false;
    }else{
        console.error(result.error);
    }
}
function cancelGrant(){
    selectedFile.value = null;
    addGrant.value = false;
}
function openGrantorWithinGrant(){
    addGrantorWithinGrant.value = true;
}
function cancelGrantorWithinGrant(){
    addGrantorWithinGrant.value = false;
}

</script>