'use strict';
document.getElementById('badge-count').textContent=KSK_BADGES.length;
for(const type of ['Rang','Amt']){
 const section=document.createElement('section');
 section.innerHTML='<h2>'+(type==='Rang'?'Ränge':'Ämter')+'</h2><div class="badge-grid"></div>';
 const grid=section.querySelector('.badge-grid');
 for(const badge of KSK_BADGES.filter(b=>b.type===type)){
  const card=document.createElement('article');
  card.className='badge-card';
  const preview=document.createElement('a');
  preview.href=badge.path;
  preview.setAttribute('aria-label',badge.name+' in voller Auflösung');
  const img=new Image(148,148);
  img.className='ksk-badge';
  img.loading='lazy';
  img.alt=badge.name+': '+badge.symbol;
  img.src=badge.path;
  preview.append(img);
  const title=document.createElement('b');
  title.textContent=badge.name;
  card.append(preview,title);
  if(badge.duties){
   const text=document.createElement('small');
   text.textContent=badge.duties;
   card.append(text);
  }
  const link=document.createElement('a');
  link.href=badge.path;
  link.download=badge.slug+'.png';
  link.textContent='PNG herunterladen';
  card.append(link);
  grid.append(card);
 }
 document.getElementById('library').append(section);
}
