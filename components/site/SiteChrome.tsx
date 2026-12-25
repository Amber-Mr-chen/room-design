"use client"
import {usePathname} from "next/navigation"
import type {NativeRouteProps} from '../native/registry'
import {Header} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
type Props=Pick<NativeRouteProps,'config'> & {currentPath?:string}
export function SiteHeader({config,currentPath}:Props){
 const pathname=usePathname()
 const path=currentPath??pathname
 const u=uiStringsFor(config.language)
 return <><a href="#main" className="jump">{u.skip}</a><Header menuLabel={u.menu} brand={<a href="/" className="ss-brand">{config.brandLogo&&<img src={config.brandLogo} width={40} height={40} alt=""/>}{config.brandName}</a>} links={config.nav.map(l=><a key={l.href} href={l.href} aria-current={path?.replace(/\/$/,"")===l.href.replace(/\/$/,"")?'page':undefined}>{l.label}</a>)}/></>
}
export function SiteFooter({config}:Props){return <footer className="bottom"><div className="ss-lines"><div className="sitemap">{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a href={l.href} key={l.href}>{l.label}</a>)}</div>)}</div><p>{config.footerNote}</p></div></footer>}
