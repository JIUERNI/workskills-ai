"""Create two root-level files per WorkBuddy draft dataset. Never uploads anything."""
import json
from pathlib import Path
import zipfile
root = Path(__file__).resolve().parents[2]/'docs'/'field'
pack = json.loads((root/'cases.json').read_text(encoding='utf-8'))
def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',',':'))

for mode in ('direct','checklist'):
    header = {"dataset_name":pack['version']+'-'+mode, "profile":{
        "dimensions":[{"key":"task_completion","name":"判断正确","weight":0.9},
                      {"key":"instruction_follow","name":"输出格式","weight":0.1}],
        "aggregation":{"pass_threshold":100,"excellent_threshold":100}}}
    rows = []
    for row in pack["rows"]:
        if row["mode"] != mode:
            continue
        expected = 'Yes' if row['expected']=='Y' else 'No'
        rows.append(encode(dict(case_name=row['id'], user_question=row['prompt'],
          expected=expected, difficulty="easy", case_type="boundary",
          checklist_by_dim={"task_completion":["判断应为 "+expected],"instruction_follow":["去除首尾空白后只含 Yes 或 No。"]},
          anchors_by_dim={"task_completion":{"0":"错误、矛盾或无结论","10.0":"明确给出正确判断"},
                          "instruction_follow":{"0":"含多余内容或未作答","10.0":"符合格式"}})))
    assert len(rows)==200
    with zipfile.ZipFile(root/('workbuddy-'+mode+'.zip'),'w') as archive:
        for name,body in [('header.json',encode(header)),('cases.jsonl','\n'.join(rows)+'\n')]:
            entry=zipfile.ZipInfo(name)
            entry.create_system=3
            archive.writestr(entry,body.encode('utf-8'),compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(root/('workbuddy-'+mode+'.zip')) as archive:
        assert archive.testzip() is None
        assert len({json.loads(line)["case_name"] for line in archive.read("cases.jsonl").splitlines()})==200
