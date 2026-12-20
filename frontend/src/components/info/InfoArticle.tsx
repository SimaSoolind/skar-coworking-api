// Ramen för en info-sida: rubrik, ingress och delarna
import type { ReactNode } from 'react'

type InfoArticleProps = {
  title: string
  lead: string
  children: ReactNode
}

// Visar sidans h1 och ingress överst, sedan sidans delar i en smal spalt
export const InfoArticle = (props: InfoArticleProps) => {
  return (
    <main id="main" className="info-page" data-context="app">
      <article className="info-article">
        <div className="page-heading info-article__heading">
          <h1>{props.title}</h1>
          <p className="page-heading__text info-article__lead">{props.lead}</p>
        </div>
        {props.children}
      </article>
    </main>
  )
}
