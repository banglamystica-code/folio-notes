import {db} from '@/db';
import {workspaces} from '@/db/schema';
import {eq} from 'drizzle-orm';
import {cookies} from 'next/headers';
import {seed} from '../../notes';
export async function GET(){
 const jar=await cookies(); const key=jar.get('folio')?.value;
 if(key){const [row]=await db.select().from(workspaces).where(eq(workspaces.id,key));if(row)return Response.json(row.data)}
 const id=crypto.randomUUID(),data=seed();await db.insert(workspaces).values({id,data});jar.set('folio',id,{httpOnly:true,sameSite:'lax',path:'/',maxAge:31536000});return Response.json(data)
}
export async function PUT(req:Request){const id=(await cookies()).get('folio')?.value;if(!id)return new Response(null,{status:401});const data=await req.json();if(!Array.isArray(data?.notes)||!Array.isArray(data?.folders))return new Response(null,{status:400});const result=await db.update(workspaces).set({data}).where(eq(workspaces.id,id));return new Response(null,{status:result.rowCount?204:404})}