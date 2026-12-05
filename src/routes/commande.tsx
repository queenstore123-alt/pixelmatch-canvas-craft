import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useRef,useState,type FormEvent} from 'react';
import {Banknote,ShoppingBag} from 'lucide-react';
import {PageHeader} from '@/components/layout/PageHeader';
import {FormField,FormAlert} from '@/components/forms/AuthCard';
import {Button} from '@/components/ui/button';
import {Label} from '@/components/ui/label';
import {Textarea} from '@/components/ui/textarea';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import {useShopState} from '@/hooks/use-cart';
import {useAuth} from '@/hooks/use-auth';
import {useFormatters} from '@/hooks/use-price';
import {useI18n} from '@/i18n';
import {governorates} from '@/config/governorates';
import {quoteQuery,placeOrder,customerSchema,checkoutError,type Customer} from '@/services/checkout';
import {pageMeta} from '@/lib/seo';
import {EmptyState} from '@/components/common/EmptyState';
export const Route=createFileRoute('/commande')({head:()=>({meta:pageMeta('Commander — Queen Store','Commandez votre smartphone avec paiement à la livraison en Tunisie.')}),component:Checkout});
function Checkout(){
 const {t,locale}=useI18n(); const c=t.commerce.checkout; const {cart,clearCart}=useShopState(); const {user}=useAuth(); const {price,storage}=useFormatters(); const navigate=useNavigate();const qc=useQueryClient();
 const [values,setValues]=useState<Customer>({name:'',phone:'',email:user?.email??'',governorate:'',city:'',address:'',address_extra:'',notes:''});
 const [errors,setErrors]=useState<Partial<Record<keyof Customer,string>>>({}); const [error,setError]=useState<string|null>(null);const [busy,setBusy]=useState(false); const requestRef=useRef<{fingerprint:string;key:string}|null>(null);
 const quote=useQuery(quoteQuery(cart,values.governorate));
 const field = (id: keyof Customer, label: string, type = "text", maxLength = 120) => {
  return (
   <FormField
    id={id}
    label={label}
    type={type}
    value={values[id]}
    onChange={(e) => setValues((v) => ({ ...v, [id]: e.target.value }))}
    maxLength={maxLength}
    error={errors[id]}
    disabled={busy}
   />
  );
 };
 const submit=async(e:FormEvent)=>{e.preventDefault();setError(null);const check=customerSchema.safeParse(values);
 if(!check.success){const next:Partial<Record<keyof Customer,string>>={};for(const issue of check.error.issues){const k=issue.path[0] as keyof Customer; const code=k==='name'?'invalid_name':k==='phone'?'invalid_phone':k==='email'?'invalid_email':k==='governorate'?'invalid_governorate':k==='city'?'invalid_city':'invalid_address';next[k]=c.errors[code];}setErrors(next);return;}setErrors({});setBusy(true);
 try{const fingerprint=JSON.stringify({cart:cart.map(i=>[i.variantId,i.quantity]),customer:check.data});let request=requestRef.current;try{const saved=JSON.parse(sessionStorage.getItem('qs-checkout-request')??'null');if(saved&&saved.fingerprint===fingerprint&&typeof saved.key==='string')request=saved;}catch{/* Browser storage can be unavailable; keep the request key in memory. */}const key=request?.fingerprint===fingerprint?request.key:crypto.randomUUID();requestRef.current={fingerprint,key};try{sessionStorage.setItem('qs-checkout-request',JSON.stringify({fingerprint,key}));}catch{/* Continue with the in-memory idempotency key. */}const receipt=await placeOrder(cart,check.data,key);try{sessionStorage.setItem('qs-last-order',JSON.stringify(receipt));sessionStorage.removeItem('qs-checkout-request');}catch{/* The order is already saved; confirmation can still be reached. */}requestRef.current=null;clearCart();await qc.invalidateQueries({queryKey:['products']});await qc.invalidateQueries({queryKey:['my-orders']});await navigate({to:'/commande-confirmee'});
 }catch(e){const code=checkoutError(e) as keyof typeof c.errors;setError(c.errors[code]);void quote.refetch();}finally{setBusy(false);}}
 return <><PageHeader title={t.checkout.title} subtitle={t.checkout.subtitle}/><div className="container-page py-12">
 {!cart.length?<EmptyState icon={ShoppingBag} title={t.cart.emptyTitle} text={t.checkout.emptyCart} action={<Button asChild><Link to="/boutique">{t.nav.shop}</Link></Button>}/>:<form onSubmit={submit} className="grid gap-10 lg:grid-cols-[1fr_380px]" noValidate>
 <div className="space-y-8"><section className="space-y-4"><h2 className="text-2xl">{c.customer}</h2>{field('name',c.fullName)}<div className="grid gap-4 sm:grid-cols-2">{field('phone',c.phone,'tel',30)}{field('email',c.email,'email',255)}</div><p className="text-xs text-muted-foreground">{c.phoneHint}</p></section>
 <section className="space-y-4 border-t pt-6"><h2 className="text-2xl">{c.shipping}</h2><div><Label className="mb-2 block" htmlFor="governorate">{c.governorate}</Label><Select value={values.governorate} onValueChange={v=>setValues(s=>({...s,governorate:v}))} disabled={busy}><SelectTrigger id="governorate"><SelectValue placeholder={c.governoratePlaceholder}/></SelectTrigger><SelectContent>{governorates.map(g=><SelectItem key={g.fr} value={g.fr}>{locale==='ar'?g.ar:g.fr}</SelectItem>)}</SelectContent></Select>{errors.governorate&&<p className="text-xs text-destructive">{errors.governorate}</p>}</div>{field('city',c.city)}{field('address',c.address,'text',300)}{field('address_extra',c.addressExtra,'text',300)}<Label htmlFor="notes" className="block">{c.notes}</Label><Textarea id="notes" maxLength={1000} value={values.notes} onChange={e=>setValues(v=>({...v,notes:e.target.value}))}/></section>
 <section className="border-t pt-6"><h2 className="mb-4 text-2xl">{c.payment}</h2><p className="flex items-center gap-3 font-semibold"><Banknote className="text-accent"/>{c.cod}</p><p className="mt-2 text-sm text-muted-foreground">{c.codText}</p></section></div>
 <aside className="h-fit space-y-4 border-t pt-6 lg:sticky lg:top-28"><h2 className="text-2xl">{t.cart.summary}</h2>{quote.isPending?<p>{t.commerce.cart.checking}</p>:quote.isError?<FormAlert tone="error">{t.commerce.cart.loadError}</FormAlert>:quote.data&&<><ul className="divide-y">{quote.data.lines.map(l=><li key={l.variant_id} className="py-3 text-sm"><div className="flex justify-between gap-3"><span>{l.quantity} × {l.name}</span><strong>{price((l.unit_price??0)*l.quantity)}</strong></div><p className="text-xs text-muted-foreground">{[l.storage_gb?storage(l.storage_gb):null,l.color?t.colors[l.color as keyof typeof t.colors]??l.color:null].filter(Boolean).join(' · ')}</p>{!l.ok&&<p className="text-destructive">{t.commerce.cart.onlyLeft(l.stock)}</p>}</li>)}</ul><div className="flex justify-between text-sm"><span>{t.cart.subtotal}</span><strong>{price(quote.data.subtotal)}</strong></div><div className="flex justify-between text-sm"><span>{t.cart.delivery}</span><span>{quote.data.delivery_fee==null?t.commerce.cart.deliveryUnavailable:quote.data.delivery_fee===0?t.commerce.cart.free:price(quote.data.delivery_fee)}</span></div><div className="flex justify-between border-t pt-3 text-lg font-bold"><span>{t.cart.total}</span><span>{quote.data.total==null?'—':price(quote.data.total)}</span></div>{quote.data.days_max!=null&&<p className="text-xs text-muted-foreground">{t.commerce.cart.estimate(quote.data.days_min,quote.data.days_max)}</p>}{!quote.data.delivery_available&&<FormAlert tone="error">{c.deliveryNotConfigured}</FormAlert>}</>}
 {error&&<FormAlert tone="error">{error}</FormAlert>}<Button type="submit" size="lg" className="w-full" disabled={busy||!quote.data?.all_ok||!quote.data.delivery_available}>{busy?c.placing:c.placeOrder}</Button><Button asChild variant="link" className="w-full"><Link to="/panier">{t.cart.title}</Link></Button></aside></form>}</div></>;
}
