// Sidan Om projektet: appen, arkitekturen och det jag har lärt mig i varje kurs
import { ExternalLinkButton } from '../components/info/ExternalLinkButton.tsx'
import { InfoArticle } from '../components/info/InfoArticle.tsx'
import { InfoList } from '../components/info/InfoList.tsx'
import { InfoSection } from '../components/info/InfoSection.tsx'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import * as infoTexts from '../texts/infoTexts.ts'
import type { ArchitecturePart, DefenseLayer, InfoGroup } from '../types/info.ts'

type ArchitectureBoxProps = {
  part: ArchitecturePart
}

// En ruta i arkitekturbilden, till exempel API
const ArchitectureBox = (props: ArchitectureBoxProps) => {
  return (
    <li className="architecture__box">
      <h3 className="architecture__name">{props.part.name}</h3>
      <p className="small-text">{props.part.tools}</p>
    </li>
  )
}

type InfoGroupBlockProps = {
  group: InfoGroup
}

// En grupp i Node-delen: en h3 och punkterna under
const InfoGroupBlock = (props: InfoGroupBlockProps) => {
  return (
    <div className="info-group">
      <h3 className="info-group__title">{props.group.title}</h3>
      <InfoList points={props.group.points} />
    </div>
  )
}

type LayerItemProps = {
  layer: DefenseLayer
}

// Ett lager i säkerhetsbilden, till exempel "Lager 3 · API"
const LayerItem = (props: LayerItemProps) => {
  return (
    <li className="layer-list__item">
      <strong className="layer-list__name">{props.layer.name}</strong>
      <p className="layer-list__text">{props.layer.text}</p>
    </li>
  )
}

// Sju delar under varandra och en länk till GitHub
export const AboutPage = () => {
  usePageTitle('Om projektet')

  return (
    <InfoArticle title="Om projektet" lead={infoTexts.aboutLead}>
      <InfoSection title="Vad appen gör" titleId="vad-appen-gor">
        <InfoList points={infoTexts.aboutFeatures} />
      </InfoSection>

      <InfoSection title="Arkitektur" titleId="arkitektur">
        <figure className="architecture">
          <ol className="architecture__boxes">
            {infoTexts.architectureParts.map((part) => (
              <ArchitectureBox key={part.name} part={part} />
            ))}
          </ol>
          <figcaption className="info-section__muted">{infoTexts.architectureText}</figcaption>
        </figure>
      </InfoSection>

      <InfoSection title="Backend med Node.js" titleId="backend-node">
        {infoTexts.nodeGroups.map((group) => (
          <InfoGroupBlock key={group.title} group={group} />
        ))}
      </InfoSection>

      <InfoSection title="Säkerhet" titleId="sakerhet">
        <p className="info-section__text">{infoTexts.defenseText}</p>
        {/* ol: lagren har en ordning, från webbläsaren in till databasen */}
        <ol className="layer-list">
          {infoTexts.defenseLayers.map((layer) => (
            <LayerItem key={layer.name} layer={layer} />
          ))}
        </ol>
        <h3 className="info-group__title">Tre principer</h3>
        <InfoList points={infoTexts.securityPrinciples} />
      </InfoSection>

      <InfoSection title="AI, tester och granskning" titleId="ai-tester">
        <InfoList points={infoTexts.aiPoints} />
      </InfoSection>

      <InfoSection title="Frontend med React" titleId="frontend-react">
        <InfoList points={infoTexts.reactPoints} />
      </InfoSection>

      <InfoSection title="Leverans – nästa steg" titleId="nasta-steg">
        <InfoList points={infoTexts.nextSteps} />
      </InfoSection>

      <ExternalLinkButton className="btn info-page__button" href={infoTexts.githubCodeLink} text="Se koden på GitHub" />
    </InfoArticle>
  )
}
