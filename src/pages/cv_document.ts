export const CV_PDF_KEY = 'cv/cv.pdf'

/**
 * Sections read as reference facts rather than as a story, set in the
 * narrow column next to the experience. Ids are the slugs of their
 * headings in either locale: a renamed heading falls back to the main
 * column, where it still reads in order.
 */
const SIDE_SECTION_IDS = new Set([
  'compétences',
  'skills',
  'certifications',
  'langues',
  'languages',
  'prises-de-parole',
  'talks',
  'centres-dintérêt',
  'interests',
  'contact',
])

const SECTION_START = /(?=<h2[\s>])/
const SECTION_ID = /^<h2\s+id="([^"]*)"/

export interface CvLayout {
  introHtml: string
  mainHtml: string[]
  sideHtml: string[]
}

/**
 * Cuts the rendered CV at each second-level heading and sorts the
 * sections between the two columns, keeping the Markdown order within
 * each. The HTML comes from our own Markdown rendering, where an h2
 * is never nested, so a flat split is enough.
 */
export function layoutCv(html: string): CvLayout {
  const [introHtml, ...sections] = html.trim().startsWith('<h2')
    ? ['', ...html.split(SECTION_START)]
    : html.split(SECTION_START)

  const layout: CvLayout = { introHtml: introHtml.trim(), mainHtml: [], sideHtml: [] }

  for (const section of sections) {
    const id = section.match(SECTION_ID)?.[1] ?? ''
    const column = SIDE_SECTION_IDS.has(id) ? layout.sideHtml : layout.mainHtml
    column.push(section.trim())
  }

  return layout
}
