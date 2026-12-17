import BgVideo from './BgVideo'
import SplitText from './SplitText'

export default function PageHero({ title, image, video, panel }) {
  return (
    <section className="page-hero">
      <div className="page-hero-media">
        <BgVideo video={video} poster={image} light />
        <SplitText as="h1" text={title} className="h-xl auto" delay={500} />
        {panel && (
          <div className="page-hero-panel reveal" data-from="left" style={{ '--d': '900ms' }}>
            {panel}
          </div>
        )}
      </div>
    </section>
  )
}
