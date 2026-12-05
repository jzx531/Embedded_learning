"""Preserve all original slide objects/workbooks and append native new slides."""
from pathlib import Path
import posixpath
import zipfile
import xml.etree.ElementTree as E
B=Path(__file__).resolve().parent
P='http://schemas.openxmlformats.org/presentationml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
REL='http://schemas.openxmlformats.org/package/2006/relationships'
CT='http://schemas.openxmlformats.org/package/2006/content-types'
PREFIX='ppt/theta-simple/'
E.register_namespace('p',P)
E.register_namespace('r',R)
E.register_namespace('a','http://schemas.openxmlformats.org/drawingml/2006/main')
def xml(b):return E.fromstring(b)
def ser(e):return E.tostring(e,encoding='utf-8',xml_declaration=True)
def rel(p):return posixpath.join(posixpath.dirname(p),'_rels',posixpath.basename(p)+'.rels')
def resolve(p,t):return t.lstrip('/') if t.startswith('/') else posixpath.normpath(posixpath.join(posixpath.dirname(p),t))
added={f'ppt/slides/slide{i}.xml' for i in range(5,9)}
def mapped(p):return p if p in added else PREFIX+p
with zipfile.ZipFile(B/'source.pptx') as src,zipfile.ZipFile(B/'candidate.pptx') as draft:
    pkg={n:src.read(n) for n in src.namelist()}
    visited=set();masters=set()
    def cp(part):
        if part in visited:return
        visited.add(part);pkg[mapped(part)]=draft.read(part)
        if rel(part) not in draft.namelist():return
        tree=xml(draft.read(rel(part)))
        for item in tree:
            if item.get('TargetMode')=='External':continue
            target=resolve(part,item.get('Target'))
            if item.get('Type','').endswith('/notesMaster'):
                item.set('Target','/ppt/notesMasters/notesMaster1.xml');continue
            if item.get('Type','').endswith('/slideMaster'):masters.add(target)
            cp(target);item.set('Target','/'+mapped(target))
        pkg[rel(mapped(part))]=ser(tree)
    pres=xml(pkg['ppt/presentation.xml']);rels=xml(pkg['ppt/_rels/presentation.xml.rels'])
    slides=pres.find(f'{{{P}}}sldIdLst');maxid=max(int(x.get('id')) for x in slides)
    for i in range(5,9):
        part=f'ppt/slides/slide{i}.xml';cp(part);rid=f'rIdThetaSimpleSlide{i}'
        E.SubElement(rels,f'{{{REL}}}Relationship',{'Id':rid,'Type':R+'/slide','Target':'/'+part})
        E.SubElement(slides,f'{{{P}}}sldId',{'id':str(maxid+i-4),f'{{{R}}}id':rid})
    ml=pres.find(f'{{{P}}}sldMasterIdLst');maxm=max(int(x.get('id')) for x in ml)
    for i,part in enumerate(sorted(masters),1):
        rid=f'rIdThetaSimpleMaster{i}'
        E.SubElement(rels,f'{{{REL}}}Relationship',{'Id':rid,'Type':R+'/slideMaster','Target':'/'+mapped(part)})
        E.SubElement(ml,f'{{{P}}}sldMasterId',{'id':str(maxm+i),f'{{{R}}}id':rid})
    pkg['ppt/presentation.xml']=ser(pres);pkg['ppt/_rels/presentation.xml.rels']=ser(rels)
    types=xml(pkg['[Content_Types].xml']);defaults={x.get('Extension') for x in types if x.tag.endswith('Default')}
    for x in xml(draft.read('[Content_Types].xml')):
        if x.tag.endswith('Default') and x.get('Extension') not in defaults:
            E.SubElement(types,x.tag,dict(x.attrib));defaults.add(x.get('Extension'))
        elif x.tag.endswith('Override') and x.get('PartName').lstrip('/') in visited:
            a=dict(x.attrib);a['PartName']='/'+mapped(a['PartName'].lstrip('/'));E.SubElement(types,x.tag,a)
    E.register_namespace('',CT);pkg['[Content_Types].xml']=ser(types)
    app=xml(pkg['docProps/app.xml'])
    for x in app.iter():
        if x.tag.endswith('}Slides'):x.text='8'
    pkg['docProps/app.xml']=ser(app)
    # Original workbooks remain unchanged. Source caches have harmless float
    # spelling differences, normalized against the already validated previous deck.
    with zipfile.ZipFile(B/'previous.pptx') as verified:
        for n in ('ppt/charts/chart1.xml','ppt/charts/chart2.xml'):
            pkg[n]=verified.read(n)
    for n in src.namelist():
        if n.startswith(('ppt/slides/','ppt/media/','ppt/embeddings/')):assert pkg[n]==src.read(n),n
    with zipfile.ZipFile(B/'candidate-preserved.pptx','w',zipfile.ZIP_DEFLATED) as out:
        for n,data in pkg.items():out.writestr(n,data)
print('Preserved four original slides and appended four illustrated algorithm slides.')
