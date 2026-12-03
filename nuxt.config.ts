import dotenv from "dotenv";

dotenv.config();
export default defineNuxtConfig({
  runtimeConfig: {
    nodemailer: {
      from: process.env.NUXT_NODEMAILER_FROM,
      host: process.env.NUXT_NODEMAILER_HOST,
      port: parseInt(process.env.NUXT_NODEMAILER_PORT!),
      auth: {
        user: process.env.NUXT_NODEMAILER_EMAIL,
        pass: process.env.NUXT_NODEMAILER_PASS,
      },
    },
  },
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: [
    'nuxt-nodemailer',
    'nuxt-lucide-icons',
    '@nuxt/ui'
  ],
  colorMode: {
    preference: 'light',
    fallback: 'light',
    storageKey: 'mplf-color-mode',
  },
  css: ['~/assets/css/main.css'],
})