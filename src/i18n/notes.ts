import {getCollection} from 'astro:content';
import type {Lang} from './ui';

// 한국어 파일의 이름이 세 언어에 공통으로 쓰이는 주소다.
export async function notesFor(lang:Lang) {
  const notes=await getCollection('notes');
  const byId=new Map(notes.map(entry=>[entry.id,entry]));
  return notes.filter(entry=>!entry.id.includes('/')).map(original=>{
    const translation=byId.get(lang+'/'+original.id);
    return {id:original.id,entry:translation??original,language:translation?lang:'ko',date:original.data.date};
  }).sort((a,b)=>b.date.getTime()-a.date.getTime());
}
