import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { governorates, normalizeTunisianPhone } from '@/config/governorates';
import type { CartItem } from '@/types/cart';

export const customerSchema = z.object({
 name:z.string().trim().min(2).max(120), phone:z.string().refine(v=>normalizeTunisianPhone(v)!==null),
 email:z.string().trim().max(255).refine(v=>!v || z.string().email().safeParse(v).success),
 governorate:z.string().refine(v=>governorates.some(g=>g.fr===v)), city:z.string().trim().min(2).max(120),
 address:z.string().trim().min(5).max(300),address_extra:z.string().trim().max(300),notes:z.string().trim().max(1000)
});
export type Customer = z.infer<typeof customerSchema>;
export interface QuoteLine { variant_id:string; product_id:string; name:string; slug:string; sku:string|null; storage_gb:number|null; color:string|null; quantity:number; unit_price:number|null; stock:number; available:boolean; ok:boolean; }
export interface Quote { lines:QuoteLine[]; subtotal:number; all_ok:boolean; delivery_available:boolean; delivery_fee:number|null; free_delivery_threshold:number|null; days_min:number|null; days_max:number|null; total:number|null; }
export interface Receipt { order_number:string; total:number; subtotal:number; delivery_fee:number; days_min?:number|null; days_max?:number|null; duplicate:boolean; }
const itemsSchema=z.array(z.object({variant_id:z.string().uuid(),quantity:z.number().int().min(1).max(10)})).min(1).max(30);
export const cartRequest=(cart:CartItem[])=>cart.map(i=>({variant_id:i.variantId ?? '',quantity:i.quantity}));
export const quoteQuery=(cart:CartItem[],governorate='')=>queryOptions({
 queryKey:['cart-quote',cartRequest(cart),governorate],enabled:cart.length>0,staleTime:0,retry:1,
 queryFn:async():Promise<Quote>=>{
   const items=itemsSchema.parse(cartRequest(cart));
   const {data,error}=await supabase.rpc('quote_order',{_items:items,_governorate:governorate});
   if(error) throw error; return data as unknown as Quote;
 }
});
export async function placeOrder(cart:CartItem[],customer:Customer,key:string):Promise<Receipt>{
 const parsed=customerSchema.parse(customer); const items=itemsSchema.parse(cartRequest(cart)); z.string().uuid().parse(key);
 const {data,error}=await supabase.rpc('place_order',{_items:items,_customer:parsed,_idempotency_key:key});
 if(error) throw error; return data as unknown as Receipt;
}
export const checkoutError=(error:unknown)=>{
 const message=error && typeof error==='object' && 'message' in error ? String(error.message) : '';
 return ['invalid_name','invalid_phone','invalid_email','invalid_governorate','invalid_city','invalid_address','stock_unavailable','delivery_unavailable','rate_limited'].find(c=>message.includes(c)) ?? 'generic';
};
