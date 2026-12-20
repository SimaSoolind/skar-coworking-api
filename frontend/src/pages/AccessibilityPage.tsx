// Sidan Tillgänglighet
import { ExternalLinkButton } from '../components/info/ExternalLinkButton.tsx'
import { InfoArticle } from '../components/info/InfoArticle.tsx'
import { InfoList } from '../components/info/InfoList.tsx'
import { InfoSection } from '../components/info/InfoSection.tsx'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import { accessibilityLead, accessibilityPoints, contactLink, problemText } from '../texts/infoTexts.ts'

// Visar listan och knappen Kontakta oss
export const AccessibilityPage = () => {
  usePageTitle('Tillgänglighet')

  return (
    <InfoArticle title="Tillgänglighet" lead={accessibilityLead}>
      <InfoSection title="Det här har vi tänkt på" titleId="det-har-har-vi-tankt-pa">
        <InfoList points={accessibilityPoints} />
      </InfoSection>

      <InfoSection title="Hittar du ett problem?" titleId="hittar-du-ett-problem">
        <p className="info-section__text">{problemText}</p>
        <ExternalLinkButton className="btn btn--secondary info-page__button" href={contactLink} text="Kontakta oss" />
      </InfoSection>
    </InfoArticle>
  )
}
