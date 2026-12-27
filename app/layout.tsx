import "./style.css";
import "./atlas.css";
export const metadata = { title:"BioVerse · Pancreatic atlas", description:"Explore human insulin biology from pancreas to protein." };
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>{children}</body></html>
}
