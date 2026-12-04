import {createFileRoute} from '@tanstack/react-router';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useState} from 'react';
import {Plus,Pencil} from 'lucide-react';
import {supabase} from '@/integrations/supabase/client';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {useI18n} from '@/i18n';
import {useFormatters} from '@/hooks/use-price';
import {pageMeta} from '@/lib/seo';
import {ProductEditor} from '@/components/admin/ProductEditor';
export const Route=createFileRoute('/_authenticated/_admin/admin-produits')({head:()=>({meta:pageMeta('Gestion des produits — Queen Store','Gérez produits, variantes et photos Queen Store.')}),component:Products});
function Products(){const {t}=useI18n();const c=t.commerce.admin.products;const {price}=useFormatters();const qc=useQueryClient();const [edit,setEdit]=useState<string|null|false>(false);const [search,setSearch]=useState('');const q=useQuery({queryKey:['admin-products'],queryFn:async()=>{const {data,error}=await supabase.from('products').select('id,name,slug,price,status,variants:product_variants(stock)').order('created_at',{ascending:false});if(error)throw error;return data;}});
if(edit!==false)return <ProductEditor id={edit} onClose={()=>{setEdit(false);void qc.invalidateQueries({queryKey:['admin-products']});}}/>;
return <div className="container-page py-8"><div className="flex flex-wrap items-center justify-between gap-4 mb-6"><h1 className="text-4xl">{c.title}</h1><Button onClick={()=>setEdit(null)}><Plus/>{c.new}</Button></div><Input aria-label={c.search} placeholder={c.search} value={search} onChange={e=>setSearch(e.target.value)} className="mb-6 max-w-lg"/>{q.isPending?<p>{t.account.loading}</p>:q.isError?<p>{t.account.loadError}</p>:!q.data?.length?<p>{c.empty}</p>:<ul className="divide-y">{q.data.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())).map(p=><li key={p.id} className="flex flex-wrap justify-between gap-4 items-center py-4"><div className="min-w-0 flex-1"><p className="font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{p.slug}</p></div><span className="text-sm">{c.status[p.status]}</span><strong>{price(p.price)}</strong><span className="text-sm">{c.stock}: {p.variants.reduce((n,v)=>n+v.stock,0)}</span><Button size="icon" variant="outline" onClick={()=>setEdit(p.id)} aria-label={t.commerce.admin.edit}><Pencil/></Button></li>)}</ul>}</div>;}
