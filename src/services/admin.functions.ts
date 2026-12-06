import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
const text=z.string().trim().max(1000).nullable();
export const productEditorSchema=z.object({
 id:z.string().uuid().nullable(),name:z.string().trim().min(1).max(160),slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(160),
 brand_id:z.string().uuid(),category_id:z.string().uuid(),condition:z.enum(['like_new','excellent','good','fair']),status:z.enum(['draft','published','archived']),
 price:z.number().finite().min(0).max(999999),compare_at_price:z.number().finite().min(0).max(999999).nullable(),
 description_fr:z.string().max(10000).nullable(),description_ar:z.string().max(10000).nullable(),
 cosmetic_condition_fr:text,cosmetic_condition_ar:text,accessories_fr:text,accessories_ar:text,warranty_fr:text,warranty_ar:text,
 battery_health:z.number().int().min(1).max(100).nullable(),specs:z.array(z.object({label:z.string().min(1).max(100),value:z.string().min(1).max(500)})).max(50),
 is_featured:z.boolean(),is_best_seller:z.boolean(),is_new_arrival:z.boolean(),is_on_offer:z.boolean()
}).refine(v=>v.compare_at_price===null||v.compare_at_price>v.price);
export const saveProduct=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:z.infer<typeof productEditorSchema>)=>productEditorSchema.parse(input)).handler(async({data,context})=>{
 const {data:admin}=await context.supabase.rpc('is_admin');if(!admin)throw new Error('Forbidden');
 const {id,...fields}=data;
 if(id&&data.status==='published'){const {data:variants}=await context.supabase.from('product_variants').select('id').eq('product_id',id).eq('is_active',true);if(!variants?.length)throw new Error('variant_required');}
 if(!id&&data.status==='published')throw new Error('variant_required');
 const row={...fields,published_at:data.status==='published'?new Date().toISOString():null};
 const result=id?await context.supabase.from('products').update(row).eq('id',id).select('id').single():await context.supabase.from('products').insert(row).select('id').single();
 if(result.error)throw new Error('save_failed');return result.data;
});
export const variantSchema=z.object({id:z.string().uuid().nullable(),product_id:z.string().uuid(),storage_gb:z.number().refine(v=>[64,128,256,512,1024].includes(v)).nullable(),color:z.enum(['black','white','silver','gold','blue','green','purple','red','pink','titanium']).nullable(),price:z.number().finite().min(0).max(999999).nullable(),sku:z.string().trim().max(100).nullable(),is_active:z.boolean()});
export const saveVariant=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:z.infer<typeof variantSchema>)=>variantSchema.parse(input)).handler(async({data,context})=>{const {data:admin}=await context.supabase.rpc('is_admin');if(!admin)throw new Error('Forbidden');const {id,...fields}=data;const r=id?await context.supabase.from('product_variants').update(fields).eq('id',id).eq('product_id',data.product_id):await context.supabase.from('product_variants').insert(fields);if(r.error)throw new Error('save_failed');return {ok:true};});
export const changeStock=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:{variant_id:string;quantity:number;reason?:string})=>z.object({variant_id:z.string().uuid(),quantity:z.number().int().min(-10000).max(10000).refine(v=>v!==0),reason:z.string().trim().max(250).optional()}).parse(input)).handler(async({data,context})=>{const {data:admin}=await context.supabase.rpc('is_admin');if(!admin)throw new Error('Forbidden');const {data:result,error}=await (context.supabase.rpc as unknown as (fn:string,args:Record<string,unknown>)=>Promise<{data:unknown;error:Error|null}>)('admin_adjust_inventory',{_variant_id:data.variant_id,_quantity:data.quantity,_reason:data.reason??null});if(error||!result)throw new Error('stock_failed');return result;});
