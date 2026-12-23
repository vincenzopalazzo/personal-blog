import type { SiteConfig } from '$lib/types/site'

const normalizeDomain = (value: string): string =>
  value.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '')

export const site: SiteConfig = {
  protocol: 'https://',
  domain: normalizeDomain(import.meta.env.URARA_SITE_DOMAIN ?? 'blog.hedwig.sh'),
  title: 'Hedwig Blog',
  subtitle: 'An opinionated blog with experiment description heavily powered by open source',
  lang: 'en-US',
  description: 'Powered by SvelteKit/Urara',
  author: {
    name: 'Vincenzo Palazzo',
    avatar: 'https://avatars.githubusercontent.com/u/17150045?v=4',
    status: '🦍',
    bio: 'It is not important who you are, but what you do that define yourself!'
  },
  themeColor: '#3D4451'
}
