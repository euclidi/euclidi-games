"""Register a project profile with the shared runner without modifying other games."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"shared"/"playtest"))
import run
run.PROFILES["chocolate-overload"]={"route":"chocolate-overload/","ready":"!!window.chocolateAudit && !document.querySelector('#start').disabled","steps":[
{"op":"expect","js":"chocolateAudit.snapshot().rig?.joints === 65 && chocolateAudit.snapshot().rig.clipCount >= 3 && chocolateAudit.snapshot().rig.skinnedMeshes >= 2","timeout":30000},
{"op":"click","target":"#start"},
{"op":"expect","js":"chocolateAudit.snapshot().running && chocolateAudit.snapshot().physics === 'Havok'"},
{"op":"expect","js":"chocolateAudit.snapshot().caught >= 1 && chocolateAudit.snapshot().score > 0","timeout":15000},
{"op":"expect","js":"chocolateAudit.snapshot().asset === 'CC0 bowl radial derivative'"},
{"op":"expect","js":"Number.isFinite(chocolateAudit.snapshot().rig.handError)"},
{"op":"checkpoint","name":"first-catch","sample":"chocolateAudit.snapshot()"},
{"op":"pad","axes":[0.8,0,0,0]},
{"op":"expect","js":"chocolateAudit.snapshot().x > 1"},
{"op":"pad","axes":None},
{"op":"click","target":"#action"},
{"op":"expect","js":"chocolateAudit.snapshot().actionCount >= 1"},
{"op":"click","target":"#pause"},
{"op":"expect","js":"chocolateAudit.snapshot().paused"},
{"op":"checkpoint","name":"paused-factory","sample":"chocolateAudit.snapshot()"},
{"op":"click","target":"#pause"},
{"op":"expect","js":"!chocolateAudit.snapshot().paused"},
{"op":"hold","key":"ArrowLeft","ms":650},
{"op":"expect","js":"chocolateAudit.snapshot().x < 1.3"},
{"op":"checkpoint","name":"movement","sample":"chocolateAudit.snapshot()"},
{"op":"expect","js":"chocolateAudit.snapshot().puddles > 0 || chocolateAudit.snapshot().hit > 0","timeout":60000},
{"op":"checkpoint","name":"frosting-interaction","sample":"chocolateAudit.snapshot()"}]}
run.main()
