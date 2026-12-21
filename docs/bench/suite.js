'use strict';
// The oracle is defined by mutations of known-good rows, independently of the checker.
const POTests=(()=>{
  const names=['Reordered lines|乱序但内容一致','Equivalent decimals|小数格式等价','Offsetting amounts|金额一增一减','Later delivery|交期推迟','Missing line|缺行','Extra line|多行','Changed unit|单位变化','Changed currency|币种变化','Substitute SKU|替换料号','Two fields on one line|同一行多处改变','Duplicate line ID|行号重复','Invalid date|日期无效'];
  const keys='po,line,sku,qty,unit,unit_price,currency,delivery_date';
  const headers='采购单号,行号,料号,数量,单位,单价,币种,交期';
  function fixture(type,n){
    const po='DEMO-'+(2000+n),q=40+2*n,price=20+n;
    const a=Array.from({length:4+n%5},(_,i)=>[po,String((i+1)*10).padStart(3,'0'),'PART-'+(100+n*9+i),q+i,'EA',price+i,'USD','2027-04-12']);
    const b=a.map(row=>[...row]),changes=[];
    const x=n%a.length,y=(x+1)%a.length;
    const change=(i,k,value)=>{b[i][k]=value;changes.push(a[i][1]+'.'+keys.split(',')[k])};
    switch(type){
      case 1:b[x][5]+='.000';b[x][3]+='.0';break;
      case 2:// Swap quantity/price pairs while preserving the total.
        change(x,3,a[y][3]);change(y,3,a[x][3]);
        change(x,5,a[y][5]);change(y,5,a[x][5]);break;
      case 3:change(x,7,'2027-04-19');break;
      case 4:changes.push(b.splice(x,1)[0][1]+'.missing');break;
      case 5:b.push([po,'099','EXTRA',5,'EA',4,'USD','2027-04-12']);changes.push('099.extra');break;
      case 6:change(x,4,'BOX');break;
      case 7:change(x,6,'EUR');break;
      case 8:change(x,2,'SUB-'+n);break;
      case 9:change(x,3,a[x][3]+3);change(x,7,'2027-04-15');break;
      case 10:b.push([...b[x]]);changes.push('REJECT');break;
      case 11:b[x][7]='2027-02-29';changes.push('REJECT');break;
    }
    function csv(rows,header){return [header,...rows.map(row=>row.join(','))].join('\r\n')+'\r\n'}
    const id='T'+String(type+1).padStart(2,'0')+'-'+String(n).padStart(2,'0');
    return {id,type,po:csv(a,keys),reply:csv(b.reverse(),n%2?headers:keys),expected:changes.sort()};
  }
  const cases=names.flatMap((_,i)=>Array.from({length:20},(_,n)=>fixture(i,n+1)));
  function predict(checker){
    return Object.fromEntries(cases.map(c=>{
      try{
        const result=checker.compare(c.po,c.reply);
        return [c.id,result.rows.flatMap(r=>r.changes.map(k=>r.line+'.'+k)).sort()];
      }catch(e){
        if(/duplicate line|delivery_date YYYY-MM-DD/.test(e.message))return [c.id,['REJECT']];
        throw e;
      }
    }));
  }
  function grade(predictions){
    if(!predictions||typeof predictions!=='object'||Array.isArray(predictions))throw Error('JSON object required');
    const ids=new Set(cases.map(c=>c.id));
    if(!Object.keys(predictions).length||Object.keys(predictions).some(id=>!ids.has(id)))throw Error('Unknown or empty case IDs');
    const rows=cases.map(c=>{
      const result=predictions[c.id];
      if(result!==undefined&&(!Array.isArray(result)||result.some(s=>typeof s!=='string'||s.length>60)))throw Error('Expected string arrays');
      const actual=result?[...result].sort():null;
      return {id:c.id,type:c.type,expected:c.expected,actual,pass:JSON.stringify(actual)===JSON.stringify(c.expected)};
    });
    return {rows,passed:rows.filter(r=>r.pass).length,answered:Object.keys(predictions).length,total:cases.length};
  }
  return {names,cases,predict,grade};
})();
if(typeof module!=='undefined')module.exports=POTests;
