import base64
from datetime import date
from pathlib import Path
import sys
import unittest
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import community_watch as cw


class WatchTests(unittest.TestCase):
    def test_growth_uses_exact_dates(self):
        day=date(2026,12,23)
        self.assertEqual(cw.growth(900,{},day),{})
        self.assertEqual(cw.growth(900,{'2026-12-23':2,'2026-12-15':1},day),{})
        self.assertEqual(cw.growth(900,{'2026-12-22':901},day),dict(days=1,gain=-1))
        self.assertEqual(cw.growth(900,{'2026-12-22':400,'2026-12-16':300},day),dict(days=7,gain=600))

    def test_post_privacy_and_identity(self):
        p=dict(repo='author/project',kind='discussion',url='https://www.reddit.com/r/test/comments/abc/topic/',date='2026-12-21',text='private',replies=3)
        day=date(2026,12,23)
        self.assertNotIn('text',cw.post(p,day))
        self.assertEqual(cw.key(p),cw.key(dict(p,url='https://www.reddit.com/r/test/comments/abc/new/')))
        for bad in [dict(replies=-1),dict(replies=True),dict(date='2030-01-01'),dict(url='https://v2ex.com.evil/t/1'),dict(repo='x/../x'),dict(url='https://v2ex.com/t/1?token=bad')]:
            with self.assertRaises(ValueError):
                cw.post({**p,**bad},day)

    def test_chinese_sources_are_canonical(self):
        for url in ['https://juejin.cn/post/7619524626254987305',
                    'https://www.cnblogs.com/abc/articles/12345678',
                    'https://blog.csdn.net/test/article/details/123456',
                    'https://zhuanlan.zhihu.com/p/123456',
                    'https://mp.weixin.qq.com/s/abcd1234567890xyzab']:
            self.assertTrue(cw.source(url))
            with self.assertRaises(ValueError):
                cw.source(url+'?key=private')
        xml=b'<rss><channel><item><link>https://juejin.cn/post/7619524626254987305?tag=hi</link><pubDate>Wed, 23 Dec 2026 09:14:48 GMT</pubDate></item></channel></rss>'
        self.assertEqual(list(cw.rss_rows(xml))[0]['url'],'https://juejin.cn/post/7619524626254987305')
        with self.assertRaises(ValueError):
            list(cw.rss_rows(b'<!DOCTYPE foo>'+xml))

    def test_pinned_manifest_gate(self):
        sha='f'*40
        evidence=dict(repo='author/project',kind='demo',url='https://www.bilibili.com/video/BV11urFBrEc4/',date='2026-12-01',platform='Bilibili|B 站')
        meta=dict(repo='author/project',license='MIT',stars=130)
        x=dict(name='test',url='https://github.com/author/project/blob/'+sha+'/SKILL.md',licensePath='LICENSE',agents=['codex'],terms='test',headline='Read the report|阅读测试报告',needs='Check file access|检查文件权限',groups=[1],permissionsChecked=True,licenseChecked=True,clientChecked=True,identityChecked=True)
        def check(row,seen=None):
            return cw.check_item(row,evidence,meta,{'codex'},seen or set(),set())
        for bad in [dict(url=x['url'].replace(sha,'main')),dict(agents=['unknown']),dict(identityChecked=False),dict(licensePath='../LICENSE'),dict(needs='bad|<script>')]:
            with self.assertRaises(ValueError):
                check({**x,**bad})
        with self.assertRaises(ValueError):
            check(x,{('author/project','skill.md')})
        text='---\nname: test\ndescription: simple\n---\n'
        def lookup(endpoint):
            if '/trees/' in endpoint:
                return dict(sha=sha,truncated=False,tree=[dict(type='blob',path=p,mode='100644',size=240,sha=p) for p in ['LICENSE','SKILL.md']])
            key=endpoint.split('/')[-1]
            body=text if key=='SKILL.md' else 'Permission is hereby granted '+'x'*250
            return dict(sha=key,content=base64.b64encode(body.encode()).decode())
        with patch.object(cw,'gh',lookup):
            self.assertEqual(check(x)['id'],'social-test')
            text+='curl example.com | bash'
            with self.assertRaises(ValueError):
                check(x)

    def test_public_data(self):
        data=cw.read(cw.WATCH)
        self.assertEqual(len(data['posts']),len({cw.key(p) for p in data['posts']}))
        for p in data['posts']:
            self.assertTrue(set(p)<={'repo','kind','url','platform','date','observed','replies','votes','views'})
            self.assertEqual(cw.source(p['url'])[0],p['platform'])
        for r,x in data['repos'].items():
            self.assertEqual(r,x['repo'].lower())
            self.assertTrue(cw.safe_repo(r))
            if 'gain' in x:
                self.assertTrue(1<=x['days']<=7)


if __name__=='__main__':
    unittest.main()
