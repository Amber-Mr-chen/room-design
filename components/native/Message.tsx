'use client'
import {useState} from 'react'
import type {uiStringsFor} from '@/lib/ui-strings'
export default function Message({u}:{u:ReturnType<typeof uiStringsFor>}){
 const [status,set]=useState('')
 return <form data-shipsite-contact="" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;set(u.pending);try{const r=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),path:location.pathname})});if(!r.ok||!(await r.json()).ok)throw Error();set(u.sent);form.reset()}catch{set(u.failed)}}}>
 <label>{u.reply}<input type="email" name="email" required maxLength={254}/></label><label>{u.message}<textarea name="message" rows={5} required maxLength={5000}/></label><button className="ss-primary" disabled={status===u.pending}>{status===u.pending?status:u.send}</button><p data-shipsite-status="" role="status" aria-live="polite">{status}</p></form>
}
