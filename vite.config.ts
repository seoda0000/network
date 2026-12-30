import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // 어느 폴더에 올려도 열리도록 파일을 상대 주소로 부른다
  base: './',
  plugins: [react()],
})
