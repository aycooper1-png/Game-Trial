// Standalone illustrated supplement for the larger design compendiums.
import { chromium, CHROME } from '../tests/pw.mjs';
import {readFileSync} from 'node:fs';
const browser=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
try {
 const page=await browser.newPage();
 const photo=(dir,name)=>'data:image/jpeg;base64,'+readFileSync(new URL('../'+dir+'/pics/'+name+'.jpg',import.meta.url)).toString('base64');
 const plates=[
  ['lev_them','Ambush','Follow the nebula across the armor. The amber eyes give away a predator three kilometres long.'],
  ['lev_strike','Revealed','A second jaw catches rock and steel. Beyond it, the throat swallows even the light.'],
  ['lev_remora','Remora swarm','Forked tails steer them along the hull. Rings of teeth turn its metal into a meal.']
 ];
 const pages=plates.map(([key,title,caption])=>`<section><img src="${photo('aliens',key)}"><footer><b>${title}</b> ${caption}</footer></section>`);
 const contact=(title,items)=>pages.push(`<section><header>${title}</header><main>${items.map(([dir,key,label])=>`<figure><img src="${photo(dir,key)}"><figcaption>${label}</figcaption></figure>`).join('')}</main></section>`);
 contact('The Void Leviathan · encounters',[['ground','In orbit'],['units','A Leviathan and its Remoras'],['home','Feeding grounds'],['tech','Heat signature']].map(([k,v])=>['aliens','lev_'+k,v]));
 contact('A predator among stars',[['aliens','lev_map','System map'],['techs','lv_pod_game','A pod gathers'],['techs','heatmask_space','Metal-rich bait'],['techs','heatmask_game','Heat masking']]);
 for(const [key,label,next,other] of [['smell','Sensing metal','graze','Grazing'],['maw','Feeding','sail','Sailing'],['hunt','Hunting','pod','Gathering']]){
  const pair=(k,t)=>['at','game'].map((v,i)=>['techs','lv_'+k+'_'+v,i?'From above':t]);
  contact('Adaptations · '+label+' and '+other.toLowerCase(),[...pair(key,label),...pair(next,other)])
 }
 await page.setContent(`<title>Ad Infinitum · Void Leviathan</title><style>
 @page{size:300mm 225mm;margin:0}*{box-sizing:border-box}body,figure{margin:0}section{height:224.9mm;break-after:page;padding:7mm;background:#080c19;color:#d0d8f4;font:14px Arial}
 section>img{height:190mm}img{width:100%;display:block;object-fit:contain}footer,header{padding:3mm 0}header,b{font:24px Georgia;color:#ffd896;margin-right:4mm}
 main{display:grid;grid-template-columns:1fr 1fr;gap:3mm}figure img{height:87mm}figcaption{padding:1mm;text-align:center}</style>${pages.join('')}`);
 await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
 await page.pdf({path:'aliens/void-leviathan.pdf',preferCSSPageSize:true,printBackground:true});
} finally {await browser.close()}
