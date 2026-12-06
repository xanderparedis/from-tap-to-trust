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
      const {name = ""} = data;
      if(typeof name!=="string" || name.length>80) throw new Error("Use up to 80 characters for your optional display name.");
      saveProfile(user.id,{name:name.trim()});
      return Response.json({ok:true},{headers});
    }
    if(action==="delete") {
      if(typeof data.id!=="string") throw new Error("Invalid test.");
      deleteTest(user.id,data.id); return Response.json({ok:true},{headers});
    }
    if(action==="lead") {
      const answers: LeadAnswers = {};
      // Household context is used only on screen. Never store it or derived urgency.
      for(const q of leadQuestions.filter(q=>q.id!=="household")) {
        const answer=data.answers?.[q.id];
        if(!q.options.some(([value])=>value===answer)) throw new Error("Complete all self-check questions.");
        Object.assign(answers,{[q.id]:answer});
      }
      const {score,category,hasUnknowns}=getLeadResult(answers);
      const id=saveTest(user.id,"lead",{answers,result:{score,category,hasUnknowns},storage:"personal-account",noticeVersion:"2026-12-06"});
      return Response.json({id},{headers});
    }
    if(action!=="chlorine") throw new Error("Unknown action.");
    const value=chlorineInput(data);
    const photos=[];
    if(data.savePhotos!==true && ["free","total"].some(stage=>form.has(stage))) throw new Error("Choose whether to save the optional photos before uploading them.");
    for(const stage of data.savePhotos===true ? ["free","total"] : []) {
      const file=form.get(stage);
      if(!(file instanceof File) || file.size<12 || file.size>4000000) throw new Error("Add both test photos, each up to 4 MB.");
      const image=new Uint8Array(await file.arrayBuffer());
      const mime=image[0]===255 && image[1]===216 && image[2]===255 ? "image/jpeg" : image[0]===137 && image[1]===80 && image[2]===78 && image[3]===71 ? "image/png" : String.fromCharCode(...image.slice(0,4))==="RIFF" && String.fromCharCode(...image.slice(8,12))==="WEBP" ? "image/webp" : null;
      if(!mime) throw new Error("Use a JPEG, PNG or WebP photo.");
      photos.push({stage,mime,image});
    }
    const id=saveTest(user.id,"chlorine",{...value,savePhotos:data.savePhotos===true,storage:"personal-account",noticeVersion:"2026-12-06"},photos);
    return Response.json({id},{headers});
  } catch(error) {
    const message = error instanceof Error && !/SQL|table|database|JSON|token|constraint/i.test(error.message) ? error.message : "Could not save your data. Check your input and try again.";
    return Response.json({error:message},{status:400,headers});
  }
}
