import {readFileSync} from "node:fs";
import Explorer from "../components/Explorer";
export default function Page(){
  const sequence=readFileSync("public/assets/insulin.fasta","utf8").split("\n").slice(1).join("");
  return <Explorer sequence={sequence}/>;
}
