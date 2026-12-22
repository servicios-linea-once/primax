<script setup lang="ts">
import { ref } from 'vue'
import { PXButton, PXDialog, PXInput, PXTable } from '@primaxui/ui'
import { PXFocusScope, PXRovingFocusGroup } from '@primaxui/ui/focus'
import { PXPresence, PXPrimitive } from '@primaxui/ui/headless'

const name = ref('')
const open = ref(false)
const rows = [{ id: 1, name: 'Elena' }]
const columns = [{ key: 'name', label: 'Nombre' }] as const
</script>

<template>
  <PXPrimitive as="main">
    <PXFocusScope>
      <PXRovingFocusGroup>
        <PXInput v-model="name" label="Nombre" />
        <PXButton @click="open = true">Revisar</PXButton>
      </PXRovingFocusGroup>
    </PXFocusScope>
    <PXPresence :present="open">
      <template #default="{ complete }">
        <PXDialog
          v-model="open"
          title="Confirmación"
          @update:model-value="(val) => !val && complete()"
        >
          {{ name }}
        </PXDialog>
      </template>
    </PXPresence>
    <PXTable
      caption="Participantes"
      :columns="columns"
      :rows="rows"
      row-key="id"
    />
  </PXPrimitive>
</template>
