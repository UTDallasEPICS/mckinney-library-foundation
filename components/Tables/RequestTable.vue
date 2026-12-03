<template>
  <DataTable
    :data="requests ?? []"
    :columns="columns"
    :get-row-id="(request) => request.id"
    empty="No pending requests"
    container-class="max-w-7xl mx-auto"
    :ui="{ thead: 'bg-[#5a6a77]', tbody: 'bg-[#e5e9ec] [&>tr:hover]:bg-[#e5e9ec]', th: 'bg-[#5a6a77] text-white px-6 py-4 border-b-0', td: 'bg-[#e5e9ec] group-hover:bg-[#e5e9ec] border-b-0' }"
  >
    <template v-if="permissionLevel > 2" #actions="{ row: request }">
      <button class="rounded-md text-sm font-medium outline-none h-9 py-2 bg-blue-600 hover:bg-blue-700 text-white px-6" @click="createAccount(request)">Accept</button>
      <button class="rounded-md text-sm font-medium outline-none h-9 py-2 bg-red-600 hover:bg-red-700 text-white px-6" @click="removeRequest(request.id)">Deny</button>
    </template>
  </DataTable>
</template>

<script setup lang="ts">
import DataTable from '~/components/Tables/DataTable.vue';
import type { InternalApi } from 'nitropack/types';
import type { DataTableColumn } from '~/types/dataTable';

type AccountRequest = {id: string;name: string;email: string;}
type Account = NonNullable<InternalApi['/api/user']['post']['data']>;

const toasts = useToast();
const props = defineProps<{
  requests: AccountRequest[] | null
  permissionLevel:number,
}>();

// The parent owns both lists; it updates them when these fire so the tables stay in sync without a reload.
const emit = defineEmits<{
  accepted: [account: Account]
  removed: [id: string]
}>();

const columns: DataTableColumn<AccountRequest>[] = [
  { id: 'name', header: 'Name', value: (request) => request.name, sortable: false, filterable: false, align: 'center' },
  { id: 'email', header: 'Email', value: (request) => request.email, sortable: false, filterable: false, align: 'center' },
]

async function createAccount(request: AccountRequest){
  try{
    const result = await $fetch("/api/user",{
      method: "POST",
      body:{
        name:request.name,
        email:request.email,
        permission: 0,
      }
    });
    if(!result.data){
      throw new Error(result.message);
    }
    emit('accepted', result.data);
    await removeRequest(request.id);
    toasts.add({
      title: "Created an account for : " + request.email
    });
  }catch(error:any){
    toasts.add({
      title: error?.data?.message ?? error?.message ?? "Failed to create account",
      color: "error"
    });
  }
}

async function removeRequest(id:string){
  const {success} = await $fetch(`/api/request/${id}`, {
    method: 'DELETE',
    body:{
      permissionLevel:props.permissionLevel
    }
  });
  if(success){
    emit('removed', id);
  }
}

</script>
