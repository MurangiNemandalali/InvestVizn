import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { fileURLToPath } from 'node:url'
import { createReadStream, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

const englishData = fileURLToPath(new URL('./node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    {
      name: 'local-ocr-language',
      configureServer(server) {
        server.middlewares.use('/ocr/eng.traineddata.gz', (_request, response) => {
          response.setHeader('Content-Type', 'application/gzip')
          createReadStream(englishData).pipe(response)
        })
      },
      buildStart() {
        this.emitFile({ type: 'asset', fileName: 'ocr/eng.traineddata.gz', source: readFileSync(englishData) })
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        // MSAL redirect bridge for Microsoft calendar sign-in.
        redirect: fileURLToPath(new URL('./redirect.html', import.meta.url)),
      },
    },
  },
})
