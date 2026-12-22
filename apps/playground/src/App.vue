<script setup lang="ts">
import { PXButton, PXDialog, PXInput, PXTable } from '@primaxui/ui'
import type { PXButtonColor, PXButtonVariant } from '@primaxui/ui'
import { computed, ref } from 'vue'

const colors = [
  'primary',
  'neutral',
  'secondary',
  'success',
  'info',
  'warning',
  'error',
] as const
const variants = [
  'solid',
  'outline',
  'soft',
  'subtle',
  'ghost',
  'link',
  'gradient',
] as const
const color = ref<PXButtonColor>('primary')
const variant = ref<PXButtonVariant>('solid')

const name = ref('')
const confirming = ref(false)
const confirmedName = ref('')
const rows = ref<{ id: number; name: string }[]>([])
const columns = [
  { key: 'id', label: 'N.º', sortable: true },
  { key: 'name', label: 'Nombre', sortable: true },
] as const
const selected = ref<number[]>([])
const preview = ref('ready')
const samplesAdded = ref(false)

function addSamples() {
  for (const participant of [
    'Alba',
    'Lucía',
    'Martín',
    'Valeria',
    'Diego',
    'Ana',
    'Óscar',
  ]) {
    rows.value.push({ id: rows.value.length + 1, name: participant })
  }
  samplesAdded.value = true
  preview.value = 'ready'
}

function save() {
  if (!confirming.value || !confirmedName.value) return
  rows.value.push({ id: rows.value.length + 1, name: confirmedName.value })
  preview.value = 'ready'
  confirming.value = false
  submitted.value = false
  name.value = ''
}
const submitted = ref(false)
const error = computed(() =>
  submitted.value && !name.value.trim() ? 'Escribe tu nombre.' : '',
)

function validate(event: Event) {
  submitted.value = true
  if (error.value) {
    const form = event.currentTarget as HTMLFormElement
    form.querySelector('input')?.focus()
    return
  }
  confirmedName.value = name.value.trim()
  confirming.value = true
}

const dark = ref(window.matchMedia('(prefers-color-scheme: dark)').matches)
const compact = ref(false)
const total = ref(0)
</script>

<template>
  <main
    class="playground"
    :data-px-theme="dark ? 'dark' : 'light'"
    :data-px-density="compact ? 'compact' : 'default'"
  >
    <div class="workspace">
      <header class="toolbar">
        <span class="wordmark">PrimaxUI</span>
        <div class="buttons">
          <PXButton
            :variant="compact ? 'solid' : 'outline'"
            size="sm"
            :aria-pressed="compact"
            @click="compact = !compact"
          >
            Compacto
          </PXButton>
          <PXButton
            variant="outline"
            size="sm"
            :aria-pressed="dark"
            @click="dark = !dark"
          >
            Tema oscuro
          </PXButton>
        </div>
      </header>

      <section aria-labelledby="button-title">
        <h1 id="button-title">Componentes</h1>
        <p class="intro">Prueba los botones y la validación del formulario.</p>

        <div class="examples">
          <section aria-labelledby="variants-title">
            <h2 id="variants-title">PXButton · Variantes</h2>
            <fieldset class="palette">
              <legend>Color</legend>
              <label v-for="tone in colors" :key="tone">
                <input
                  v-model="color"
                  type="radio"
                  name="color"
                  :value="tone"
                  :style="{ '--tone': 'var(--px-' + tone + ')' }"
                />
                {{ tone }}
              </label>
            </fieldset>
            <div
              class="buttons variants"
              role="group"
              aria-label="Variantes de botón"
            >
              <PXButton
                v-for="style in variants"
                :key="style"
                :variant="style"
                :color="color"
                :aria-pressed="style === variant"
                @click="variant = style"
                >{{ style }}</PXButton
              >
            </div>
            <code class="snippet"
              >&lt;PXButton variant="{{ variant }}" color="{{
                color
              }}"&gt;Guardar&lt;/PXButton&gt;</code
            >
            <div class="buttons">
              <PXButton :color="color" :variant="variant" @click="total++"
                >Incrementar</PXButton
              >
              <PXButton variant="outline" @click="total = 0"
                >Reiniciar</PXButton
              >
              <PXButton href="#input-title" variant="link" :color="color"
                >Ir al formulario</PXButton
              >
            </div>
            <p class="result">
              Total
              <output aria-label="total de pulsaciones">{{ total }}</output>
            </p>
          </section>
          <section aria-labelledby="states-title">
            <h2 id="states-title">Estados</h2>
            <div class="buttons">
              <PXButton :color="color" :variant="variant" disabled
                >Deshabilitado</PXButton
              >
              <PXButton :color="color" :variant="variant" loading
                >Guardando</PXButton
              >
            </div>
          </section>
          <section aria-labelledby="input-title">
            <h2 id="input-title">Agregar participante</h2>
            <form novalidate @submit.prevent="validate">
              <PXInput
                v-model="name"
                label="Nombre"
                name="name"
                autocomplete="name"
                required
                :error="error"
              />
              <PXButton type="submit">Revisar</PXButton>
            </form>
            <PXDialog v-model="confirming" title="Confirmar participante">
              ¿Agregar a <strong>{{ confirmedName }}</strong> a la lista?
              <template #actions
                ><PXButton @click="save">Agregar</PXButton></template
              >
            </PXDialog>
          </section>
          <section aria-labelledby="table-title">
            <h2 id="table-title">PXTable · Participantes</h2>
            <div class="table-controls">
              <PXButton
                v-if="!samplesAdded"
                size="sm"
                variant="outline"
                @click="addSamples"
              >
                Añadir 7 ejemplos
              </PXButton>
              <label>
                Vista
                <select v-model="preview">
                  <option value="ready">Datos</option>
                  <option value="loading">Carga</option>
                  <option value="error">Error</option>
                </select>
              </label>
            </div>
            <PXTable
              v-model:selected="selected"
              caption="Participantes de esta sesión"
              :columns="columns"
              :rows="rows"
              row-key="id"
              :page-size="5"
              selectable
              :loading="preview === 'loading'"
              :error="
                preview === 'error'
                  ? 'No se pudo cargar la lista de participantes.'
                  : ''
              "
            />
            <output v-if="preview === 'ready'"
              >{{ selected.length }} de {{ rows.length }} seleccionados</output
            >
          </section>
        </div>
      </section>
    </div>
  </main>
</template>

<style>
body {
  margin: 0;
}

.playground {
  min-height: 100vh;
  color: var(--px-text);
  background: var(--px-canvas);
  font:
    1rem/1.55 system-ui,
    sans-serif;
}

.workspace {
  width: min(46rem, calc(100% - 2rem));
  margin-inline: auto;
  padding-bottom: 3rem;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-block: 1.25rem;
  margin-bottom: clamp(2rem, 8vw, 5rem);
  border-bottom: 1px solid var(--px-divider);
}

.wordmark {
  font-size: 1.25rem;
  font-weight: 750;
  letter-spacing: -0.035em;
}

h1 {
  margin: 0;
  font-size: clamp(2.5rem, 8vw, 4rem);
  line-height: 1.1;
  letter-spacing: -0.055em;
}

.intro,
.result {
  color: var(--px-muted);
}

.intro {
  margin: 0.75rem 0 2rem;
}

.examples {
  padding: clamp(1rem, 5vw, 2rem);
  border: 1px solid var(--px-divider);
  border-radius: 1rem;
  background: var(--px-surface);
}

.examples section + section {
  padding-top: 1.5rem;
  margin-top: 1.5rem;
  border-top: 1px solid var(--px-divider);
}

h2 {
  margin: 0 0 0.75rem;
  font-size: 1rem;
}

form {
  display: grid;
  gap: 1rem;
}

form button {
  justify-self: start;
}

.table-controls {
  align-items: center;
  justify-content: space-between;
}

.table-controls select {
  margin-inline-start: 0.5rem;
  padding: 0.45rem;
  border: 1px solid var(--px-border);
  border-radius: 0.5rem;
  color: var(--px-text);
  background: var(--px-surface);
}

.table-controls,
.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.palette {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
  border: none;
  margin: 1.25rem 0;
  padding: 0;
  min-width: 0;
}

.palette legend {
  padding: 0 0 0.5rem;
  color: var(--px-muted);
  font-weight: 600;
}

.palette label {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.875rem;
  min-height: 2rem;
  cursor: pointer;
}

.palette input {
  appearance: none;
  margin: 0;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background: var(--tone);
  cursor: pointer;
}

.palette input:checked {
  outline: 2px solid var(--tone);
  outline-offset: 2px;
}

.palette input:focus-visible {
  box-shadow:
    0 0 0 5px var(--px-surface),
    0 0 0 7px var(--px-focus);
}

@media (forced-colors: active) {
  .palette input {
    appearance: auto;
  }
}

.variants [aria-pressed='true'] {
  box-shadow:
    0 0 0 2px var(--px-surface),
    0 0 0 3px var(--px-border);
}

.snippet {
  display: block;
  margin: 1.25rem 0;
  padding: 0.875rem;
  border-radius: var(--px-radius-control);
  background: var(--px-canvas);
  overflow-wrap: anywhere;
  font-size: 0.875rem;
}

.result {
  margin: 1rem 0 0;
}

.result output {
  margin-inline-start: 0.25rem;
  color: var(--px-text);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}
</style>
