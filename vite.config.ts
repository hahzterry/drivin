import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import { viteSingleFile } from 'vite-plugin-singlefile'

const notices = ['three', 'pretendard'].map((name) => readFileSync('licenses/' + name + '.txt', 'utf8'))
export default defineConfig({
  base: './',
  plugins: [
    viteSingleFile(),
    {
      name: 'third-party-notices',
      transformIndexHtml: (html) => html.replace('</body>', '<!--\n' + notices.join('\n') + '\n-->\n</body>'),
    },
  ],
  test: { include: ['tests/**/*.test.ts'] },
})
