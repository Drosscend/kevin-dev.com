import drive from '@adonisjs/drive/services/main'
import SeoService from '#app/shared/seo_service'
import { CV_PDF_KEY, layoutCv } from '#pages/cv_document'
import Settings from '#pages/repositories/settings_repository'
import { localePath, toLocale } from '#types/i18n'
import type { HttpContext } from '@adonisjs/core/http'

export default class CvController {
  async render({ inertia, i18n }: HttpContext) {
    const locale = toLocale(i18n.locale)
    const settings = await Settings.getMany(['cv_html_fr', 'cv_html_en'])
    const html = locale === 'en' ? settings.cv_html_en : settings.cv_html_fr
    const path = localePath(locale, '/cv')

    return inertia.render('cv', {
      cv: html ? layoutCv(html) : null,
      pdfAvailable: await drive.use().exists(CV_PDF_KEY),
      meta: SeoService.build({
        title: i18n.t('messages.cv.metaTitle'),
        description: i18n.t('messages.cv.metaDescription'),
        locale,
        path,
        alternates: settings.cv_html_en ? { fr: '/cv', en: '/en/cv' } : null,
        jsonLd: [SeoService.profilePage(SeoService.person(i18n.t('messages.home.jobTitle')), path)],
      }),
    })
  }
}
