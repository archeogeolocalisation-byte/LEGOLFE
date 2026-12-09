'use client';
import type {ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {hasDedicatedDesign} from '../lib/designRoutes';
import brand from '../app/[locale]/design/home/pilot.module.css';
import styles from './SiteDesign.module.css';

export default function SiteDesign({children}:{children:ReactNode}){
 const path=usePathname();
 return <div className={`${brand.pilot} ${!hasDedicatedDesign(path??'')?styles.remaining:''}`}>{children}</div>;
}
