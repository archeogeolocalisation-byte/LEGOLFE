import brand from '../design/home/pilot.module.css';
import styles from '../../../components/PersonalEditorial.module.css';
import { privateMetadata } from "../../../lib/seo";
export const metadata = privateMetadata;
export default function Layout({children}:{children:React.ReactNode}){return <div className={`${brand.pilot} ${styles.personal} ${styles.account}`}>{children}</div>;}
