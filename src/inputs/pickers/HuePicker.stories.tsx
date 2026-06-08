import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import HuePicker from './HuePicker'

const meta: Meta<typeof HuePicker> = {
  title: 'Inputs/Pickers/HuePicker',
  component: HuePicker,
}

export default meta
type Story = StoryObj<typeof HuePicker>

function HueDemo() {
  const [hue, setHue]             = useState(220)
  const [lightness, setLightness] = useState(50)
  return (
    <div className="flex flex-col gap-4 w-72 p-4 bg-surface rounded-xl border border-border">
      <p className="text-sm text-content-secondary">Hue: {hue}° · Lightness: {lightness}%</p>
      <HuePicker
        hue={hue}
        onChange={setHue}
        lightness={lightness}
        onLightnessChange={setLightness}
      />
    </div>
  )
}

export const Default: Story = { render: () => <HueDemo /> }

export const HueOnly: Story = {
  render: () => {
    const [hue, setHue] = useState(180)
    return (
      <div className="w-72 p-4 bg-surface rounded-xl border border-border">
        <HuePicker hue={hue} onChange={setHue} />
      </div>
    )
  },
}
