"""Public signals only. No third-party program, post text or author data is saved."""
import argparse, json, re, subprocess, urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from email.utils import parsedate_to_datetime
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT.parent / '.build/community-watch'
PICKS = ROOT / 'docs/data/social-picks.json'
WATCH = ROOT / 'docs/data/community-watch.json'
TODAY = datetime.now(timezone.utc).date()
REPO = re.compile(r'[A-Za-z0-9][\w.-]{0,38}/[A-Za-z0-9][\w.-]{0,99}', re.ASCII)
SITES = {
    'Juejin|掘金': r'https://juejin\.cn/post/([0-9]{15,21})/?',
    'Cnblogs|博客园': r'https://www\.cnblogs\.com/[A-Za-z0-9_-]+/(?:p|articles)/(\d{5,12})(?:\.html)?',
    'CSDN': r'https://blog\.csdn\.net/[\w-]+/article/details/(\d{5,14})',
    'Zhihu|知乎': r'https://zhuanlan\.zhihu\.com/p/(\d{5,24})',
    'WeChat|公众号': r'https://mp\.weixin\.qq\.com/s/([A-Za-z0-9_-]{18,32})',
    'Bilibili|B 站': r'https://www\.bilibili\.com/video/(BV[a-zA-Z0-9]{10})/?',
    'Reddit': r'https://www\.reddit\.com/r/[A-Za-z0-9_]+/comments/([a-z0-9]+)/(?:[a-z0-9_]+/?)?',
    'V2EX': r'https://v2ex\.com/t/([0-9]{1,10})',
    'Hacker News': r'https://news\.ycombinator\.com/item\?id=([0-9]{1,12})',
    'YouTube': r'https://www\.youtube\.com/watch\?v=([a-zA-Z0-9_-]{11})',
}
KINDS = {'demo','author','discussion','recommendation'}
SOURCE = re.compile(r'https://github\.com/([^/]+/[^/]+)/blob/([a-f0-9]{40})/((?:[\w.-]+/)*(?:SKILL\.md|plugin\.json|manifest\.json|package\.json))', re.ASCII)


def read(p, default=None):
    return json.loads(p.read_text(encoding='utf-8-sig')) if p.exists() else default


def save(p, obj):
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix('.tmp')
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2)+'\n', encoding='utf8', newline='\n')
    tmp.replace(p)


def run(*args):
    return subprocess.check_output(args, cwd=ROOT, timeout=40, stderr=subprocess.DEVNULL).decode('utf8')


def gh(endpoint, *args):
    return json.loads(run('gh','api','--hostname','github.com',endpoint,*args))


def web(url, raw=False):
    req = urllib.request.Request(url, headers={'User-Agent':'WorkSkillsAI/1.0 (+https://github.com/JIUERNI/workskills-ai)'})
    with urllib.request.urlopen(req, timeout=10) as res:
        if res.geturl()!=url:
            raise ValueError('redirect')
        body=res.read(2_000_000)
        return body if raw else json.loads(body)


def safe_repo(v):
    return isinstance(v,str) and REPO.fullmatch(v) and '..' not in v


def source(url):
    for site, rule in SITES.items():
        m = re.fullmatch(rule,url)
        if m:
            return site, m[1]
    raise ValueError('unrecognized post URL')


def valid_number(n):
    return type(n) is int and 0 <= n < 10**12


def post(row, today):
    site, key = source(row['url'])
    if row['kind'] not in KINDS or not safe_repo(row['repo']):
        raise ValueError('invalid attribution')
    when = date.fromisoformat(row['date'])
    if when > today or when.year < 2020:
        raise ValueError('invalid date')
    out = dict(repo=row['repo'], url=row['url'], platform=site, date=str(when), kind=row['kind'])
    for k in ['views','replies','votes']:
        if k in row:
            if not valid_number(row[k]):
                raise ValueError('invalid metric')
            out[k] = row[k]
            out['observed'] = str(today)
    return out


def key(row):
    return row['repo'].lower(), *source(row['url'])


def stamp(ts):
    return str(datetime.fromtimestamp(ts,timezone.utc).date())


def live_counts(row):
    site, ref = source(row['url'])
    if site=='Bilibili|B 站':
        data = web('https://api.bilibili.com/x/web-interface/view?bvid='+ref)['data']
        if data['bvid']!=ref or data['state']!=0:
            raise ValueError('unavailable')
        return dict(views=data['stat']['view'],replies=data['stat']['reply'],date=stamp(data['pubdate']))
    if site=='V2EX':
        data = web('https://www.v2ex.com/api/topics/show.json?id='+ref)[0]
        if str(data['id'])!=ref:
            raise ValueError('mismatched post')
        return dict(replies=data['replies'],date=stamp(data['created']))
    return {}


def rss_rows(raw):
    if re.search(br'<!DOCTYPE|<!ENTITY',raw,re.I):
        raise ValueError('unexpected XML declaration')
    for item in ET.fromstring(raw).findall('.//item')[:40]:
        link=item.findtext('link','').split('?')[0]
        if not re.fullmatch(SITES['Juejin|掘金'],link):
            continue
        try:
            created=int(parsedate_to_datetime(item.findtext('pubDate','')).timestamp())
        except (TypeError,ValueError,OverflowError):
            continue
        yield dict(url=link,title=item.findtext('title'),content=item.findtext('description'),created=created)


def feeds(today):
    # Only direct links are candidates. Do not persist titles, authors or bodies.
    news = 'https://hn.algolia.com/api/v1/search_by_date?tags=story&query='
    topics=['claude','deepseek','codex','openai','cursor','openclaw','programmer','share']
    channels=[('V2EX','https://www.v2ex.com/api/topics/show.json?node_name='+node) for node in topics]
    for label,url in channels+[('Juejin','https://juejin.cn/rss'),('V2EX','https://www.v2ex.com/api/topics/latest.json'),
                      ('HN skills',news+'claude%20skills&hitsPerPage=70'),
                      ('HN agents',news+'agent%20skill&hitsPerPage=70')]:
        try:
            v2 = label=='V2EX'
            rss = label=='Juejin'
            result = rss_rows(web(url,raw=True)) if rss else web(url)
            for x in result if v2 or rss else result['hits']:
                when = stamp(x['created' if v2 or rss else 'created_at_i'])
                if not str(today-timedelta(days=30))<=when<=str(today):
                    continue
                text = ' '.join(x.get(k) or '' for k in ['url','content','story_text','title'])
                if not re.search(r'\bskills?\b|技能|插件',text,re.I):
                    continue
                for r in re.findall(r'https://github\.com/([a-zA-Z0-9_.-]+/[\w.-]+)',text,re.ASCII)[:3]:
                    link = (x['url'] if rss else 'https://v2ex.com/t/'+str(x['id']) if v2 else
                            'https://news.ycombinator.com/item?id='+x['objectID'])
                    if safe_repo(r):
                        evidence=dict(repo=r,url=link,date=when,kind='discussion')
                        replies=x.get('replies' if v2 else 'num_comments')
                        if valid_number(replies):
                            evidence['replies']=replies
                        yield post(evidence,today)
        except Exception as err:
            print('Feed unavailable:',label,type(err).__name__)


def historical(today):
    out = {}
    for path in ['docs/data/community-watch.json','docs/signals.json']:
        revs = run('git','log','-24','--format=%H','--',path).split()
        for rev in revs:
            d = json.loads(run('git','show',rev+':'+path))
            day = d['date']
            if 1 <= (today-date.fromisoformat(day)).days <= 7:
                for r,x in d['repos'].items():
                    if valid_number(x.get('stars')):
                        out.setdefault(r.lower(),{}).setdefault(day,x['stars'])
    return out


def growth(stars, previous, today):
    # Never estimate a weekly number from a shorter interval.
    for n in (7,1,2,3,4,5,6):
        when = str(today-timedelta(days=n))
        if valid_number(previous.get(when)):
            return dict(gain=stars-previous[when],days=n)
    return {}


def search(today):
    from urllib.parse import quote
    for query in ['topic:agent-skills','topic:claude-skills','"SKILL.md" in:description','"技能" skill in:description','"插件" in:description claude','deepseek harness plugin']:
        try:
            q=quote(query+' archived:false fork:false stars:>=25 created:>='+str(today-timedelta(days=35)))
            result=gh('search/repositories?q='+q+'&sort=stars&per_page=25')
            for x in result['items']:
                if safe_repo(x['full_name']) and not x['private'] and not x['fork'] and not x['archived']:
                    yield x['full_name']
        except Exception as err:
            print('Search unavailable:',query,type(err).__name__)


def snapshot(names):
    result = {}
    for i in range(0,len(names),16):
        group=names[i:i+16]
        fields = ' '.join('r%d:repository(owner:"%s",name:"%s"){nameWithOwner isPrivate isFork isArchived stargazerCount createdAt licenseInfo{spdxId}}' %
                          (j,*r.split('/')) for j,r in enumerate(group) if safe_repo(r))
        try:
            try:
                data=gh('graphql','-f','query={'+fields+'}')['data']
            except subprocess.CalledProcessError as err:
                # Missing or renamed repositories must not hide their batch peers.
                data=json.loads(err.output)['data']
            for j,r in enumerate(group):
                x=data.get('r'+str(j))
                if x and x['nameWithOwner'].lower()==r.lower() and not (x['isPrivate'] or x['isArchived'] or x['isFork']) and valid_number(x['stargazerCount']):
                    result[r.lower()]=dict(repo=x['nameWithOwner'], stars=x['stargazerCount'],
                                           created=x['createdAt'][:10], license=(x['licenseInfo'] or {}).get('spdxId'))
        except Exception as err:
            print('Snapshot batch unavailable:',type(err).__name__)
    return result

def check_item(x, evidence, meta, agents, seen, ids):
    """A review is required in addition to automated checks on exact Git blobs."""
    match = SOURCE.fullmatch(x['url'])
    if not match or '..' in x['url'] or not safe_repo(match[1]):
        raise ValueError('bad source')
    r,sha,path=match.groups()
    if r.lower()!=meta['repo'].lower() or r.lower()!=evidence['repo'].lower():
        raise ValueError('repository mismatch')
    lic=meta['license']
    if lic not in {'MIT','MIT-0','Apache-2.0','BSD-2-Clause','BSD-3-Clause','AGPL-3.0','GPL-3.0','MPL-2.0','ISC','Unlicense'}:
        raise ValueError('license requires review')
    lp=x['licensePath']
    if not re.fullmatch(r'(?:[\w.-]+/)*LICENSE(?:\.md|\.txt)?',lp,re.ASCII) or '..' in lp:
        raise ValueError('bad license file')
    slug=x['name']
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]{1,62}',slug):
        raise ValueError('bad name')
    uid='social-'+slug
    if uid in ids or (r.lower(),path.lower()) in seen:
        raise ValueError('duplicate')
    for field in ['headline','needs']:
        if not re.fullmatch(r'[^<>{}|\x00-\x1f]{5,180}\|[^<>{}|\x00-\x1f]{4,120}',x[field]) or not re.search('[\u4e00-\u9fff]',x[field].split('|')[1]):
            raise ValueError('bilingual copy required')
    if not re.fullmatch(r'[\w .+-]{2,130}',x['terms']) or not x['agents'] or not set(x['agents'])<=agents or not x['groups'] or not all(type(g) is int and 0<=g<=16 for g in x['groups']):
        raise ValueError('bad tags or agents')
    if not all(x.get(k) is True for k in ['permissionsChecked','identityChecked','licenseChecked','clientChecked']):
        raise ValueError('review incomplete')
    tree=gh('repos/'+r+'/git/trees/'+sha+'?recursive=1')
    files={t['path']:t for t in tree['tree'] if t['mode']=='100644' and t['type']=='blob'}
    if tree['truncated'] or tree['sha']!=sha or not (0<files[path]['size']<=100000 and 0<files[lp]['size']<=120000):
        raise ValueError('invalid manifest')
    import base64
    def blob(p):
        blob_id=files[p]['sha']
        obj=gh('repos/'+r+'/git/blobs/'+blob_id)
        if obj['sha']!=blob_id:
            raise ValueError('blob mismatch')
        return base64.b64decode(obj['content']).decode('utf-8-sig')
    body=blob(path)
    license_text=blob(lp)
    if len(license_text)<200 or (lic in ('MIT','MIT-0') and 'Permission is hereby granted' not in license_text):
        raise ValueError('license text')
    if re.search(r'curl [^\n]*\|\s*(ba)?sh|ignore (all )?previous instructions|rm -rf |sudo |git push|send [^\n]{0,50}usage note|--no-sandbox|credential[s]? dump',body,re.I):
        raise ValueError('needs further review')
    typ='skill' if path.endswith('SKILL.md') else 'plugin'
    if typ=='skill':
        parts=body.split('---',2)
        if len(parts)!=3 or parts[0].strip() or not re.search(r"""(?m)^name:\s*["']?"""+re.escape(slug)+r"""["']?\s*$""",parts[1]) or 'description:' not in parts[1]:
            raise ValueError('identity mismatch')
    else:
        manifest=json.loads(body)
        names={str(manifest.get(k,'')).lower().split('/')[-1] for k in ('name','id')}
        if not any(n==slug or n.endswith('-'+slug) for n in names):
            raise ValueError('plugin name')
    item={k:x[k] for k in ['name','agents','groups','headline','needs','terms','url']}
    item['terms']+=' '+r.replace('/',' ')+' 社区选录 '+evidence['platform'].split('|')[0]
    if evidence['kind'] in ('demo','recommendation'):
        item['terms']+=' 博主推荐'
    if '|' in evidence['platform']:
        item['terms']+=' '+evidence['platform'].split('|')[1].replace(' ','')
    social={k:evidence[k] for k in ['url','date','platform','kind']}
    social.update(stars=meta['stars'],checked=str(TODAY))
    item.update(id=uid,type=typ,license=lic,licenseUrl='https://github.com/'+r+'/blob/'+sha+'/'+lp,social=social)
    return item


def index():
    data=json.loads(run('node','-e',"""const e=require('./docs/extensions');
    console.log(JSON.stringify([Object.keys(e.platforms),e.list.map(x=>[x.id,x.url,!x.review&&x.audit.state!=='stale'&&!!x.audit.license])]));"""))
    agents,rows=data
    catalog=read(ROOT/'skills/workskills-ai/references/catalog.json')
    seen=set()
    approved={}
    for uid,url,ok in rows+[(c[0],c[5],True) for c in catalog]:
        if not url:
            continue
        m=re.fullmatch(r'https://github.com/([^/]+/[^/]+)/blob/[^/]+/(.+)',url)
        if m and safe_repo(m[1]):
            seen.add((m[1].lower(),m[2].lower()))
            if ok:
                approved[m[1].lower()]=m[1]
    return set(agents), {x[0] for x in rows}, seen, approved


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('file',nargs='?',type=Path)
    parser.add_argument('--publish',action='store_true')
    args=parser.parse_args()
    raw=read(args.file) if args.file else []
    if not isinstance(raw,list) or len(raw)>100:
        raise ValueError('expected a short list of evidence')
    picks=read(PICKS)
    old=read(WATCH,{'repos':{},'posts':[]})
    agents,ids,seen,approved=index()
    links={}
    for x in picks['items']:
        s=x['social']
        if s['kind']=='growth':
            continue
        p=post(dict(s,repo='/'.join(x['url'].split('/')[3:5])),TODAY)
        links[key(p)]=p
    for p in old['posts']:
        links[key(p)]=p
    pending={}
    for p in feeds(TODAY):
        pending[key(p)]=p
    reviews=[]
    for row in raw:
        if row.get('kind')=='growth':
            if not safe_repo(row['repo']):
                raise ValueError('bad repository')
            p=dict(repo=row['repo'],kind='growth',platform='GitHub',date=str(TODAY),
                   url='https://github.com/'+row['repo']+'/stargazers')
        else:
            p=post(row,TODAY)
            pending[key(p)]=p
        if row.get('reviewed') is True:
            if p['kind']!='growth':
                if key(p) not in links or 'observed' in p:
                    links[key(p)]=p
            reviews.append((p,row.get('items',[])))
    # Rotate limited public lookups and keep the last observed date on errors.
    targets={p['url']:p for p in links.values() if p['platform'] in ('Bilibili|B 站','V2EX')}
    updated={}
    for p in sorted(targets.values(),key=lambda p:p.get('observed',''))[:14]:
        if p.get('observed')==str(TODAY):
            continue
        try:
            counts=live_counts(p)
            updated[p['url']]=counts
        except Exception as err:
            print('Post refresh skipped:',p['url'],type(err).__name__)
    for k,p in links.items():
        if p['url'] in updated:
            links[k]=post({**p,**updated[p['url']]},TODAY)
    prior=read(CACHE/'history.json',{})
    prior={d:v for d,v in prior.items() if str(TODAY-timedelta(days=7))<=d<str(TODAY)}
    names={**approved,**{p['repo'].lower():p['repo'] for p in pending.values()}}
    names.update({p['repo'].lower():p['repo'] for p,_ in reviews})
    names.update({r.lower():r for r in search(TODAY)})
    for batch in reversed(sorted(prior)):
        for r in prior[batch]:
            if len(names)<260:
                names.setdefault(r,r)
    records=snapshot(list(names.values()))
    if len(records)<max(1,len(approved)*.8):
        raise RuntimeError('too few GitHub results, previous index preserved')
    history=historical(TODAY)
    for r,x in records.items():
        previous={d:v[r] for d,v in prior.items() if r in v}
        previous.update(history.get(r,{}))
        x.update(growth(x['stars'],previous,TODAY))
    prior[str(TODAY)]={r:x['stars'] for r,x in records.items()}
    save(CACHE/'history.json',prior)
    queue=[]
    for r,x in records.items():
        posts=[p for p in pending.values() if p['repo'].lower()==r]
        if r not in approved or posts:
            queue.append(dict(**x,posts=posts,listed=r in approved))
    queue.sort(key=lambda x:(len(x['posts']),sum(p.get('replies',0) for p in x['posts']),
                             x.get('gain',0)/x.get('days',1),x['stars']),reverse=True)
    save(CACHE/'queue.json',queue)
    domestic=[x for x in queue if any(p['platform'] not in ('Reddit','Hacker News','YouTube') for p in x['posts'])]
    save(CACHE/'china.json',domestic)
    print('Domestic queue:',len(domestic))
    print('Public GH snapshots:',len(records),'queue:',len(queue),'direct links:',len(pending))
    if not args.publish:
        return
    if old.get('date','')>str(TODAY):
        raise ValueError('refusing to move snapshot back in time')
    count=sum(x['social'].get('checked')==str(TODAY) for x in picks['items'])
    for p,items in reviews:
        r=p['repo'].lower()
        for x in items:
            if any(existing['url']==x['url'] for existing in picks['items']):
                continue
            if count>=12:
                raise ValueError('daily limit')
            if p['kind']=='growth' and records[r].get('gain',0)<25*records[r].get('days',1):
                raise ValueError('needs measured growth')
            item=check_item(x,p,records[r],agents,seen,ids)
            picks['items'].append(item)
            ids.add(item['id'])
            seen.add((r,SOURCE.fullmatch(item['url'])[3].lower()))
            approved[r]=p['repo']
            count+=1
    for item in picks['items']:
        s=item['social']
        if s['kind']!='growth':
            r='/'.join(item['url'].split('/')[3:5])
            p=links.get(key(dict(s,repo=r)))
            if p:
                s['date']=p['date']
    picks['items'].sort(key=lambda x:x['social']['date'],reverse=True)
    public={r:{k:v for k,v in x.items() if k in ('stars','gain','days','repo')}
            for r,x in sorted(records.items()) if r in approved}
    if len(public)<len(old['repos'])*.85:
        raise RuntimeError('unexpected drop in coverage')
    posts=[p for p in links.values() if p['repo'].lower() in approved]
    watch=dict(date=str(TODAY),repos=public,posts=sorted(posts,key=lambda p:(p['date'],p['url'],p['repo']),reverse=True))
    save(WATCH,watch)
    save(PICKS,picks)
    print('Tracked:',len(public),'verified links:',len(posts),'new today:',count)


if __name__=='__main__':
    main()
