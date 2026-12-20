// Delen Din plats väntar längst ner på startsidan
import { Link } from 'react-router'

// Rubriken Din plats väntar och två knappar
export const HomeCallToAction = () => {
  return (
    <section className="container home-cta" aria-labelledby="din-plats">
      <h2 id="din-plats" className="hero-stack home-cta__title">
        <span className="hero-stack__line hero-stack__line--lg">Din plats</span>
        <span className="hero-stack__line hero-stack__line--lg home-cta__accent">väntar.</span>
      </h2>
      <div className="hero__buttons">
        <Link className="btn btn--lg" to="/book">
          Boka ett rum
        </Link>
        <Link className="btn btn--secondary btn--lg hide-on-mobile" to="/register">
          Skapa konto
        </Link>
      </div>
    </section>
  )
}
