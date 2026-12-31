import { metadata, viewport } from 'next-sanity/studio'
import { Studio } from './studio'

export { metadata, viewport }

export default function StudioRoute() {
  return <Studio />
}
