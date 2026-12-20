// Sidan Integritet
import { InfoArticle } from '../components/info/InfoArticle.tsx'
import { InfoList } from '../components/info/InfoList.tsx'
import { InfoSection } from '../components/info/InfoSection.tsx'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import { notSavedText, privacyLead, removeAccountText, savedData } from '../texts/infoTexts.ts'

// Visar de tre delarna under varandra
export const PrivacyPage = () => {
  usePageTitle('Integritet')

  return (
    <InfoArticle title="Integritet" lead={privacyLead}>
      <InfoSection title="Det här sparar vi" titleId="det-har-sparar-vi">
        <InfoList points={savedData} />
      </InfoSection>

      <InfoSection title="Det här sparar vi inte" titleId="det-har-sparar-vi-inte">
        <p className="info-section__text">{notSavedText}</p>
      </InfoSection>

      <InfoSection title="Ta bort ditt konto" titleId="ta-bort-ditt-konto">
        <p className="info-section__text">{removeAccountText}</p>
      </InfoSection>
    </InfoArticle>
  )
}
