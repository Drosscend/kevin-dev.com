import { test } from '@japa/runner'
import { layoutCv } from '#pages/cv_document'
import Markdown from '#shared/content/markdown'

test.group('Mise en page du CV', () => {
  test('les sections de référence passent dans la colonne latérale', async ({ assert }) => {
    const html = await Markdown.render(
      [
        'Intro.',
        '## Expérience',
        '### Poste',
        '## Compétences',
        '- TypeScript',
        '## Formation',
        '## Contact',
      ].join('\n\n')
    )

    const layout = layoutCv(html)

    assert.equal(layout.introHtml, '<p>Intro.</p>')
    assert.deepEqual(
      layout.mainHtml.map((section) => section.match(/id="([^"]*)"/)?.[1]),
      ['expérience', 'formation']
    )
    assert.deepEqual(
      layout.sideHtml.map((section) => section.match(/id="([^"]*)"/)?.[1]),
      ['compétences', 'contact']
    )
  })

  test('un CV sans introduction commence par sa première section', async ({ assert }) => {
    const layout = layoutCv(await Markdown.render('## Skills\n\n## Experience'))

    assert.equal(layout.introHtml, '')
    assert.lengthOf(layout.mainHtml, 1)
    assert.lengthOf(layout.sideHtml, 1)
  })
})
