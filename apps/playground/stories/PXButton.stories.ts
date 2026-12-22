import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { PXButton } from '@primaxui/ui'

const meta = {
  component: PXButton,
  render: (args) => ({
    components: { PXButton },
    setup: () => ({ args }),
    template: '<PXButton v-bind="args">Revisar</PXButton>',
  }),
  args: { variant: 'solid', color: 'primary' },
} satisfies Meta<typeof PXButton>

export default meta
type Story = StoryObj<typeof meta>

export const Action: Story = {}
export const Link: Story = { args: { variant: 'link', href: '#destino' } }
export const Disabled: Story = { args: { disabled: true } }
