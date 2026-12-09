'use client';

import {useRef,useState,type ReactNode} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from './slider.module.css';

// Presentation-only data: href can point to a place, a guide or a home.
export type HeroSlide={id:string;title:string;eyebrow:string;href:string;image:string;alt:string;credit:string;license:string;source:string};

export default function HeroSlider({slides,locale,children}:{slides:HeroSlide[];locale:'fr'|'en';children?:ReactNode}){
 const [active,setActive]=useState(0),touchStart=useRef<{x:number;y:number}|null>(null),fr=locale==='fr';
 if(!slides.length)return null;
 const select=(index:number)=>setActive((index+slides.length)%slides.length);
 const current=slides[active];
 return <section className={`${styles.slider} ${children?styles.hero:''}`} aria-label={fr?'À découvrir dans le Golfe':'Discover the Golfe'} aria-roledescription={fr?'carrousel':'carousel'}>
  <div className={styles.viewport} tabIndex={0} aria-label={fr?'Images à parcourir avec les flèches du clavier':'Browse images with the arrow keys'} onKeyDown={event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();select(active+(event.key==='ArrowRight'?1:-1));}}} onTouchStart={event=>{const touch=event.touches[0];touchStart.current=touch?{x:touch.clientX,y:touch.clientY}:null;}} onTouchCancel={()=>{touchStart.current=null;}} onTouchEnd={event=>{const end=event.changedTouches[0],start=touchStart.current;if(start&&end){const dx=end.clientX-start.x,dy=end.clientY-start.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))select(active+(dx<0?1:-1));}touchStart.current=null;}}>
   <div className={styles.track} style={{transform:`translateX(-${active*100}%)`}}>
    {slides.map((slide,index)=><article className={styles.slide} key={slide.id} aria-hidden={index!==active} aria-roledescription={fr?'diapositive':'slide'} aria-label={`${index+1} / ${slides.length}`}>
     <Link href={slide.href} className={styles.imageLink} aria-label={`${slide.eyebrow} · ${slide.title}`} tabIndex={index===active?0:-1}>
      <Image src={slide.image} alt={slide.alt} fill sizes={children?"100vw":"(max-width: 900px) 100vw, (max-width: 1360px) 50vw, 620px"} preload={index===0} loading={index===0?undefined:'lazy'} style={{objectFit:'cover'}}/>
      <div className={styles.caption}><p>{slide.eyebrow}</p><h2>{slide.title}</h2><span>{fr?'Découvrir':'Discover'}</span></div>
     </Link>
    </article>)}
   </div>
   {children&&<div className={styles.overlay}>{children}</div>}
  </div>
  <div className={styles.controls}>
   <div className={styles.dots} aria-label={fr?'Choisir une image':'Choose an image'}>{slides.map((slide,index)=><button type="button" key={slide.id} aria-label={`${fr?'Afficher':'Show'} ${slide.title}`} aria-current={index===active?'true':undefined} onClick={()=>select(index)}><span/></button>)}</div>
   <span className={styles.count} aria-live="polite" aria-atomic="true">{active+1} / {slides.length}<span className="sr-only"> · {current.title}</span></span>
   <div className={styles.arrows}><button type="button" aria-label={fr?'Image précédente':'Previous image'} onClick={()=>select(active-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button><button type="button" aria-label={fr?'Image suivante':'Next image'} onClick={()=>select(active+1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg></button></div>
  </div>
  <p className={styles.credit}><a href={current.source} target="_blank" rel="noopener noreferrer">{current.credit} · {current.license}</a></p>
 </section>;
}
