import { Link } from '@adonisjs/inertia/react'
import { DownloadIcon } from 'lucide-react'
import { EmptyState } from '~/components/empty_state'
import Seo, { type SeoMeta } from '~/components/seo'
import { Button } from '~/components/ui/button'
import { trackEvent } from '~/lib/analytics'
import { useLocalePath } from '~/lib/locale'
import { type InertiaProps } from '~/types'

type CvProps = InertiaProps<{
  cv: { introHtml: string; mainHtml: string[]; sideHtml: string[] } | null
  pdfAvailable: boolean
  meta: SeoMeta
}>

const EMAIL = 'contact@kevin-dev.com'

function Sections({ html }: { html: string[] }) {
  return html.map((section) => (
    <section key={section.slice(0, 80)} dangerouslySetInnerHTML={{ __html: section }} />
  ))
}

export default function Cv({ cv, pdfAvailable, messages, meta }: CvProps) {
  const to = useLocalePath()

  return (
    <>
      <Seo meta={meta} />
      <div className="mx-auto max-w-5xl px-6 print:max-w-none print:p-0">
        <div className="cv">
          <header>
            <div className="cv-identity">
              <img
                src="/images/portrait-small.webp"
                alt={messages.home.photoAlt}
                width={360}
                height={480}
                className="cv-photo"
              />
              <div>
                <h1>Kévin Véronési</h1>
                <p className="cv-role">{messages.cv.role}</p>
              </div>
              <div className="cv-actions">
                <Button asChild size="lg">
                  <Link href={to('/contact')}>{messages.home.contactMe}</Link>
                </Button>
                {pdfAvailable && (
                  <Button asChild size="lg" variant="outline">
                    <a
                      href="/cv.pdf"
                      download
                      onClick={() => trackEvent('cv-download', { placement: 'cv' })}
                    >
                      <DownloadIcon aria-hidden className="size-4" />
                      {messages.cv.download}
                    </a>
                  </Button>
                )}
              </div>
            </div>
            <address>
              <ul>
                <li>{messages.cv.location}</li>
                <li>
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </li>
                <li className="print-only">
                  <a href="https://kevin-dev.com">kevin-dev.com</a>
                </li>
                <li>
                  <a href="https://www.linkedin.com/in/kveronesi/">linkedin.com/in/kveronesi</a>
                </li>
                <li>
                  <a href="https://github.com/Drosscend">github.com/Drosscend</a>
                </li>
              </ul>
            </address>
          </header>

          {cv ? (
            <>
              <div className="cv-main">
                {cv.introHtml && (
                  <div className="cv-intro" dangerouslySetInnerHTML={{ __html: cv.introHtml }} />
                )}
                <Sections html={cv.mainHtml} />
              </div>
              <div className="cv-side">
                <Sections html={cv.sideHtml} />
              </div>
            </>
          ) : (
            <EmptyState className="col-span-full">{messages.cv.empty}</EmptyState>
          )}
        </div>
      </div>
    </>
  )
}
