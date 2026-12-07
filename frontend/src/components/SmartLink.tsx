import type { AnchorHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'

/** Internal paths ("/shop") navigate client-side; anything else (tel:, https:, #hash) stays a plain anchor. */
export function SmartLink({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  if (href.startsWith('/')) return <Link to={href} {...rest} />
  return <a href={href} {...rest} />
}
