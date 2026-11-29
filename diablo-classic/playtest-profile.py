"""Project profile for the unmodified shared Games/Labs runner. Launcher-only coverage.
Full archive/engine input replay is in gameplay-smoke.py; no fixture is published.
"""
import sys,importlib.util
from pathlib import Path
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('euclidi_shared_playtest',root/'shared/playtest/run.py')
runner=importlib.util.module_from_spec(spec);spec.loader.exec_module(runner)
runner.PROFILES['diablo-classic']={'route':'diablo-classic/dist/','ready':"crossOriginIsolated && document.querySelector('#stored')?.textContent==='No game data selected.'",'steps':[
 {'op':'expect','js':"document.querySelector('#launch').disabled && document.querySelector('#remove').disabled"},
 {'op':'expect','js':"document.querySelector('[data-catalog-return]').getAttribute('href')==='../'"},
 {'op':'click','target':'#profile'},
 {'op':'key','key':'End'},
 {'op':'key','key':'Enter'},
 {'op':'expect','js':"document.querySelector('#launch').disabled"},
 {'op':'checkpoint','name':'no-data-guard','sample':"({isolated:crossOriginIsolated,profile:document.querySelector('#profile').value,launchDisabled:document.querySelector('#launch').disabled})"}
]}
sys.argv[1:]=['--project','diablo-classic',*sys.argv[1:]]
runner.main()
