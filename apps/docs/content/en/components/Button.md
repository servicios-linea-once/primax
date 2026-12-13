# PXButton

Use a `click` handler for actions and `href` for navigation. Use `variant` to style either element.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { PXButton } from '@primaxui/ui'
import '@primaxui/ui/style.css'

const total = ref(0)
</script>

<template>
  <PXButton color="success" variant="soft" @click="total++">Add</PXButton>
  <PXButton variant="link" @click="total = 0">Reset</PXButton>
  <PXButton href="#result" color="secondary" variant="gradient">View total</PXButton>
  <output id="result">{{ total }}</output>
</template>
```

## API

| Prop | Values and behavior |
| --- | --- |
| `variant` | Defaults to `solid`. `outline` uses a border, `soft` uses a tint and `subtle` combines both. `ghost` reveals a background on hover, `link` underlines the label and `gradient` applies a static linear gradient. |
| `color` | `primary`, `neutral`, `secondary`, `success`, `info`, `warning`, `error`. Defaults to primary except for outline, which retains its neutral border when omitted. |
| `size` | `sm`, `md` (default) or `lg`. An ancestor with `data-px-density="compact"` reduces control heights. |
| `type` | Buttons accept `button` (default), `submit` or `reset`. |
| `href` | Relative paths, fragments, HTTP, HTTPS, mailto and tel render an anchor. Empty or unsupported destinations leave the link inactive. |
| `disabled`, `loading` | Both default to false and prevent activation when set. Loading keeps the label, adds a spinner and exposes `aria-busy`. |

The default slot provides the label. Native attributes and events pass through to the root element. Inactive links lose their destination and leave the tab order. Press Enter or Space to activate a button and Enter to follow a link.

The package exports `PXButtonProps`, `PXButtonVariant` and `PXButtonColor`. Set `--px-button-radius` on the control to customize its corners. When overriding palette tokens, check text contrast against the chosen surfaces and both gradient endpoints.
