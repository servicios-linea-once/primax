<script setup lang="ts">
import { ref } from 'vue'
import { PXButton, PXDialog, PXInput, PXTable } from '@primaxui/ui'

const name = ref('')
const open = ref(false)
const rows = [{ id: 1, name: 'Elena' }]
const columns = [{ key: 'name', label: 'Nombre' }] as const
</script>

<template>
  <main>
    <PXInput v-model="name" label="Nombre" />
    <PXButton @click="open = true">Revisar</PXButton>
    <PXDialog v-model="open" title="Confirmación">{{ name }}</PXDialog>
    <PXTable
      caption="Participantes"
      :columns="columns"
      :rows="rows"
      row-key="id"
    />
  </main>
</template>
