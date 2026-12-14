import {rm,stat} from "node:fs/promises";import {join,resolve} from "node:path";
const dist=resolve("dist");const protectedSessions=["soften-the-edges","sleep-transition","return-to-yourself","quiet-gratitude"];
for(const id of protectedSessions){await rm(join(dist,"media","narration",id),{recursive:true,force:true})}
for(const id of protectedSessions){try{await stat(join(dist,"media","narration",id));throw new Error("Protected session "+id+" is publicly accessible")}catch(error){if(error.code!=="ENOENT")throw error}}
console.log("Protected all four member-only narration groups from public static distribution.");
