import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {CheckCircle2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {useI18n} from '@/i18n';
import {useFormatters} from '@/hooks/use-price';
import {useAuth} from '@/hooks/use-auth';
import {pageMeta} from '@/lib/seo';
import type {Receipt} from '@/services/checkout';
export const Route=createFileRoute('/commande-confirmee')({head:()=>({meta:pageMeta('Commande reçue — Queen Store','Votre commande Queen Store a été enregistrée.',[{name:'robots',content:'noindex'}])}),component:Confirmation});
function Confirmation(){const {t}=useI18n();const c=t.commerce.confirmation;const {price}=useFormatters();const {user}=useAuth();const [receipt,setReceipt]=useState<Receipt|null>(null);useEffect(()=>{try{const r=JSON.parse(sessionStorage.getItem('qs-last-order')??'null');if(r&&typeof r.order_number==='string'&&typeof r.total==='number')setReceipt(r);}catch { /* Ignore invalid saved receipt data. */ }},[]);
return <section className="container-page min-h-[65vh] py-16 text-center"><CheckCircle2 className="mx-auto mb-6 h-12 w-12 text-accent"/><h1 className="text-4xl">{receipt?c.title:c.missingTitle}</h1><p className="mx-auto mt-3 max-w-lg text-muted-foreground">{receipt?c.text:c.missingText}</p>{receipt&&<div className="mx-auto my-8 max-w-md space-y-4 border-y py-6"><p className="text-sm">{c.orderNumber}</p><p className="text-xl font-bold" dir="ltr">{receipt.order_number}</p><p>{c.total}</p><p className="text-3xl font-bold">{price(receipt.total)}</p><p className="text-sm">{t.commerce.checkout.cod}</p></div>}<div className="mt-8 flex flex-wrap justify-center gap-3"><Button asChild><Link to="/boutique">{c.continue}</Link></Button>{user&&<Button variant="outline" asChild><Link to="/compte">{c.viewOrders}</Link></Button>}</div></section>;
}
