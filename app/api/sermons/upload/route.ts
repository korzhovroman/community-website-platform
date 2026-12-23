import { invalidatePublicContent } from "../../../public-cache";
import { AUDIO_MAX_BYTES } from "../../../sermon-model";
import { findSermon, validSermonId } from "../../../sermons-server";
import { supabaseStorage, supabaseRest, verifyNewsAuthor } from "../../../supabase-server";

export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  const author = await verifyNewsAuthor(request);
  if (!author) return Response.json({error:"Brak uprawnień redakcyjnych."},{status:403});
  const id = new URL(request.url).searchParams.get("id");
  if (!validSermonId(id) || !request.body) return Response.json({error:"Najpierw zapisz szkic kazania."},{status:400});
  if (!/^(audio\/mpeg|audio\/mp3|application\/octet-stream)(;|$)/i.test(request.headers.get("content-type") ?? "")) return Response.json({error:"Wybierz plik MP3."},{status:400});
  const size = Number(request.headers.get("content-length"));
  if (size > AUDIO_MAX_BYTES) return Response.json({error:"Maksymalny rozmiar pliku: 100 MB."},{status:413});
  let path = "";
  try {
    const sermon = await findSermon(id);
    if (!sermon) return Response.json({error:"Najpierw zapisz szkic kazania."},{status:404});
    path = `${id}/${crypto.randomUUID()}.mp3`;
    let bytes = 0;
    const prefix:number[]=[];
    const validHeader=()=>prefix.length>=3&&((prefix[0]===73&&prefix[1]===68&&prefix[2]===51)||(prefix[0]===255&&(prefix[1]&224)===224));
    const stream = request.body.pipeThrough(new TransformStream<Uint8Array,Uint8Array>({transform(chunk,controller) { bytes += chunk.length; if(bytes > AUDIO_MAX_BYTES) throw new Error("Limit pliku"); for(let index=0;prefix.length<3&&index<chunk.length;index++)prefix.push(chunk[index]);if(prefix.length>=3&&!validHeader())throw new Error("Nieprawidłowy MP3"); controller.enqueue(chunk); },flush(){if(!validHeader())throw new Error("Nieprawidłowy MP3");}}));
    const options = { method:"POST",headers:{"content-type":"audio/mpeg"},body:stream,duplex:"half" };
    const uploaded = await supabaseStorage(`sermons/${path}`, options);
    if (!uploaded.ok || !bytes) { await supabaseStorage(`sermons/${path}`,{method:"DELETE"}); return Response.json({error:`Nie udało się przesłać MP3 (${uploaded.status}).`},{status:502}); }
    const saved = await supabaseRest(`sermons?id=eq.${id}`,{method:"PATCH",headers:{"content-type":"application/json",prefer:"return=representation"},body:JSON.stringify({audio_path:path,external_audio_url:"",updated_by:author.id,updated_at:new Date().toISOString()})});
    const rows = saved.ok ? await saved.json() as unknown[] : [];
    if(!saved.ok || !rows.length) { await supabaseStorage(`sermons/${path}`,{method:"DELETE"}); return Response.json({error:"Plik nie został przypisany. Spróbuj ponownie."},{status:502}); }
    invalidatePublicContent("sermons");
    if(sermon.audio_path.startsWith(`${id}/`)) await supabaseStorage(`sermons/${sermon.audio_path}`,{method:"DELETE"});
    return Response.json({audioUrl:`/api/sermons/${id}/audio`,hasUploadedAudio:true});
  } catch { if(path) await supabaseStorage(`sermons/${path}`,{method:"DELETE"}).catch(()=>{}); return Response.json({error:"Błąd przesyłania. Sprawdź rozmiar pliku i połączenie."},{status:502}); }
}
