import {createFileRoute} from '@tanstack/react-router';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useState,type FormEvent} from 'react';
import {toast} from 'sonner';
import {z} from 'zod';
import {supabase} from '@/integrations/supabase/client';
import {Button} from '@/components/ui/button';
import {FormField} from '@/components/forms/AuthCard';
import {Checkbox} from '@/components/ui/checkbox';
import {useI18n} from '@/i18n';
import {pageMeta} from '@/lib/seo';
export const Route=createFileRoute('/_authenticated/_admin/admin-marques')({head:()=>({meta:pageMeta('Gestion des marques — Queen Store','Gérez les marques de la boutique Queen Store.')}),component:Brands});
const schema=z.object({name:z.string().trim().min(1).max(100),slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100)});
function Brands(){const {t}=useI18n();const c=t.commerce.admin;const qc=useQueryClient();const [name,setName]=useState('');const [slug,setSlug]=useState('');const [busy,setBusy]=useState(false);const q=useQuery({queryKey:['admin-brands'],queryFn:async()=>{const {data,error}=await supabase.from('brands').select('*').order('sort_order');if(error)throw error;return data;}});
const refresh=async()=>{await qc.invalidateQueries({queryKey:['admin-brands']});await qc.invalidateQueries({queryKey:['brands']});};
const add=async(e:FormEvent)=>{e.preventDefault();const v=schema.safeParse({name,slug});if(!v.success){toast.error(c.saveError);return;}setBusy(true);const {error}=await supabase.from('brands').insert({...v.data,sort_order:(q.data?.length??0)+1});if(error)toast.error(c.saveError);else{toast.success(c.saved);setName('');setSlug('');await refresh();}setBusy(false);};
return <div className="container-page py-8"><h1 className="mb-8 text-4xl">{c.brands.title}</h1><form onSubmit={add} className="mb-8 grid gap-4 sm:grid-cols-[1fr_1fr_auto] items-end"><FormField id="brand-name" label={c.brands.name} value={name} onChange={e=>{setName(e.target.value);if(!slug)setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g,'-'));}} maxLength={100}/><FormField id="brand-slug" label={c.brands.slug} value={slug} onChange={e=>setSlug(e.target.value)} maxLength={100}/><Button disabled={busy} type="submit">{c.brands.add}</Button></form><ul className="divide-y">{q.data?.map(b=><li key={b.id} className="flex justify-between items-center gap-4 py-4"><div><strong>{b.name}</strong><p className="text-xs text-muted-foreground">{b.slug}</p></div><label className="flex items-center gap-2 text-sm"><Checkbox checked={b.is_active} onCheckedChange={async checked=>{const {error}=await supabase.from('brands').update({is_active:checked===true}).eq('id',b.id);if(error)toast.error(c.saveError);else await refresh();}}/>{c.brands.active}</label></li>)}</ul>{q.isError&&<p className="text-destructive">{t.account.loadError}</p>}</div>;}
