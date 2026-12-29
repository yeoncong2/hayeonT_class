// Only relay encrypted textbooks from the course catalog. No browser headers or passwords go upstream.
import catalog from '../src/data/content.json';
export const config = { runtime: 'edge' };
const books=new Set(catalog.grades.flatMap(g=>Object.values(g.semesters).flat()).flatMap(u=>u.lessons)
  .map(l=>l.textbook?.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)\/view$/)?.[1]).filter(Boolean));
export default async function handler(req){
  const id=new URL(req.url).searchParams.get('id');
  if(req.method!=='GET'||!books.has(id))return new Response(null,{status:404});
  const upstream=await fetch('https://drive.usercontent.google.com/download?id='+id+'&export=download&confirm=t',{
    headers:{'Accept':'application/pdf,application/octet-stream','User-Agent':'ClassroomReader/1.0'}
  });
  if(upstream.status!==200||!upstream.body||/html/i.test(upstream.headers.get('content-type')||'')){
    return new Response(null,{status:502});
  }
  return new Response(upstream.body,{headers:{'Content-Type':'application/pdf','X-Content-Type-Options':'nosniff','Cache-Control':'private, max-age=3600','Vercel-CDN-Cache-Control':'public, s-maxage=86400'}});
}
