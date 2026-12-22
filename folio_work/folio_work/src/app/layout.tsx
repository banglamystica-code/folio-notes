import '@fontsource-variable/inter';
import './globals.css';
export const viewport={width:'device-width',initialScale:1,viewportFit:'cover' as const};
export const metadata={title:'Folio — Notes',description:'A quiet space for notes, plans and ideas.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}