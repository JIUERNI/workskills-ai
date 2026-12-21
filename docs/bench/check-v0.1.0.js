'use strict';
// Shared by the offline page and Node. Amounts use six decimals per factor.
const OrderCheck = (() => {
  const fields = {
    po: ['po','po_number','po_no','purchase_order','采购单号','采购订单号','订单号'],
    line: ['line','line_no','line_number','po_line','行号','订单行号'],
    sku: ['sku','item','part_number','料号','物料编码','产品编码'],
    qty: ['qty','quantity','数量'],
    unit: ['unit','uom','单位','计量单位'],
    unit_price: ['unit_price','price','单价'],
    currency: ['currency','ccy','币种','货币'],
    delivery_date: ['delivery_date','due_date','交货日期','交期']
  };
  function parse(text) {
    if (text.includes('\ufffd') || text.includes('\0')) throw Error('Use UTF-8 CSV / 请另存为 UTF-8 CSV');
    text = text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    const rows = [];
    let row = [], field = '', quoted = false, closed = false;
    for (let i = 0; i <= text.length; i++) {
      const ch = text[i] ?? '\n';
      if (quoted) {
        if (ch !== '"') field += ch;
        else if (text[i+1] === '"') {field += '"'; i++;}
        else {quoted = false; closed = true;}
      } else if (ch === ',' || ch === '\n') {
        row.push(field.trim());
        field = ''; closed = false;
        if (ch === '\n') {
          if (row.length > 1 || row[0]) rows.push(row);
          row = [];
        }
      } else if (ch === '"' && !field && !closed) quoted = true;
      else if (closed || ch === '"') throw Error('Invalid CSV quoting / 引号格式错误');
      else field += ch;
    }
    if (quoted) throw Error('Unclosed CSV quote / 引号未闭合');
    return rows;
  }
  const scale = 1000000n;
  function number(value, key, line) {
    if (!/^\d{1,16}(\.\d{1,6})?$/.test(value)) throw Error(line+' · '+key+' invalid / 数值无效');
    const [whole, frac=''] = value.split('.');
    return BigInt(whole)*scale + BigInt(frac.padEnd(6,'0'));
  }
  function amount(n) {
    const str = (n<0n ? -n : n).toString().padStart(13,'0');
    return (n<0n?'-':'') + str.slice(0,-12)+'.'+str.slice(-12).replace(/0+$/,'').padEnd(2,'0');
  }
  function read(text, source) {
    try {
      const [headers,...records] = parse(text);
      if (!records.length) throw Error('No line items / 没有明细');
      const norm = headers.map(h=>h.toLowerCase().replace(/[\s.-]+/g,'_'));
      const index = {};
      for (const [k,aliases] of Object.entries(fields)) {
        const hits = norm.flatMap((h,i)=>aliases.includes(h)?[i]:[]);
        if (hits.length !== 1) throw Error(k+' missing or ambiguous / 缺少或重复列');
        index[k] = hits[0];
      }
      const lines = new Map(), totals = new Map();
      let po;
      for (const [i,row] of records.entries()) {
        if (row.length !== headers.length) throw Error('#'+(i+2)+' column count / 列数不符');
        const item = {record:i+2};
        for (const [k,col] of Object.entries(index)) {
          const v = row[col];
          if (!v || /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(v))
            throw Error('#'+item.record+' · '+k+' empty or invalid / 为空或含控制符');
          item[k] = v;
        }
        po ??= item.po;
        if (po !== item.po) throw Error('Multiple PO numbers / 请一次核对一个订单');
        const line = item.line;
        if (lines.has(line)) throw Error(line+' duplicate line / 行号重复，请复核分批交货');
        const date = item.delivery_date;
        if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) ||
            new Date(date).toISOString().slice(0,10) !== date) throw Error(line+' · delivery_date YYYY-MM-DD / 交期无效');
        item.currency = item.currency.toUpperCase();
        if (!/^[A-Z]{3}$/.test(item.currency)) throw Error(line+' · currency / 币种须为三位字母');
        const q = number(item.qty,'qty',line), p = number(item.unit_price,'unit_price',line);
        if (q === 0n) throw Error(line+' · qty must be positive / 数量须大于零');
        item.amount = amount(q*p);
        totals.set(item.currency,(totals.get(item.currency) || 0n) + q*p);
        lines.set(line,item);
      }
      return {po,lines,totals};
    } catch (error) {throw Error(source+' · '+error.message);}
  }
  function compare(poText, confirmationText) {
    const a = read(poText,'PO'), b = read(confirmationText,'Confirmation / 回单');
    if (a.po !== b.po) throw Error('PO numbers differ / 两份文件的采购单号不同');
    const rows = [];
    for (const line of new Set([...a.lines.keys(),...b.lines.keys()])) {
      const from = a.lines.get(line) || null, to = b.lines.get(line) || null;
      const changes = [];
      let delta = null;
      if (!from || !to) changes.push(from ? 'missing' : 'extra');
      else {
        for (const k of ['sku','qty','unit','unit_price','currency','delivery_date']) {
          const same = ['qty','unit_price'].includes(k)
            ? number(from[k],k,line)===number(to[k],k,line) : from[k]===to[k];
          if (!same) changes.push(k);
        }
        if (!changes.some(k=>['sku','unit','currency'].includes(k))) {
          const value = r=>number(r.qty,'qty',line)*number(r.unit_price,'unit_price',line);
          delta = amount(value(to)-value(from));
        }
      }
      rows.push({line,from,to,changes,delta});
    }
    const totals = [...new Set([...a.totals.keys(),...b.totals.keys()])].map(currency=>{
      const x = a.totals.get(currency), y = b.totals.get(currency);
      return {currency,po:x===undefined?null:amount(x),confirmation:y===undefined?null:amount(y),
              delta:x===undefined || y===undefined ? null : amount(y-x)};
    });
    return {po:a.po,totals,flagged:rows.filter(r=>r.changes.length).length,rows};
  }
  const labels = {
    qty:['Quantity','数量'],unit_price:['Unit price','单价'],delivery_date:['Delivery date','交期'],
    sku:['SKU','料号'],unit:['Unit','单位'],currency:['Currency','币种'],
    extra:['Only in confirmation','仅回单有此行'],missing:['Missing in confirmation','回单缺行']
  };
  function draft(report,zh=false) {
    if (!report.flagged) return '';
    const body = report.rows.filter(r=>r.changes.length).map(r=>{
      const name = (zh?'行 ':'Line ')+r.line+' ('+(r.from||r.to).sku+')';
      const diff = r.changes.map(k=>labels[k][+zh]+(r.from&&r.to?' '+r.from[k]+' → '+r.to[k]:'')).join(zh?'，':', ');
      return '• '+name+' — '+diff;
    }).join('\n');
    return zh ? '请核对采购单 '+report.po+' 的回单\n\n您好，以下为采购单与回单的差异（原单 → 回单）。\n\n'+body+
      '\n\n请确认能否按原单执行。如需调整，请逐项说明原因并提供更新的回单，供我方审核。谢谢！'
      : 'Clarification requested for '+report.po+'\n\nHello,\n\nCould you check these differences (PO → confirmation)?\n\n'+body+
      '\n\nCan you meet the original terms? If changes are needed, please explain each one and send an updated confirmation for review.\n\nThank you.';
  }
  return {compare,draft,labels};
})();
if (typeof module !== 'undefined') {
  module.exports = OrderCheck;
  if (require.main === module) {
    const fs = require('node:fs');
    try {
      const args = process.argv.slice(2);
      if (args.length !== 2) throw Error('Usage: node check.js po.csv confirmation.csv');
      const report = OrderCheck.compare(...args.map(p=>fs.readFileSync(p,'utf8')));
      console.log(JSON.stringify({...report,draft_en:OrderCheck.draft(report),draft_zh:OrderCheck.draft(report,true)},null,2));
    } catch (error) { console.error(error.message); process.exitCode = 2; }
  }
}
