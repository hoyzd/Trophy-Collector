"""Invoke the existing Phase 7 offline animation and pose review functions,
which currently have unconditional CLI loops, without running unrelated assets.
Only declarations are loaded; no duplicated gameplay/motion system.
"""
import ast,sys,json
from pathlib import Path
HERE=Path(__file__).resolve().parent
DEV=HERE.parents[2]/'dev'/'model-intake'
sys.path.insert(0,str(DEV))
def reuse(name,selected,bindings):
 p=DEV/name
 tree=ast.parse(p.read_text(),filename=str(p))
 nodes=[n for n in tree.body if isinstance(n,(ast.Import,ast.ImportFrom,ast.FunctionDef)) or isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id in selected for t in n.targets)]
 module=ast.fix_missing_locations(ast.Module(body=nodes,type_ignores=[]))
 g={'__file__':str(p),**bindings}
 exec(compile(module,str(p),'exec'),g)
 return g
out=HERE/'animated';out.mkdir(exist_ok=True)
config={'style':'hoofed','headGain':.4,'earGain':.2,'gaitScale':.35,'runGain':.65,'blockers':['source-quality review and inherited crowns pending']}
animation=reuse('animate_expansion_candidates.py',{'motion'},{'out':out})
print(animation['bake'](HERE/'muskox-body-rig.glb',config),flush=True)
review=reuse('render_expansion_pose_review.py',set(),{'out':out,'root':out,'closeup':False,'profiles':{'muskox-body-rig':config}})
data=review['inspect']('muskox-body-rig')
(out/'report.json').write_text(json.dumps(data,indent=2)+'\n')
print(json.dumps(data,indent=2),flush=True)
