import { useEffect } from 'react'

interface PageMetaOptions {
  title: string
  description: string
  keywords?: string
}

function upsertMeta(name: string, content: string) {
  let node = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!node) {
    node = document.createElement('meta')
    node.setAttribute('name', name)
    document.head.appendChild(node)
  }
  node.setAttribute('content', content)
}

export function usePageMeta({ title, description, keywords }: PageMetaOptions) {
  useEffect(() => {
    document.title = `${title} | Aethos_io`
    upsertMeta('description', description)
    upsertMeta(
      'keywords',
      keywords ??
        'AI agents simulation, multi-agent systems, AI collaboration, autonomous agents, generative agents',
    )
  }, [description, keywords, title])
}
