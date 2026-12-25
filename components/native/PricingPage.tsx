import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import type {NativeRouteProps} from './registry'
import {Section,Faq} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Copy,rich} from './Copy'
import Message from './Message'
export function PricingPage(p:NativeRouteProps){const {content:c,config}=p,u=uiStringsFor(config.language)
return <><SiteHeader {...p}/><main id="main" className="pricing"><Section level={1} title={c.h1}><p>{rich(c.heroText)}</p></Section><article className="reading">{c.sections.map(s=><Copy key={s.id} s={s}/>)}<Faq items={c.faq||[]}/><a className="ss-primary" href="/">{c.ctas[0].label}</a></article></main><SiteFooter {...p}/></>}
