import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes, SINGLETON_TYPES} from './studio/schemaTypes/index.js'
import {defaultDocumentNode, structure} from './studio/structure.js'

// Public identifiers (not secrets). Set them in .env / Vercel env vars.
const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

// Singletons can be edited and published, but not created, duplicated or deleted.
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'marrolo',
  title: 'Marrolo',
  projectId,
  dataset,
  basePath: '/admin',
  plugins: [structureTool({structure, defaultDocumentNode})],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({schemaType}) => !SINGLETON_TYPES.includes(schemaType)),
  },
  document: {
    actions: (actions, {schemaType}) =>
      SINGLETON_TYPES.includes(schemaType)
        ? actions.filter(({action}) => action && SINGLETON_ACTIONS.has(action))
        : actions,
    newDocumentOptions: (items, {creationContext}) =>
      creationContext.type === 'global'
        ? items.filter((item) => !SINGLETON_TYPES.includes(item.templateId))
        : items,
  },
})
