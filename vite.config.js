import react from '@vitejs/plugin-react'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const profilePhoto = existsSync(fileURLToPath(new URL('./public/jatin-khandal.webp', import.meta.url)))
  ? '/jatin-khandal.webp'
  : null

export default {
  plugins: [react()],
  define: {
    'import.meta.env.VITE_PROFILE_PHOTO_EXISTS': JSON.stringify(Boolean(profilePhoto)),
  },
}
