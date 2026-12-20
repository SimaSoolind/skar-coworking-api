// Delen Så funkar det och Vanliga frågor på startsidan
import { Link } from 'react-router'
import { SectionHeading } from './SectionHeading.tsx'

type HowStepProps = {
  number: number
  title: string
  text: string
  extraText?: string
}

// Ett steg i Så funkar det
const HowStep = (props: HowStepProps) => {
  return (
    <li className="how-step">
      <span className="how-step__number" aria-hidden="true">
        {props.number}
      </span>
      <h3 className="how-step__title">{props.title}</h3>
      <p className="how-step__text">{props.text}</p>
      {props.extraText && <p className="how-step__extra">{props.extraText}</p>}
    </li>
  )
}

type FaqItemProps = {
  question: string
  answer: string
}

// En fråga med sitt svar
const FaqItem = (props: FaqItemProps) => {
  return (
    <div className="faq__item">
      <dt className="faq__question">{props.question}</dt>
      <dd className="faq__answer">{props.answer}</dd>
    </div>
  )
}

// Tre steg, två frågor och knappen Boka ett rum
export const HomeHowTo = () => {
  return (
    <section className="container home-section" aria-labelledby="sa-funkar-det">
      <SectionHeading
        eyebrow="Så funkar det"
        title="Boka på tre steg"
        titleId="sa-funkar-det"
        text="Du behöver inte ringa eller mejla. Allt sker här på sidan."
      />
      <ol className="how-steps">
        <HowStep
          number={1}
          title="Välj dag och tid"
          text="Klicka på ”Boka ett rum”. Välj dag och mellan vilka tider."
        />
        <HowStep
          number={2}
          title="Välj ett rum"
          text="Du ser direkt vilka rum som är lediga. Bokade rum visas som ”Bokad”."
        />
        <HowStep
          number={3}
          title="Bekräfta"
          text="Logga in eller skapa ett konto och klicka på ”Bekräfta”."
          extraText="Bokningen syns sedan under ”Mina bokningar”."
        />
      </ol>
      <div className="faq">
        <h3 className="faq__title">Vanliga frågor</h3>
        <dl className="faq__list">
          <FaqItem question="Kan jag avboka?" answer="Ja. Du kan avboka dina egna bokningar under ”Mina bokningar”." />
          <FaqItem
            question="Behöver jag ett konto?"
            answer="Ja, för att boka. Då kan ingen annan ändra eller ta bort din bokning."
          />
        </dl>
      </div>
      <Link className="btn btn--lg home-section__button" to="/book">
        Boka ett rum
      </Link>
    </section>
  )
}
