// Startsidan
import { Link } from 'react-router'
import { BentoImage } from '../components/home/BentoImage.tsx'
import { ErrorMessage } from '../components/shared/ErrorMessage.tsx'
import { HomeCallToAction } from '../components/home/HomeCallToAction.tsx'
import { HomeHero } from '../components/home/HomeHero.tsx'
import { HomeHowTo } from '../components/home/HomeHowTo.tsx'
import { Marquee } from '../components/home/Marquee.tsx'
import { RoomGroup } from '../components/rooms/RoomGroup.tsx'
import { RoomTypeSummary } from '../components/home/RoomTypeSummary.tsx'
import { SectionHeading } from '../components/home/SectionHeading.tsx'
import { StatItem } from '../components/home/StatItem.tsx'
import { usePageTitle } from '../hooks/shared/usePageTitle.ts'
import { useRoomNumbers } from '../hooks/home/useRoomNumbers.ts'

// Startsidan: om Skär, hur man bokar och rummen (getRooms i src/controllers/room-controller.ts)
export const HomePage = () => {
  usePageTitle('Start')
  const roomNumbers = useRoomNumbers()

  return (
    <main id="main">
      <HomeHero heroText={roomNumbers.heroText} />

      <Marquee roomCount={roomNumbers.roomCount} />

      <section className="container home-section" aria-labelledby="platsen">
        <SectionHeading
          eyebrow="Platsen"
          title="Ett rum att växa i"
          titleId="platsen"
          text="Gröna väggar, många växter och utsikt över skärgården."
        />
        <div className="bento">
          <BentoImage
            area="big"
            imagePath="/rooms/7.jpg"
            imageText="Långt konferensbord vid stora fönster med utsikt över skärgården"
            caption="Ön – utsikt över skärgården"
          />
          <BentoImage
            area="small"
            imagePath="/rooms/5.jpg"
            imageText="Skrivbord med rosa stol mellan stora gröna växter"
            caption="Växterna – luft och lugn"
          />
          <div className="bento__box bento__box--accent bento__book">
            <div>
              <h3 className="bento__title">Ledigt i dag?</h3>
              <p className="bento__text">Välj datum, tid och rum – du ser direkt vad som går att boka.</p>
            </div>
            <Link className="btn btn--lg" to="/book">
              Boka ett rum
            </Link>
          </div>
          <div className="bento__box bento__types">
            <p className="eyebrow">Två rumstyper</p>
            <div className="room-types">
              <RoomTypeSummary
                title="Konferensrum"
                summary={roomNumbers.conferenceSummary}
                text="Skärm, whiteboard och dörr som stängs. För möten, workshops och kundbesök."
              />
              <RoomTypeSummary
                title="Arbetsplatser"
                summary={roomNumbers.workspaceSummary}
                text="Ett eget skrivbord för dagen. Tyst och ljust."
              />
            </div>
          </div>
          <BentoImage
            area="wide"
            imagePath="/rooms/4.jpg"
            imageText="Skrivbord vid fönstret och en bäck som rinner över golvet mellan stenar"
            caption="Bäcken genom golvet"
          />
          <div className="bento__box bento__stats">
            <p className="eyebrow" id="i-siffror" tabIndex={-1}>
              I siffror
            </p>
            <h3 className="bento__stats-title">Byggt för att aldrig krocka</h3>
            {roomNumbers.isLoading && <p className="text-muted">Laddar siffrorna …</p>}
            <ErrorMessage text={roomNumbers.errorMessage} />
            {roomNumbers.hasNumbers && (
              <ul className="stats stats--three">
                <StatItem value={roomNumbers.roomCount} label="rum att boka" />
                <StatItem value={roomNumbers.typeCount} label="rumstyper – konferens och arbetsplats" />
                <StatItem
                  value={roomNumbers.doubleBookingCount}
                  label="dubbelbokningar – servern kontrollerar varje bokning."
                />
              </ul>
            )}
          </div>
        </div>
      </section>

      <HomeHowTo />

      <section className="container home-section" aria-labelledby="rummen">
        <SectionHeading eyebrow="Rummen" title="Välj ditt rum" titleId="rummen" text={roomNumbers.roomsIntroText} />
        {roomNumbers.hasNumbers && (
          <div className="room-groups">
            <RoomGroup
              title="Konferensrum"
              countText={roomNumbers.conferenceCountText}
              rooms={roomNumbers.conferenceRooms}
            />
            <RoomGroup
              title="Arbetsplatser"
              countText={roomNumbers.workspaceCountText}
              rooms={roomNumbers.workspaces}
            />
          </div>
        )}
      </section>

      <HomeCallToAction />
    </main>
  )
}
