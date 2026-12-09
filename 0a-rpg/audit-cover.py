"""Require 0a-Rpg cover validity and no new catalog cover defects."""
import collections
import importlib.util
import json
from pathlib import Path
import sys

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("cover_audit",ROOT/"tools/publish-covers.py")
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
name="0a-rpg"
def errors():
    return module.verify(module.INDEX.read_text(),module.load_manifest())
if sys.argv[1]=="baseline":
    Path(sys.argv[2]).write_text(json.dumps(errors()))
elif sys.argv[1]=="compare":
    before=collections.Counter(json.loads(Path(sys.argv[2]).read_text()))
    after=collections.Counter(errors())
    cards=[c for c in module.CARD.findall(module.INDEX.read_text()) if module.attr(c,"data-name")==name]
    if len(cards)!=1: raise SystemExit("Expected exactly one 0a-Rpg catalog card")
    if module.verify(cards[0],module.load_manifest()): raise SystemExit("0a-Rpg cover contract failed")
    new=after-before
    if new: raise SystemExit("New catalog cover defects: "+str(dict(new)))
    print("0a-Rpg cover passes; no added catalog defects. Existing defects:",sum(after.values()))
else: raise SystemExit("Expected baseline or compare")
