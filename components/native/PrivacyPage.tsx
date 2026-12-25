import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import type {NativeRouteProps} from './registry'
import {Section,Faq} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Copy,rich} from './Copy'
import Message from './Message'
export function PrivacyPage(p:NativeRouteProps){const {content:c,config}=p,u=uiStringsFor(config.language)
return <><SiteHeader {...p}/><main id="main" className="privacy"><Section level={1} title={c.h1}><p>{rich(c.heroText)}</p></Section><article className="reading"><nav><ul>{c.sections.map(s=><li key={s.id}><a href={"#"+s.id}>{s.title}</a></li>)}</ul></nav>{c.sections.map(s=><Copy key={s.id} s={s}/>)}<a className="ss-primary" href="/">{u.choose}</a></article></main><SiteFooter {...p}/></>}
