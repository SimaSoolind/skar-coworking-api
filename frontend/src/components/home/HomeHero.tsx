// Delen överst på startsidan: video, rubrik och knappar
import { useRef } from 'react'
import { Link } from 'react-router'
import { useHeroVideo } from '../../hooks/home/useHeroVideo.ts'

// Videon bakom rubriken. Bara för ögat (aria-hidden).
// muted och playsInline behövs för att mobilen ska spela videon av sig själv
const HeroVideo = () => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const heroVideo = useHeroVideo(videoRef)

  return (
    <>
      <video
        ref={videoRef}
        className="hero__image"
        src="/images/start.mp4"
        poster="/images/start.jpg"
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      />
      <button
        className="icon-button hero__video-toggle"
        type="button"
        aria-label={heroVideo.buttonLabel}
        aria-pressed={heroVideo.isPaused}
        onClick={heroVideo.togglePause}
      >
        <img src={heroVideo.iconPath} alt="" width="20" height="20" />
      </button>
    </>
  )
}

type HomeHeroProps = {
  heroText: string
}

// Video, rubrik och två knappar
export const HomeHero = (props: HomeHeroProps) => {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <HeroVideo />
      <div className="container hero__content">
        <p className="eyebrow">Coworking i skärgårdsgrönt</p>
        <h1 id="hero-title" className="hero-stack">
          <span className="hero-stack__line hero-stack__line--accent">Skär</span>
          <span className="hero-stack__line hero-stack__line--lg">Coworking</span>
        </h1>
        <p className="hero__lead">{props.heroText}</p>
        <div className="hero__buttons">
          <Link className="btn btn--lg" to="/book">
            Boka ett rum
          </Link>
          <Link className="btn btn--secondary btn--lg" to="/rooms">
            Se rummen
          </Link>
        </div>
      </div>
    </section>
  )
}
