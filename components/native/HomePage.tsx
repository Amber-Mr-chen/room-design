import {rich} from "./Copy"
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import type {NativeRouteProps} from './registry'
import {Section,Faq} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import Editor from './Editor'
export function HomePage(p:NativeRouteProps){const {content:c,config}=p,u=uiStringsFor(config.language)
return <><SiteHeader {...p}/><main id="main"><div className="ss-lines room"><h1>{c.h1}</h1><Editor u={u}/></div><article className="reading"><p>{c.heroText}</p>{c.sections.map(s=><Section id={s.id} key={s.id} title={s.title} lead={s.body}>{s.items?.map(i=><div key={i.title}><h3>{i.title}</h3><p>{rich(i.body)}</p></div>)}</Section>)}{c.faq?.length?<Faq items={c.faq}/>:null}<a className="ss-primary" href="#tool">{u.choose}</a></article></main><SiteFooter {...p}/></>}
