// En bild på startsidan med en kort text

type BentoImageProps = {
  imagePath: string
  imageText: string
  caption: string
  area: string
}

// area väljer rutans plats i rutnätet, till exempel "big"
export const BentoImage = (props: BentoImageProps) => {
  const className = 'bento__image bento__' + props.area

  return (
    <figure className={className}>
      <img src={props.imagePath} alt={props.imageText} />
      <figcaption className="bento__caption">{props.caption}</figcaption>
    </figure>
  )
}
