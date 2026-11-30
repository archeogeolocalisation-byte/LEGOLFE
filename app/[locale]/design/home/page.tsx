import type {Metadata} from 'next';
import Home from '../../page';
import styles from './pilot.module.css';

export const dynamic='force-dynamic';
export const metadata:Metadata={
 title:'LE GOLFE — Homepage test : typographies The Bureau',
 description:'Homepage test LE GOLFE : Anton, Instrument Serif et Inter, interface noire et blanche et photos en couleurs.',
 robots:{index:false,follow:false},
};

export default function HomePilot({params}:{params:Promise<{locale:string}>}){
 return <div className={styles.pilot}><Home params={params}/></div>;
}
