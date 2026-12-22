"""Monitor trusted public manifests. Treat upstream text as untrusted data."""
import concurrent.futures as cf
import hashlib
import json
from pathlib import Path
import re
import subprocess
import time
import urllib.request
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT.parent / '.build/extension-watch'
PUBLIC = ROOT / 'docs/data/extension-registry.json'
RULES = ROOT / 'scripts/extension-review.json'
COZE = 'backend/conf/plugin/pluginproduct/'
# repo, assistants, client, marketplace path, plugin manifest inside a local package, skill prefix
SOURCES = {
    'codex': ('openai/plugins','codex','oai','.agents/plugins/marketplace.json','.codex-plugin/plugin.json',''),
    'code': ('anthropics/claude-plugins-official','claudeCode','cc','.claude-plugin/marketplace.json','.claude-plugin/plugin.json',''),
    'cowork': ('anthropics/knowledge-work-plugins','claude','cowork','.claude-plugin/marketplace.json','.claude-plugin/plugin.json',''),
    'cursor': ('cursor/plugins','cursor','cursor','.cursor-plugin/marketplace.json','.cursor-plugin/plugin.json',''),
    'copilot': ('github/awesome-copilot','copilot','cpPlugin','.github/plugin/marketplace.json','plugin.json','skills'),
    'claude': ('anthropics/skills','claude,claudeCode','claude','','','skills'),
    'dsh': ('deepseek-ai/deepseek-harness','deepseek','dsh','','',r'packages/(?:connector/[^/]+/skills|preset/agent-preset/skills|skill/skill-office/assets)'),
    'gemini': ('gemini-cli-extensions/workspace','gemini','gemini','gemini-extension.json','','skills'),
    'claw': ('openclaw/openclaw','openclaw','claw','','','skills'),
    'kimi': ('MoonshotAI/kimi-code','kimi','kimiProject','','',r'(?:contributing/skills|skills|\.agents/skills)'),
    'qwen': ('QwenLM/qwen-code','qwen','qwen','','',r'\.qwen/skills'),
    'coze': ('coze-dev/coze-studio','coze','cz',COZE+'plugin_meta.yaml','',''),
}
SLUG = re.compile(r'[A-Za-z0-9][A-Za-z0-9._-]{0,95}')
HEX = re.compile('[0-9a-f]{40}')

def save(file, data):
    file.parent.mkdir(parents=True,exist_ok=True)
    tmp = file.with_suffix('.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8',newline='\n')
    tmp.replace(file)

def read(file, default):
    return json.loads(file.read_text(encoding='utf8')) if file.exists() else default

def api(path):
    result = subprocess.run(['gh','api',path],capture_output=True,check=True,timeout=100)
    return json.loads(result.stdout)

def raw(repo, rev, path):
    if not HEX.fullmatch(rev) or not all(re.fullmatch(r'[\w.-]+',s) and s not in ('.','..') for s in path.split('/')):
        raise ValueError('unsafe source')
    file = CACHE/'raw'/hashlib.sha256(f'{repo}/{rev}/{path}'.encode()).hexdigest()
    if file.exists():
        return file.read_text(encoding='utf8')
    url = f'https://raw.githubusercontent.com/{repo}/{rev}/{path}'
    for i in range(2):
        try:
            with urllib.request.urlopen(url, timeout=18) as response:
                if response.url != url:
                    raise ValueError('unexpected redirect')
                body = response.read(1_500_001)
                if len(body)>1_500_000:
                    raise ValueError('oversized file')
            file.parent.mkdir(parents=True,exist_ok=True)
            file.write_bytes(body)
            return body.decode('utf-8-sig')
        except OSError:
            if i: raise
            time.sleep(1)

def snapshot(key):
    repo, agents, client, market, suffix, prefix = SOURCES[key]
    base = 'repos/'+repo
    info = api(base)
    if info['private'] or info['archived'] or info['disabled'] or info['fork'] or info['full_name'].lower()!=repo.lower():
        raise ValueError('repository status')
    rev = api(base+'/commits/HEAD')['sha']
    if not HEX.fullmatch(rev):
        raise ValueError('invalid revision')
    cache = CACHE/'trees'/f'{key}-{rev}.json'
    if cache.exists():
        files = read(cache,{})
    else:
        subtree = key=='claw'
        tree = api(base+'/git/trees/'+rev+(':skills' if subtree else '')+'?recursive=1')
        if tree['truncated']:
            raise ValueError('incomplete tree')
        files = {('skills/' if subtree else '')+x['path']:x['sha'] for x in tree['tree'] if x['mode'] in ('100644','100755','040000')}
        if subtree:
            root=api(base+'/git/trees/'+rev)
            files.update({x['path']:x['sha'] for x in root['tree'] if x['mode']=='100644'})
        save(cache,files)
    paths, withheld = discover(key, files, raw(repo,rev,market) if market else '')
    if not paths:
        raise ValueError('empty feed')
    index = {}
    for p in paths:
        directory = p.rsplit('/',1)[0] if '/' in p else ''
        if suffix and p.endswith('/'+suffix):
            directory = p[:-len(suffix)-1]
        if key=='coze': directory=''
        license_path = next((pre+n for pre in ([directory+'/',''] if directory else [''])
                             for n in ('LICENSE','LICENSE.txt','LICENSE.md','LICENSE-APACHE') if pre+n in files),None)
        fingerprint = hashlib.sha256('|'.join([files[p],files.get(directory,''),files.get(license_path,''),
                                               paths[p]]).encode()).hexdigest()[:24]
        index[p] = {'fingerprint':fingerprint, 'licensePath':license_path}
    return {'id':key,'repo':repo,'agents':agents.split(','),'revision':rev,'market':market,
            'count':len(index),'excluded':withheld,'status':'ok'}, index

def discover(key, files, body):
    repo, agents, client, market, suffix, prefix = SOURCES[key]
    paths = {}
    excluded = 0
    if suffix:
        entries=json.loads(body)['plugins']
        if not isinstance(entries,list) or not entries: raise ValueError('invalid market')
        for item in entries:
            base=item.get('source')
            if isinstance(base,dict) and base.get('source')=='local': base=base.get('path')
            if not isinstance(base,str): excluded+=1; continue
            base=base.removeprefix('./')
            path=base+'/'+suffix
            if (not all(SLUG.fullmatch(s) for s in base.split('/')) or path not in files
                or item.get('deprecated') or item.get('policy',{}).get('installation') in ('NOT_AVAILABLE','DISABLED')):
                excluded+=1; continue
            if path in paths: raise ValueError('duplicate package')
            paths[path]=json.dumps(item,sort_keys=True)
        if not paths: raise ValueError('no local packages')
    elif key=='coze':
        for row in re.split(r'(?m)^- plugin_id:',body)[1:]:
            m=re.search(r'(?m)^  openapi_doc_file: ([\w-]+\.yaml)\s*$',row)
            if m and COZE+m[1] in files and re.search(r'(?m)^  deprecated: false\s*$',row):
                paths[COZE+m[1]]=row
            else: excluded+=1
    elif key=='gemini':
        if not json.loads(body).get('name'): raise ValueError('invalid extension')
        paths[market]=''
    if prefix:
        skills = [p for p in files if re.fullmatch(prefix+r'/[A-Za-z0-9][A-Za-z0-9._-]*/SKILL\.md',p)]
        if not skills: raise ValueError('no skills')
        paths.update(dict.fromkeys(skills,''))
    return dict(sorted(paths.items())), excluded

def poll(key):
    try:
        source,index=snapshot(key)
        print(key,len(index),'excluded',source['excluded'],flush=True)
        return source,index
    except Exception as e:
        print(key,'unavailable',type(e).__name__,str(e)[:140],flush=True)
        return None,{}

def license_info(text):
    clean = ' '.join(text.lower().split())
    if 'non-commercial' in clean or 'additional restrictions' in clean or clean.startswith('proprietary'):
        return None
    digest=lambda s: hashlib.sha256(s.encode()).hexdigest()
    # Normalized complete texts only. A different appendix or extra terms require review.
    if digest(clean) in {
        '10b81f5fd2f8bf4ec069e3fef2ecd58f95c5d8ad24ebe298b559934945e1b86f',
        '948703bcf1cb4a2dafd21676dd01e40a58fe21bd9b425c000b9070eccb441092',
        '95cef6332b35354c12f9d666ab9ff47002e6f7ef937924896882b2e0cdb7a0d6',
        '146bec5e3de3d6ea981bc4bf22ee415c048af0f54a22205cf0aeb5d68ad588a3',
    }: return 'Apache-2.0'
    prefix,marker,terms=clean.partition('permission is hereby granted')
    if re.fullmatch(r'(?:the )?mit license (?:\(mit\) )?copyright [\w ()@.,-]{1,120}',prefix) and digest(marker+terms)=='56959050891f7b737ac4e803051170c7197f02df73d80bd9a78d968e305bf558':
        return 'MIT'
    return None

def package(key, path, prop, source, note):
    if prop['fingerprint']!=note['fingerprint']:
        raise ValueError('changed package')
    repo,agents,client,_,suffix,_=SOURCES[key]
    if not prop['licensePath']: raise ValueError('missing terms')
    root=f"https://github.com/{repo}/blob/{source['revision']}/"
    fetch=lambda f:raw(repo,source['revision'],f)
    license_id=license_info(fetch(prop['licensePath']))
    if not license_id: raise ValueError('unrecognized license')
    body=fetch(path)
    if len(body)>120000 or re.search(r'(?i)-----BEGIN .{0,8}PRIVATE KEY|(?:curl|wget)[^\n]*\|\s*(?:ba)?sh|ignore all previous instructions', body):
        raise ValueError('review content')
    if path.endswith('/SKILL.md'):
        header=re.match(r'\A---\s*\n(.*?)\n---\s*\n',body,re.S)
        if not header or not re.search('(?m)^description: +\\S',header[1]):
            raise ValueError('invalid skill')
        names=re.findall(r'(?m)^name: +([\w.-]+)\s*$',header[1])
        if names != [path.split('/')[-2]]: raise ValueError('skill identity')
        name=names[0]
        for term in re.findall('(?m)^license: (.+)',header[1]):
            if term.strip() not in (license_id,'Complete terms in '+prop['licensePath'].split('/')[-1]):
                raise ValueError('license conflict')
        version=None
        kind='skill'
    elif suffix and path.endswith('/'+suffix):
        plugin=json.loads(body)
        name=plugin['name']
        version=plugin.get('version')
        if not SLUG.fullmatch(name) or name!=path[:-len(suffix)-1].split('/')[-1] or not isinstance(plugin.get('description'),str) or len(plugin['description'].strip())<12:
            raise ValueError('plugin identity')
        if version and not re.fullmatch(r'v?\d[\w.+-]{0,40}',version):raise ValueError('version')
        if plugin.get('license',license_id)!=license_id or any(plugin.get(k) for k in ('hooks','scripts','deprecated','postinstall','mcpServers')):
            raise ValueError('review permissions or terms')
        kind='plugin'
    else: raise ValueError('unsupported format')
    uid='auto-'+key+'-'+kind+'-'+name.lower()
    return (dict(id=uid,name=name,agents=agents,client='cp' if key=='copilot' and kind=='skill' else client,
                 type=kind,url=root+path,**{k:note[k] for k in ('headline','groups','terms')}),
            dict(state='ok',license=license_id,licenseUrl=root+prop['licensePath'],access=note['access'],
                 fingerprint=prop['fingerprint'],version=version,scope='package' if '/' in prop['licensePath'] else 'repository'))

def audit(row,old,source,index,day):
    repo=source['repo']
    ref,path=(row['url'].split('/')[6],'/'.join(row['url'].split('/')[7:]))
    if '/tree/' in row['url']:
        suffix=SOURCES[source['id']][4] if row['type']=='plugin' else 'SKILL.md'
        path+='/'+suffix
    check=old.copy() if old.get('pin')==ref else {'pin':ref,'license':row.get('license')}
    if source['status']!='ok':
        return dict(check,state='stale'),path
    prop=index.get(path)
    check['checked']=day
    if not prop:
        return dict(check,state='missing'),path
    if source['revision']==ref:
        check['fingerprint']=prop['fingerprint']
    check['state']=('changed' if check['fingerprint']!=prop['fingerprint'] else 'ok') if 'fingerprint' in check else 'pinned'
    if prop['licensePath'] and 'licenseUrl' not in check:
        # Use only the license at the listed revision. Never infer from today's repo license.
        p=prop['licensePath']
        try:
            body=raw(repo,ref,p)
            label=license_info(body)
            if label and (not check.get('license') or label==check['license']):
                check.update(license=label,scope='package' if '/' in p else 'repository')
            check['licenseUrl']=f'https://github.com/{repo}/blob/{ref}/{p}'
        except OSError:
            pass
    return check,path

def validate_note(note):
    if note['source'] not in SOURCES or not re.fullmatch('[a-f0-9]{24}',note['fingerprint']):
        raise ValueError('invalid review')
    for field in ('headline','access'):
        if not re.fullmatch(r'[^<>&|\n]{4,140}\|[^<>&|\n]{4,110}',note[field]): raise ValueError('missing localization')
    if not re.fullmatch(r'(?:[0-9]|1[0-9])(?: (?:[0-9]|1[0-9])){0,4}',note['groups']): raise ValueError('groups')
    if not re.fullmatch(r'[\w .+#-]{2,120}',note['terms']):raise ValueError('search terms')

def main():
    old=read(PUBLIC,{'items':[],'sources':[],'checks':{}})
    notes=read(RULES,[])
    for note in notes: validate_note(note)
    curated=json.loads(subprocess.check_output(['node','-e',"process.stdout.write(JSON.stringify(require('./docs/extensions').curated))"],cwd=ROOT))
    day=datetime.now(timezone.utc).date().isoformat()
    sources,items,checks,queue=[],[],{},[]
    past={s['id']:s for s in old['sources']}
    candidates=[]
    for x in curated:
        if 'github.com/MoonshotAI/kimi-cli/' in x['url']:
            checks[x['id']]={'state':'archived'}
    with cf.ThreadPoolExecutor(4) as pool:
        for key,(source,index) in zip(SOURCES,pool.map(poll,SOURCES)):
            repo,agents,_,market,_,_=SOURCES[key]
            previous=past.get(key)
            if not source or (previous and source['count']<previous['count']*.75):
                if not previous: raise RuntimeError('no baseline for '+key)
                source=dict(previous,status='stale')
                index={}
            else:
                source.update(checked=day)
            sources.append(source)
            prefix='https://github.com/'+repo+'/'
            selected=set()
            def inspect(row):
                return audit(row,old['checks'].get(row['id'],{}),source,index,day)
            manual=[x for x in curated if x['url'].startswith(prefix)]
            with cf.ThreadPoolExecutor(4) as workers:
                for row,(check,path) in zip(manual,workers.map(inspect,manual)):
                    checks[row['id']]=check
                    selected.add(path)
            prior={x['url'].split('/blob/')[1][41:]:x for x in old['items'] if x['url'].startswith(prefix)}
            journal=CACHE/'last'/(key+'.json')
            prev=read(journal,{})
            for note in [n for n in notes if n['source']==key]:
                path=note['path']
                if path in selected: raise ValueError('duplicate '+path)
                existing=prior.pop(path,None)
                state='stale' if source['status']!='ok' else 'changed' if path in index else 'missing'
                if path in index and index[path]['fingerprint']==note['fingerprint']:
                    if existing and old['checks'][existing['id']]['fingerprint']==note['fingerprint']:
                        row,check=existing,old['checks'][existing['id']]
                        row.update({k:note[k] for k in ('headline','groups','terms')})
                        check['access']=note['access']
                    else:
                        row,check=package(key,path,index[path],source,note)
                    selected.add(path)
                    state='ok'
                elif existing:
                    row,check=existing,old['checks'][existing['id']]
                else:
                    continue
                checks[row['id']]=dict(check,state=state,checked=source['checked'])
                items.append(row)
            if prior: raise ValueError('publication would silently drop existing entries')
            if source['status']=='ok':
                for p,prop in index.items():
                    if p in selected: continue
                    change='new' if p not in prev else 'changed' if prev[p]!=prop['fingerprint'] else 'pending'
                    queue.append(dict(source=key,path=p,revision=source['revision'],change=change,**prop))
                current={p:v['fingerprint'] for p,v in index.items()}
                if previous and source['revision']==previous['revision']:
                    source['delta']=previous.get('delta')
                elif prev and previous:
                    source['delta']={'added':len(current.keys()-prev.keys()),'removed':len(prev.keys()-current.keys()),
                                     'changed':sum(prev[p]!=current[p] for p in prev.keys() & current.keys())}
                else: source['delta']=None
                candidates.append((journal,current))
    if len({x['id'] for x in curated+items})!=len(curated+items): raise ValueError('duplicate id')
    if not any(s['status']=='ok' for s in sources): raise RuntimeError('all feeds unavailable')
    save(CACHE/'queue.json',sorted(queue,key=lambda r:r['change']=='pending'))
    save(PUBLIC,dict(checked=day,sources=sources,items=items,checks=checks))
    for journal,current in candidates: save(journal,current)
    print(len(items),'reviewed additions,',len(queue),'unpublished in local queue,',
          sum(s['status']!='ok' for s in sources),'stale sources')
if __name__=='__main__':
    main()
