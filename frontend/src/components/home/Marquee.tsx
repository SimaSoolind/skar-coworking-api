// Den rullande texten. Den kan pausas, och står still vid minskad rörelse
import { useMarquee } from '../../hooks/home/useMarquee.ts'

type MarqueeGroupProps = {
  items: string[]
  isCopy: boolean
}

// En rad ord. Kopian döljs för skärmläsaren, så att orden bara läses en gång
const MarqueeGroup = (props: MarqueeGroupProps) => {
  return (
    <ul className="marquee__group" aria-hidden={props.isCopy}>
      {props.items.map((item) => (
        <li key={item} className="marquee__item">
          {item}
        </li>
      ))}
    </ul>
  )
}

type MarqueeProps = {
  roomCount: number
}

// Visar orden två gånger efter varandra så att raden aldrig tar slut
export const Marquee = (props: MarqueeProps) => {
  const marquee = useMarquee(props.roomCount)

  return (
    <section className="marquee" aria-label="Fördelar" data-paused={marquee.isPaused}>
      <div className="marquee__viewport">
        <div className="marquee__track">
          <MarqueeGroup items={marquee.items} isCopy={false} />
          <MarqueeGroup items={marquee.items} isCopy={true} />
        </div>
      </div>
      <button
        className="icon-button marquee__toggle"
        type="button"
        aria-label="Pausa rullande text"
        aria-pressed={marquee.isPaused}
        onClick={marquee.togglePause}
      >
        <img src={marquee.iconPath} alt="" width="20" height="20" />
      </button>
    </section>
  )
}
