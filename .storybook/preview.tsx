import type { Preview, Decorator } from '@storybook/react'
import './preview.css'

const withDarkMode: Decorator = (Story, context) => {
  const bg = context.globals.backgrounds?.value
  document.documentElement.classList.toggle('dark', bg === '#080a14')
  return <Story />
}

const preview: Preview = {
  decorators: [withDarkMode],
  parameters: {
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: '#f6f8fa' },
        { name: 'dark',  value: '#080a14' },
      ],
    },
    controls: { matchers: { color: /(background|color)$/i } },
  },
}

export default preview
