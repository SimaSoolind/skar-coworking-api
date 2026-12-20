// Rumsbilden i Alla bokningar. Bara för ögat
import { getRoomImagePath } from '../../texts/roomTexts.ts'

type RoomImageProps = {
  roomId: number
  className: string
}

// Bilden har alt="" eftersom rummets namn står bredvid
export const RoomImage = (props: RoomImageProps) => {
  const imagePath = getRoomImagePath(props.roomId)
  return <img className={props.className} src={imagePath} alt="" />
}
