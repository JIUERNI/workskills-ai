'use strict';
// File-level findings are valid only for the reviewed upstream revision.
const sourceRights=(()=>{
 const reviewed={
  "quote-audit":["jordan-partstrade/trade-agent-skills","90219fa69f60c1866e1f873ee986cd579f203960","root","LICENSE"],
  "invoice-builder":["jordan-partstrade/trade-agent-skills","90219fa69f60c1866e1f873ee986cd579f203960","root","LICENSE"],
  "landed-cost":["jordan-partstrade/trade-agent-skills","90219fa69f60c1866e1f873ee986cd579f203960","root","LICENSE"],
  "whatsapp-rfq":["jordan-partstrade/trade-agent-skills","90219fa69f60c1866e1f873ee986cd579f203960","root","LICENSE"],
  "ark-bid-review":["anlaiye/ark-ai-bid-agent","27f271f557019a7129a84e5ee5e57d9dbbe4b3e4","unknown","skills/ark-bid-review/SKILL.md"],
  "pdf":["openai/skills","49f948faa9258a0c61caceaf225e179651397431","apache","skills/.curated/pdf/LICENSE.txt"],
  "transcribe":["openai/skills","49f948faa9258a0c61caceaf225e179651397431","apache","skills/.curated/transcribe/LICENSE.txt"],
  "supplier-quote-request":["anthropics/claude-plugins-official","c9308d8f85c0dd11919e9c9620743e5246980241","apache","plugins/claude-for-manufacturing/LICENSE"],
  "amazon-listing-optimization":["nexscope-ai/Amazon-Skills","2bcb8cb019cfac6a1e420b11f86209df5ea47686","root","LICENSE"],
  "build-dashboard":["anthropics/knowledge-work-plugins","cda82fc853026cda5cfac488ea6d931cf5c89859","apache","data/LICENSE"],
  "draft-response":["anthropics/knowledge-work-plugins","cda82fc853026cda5cfac488ea6d931cf5c89859","apache","customer-support/LICENSE"],
  "validate-data":["anthropics/knowledge-work-plugins","cda82fc853026cda5cfac488ea6d931cf5c89859","apache","data/LICENSE"],
  "ticket-triage":["anthropics/knowledge-work-plugins","cda82fc853026cda5cfac488ea6d931cf5c89859","apache","customer-support/LICENSE"],
  "content-creation":["anthropics/knowledge-work-plugins","cda82fc853026cda5cfac488ea6d931cf5c89859","apache","marketing/LICENSE"],
  "account-research":["anthropics/knowledge-work-plugins","cda82fc853026cda5cfac488ea6d931cf5c89859","apache","partner-built/common-room/LICENSE"],
  "inventory-demand-planning":["affaan-m/ECC","40de59afeb0e345d880c9847ee7e4abaf77a918e","header","docs/zh-CN/skills/inventory-demand-planning/SKILL.md"],
  "markdown-mermaid-writing":["K-Dense-AI/scientific-agent-skills","e4e38c16181e688f379e7fbe287a9fae882b447d","header","skills/markdown-mermaid-writing/SKILL.md"],
  "nitrosend-email-platform-migration":["sickn33/agentic-awesome-skills","613b1cc27ff4b681fea8002a6220e775c18ddb4a","terms","TERMS.md"],
  "nitrosend-shopify-email-marketing":["sickn33/agentic-awesome-skills","613b1cc27ff4b681fea8002a6220e775c18ddb4a","terms","TERMS.md"],
  "observability-cloud-planning":["sickn33/agentic-awesome-skills","613b1cc27ff4b681fea8002a6220e775c18ddb4a","terms","TERMS.md"],
  "og-social-card-audit":["sickn33/agentic-awesome-skills","613b1cc27ff4b681fea8002a6220e775c18ddb4a","terms","TERMS.md"],
  "anti-ui-slop":["github/awesome-copilot","ff621dadd3b03a0494ee6cc1ed6a51972288839f","folder","skills/anti-ui-slop/LICENSE"],
  "phoenix-cli":["github/awesome-copilot","ff621dadd3b03a0494ee6cc1ed6a51972288839f","header","skills/phoenix-cli/SKILL.md"],
  "phoenix-evals":["github/awesome-copilot","ff621dadd3b03a0494ee6cc1ed6a51972288839f","header","skills/phoenix-evals/SKILL.md"],
  "phoenix-tracing":["github/awesome-copilot","ff621dadd3b03a0494ee6cc1ed6a51972288839f","header","skills/phoenix-tracing/SKILL.md"],
  "pinecone-rag":["github/awesome-copilot","ff621dadd3b03a0494ee6cc1ed6a51972288839f","header","skills/pinecone-rag/SKILL.md"],
  "hivemind":["alirezarezvani/claude-skills","40b19f35dbeb989f87fae219f700cbc7af635a61","folder","engineering/hivemind/LICENSE.txt"]
 };
 return item=>{
  if(item.repo.startsWith('JIUERNI/'))return {label:'',url:''};
  const row=Object.hasOwn(reviewed,item.id)?reviewed[item.id]:null;
  const known=row&&row[0]===item.repo&&row[1]===item.sha;
  const kind=known?row[2]:'', file=known?row[3]:item.path;
  const url='https://github.com/'+item.repo+'/blob/'+item.sha+'/'+file.split('/').map(encodeURIComponent).join('/');
  const labels={
   header:'Repo MIT · SKILL.md Apache-2.0 · Verify terms|仓库 MIT · 文件声明 Apache-2.0 · 需核实',
   folder:'Repo MIT · Folder Apache-2.0 · Verify terms|仓库 MIT · 子目录 Apache-2.0 · 需核实',
   terms:'Check the content terms and individual licenses|请核对内容条款和单项许可',
   unknown:'License unconfirmed · Source only|授权未确认 · 仅供查看来源',
   root:'See repository license · Verify individual terms|见仓库许可 · 请核对单项授权',
   apache:'Directory license · Apache-2.0|所在目录许可 · Apache-2.0'
  };
  const repo=item.license||'';
  const label=labels[kind]||(repo?'Repository only · '+repo+'|仅仓库标注 · '+repo:'License unconfirmed · Check source|授权未确认 · 查看来源');
  return {url,label,conflict:kind==='header'||kind==='folder'};
 };
})();
if(typeof module!=='undefined')module.exports=sourceRights;
