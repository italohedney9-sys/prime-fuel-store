import { defineConfig } from 'vite'

export default defineConfig({
  // PREVIEW_BASE builds a copy for another folder (review link); the live store builds with '/'.
  base: process.env.PREVIEW_BASE || '/',
})
