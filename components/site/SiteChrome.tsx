import type {NativeRouteProps} from '../native/registry'
import {Header} from '../Layout'
import {AccountArea} from '../AccountArea'
import {uiStringsFor} from '@/lib/ui-strings'
type Props=Pick<NativeRouteProps,'route'|'config'>
export function SiteHeader({config,route}:Props){
 const u=uiStringsFor(config.language)
 return <><a href="#main" className="jump">{u.skip}</a><Header menuLabel={u.menu} brand={<a href="/" className="ss-brand">{config.brandLogo&&<img src={config.brandLogo} width={40} height={40} alt=""/>}{config.brandName}</a>} links={config.nav.map(l=><a key={l.href} href={l.href} aria-current={route.path===l.href?'page':undefined}>{l.label}</a>)} actions={<AccountArea/>}/></>
}
export function SiteFooter({config}:Props){return <footer className="bottom"><div className="ss-lines"><div className="sitemap">{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a href={l.href} key={l.href}>{l.label}</a>)}</div>)}</div><p>{config.footerNote}</p></div></footer>}
