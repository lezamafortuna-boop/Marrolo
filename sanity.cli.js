import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // The Studio is self-hosted at /admin by the Vercel build, not on *.sanity.studio.
  deployment: {autoUpdates: false},
})
