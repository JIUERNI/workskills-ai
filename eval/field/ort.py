"""Score the two allowed next tokens using a local, pinned ONNX model. No network."""
import argparse
import datetime as dt
import hashlib
import json
from pathlib import Path
import time

import numpy as np
import onnxruntime as ort
import tokenizers

SHA = "41834041ab1b29eff9fc592f1a29a1844133aea35832ea9fa91682be13016100"
TOKENIZER_BLOB = "d24314ef7f0afd1b678c2e24c767e19f24f86b0e"
def now():
    return dt.datetime.now(dt.timezone.utc).isoformat()

def main():
    parser = argparse.ArgumentParser()
    for arg in ("inputs","model_dir","out"):
        parser.add_argument(arg,type=Path)
    parser.add_argument("--device-label",required=True)
    args = parser.parse_args()
    data = json.loads(args.inputs.read_text(encoding="utf-8"))
    digest = hashlib.sha256(json.dumps(data["rows"], ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()
    if args.out.exists() or digest != data["digest"]:
        raise ValueError("Check the prompt digest and choose an unused output path")
    model = args.model_dir/"model_int8.onnx"
    tokenizer = args.model_dir/"tokenizer.json"
    with model.open("rb") as src:
        actual = hashlib.file_digest(src,"sha256").hexdigest()
    raw = tokenizer.read_bytes()
    if actual != SHA or hashlib.sha1(f"blob {len(raw)}\0".encode()+raw).hexdigest() != TOKENIZER_BLOB:
        raise ValueError("Unexpected weights or tokenizer")
    started = now()
    tok = tokenizers.Tokenizer.from_file(str(tokenizer))
    if [tok.encode(s).ids for s in ("Yes","No")] != [[9454],[2753]]:
        raise ValueError("Unexpected Yes/No tokenization")
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 4
    opts.enable_cpu_mem_arena = False
    session = ort.InferenceSession(str(model), opts, providers=["CPUExecutionProvider"])
    empty = {v.name:np.zeros((1,2,0,64),dtype=np.float32) for v in session.get_inputs() if v.name.startswith("past_key_values.")}

    def ask(prompt):
        begin = time.perf_counter()
        text = ("<|im_start|>system\nYou are Qwen, created by Alibaba Cloud. You are a helpful assistant.<|im_end|>\n"
                "<|im_start|>user\n"+prompt+"<|im_end|>\n<|im_start|>assistant\n")
        ids = np.array([tok.encode(text).ids],dtype=np.int64)
        n = ids.shape[1]
        logits = session.run(["logits"],{**empty, "input_ids":ids,"attention_mask":np.ones_like(ids),
                              "position_ids":np.arange(n,dtype=np.int64)[None,:]})[0][0,-1,[9454,2753]]
        a,b = map(float,logits)
        if not np.isfinite(logits).all():
            raise ValueError("Nonfinite logits")
        answer = "Y" if a>b else "N" if a<b else "INVALID"
        return [answer,round((time.perf_counter()-begin)*1000,1),n]

    ask("Respond with Yes.")
    answers = []
    for row in data["rows"]:
        answers.append([row["id"],*ask(row["prompt"])])
        if len(answers)%50 == 0:
            print(len(answers),"complete",flush=True)
    run = dict(runtime="ONNX Runtime "+ort.__version__,model="Qwen2.5-0.5B-Instruct",format="ONNX INT8",
               sha=SHA,decoder="token-logits",device=args.device_label,completed=now(),answers=answers)
    with args.out.open("x",encoding="utf-8") as f:
        json.dump(dict(version=data["version"],digest=digest,started=started,runs=[run]),f,ensure_ascii=False,separators=(",",":"))
        f.write("\n")

if __name__ == "__main__":
    main()
