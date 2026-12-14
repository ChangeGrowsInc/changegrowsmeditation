// Clock-derived timing remains correct if a browser throttles background intervals.
export function remainingByDeadline(deadlineMs,nowMs=Date.now()){
 if(!Number.isFinite(deadlineMs)||deadlineMs<=0)return 0;
 return Math.max(0,Math.ceil((deadlineMs-nowMs)/1000));
}
export function breathPositionAt(sequence,elapsedSeconds){
 if(!Array.isArray(sequence)||!sequence.length||sequence.some(step=>!Array.isArray(step)||typeof step[0]!=="string"||!Number.isInteger(step[1])||step[1]<=0))throw Error("Invalid breathing sequence.");
 const cycleLength=sequence.reduce((sum,step)=>sum+step[1],0);
 if(!Number.isSafeInteger(elapsedSeconds)||elapsedSeconds<0)throw Error("Invalid elapsed time.");
 const cycles=Math.floor(elapsedSeconds/cycleLength);
 let offset=elapsedSeconds%cycleLength;
 for(const [phase,seconds] of sequence){
  if(offset<seconds)return {phase,remaining:seconds-offset,cycles};
  offset-=seconds;
 }
 throw Error("Breathing sequence could not be evaluated.");
}