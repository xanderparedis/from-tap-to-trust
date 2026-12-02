import { currentUser } from "../../../lib/data/current-user";
import { profileFor, saveProfile, testsFor, saveTest, deleteTest } from "../../../lib/data/database";
import { chlorineInput } from "../../../lib/data/test-validation";
import { getLeadResult, leadQuestions, type LeadAnswers } from "../../testresultaten/lead-questions";
import { personalStorageAvailable } from "../../../lib/data/availability";

const headers = {"Cache-Control":"private, no-store"};
export async function GET() {
  if(!personalStorageAvailable()) return Response.json({error:"Saving personal data is not available on this version yet."},{status:503,headers});
  const user = await currentUser();
  if(!user) return Response.json({error:"Sign in to access your personal data."},{status:401,headers});
  return Response.json({profile:profileFor(user.id),tests:testsFor(user.id)},{headers});
}
export async function POST(request: Request) {
  if(!personalStorageAvailable()) return Response.json({error:"Saving personal data is not available on this version yet."},{status:503,headers});
  if(request.headers.get("origin") !== new URL(request.url).origin) return Response.json({error:"Invalid request origin."},{status:403});
  const user = await currentUser();
  if(!user) return Response.json({error:"Sign in before saving."},{status:401,headers});
  if(Number(request.headers.get("content-length"))>12000000) return Response.json({error:"Upload too large."},{status:413});
  try {
    const form = await request.formData();
    const action = String(form.get("action"));
    const raw = String(form.get("data") ?? "{}");
    if(raw.length>16000) throw new Error("Too much form data.");
    const data = JSON.parse(raw);
    if(action==="profile") {
      const {name,address,postcode,city,housing} = data;
      if(![name,address,postcode,city].every(v=>typeof v==="string" && v.trim().length>0 && v.length<=200) || !["tenant","owner","other"].includes(housing)) throw new Error("Complete your name, address, postcode, city and housing situation.");
      saveProfile(user.id,{name:name.trim(),address:address.trim(),postcode:postcode.trim(),city:city.trim(),housing});
      return Response.json({ok:true},{headers});
    }
    if(action==="delete") {
      if(typeof data.id!=="string") throw new Error("Invalid test.");
      deleteTest(user.id,data.id); return Response.json({ok:true},{headers});
    }
    if(action==="lead") {
      if(data.consent!==true) throw new Error("Confirm permission to save your self-check.");
      const answers: LeadAnswers = {};
      for(const q of leadQuestions) {
        const answer=data.answers?.[q.id];
        if(!q.options.some(([value])=>value===answer)) throw new Error("Complete all self-check questions.");
        Object.assign(answers,{[q.id]:answer});
      }
      const id=saveTest(user.id,"lead",{answers,result:getLeadResult(answers),consent:true});
      return Response.json({id},{headers});
    }
    if(action!=="chlorine") throw new Error("Unknown action.");
    const home=profileFor(user.id);
    if(!home) throw new Error("Complete your profile before saving a measurement.");
    const value=chlorineInput(data);
    const photos=[];
    for(const stage of ["free","total"]) {
      const file=form.get(stage);
      if(!(file instanceof File) || file.size<12 || file.size>4000000) throw new Error("Add both test photos, each up to 4 MB.");
      const image=new Uint8Array(await file.arrayBuffer());
      const mime=image[0]===255 && image[1]===216 && image[2]===255 ? "image/jpeg" : image[0]===137 && image[1]===80 && image[2]===78 && image[3]===71 ? "image/png" : String.fromCharCode(...image.slice(0,4))==="RIFF" && String.fromCharCode(...image.slice(8,12))==="WEBP" ? "image/webp" : null;
      if(!mime) throw new Error("Use a JPEG, PNG or WebP photo.");
      photos.push({stage,mime,image});
    }
    const id=saveTest(user.id,"chlorine",{...value,home},photos);
    return Response.json({id},{headers});
  } catch(error) {
    const message = error instanceof Error && !/SQL|table|database|JSON|token|constraint/i.test(error.message) ? error.message : "Could not save your data. Check your input and try again.";
    return Response.json({error:message},{status:400,headers});
  }
}
