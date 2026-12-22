"""Offline tests for untrusted feed boundaries and update safety."""
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import extension_watch as w

class Watch(unittest.TestCase):
    def test_local_packages_only(self):
        path='pkg/.cursor-plugin/plugin.json'
        plugins=[{'source':s} for s in ['pkg','../pkg','bad','https://other.test',{'source':'github'}]]
        paths, skipped=w.discover('cursor',{path:1,'../'+path:2},json.dumps({'plugins':plugins}))
        self.assertEqual(([path],4),(list(paths),skipped))
        with self.assertRaises(ValueError):
            w.discover('cursor',{},'{"plugins":[]}')
        with self.assertRaises(ValueError):
            w.discover('cursor',{path:1},'{"plugins":[{"source":"pkg"},{"source":"pkg"}]}')

    def test_license_or_permissions_must_match(self):
        src=dict(revision='f'*40)
        meta=dict(licensePath='LICENSE',fingerprint='0'*24)
        note=dict(headline='Practice|分阶段练习',terms='学习',groups='6',access='Test only|测试数据',fingerprint='0'*24)
        manifest=dict(name='teaching',version='1.0.0',description='Test a practice plan')
        def check(terms,**flags):
            with patch.object(w,'raw',side_effect=[terms,json.dumps(dict(manifest,**flags))]):
                return w.package('cursor','teaching/.cursor-plugin/plugin.json',meta,src,note)
        terms='Apache License Version 2.0 END OF TERMS AND CONDITIONS'
        with self.assertRaises(ValueError):check('unknown')
        with self.assertRaises(ValueError):check(terms)
        with self.assertRaises(ValueError):check(terms+' additional restrictions')
        with patch.object(w,'license_info',return_value='Apache-2.0'):
            with self.assertRaises(ValueError):check(terms,license='MIT')
            with self.assertRaises(ValueError):check(terms,hooks={'run':'anything'})
            with self.assertRaises(ValueError):check(terms,name='other')
            self.assertEqual(check(terms)[1]['scope'],'repository')

    def test_outages_and_drift_preserve_last_pin(self):
        initial=w.read(w.PUBLIC,None)
        row=initial['items'][0]
        key=row['id'].split('-')[1]
        src=next(s for s in initial['sources'] if s['id']==key)
        with tempfile.TemporaryDirectory() as folder:
            db=Path(folder)/'db.json'
            baseline=dict(items=[row],checks={row['id']:initial['checks'][row['id']]},sources=[src])
            w.save(db,baseline)
            with patch.multiple(w,PUBLIC=db,CACHE=Path(folder),SOURCES={key:w.SOURCES[key]}), \
                 patch.object(w,'validate_note'),patch.object(w.subprocess,'check_output',return_value=b'[]'):
                with patch.object(w,'poll',return_value=(None,{})):
                    with self.assertRaises(RuntimeError):w.main()
                    self.assertEqual(w.read(db,None),baseline)
                path=row['url'].split('/blob/')[1][41:]
                with patch.object(w,'poll',return_value=(src,{path:{'fingerprint':'different'}})):
                    w.main()
                    now=w.read(db,None)
                    self.assertEqual(now['items'],baseline['items'])
                    self.assertEqual(now['checks'][row['id']]['state'],'changed')
                with patch.object(w,'poll',return_value=(src,{})):
                    w.main()
                    self.assertEqual(w.read(db,None)['checks'][row['id']]['state'],'missing')

if __name__=='__main__':
    unittest.main()
