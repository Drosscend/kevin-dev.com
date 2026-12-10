import router from '@adonisjs/core/services/router'
import { absoluteUrl } from '#shared/site_url'
import { localePath, type Locale } from '#types/i18n'
import type { MediaSource } from '#media/media_source'
import type { OgCardType } from '#seo/queries/og_card_query'
import type { JsonLd, SeoMeta } from '#types/seo'

interface SeoAlternates {
  fr: string
  en: string
}

/**
 * Builds the per-page SEO payload consumed by the <Seo> React
 * component: canonical and hreflang URLs are always absolute
 * (based on APP_URL), JSON-LD objects are serialized client-side.
 */
export default class SeoService {
  static absolute(path: string) {
    return absoluteUrl(path)
  }

  static mediaUrl(media: MediaSource | null) {
    if (!media) {
      return null
    }
    return this.absolute(router.makeUrl('uploads.show', { key: media.key, file: 'original.webp' }))
  }

  /**
   * Card drawn for an entry with no cover of its own, from the same
   * generator the site draws its thumbnails with.
   */
  static ogCard(locale: Locale, type: OgCardType, slug: string) {
    return this.absolute(localePath(locale, `/og/${type}/${slug}.png`))
  }

  static build(options: {
    title: string
    description: string
    locale: Locale
    path: string
    alternates?: SeoAlternates | null
    ogType?: 'website' | 'article'
    ogImage?: string | null
    jsonLd?: JsonLd[]
    noindex?: boolean
  }): SeoMeta {
    return {
      title: options.title,
      description: options.description,
      canonical: this.absolute(options.path),
      locale: options.locale,
      alternates: options.alternates
        ? { fr: this.absolute(options.alternates.fr), en: this.absolute(options.alternates.en) }
        : null,
      ogType: options.ogType ?? 'website',
      // Pages without a specific image fall back to the site card
      ogImage: options.ogImage ?? this.absolute('/images/og-default.jpg'),
      jsonLd: options.jsonLd ?? [],
      noindex: options.noindex ?? false,
    }
  }

  static person(jobTitle: string): JsonLd {
    return {
      '@context': 'https://schema.org',
      '@type': 'Person',
      'name': 'Kévin Véronési',
      'alternateName': 'Drosscend',
      'url': this.absolute('/'),
      'jobTitle': jobTitle,
      'address': {
        '@type': 'PostalAddress',
        'addressLocality': 'Toulouse',
        'addressCountry': 'FR',
      },
      'sameAs': ['https://github.com/Drosscend', 'https://www.linkedin.com/in/kveronesi'],
      'worksFor': { '@type': 'Organization', 'name': 'STMS', 'url': 'https://www.stms.fr' },
      'alumniOf': [
        {
          '@type': 'CollegeOrUniversity',
          'name': 'Université Toulouse - Jean Jaurès',
          'url': 'https://www.univ-tlse2.fr',
        },
        { '@type': 'CollegeOrUniversity', 'name': 'IUT de Blagnac' },
      ],
      'knowsLanguage': ['fr', 'en', 'es'],
      'knowsAbout': [
        'TypeScript',
        'React',
        'Next.js',
        'AdonisJS',
        'Node.js',
        'PostgreSQL',
        'Model Context Protocol',
        'AI agents',
        'SAP',
        'Precisely Evolve',
        'Docker',
      ],
    }
  }

  /**
   * Wraps the person in the page type search engines read as the
   * profile of that person, rather than as a page that mentions them.
   */
  static profilePage(person: JsonLd, path: string): JsonLd {
    const { '@context': context, ...mainEntity } = person

    return {
      '@context': context,
      '@type': 'ProfilePage',
      'url': this.absolute(path),
      mainEntity,
    }
  }

  static breadcrumbs(items: { name: string; path: string }[]): JsonLd {
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      'itemListElement': items.map((item, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'name': item.name,
        'item': this.absolute(item.path),
      })),
    }
  }

  static article(options: {
    title: string
    description: string
    path: string
    locale: Locale
    publishedAt: string | null
    image: string | null
  }): JsonLd {
    const article: JsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      'headline': options.title,
      'description': options.description,
      'url': this.absolute(options.path),
      'inLanguage': options.locale,
      'author': { '@type': 'Person', 'name': 'Kévin Véronési', 'url': this.absolute('/') },
      'publisher': { '@type': 'Person', 'name': 'Kévin Véronési' },
    }

    if (options.publishedAt) {
      article.datePublished = options.publishedAt
    }

    if (options.image) {
      article.image = options.image
    }

    return article
  }
}
