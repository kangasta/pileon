import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

// Sass does not allow indenting the first statement of a document in the
// indented syntax, so remove the common indentation from the style blocks.
const dedentSass = {
  name: 'dedent-sass',
  style: ({ content, attributes }) => {
    if (attributes.lang !== 'sass') return

    const indents = content.match(/^[ \t]*(?=\S)/gm) ?? []
    const indent = Math.min(...indents.map(({ length }) => length))
    if (!indents.length || !indent) return

    return { code: content.replace(new RegExp(`^[ \\t]{1,${indent}}`, 'gm'), '') }
  },
}

export default {
  preprocess: [dedentSass, vitePreprocess()],
}
