import type {ReactNode} from 'react';
import brand from '../../design/home/pilot.module.css';
import styles from '../../../../components/EditorialDetails.module.css';

export default function GuideLayout({children}:{children:ReactNode}){
 return <div className={`${brand.pilot} ${styles.detail}`}>{children}</div>;
}
