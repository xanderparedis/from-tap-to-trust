import { currentUser } from "../../../../../../lib/data/current-user";
import { db } from "../../../../../../lib/data/database";
import { personalStorageAvailable } from "../../../../../../lib/data/availability";
export async function GET(_request:Request,{params}:{params:Promise<{id:string;stage:string}>}) {
  if(!personalStorageAvailable()) return new Response(null,{status:503,headers:{"Cache-Control":"private, no-store"}});
  const user=await currentUser();
  if(!user) return new Response(null,{status:401});
  const {id,stage}=await params;
  const photo=db().prepare("SELECT mime,image FROM photos WHERE test_id=? AND stage=? AND user_id=?").get(id,stage,user.id);
  if(!photo) return new Response(null,{status:404});
  return new Response(photo.image as Uint8Array<ArrayBuffer>,{headers:{"Content-Type":String(photo.mime),"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
