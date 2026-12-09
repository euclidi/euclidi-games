// Pure state machine: quest branches and one-time supply award.
export function transition(state, action) {
  if (!["new","accepted","collected","complete"].includes(state)) throw new Error("Invalid quest state");
  if (state==="new" && action==="accept") return {state:"accepted",award:false,reward:false};
  if (state==="accepted" && action==="collect") return {state:"collected",award:true,reward:false};
  if (state==="collected" && action==="return") return {state:"complete",award:false,reward:true};
  return {state,award:false,reward:false};
}