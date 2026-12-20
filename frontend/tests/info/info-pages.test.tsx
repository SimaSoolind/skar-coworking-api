// Tester för Epik 8, story 8.1: sidorna Om projektet, Integritet och Tillgänglighet
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { PageHeader } from '../../src/components/layout/PageHeader'
import { SiteFooter } from '../../src/components/layout/SiteFooter'
import { SiteHeader } from '../../src/components/layout/SiteHeader'
import { AuthProvider } from '../../src/context/AuthProvider'
import { usePageHeader } from '../../src/hooks/layout/usePageHeader'
import { AboutPage } from '../../src/pages/AboutPage'
import { AccessibilityPage } from '../../src/pages/AccessibilityPage'
import { PrivacyPage } from '../../src/pages/PrivacyPage'
import { stubFetch } from '../helpers/helpers'

type InfoPage = { path: string; heading: string; title: string }

const infoPages: InfoPage[] = [
  { path: '/about', heading: 'Om projektet', title: 'Om projektet – Skär Coworking' },
  { path: '/privacy', heading: 'Integritet', title: 'Integritet – Skär Coworking' },
  { path: '/accessibility', heading: 'Tillgänglighet', title: 'Tillgänglighet – Skär Coworking' },
]

const renderInfoSite = (startPath: string) => {
  stubFetch({ 'GET /api/me': { status: 401, body: { error: 'Inte inloggad' } } })
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[startPath]}>
        <PageHeader />
        <Routes>
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/accessibility" element={<AccessibilityPage />} />
        </Routes>
        <SiteFooter />
      </MemoryRouter>
    </AuthProvider>,
  )
}

const HeaderFlags = () => {
  const flags = usePageHeader()
  return (
    <p>
      account={String(flags.isSimpleHeaderPage)} site={String(flags.isSitePage)}
    </p>
  )
}

describe('Informationssidor', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    document.title = ''
  })

  for (const page of infoPages) {
    it('kriterium sida: ' + page.path + ' visas med exakt en h1 "' + page.heading + '"', async () => {
      renderInfoSite(page.path)

      const headings = await screen.findAllByRole('heading', { level: 1 })
      expect(headings).toHaveLength(1)
      expect(headings[0]).toHaveTextContent(page.heading)
    })

    it('kriterium sidtitel: ' + page.path + ' sätter document.title till "' + page.title + '"', async () => {
      renderInfoSite(page.path)

      await screen.findByRole('heading', { level: 1 })
      expect(document.title).toBe(page.title)
    })

    it('kriterium enkelt sidhuvud: ' + page.path + ' har länken Till startsidan och inte huvudmenyn', async () => {
      renderInfoSite(page.path)

      expect(await screen.findByRole('link', { name: 'Till startsidan' })).toBeInTheDocument()
      expect(screen.queryByRole('navigation', { name: 'Huvudmeny' })).not.toBeInTheDocument()
    })

    it('kriterium usePageHeader: ' + page.path + ' ger isSimpleHeaderPage true och isSitePage false', () => {
      stubFetch({ 'GET /api/me': { status: 401, body: { error: 'Inte inloggad' } } })
      render(
        <AuthProvider>
          <MemoryRouter initialEntries={[page.path]}>
            <HeaderFlags />
          </MemoryRouter>
        </AuthProvider>,
      )

      expect(screen.getByText('account=true site=false')).toBeInTheDocument()
    })
  }

  it('kriterium usePageHeader: startsidan har fortfarande vanliga sidhuvudet', () => {
    stubFetch({ 'GET /api/me': { status: 401, body: { error: 'Inte inloggad' } } })
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <HeaderFlags />
        </MemoryRouter>
      </AuthProvider>,
    )

    expect(screen.getByText('account=false site=true')).toBeInTheDocument()
  })

  it('kriterium externa länkar: alla länkar med target _blank har rel noopener noreferrer', async () => {
    for (const page of infoPages) {
      const site = renderInfoSite(page.path)
      await screen.findByRole('heading', { level: 1 })

      const externalLinks = document.querySelectorAll('a[target="_blank"]')
      expect(externalLinks.length).toBeGreaterThan(0)
      for (const link of externalLinks) {
        expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      }
      site.unmount()
    }
  })

  it('kriterium sidhuvud: länken Om projektet i SiteHeader går till /about', async () => {
    stubFetch({ 'GET /api/me': { status: 401, body: { error: 'Inte inloggad' } } })
    render(
      <AuthProvider>
        <MemoryRouter>
          <SiteHeader />
        </MemoryRouter>
      </AuthProvider>,
    )

    const link = await screen.findByRole('link', { name: 'Om projektet' })
    expect(link).toHaveAttribute('href', '/about')
  })

  it('kriterium sidfot: länkarna i SiteFooter går till /about, /privacy och /accessibility', async () => {
    renderInfoSite('/about')

    const footerNavigation = await screen.findByRole('navigation', { name: 'Sidfot' })
    const footer = within(footerNavigation)
    expect(footer.getByRole('link', { name: 'Om projektet' })).toHaveAttribute('href', '/about')
    expect(footer.getByRole('link', { name: 'Integritet' })).toHaveAttribute('href', '/privacy')
    expect(footer.getByRole('link', { name: 'Tillgänglighet' })).toHaveAttribute('href', '/accessibility')
  })
})
