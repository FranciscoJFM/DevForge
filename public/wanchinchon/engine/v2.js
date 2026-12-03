/** Wanchinchon parser for versioned 0.2-0.7 syntax. No eval. */
export class Wan2Error extends Error {constructor(message,line=0,column=1){super(`${line?`Línea ${line}, columna ${column}: `:''}${message}`);this.name='Wan2Error';this.line=line;this.column=column;}}
const ID='[\\p{L}_][\\p{L}\\p{N}_]*';
const nameRe=new RegExp(`^${ID}$`,'u');
const typeNames=new Set(['texto','numero','decimal','logico','nada']);
function clean(s){let quote=null,escape=false;for(let i=0;i<s.length;i++){const c=s[i];if(escape){escape=false;continue;}if(c==='\\'&&quote){escape=true;continue;}if(quote){if(c===quote)quote=null;continue;}if(c==='"'||c==="'"){quote=c;continue;}if(c==='#')return s.slice(0,i);}return s;}
function decodeCharacter(raw,line,col){
 let value='';
 for(let i=0;i<raw.length;){
  if(raw[i]!=='\\'){
   const point=raw.codePointAt(i);
   if(point>=0xd800&&point<=0xdfff)throw new Wan2Error('El caracter debe ser un punto Unicode valido',line,col);
   value+=String.fromCodePoint(point);
   i+=point>0xffff?2:1;
   continue;
  }
  const escaped=raw[i+1];
  if(escaped==='n'){value+='\n';i+=2;continue;}
  if(escaped==='r'){value+='\r';i+=2;continue;}
  if(escaped==='t'){value+='\t';i+=2;continue;}
  if(escaped==='0'){value+='\0';i+=2;continue;}
  if(escaped==='\\'){value+='\\';i+=2;continue;}
  if(escaped==="'"){value+="'";i+=2;continue;}
  if(escaped==='u'){
   let hex,end,braced=false;
   if(raw[i+2]==='{'){
    braced=true;
    end=raw.indexOf('}',i+3);
    if(end<0)throw new Wan2Error('Escape Unicode invalido',line,col);
    hex=raw.slice(i+3,end);
    if(!/^[\da-fA-F]{1,6}$/u.test(hex))throw new Wan2Error('Escape Unicode invalido',line,col);
    i=end+1;
   }else{
    hex=raw.slice(i+2,i+6);
    if(!/^[\da-fA-F]{4}$/u.test(hex))throw new Wan2Error('Escape Unicode invalido',line,col);
    i+=6;
   }
   const point=Number.parseInt(hex,16);
   if(point>0x10ffff||braced&&point>=0xd800&&point<=0xdfff)throw new Wan2Error('El escape debe representar un punto Unicode valido',line,col);
   value+=braced?String.fromCodePoint(point):String.fromCharCode(point);
   continue;
  }
  throw new Wan2Error('Escape de caracter invalido',line,col);
 }
 const points=[];
 for(let i=0;i<value.length;i++){
  const point=value.charCodeAt(i);
  if(point>=0xd800&&point<=0xdbff){
   const low=value.charCodeAt(i+1);
   if(!(low>=0xdc00&&low<=0xdfff))throw new Wan2Error('El caracter debe ser un punto Unicode valido',line,col);
   points.push(value.slice(i,i+2));
   i++;
  }else if(point>=0xdc00&&point<=0xdfff)throw new Wan2Error('El caracter debe ser un punto Unicode valido',line,col);
  else points.push(value[i]);
 }
 if(points.length!==1)throw new Wan2Error('Un caracter debe contener exactamente un punto Unicode',line,col);
 return value;
}
function tokenize(s,line,allowCharacters=false,allowCollections=false){const tokens=[];let i=0;while(i<s.length){if(/\s/u.test(s[i])){i++;continue;}const col=i+1;const tail=s.slice(i);let m;
if(s[i]==='"'){let j=i+1,esc=false;for(;j<s.length;j++){if(esc){esc=false;continue;}if(s[j]==='\\'){esc=true;continue;}if(s[j]==='"')break;}if(j>=s.length)throw new Wan2Error('Texto sin cerrar',line,col);let val;try{val=JSON.parse(s.slice(i,j+1));}catch{throw new Wan2Error('Escape de texto inválido',line,col);}tokens.push({k:'lit',v:val,col});i=j+1;continue;}
if(s[i]==="'"){if(!allowCharacters)throw new Wan2Error('Los literales de caracter requieren Wanchinchon 0.6',line,col);let j=i+1,esc=false;for(;j<s.length;j++){if(esc){esc=false;continue;}if(s[j]==='\\'){esc=true;continue;}if(s[j]==="'")break;}if(j>=s.length)throw new Wan2Error('Caracter sin cerrar',line,col);tokens.push({k:'lit',v:decodeCharacter(s.slice(i+1,j),line,col),col});i=j+1;continue;}
if(s[i]==='['||s[i]===']'){if(!allowCollections)throw new Wan2Error('Las listas requieren Wanchinchon 0.7',line,col);tokens.push({k:s[i],v:s[i],col});i++;continue;}
if((m=tail.match(/^(?:\d+(?:\.\d+)?|\.\d+)/))){tokens.push({k:'lit',v:Number(m[0]),col});i+=m[0].length;continue;}
if((m=tail.match(new RegExp(`^${ID}`,'u')))){const v=m[0];tokens.push(['verdadero','falso'].includes(v)?{k:'lit',v:v==='verdadero',col}:{k:'id',v,col});i+=v.length;continue;}
if((m=tail.match(/^(==|!=|>=|<=|&&|\|\||[+*\/%!()<>.,\-])/))){tokens.push({k:m[0],v:m[0],col});i+=m[0].length;continue;}
throw new Wan2Error(`Carácter inválido «${s[i]}»`,line,col);
}tokens.push({k:'eof',col:s.length+1});return tokens;}
export function expression(text,line,{allowCharacters=false,allowCollections=false}={}){if(/^crea\s+/u.test(text.trim())){const inner=expression(text.trim().replace(/^crea\s+/u,''),line,{allowCharacters,allowCollections});if(inner.t!=='call'||inner.fn.t!=='get')throw new Wan2Error('«crea» requiere Nombre(argumentos)',line);return {t:'construct',name:inner.fn.name,args:inner.args};}const ts=tokenize(text,line,allowCharacters,allowCollections);let p=0;const peek=()=>ts[p],take=()=>ts[p++];const expect=k=>{if(peek().k!==k)throw new Wan2Error(`Se esperaba «${k}»`,line,peek().col);return take();};
const bp={'||':1,'&&':2,'==':3,'!=':3,'<':4,'>':4,'<=':4,'>=':4,'+':5,'-':5,'*':6,'/':6,'%':6};
function parse(min=0){let t=take(),left;if(t.k==='lit')left={t:'lit',v:t.v};else if(t.k==='id')left={t:'get',name:t.v};else if(t.k==='('){left=parse();expect(')');}else if(t.k==='['){const items=[];if(peek().k!==']'){do{items.push(parse());if(peek().k!==',')break;take();}while(true);}expect(']');left={t:'list',items};}else if(t.k==='!'||t.k==='-')left={t:'unary',op:t.k,expr:parse(7)};else throw new Wan2Error('Se esperaba una expresión',line,t.col);
while(true){const k=peek().k;if(k==='.'&&8>=min){take();left={t:'member',base:left,name:expect('id').v};continue;}if(k==='('&&8>=min){take();const args=[];if(peek().k!==')'){do{args.push(parse());if(peek().k!==',')break;take();}while(true);}expect(')');left={t:'call',fn:left,args};continue;}if(k==='['&&8>=min){take();const index=parse();expect(']');left={t:'index',base:left,index};continue;}const power=bp[k]??0;if(!power||power<min)break;take();left={t:'binary',op:k,left,right:parse(power+1)};}return left;}
const ast=parse();if(peek().k!=='eof')throw new Wan2Error('Símbolos inesperados al final de la expresión',line,peek().col);return ast;}
function argsSpec(raw,line){if(!raw.trim())return [];return raw.split(',').map(x=>{const m=x.trim().match(new RegExp(`^(${ID})\\s*:\\s*(${ID})$`,'u'));if(!m)throw new Wan2Error('Parámetro inválido (usa nombre: tipo)',line);return {name:m[1],type:m[2]};});}
function statement(t,line,ctx,{allowCharacters=false,allowControlFlow=false,allowCollections=false}={}){let m;const parseExpression=text=>expression(text,line,{allowCharacters,allowCollections});
if((m=t.match(new RegExp(`^(chon|fijo)\\s+(${ID})(?:\\s*:\\s*(${ID}))?\\s*=\\s*(.+)$`,'u'))))return {t:'declare',mutable:m[1]==='chon',name:m[2],type:m[3]??null,expr:parseExpression(m[4]),line};
if((m=t.match(/^dice\s+(.+)$/u)))return {t:'print',expr:parseExpression(m[1]),line};
if((m=t.match(new RegExp(`^devuelve(?:\\s+(.+))?$`,'u'))))return {t:'return',expr:m[1]?parseExpression(m[1]):null,line};
if(allowCollections&&(m=t.match(new RegExp(`^(?:cambia\\s+)?(${ID})\\s*\\[(.+)\\]\\s*=\\s*(.+)$`,'u'))))return {t:'assignIndex',name:m[1],index:parseExpression(m[2]),expr:parseExpression(m[3]),line};
if((m=t.match(new RegExp(`^cambia\\s+(${ID}(?:\\.${ID})?)\\s*=\\s*(.+)$`,'u'))))return {t:'assign',target:m[1].split('.'),expr:parseExpression(m[2]),line};
if((m=t.match(new RegExp(`^(${ID}(?:\\.${ID})?)\\s*=\\s*(.+)$`,'u'))))return {t:'assign',target:m[1].split('.'),expr:parseExpression(m[2]),line};
if((m=t.match(new RegExp(`^mueve\\s+(${ID})\\s+a\\s+(${ID})$`,'u'))))return {t:'move',name:m[1],target:m[2],line};
if((m=t.match(/^emite\s+(.+)$/u)))return {t:'emit',event:event(m[1],line),line};
if((m=t.match(/^ocurre\s+(.+)$/u)))return {t:'emit',event:event(m[1],line),line};
if(allowControlFlow&&(m=t.match(/^mientras\s+(.+)$/u)))return {t:'while',test:parseExpression(m[1]),body:[],line,block:true};
if(allowControlFlow&&(m=t.match(new RegExp(`^para\\s+(${ID})\\s+desde\\s+(.+)\\s+hasta\\s+(.+?)(?:\\s+paso\\s+(.+))?$`,'u'))))return {t:'for',name:m[1],start:parseExpression(m[2]),end:parseExpression(m[3]),step:m[4]?parseExpression(m[4]):{t:'lit',v:1},body:[],line,block:true};
if(allowControlFlow&&t==='rompe')return {t:'break',line};
if(allowControlFlow&&t==='continua')return {t:'continue',line};
if((m=t.match(/^si\s+(.+)$/u)))return {t:'if',test:parseExpression(m[1]),body:[],elseBody:null,line,block:true};
if((m=t.match(/^repite\s+(.+)\s+veces$/u)))return {t:'repeat',count:parseExpression(m[1]),body:[],line,block:true};
if(t==='sino')return {t:'elseMarker',line};
if((m=t.match(/^(.+)$/u))){const e=expression(m[1],line,{allowCharacters,allowCollections});if(e.t!=='call')throw new Wan2Error(`Instrucción desconocida «${t}»`,line);return {t:'expr',expr:e,line};}
}
function event(raw,line){const m=raw.trim().match(new RegExp(`^(${ID})\\s+(${ID})\\s+(${ID})$`,'u'));if(!m)throw new Wan2Error('Un evento debe ser «Ser acción Ser»',line);return {subject:m[1],verb:m[2],object:m[3]};}
export function parseV2(src,{allowContracts=false,allowEncapsulation=false,strictSymbols=false,allowControlFlow=false,allowCharacters=false,allowCollections=false}={}){if(allowCollections){allowControlFlow=true;allowCharacters=true;}const ast={version:allowCollections?7:allowControlFlow||allowCharacters?6:allowEncapsulation?4:allowContracts?3:2,t:'world',name:null,dictionary:{},contracts:[],entities:[],links:[],functions:[],handlers:[],main:[]};const stack=[];const lines=src.replace(/\r\n/g,'\n').split('\n');const top=()=>stack.at(-1);function add(s,ctx,line){const node=statement(s,line,ctx,{allowCharacters,allowControlFlow,allowCollections});if(node.t==='elseMarker'){if(ctx.kind!=='stmts'||ctx.owner?.t!=='if'||ctx.elseSeen)throw new Wan2Error('«sino» debe seguir a un «si»',line);ctx.elseSeen=true;ctx.list=ctx.owner.elseBody=[];return;}if(ctx.kind!=='stmts')throw new Wan2Error('Instrucción fuera de un bloque ejecutable',line);ctx.list.push(node);if(node.block)stack.push({kind:'stmts',list:node.body,owner:node});}
for(let i=0;i<lines.length;i++){const line=i+1,t=clean(lines[i]).trim();if(!t)continue;let m;if(t==='fin'){if(!stack.length)throw new Wan2Error('«fin» sin bloque abierto',line);stack.pop();continue;}
if(!ast.name){m=t.match(new RegExp(`^mundo\\s+(${ID})$`,'u'));if(!m)throw new Wan2Error('El programa debe comenzar con «mundo Nombre»',line);ast.name=m[1];stack.push({kind:'world'});continue;}
const ctx=top();if(!ctx)throw new Wan2Error('Código fuera del mundo',line);
if(ctx.kind==='world'){
if((m=t.match(new RegExp(`^palabra\\s+(${ID})\\s*=\\s*(.+)$`,'u')))){const val=expression(m[2],line,{allowCharacters,allowCollections});if(val.t!=='lit'||typeof val.v!=='string')throw new Wan2Error('La palabra requiere texto literal',line);if(Object.hasOwn(ast.dictionary,m[1]))throw new Wan2Error('Palabra duplicada',line);ast.dictionary[m[1]]=val.v;continue;}
if((m=t.match(new RegExp(`^contrato\\s+(${ID})$`,'u')))){if(!allowContracts)throw new Wan2Error('Los contratos requieren Wanchinchon 0.3',line);const contract={name:m[1],methods:[],line};ast.contracts.push(contract);stack.push({kind:'contract',contract});continue;}
if((m=t.match(new RegExp(`^ser\\s+(${ID})(?:\\s+implementa\\s+(${ID}(?:\\s*,\\s*${ID})*))?$`,'u')))){if(m[2]&&!allowContracts)throw new Wan2Error('«implementa» requiere Wanchinchon 0.3',line);const entity={name:m[1],contracts:m[2]?m[2].split(',').map(name=>name.trim()):[],traits:[],constructor:null,methods:[],line};ast.entities.push(entity);stack.push({kind:'entity',entity});continue;}
if((m=t.match(new RegExp(`^hacer\\s+(${ID})\\s*\\(([^)]*)\\)(?:\\s*->\\s*(${ID}))?$`,'u')))){const fn={name:m[1],params:argsSpec(m[2],line),returns:m[3]??'nada',body:[],line};ast.functions.push(fn);stack.push({kind:'stmts',list:fn.body,owner:fn});continue;}
if((m=t.match(new RegExp(`^vinculo\\s+(${ID})\\s+(${ID})\\s+(${ID})$`,'u')))){ast.links.push({from:m[1],relation:m[2],to:m[3],line});continue;}
if(t.startsWith('cuando ')){const handler={event:event(t.slice(7),line),body:[],line};ast.handlers.push(handler);stack.push({kind:'stmts',list:handler.body,owner:handler});continue;}
add(t,{kind:'stmts',list:ast.main},line);continue;
}
if(ctx.kind==='contract'){
if((m=t.match(new RegExp(`^hacer\\s+(${ID})\\s*\\(([^)]*)\\)(?:\\s*->\\s*(${ID}))?$`,'u')))){const fn={name:m[1],params:argsSpec(m[2],line),returns:m[3]??'nada',body:[],line};ctx.contract.methods.push(fn);continue;}
throw new Wan2Error('Dentro de un contrato declara métodos con «hacer» y su firma',line);
}
if(ctx.kind==='entity'){
if((m=t.match(new RegExp(`^(?:(privado)\\s+)?rasgo\\s+(${ID})(?:\\s*:\\s*(${ID}))?(?:\\s*=\\s*(.+))?$`,'u')))){if(m[1]&&!allowEncapsulation)throw new Wan2Error('«privado» requiere Wanchinchon 0.4',line);ctx.entity.traits.push({name:m[2],type:m[3]??null,expr:m[4]?expression(m[4],line,{allowCharacters,allowCollections}):null,visibility:m[1]?'privado':'publico',line});continue;}
if((m=t.match(/^nace\s*\(([^)]*)\)$/u))){if(ctx.entity.constructor)throw new Wan2Error('Constructor duplicado',line);const fn={name:'nace',params:argsSpec(m[1],line),returns:'nada',body:[],line};ctx.entity.constructor=fn;stack.push({kind:'stmts',list:fn.body,owner:fn});continue;}
if((m=t.match(new RegExp(`^(?:(privado)\\s+)?hacer\\s+(${ID})\\s*\\(([^)]*)\\)(?:\\s*->\\s*(${ID}))?$`,'u')))){if(m[1]&&!allowEncapsulation)throw new Wan2Error('«privado» requiere Wanchinchon 0.4',line);const fn={name:m[2],params:argsSpec(m[3],line),returns:m[4]??'nada',body:[],visibility:m[1]?'privado':'publico',line};ctx.entity.methods.push(fn);stack.push({kind:'stmts',list:fn.body,owner:fn});continue;}
throw new Wan2Error('Dentro de un ser usa «rasgo», «nace» o «hacer»',line);
}
add(t,ctx,line);
}
if(stack.length)throw new Wan2Error(`Faltan ${stack.length} «fin»`);validateV2(ast,{allowCharacters,allowCollections});if(strictSymbols)validateSymbols(ast,{reserveNewWords:allowControlFlow||allowCharacters||allowCollections,reserveCollections:allowCollections});return ast;}
function validateV2(ast,{allowCharacters=false,allowCollections=false}={}){const seen=(items,label)=>{const names=new Set();for(const x of items){if(names.has(x.name))throw new Wan2Error(`${label} duplicado: ${x.name}`,x.line);names.add(x.name);}return names;};const entities=seen(ast.entities,'Ser'),functions=seen(ast.functions,'Función'),contracts=seen(ast.contracts,'Contrato');for(const name of contracts)if(entities.has(name)||functions.has(name))throw new Wan2Error(`Nombre de contrato ya utilizado: ${name}`,ast.contracts.find(x=>x.name===name).line);const types=new Set([...typeNames,...entities,...contracts,...(allowCharacters?['caracter']:[]),...(allowCollections?['entero','lista']:[])]);for(const e of ast.entities){seen(e.traits,'Rasgo');seen(e.methods,'Método');for(const t of e.traits)if(t.type&&!types.has(t.type))throw new Wan2Error(`Tipo desconocido: ${t.type}`,t.line);}
for(const contract of ast.contracts)seen(contract.methods,`Método de ${contract.name}`);for(const fn of [...ast.functions,...ast.entities.flatMap(e=>[e.constructor,...e.methods].filter(Boolean)),...ast.contracts.flatMap(c=>c.methods)]){if(!types.has(fn.returns))throw new Wan2Error(`Tipo de retorno desconocido: ${fn.returns}`,fn.line);const names=new Set();for(const p of fn.params){if(!types.has(p.type))throw new Wan2Error(`Tipo desconocido: ${p.type}`,fn.line);if(names.has(p.name))throw new Wan2Error(`Parámetro duplicado: ${p.name}`,fn.line);names.add(p.name);}}
for(const entity of ast.entities){const implemented=new Set();for(const name of entity.contracts){if(implemented.has(name))throw new Wan2Error(`Contrato duplicado: ${name}`,entity.line);implemented.add(name);const contract=ast.contracts.find(item=>item.name===name);if(!contract)throw new Wan2Error(`Contrato inexistente: ${name}`,entity.line);for(const required of contract.methods){const method=entity.methods.find(item=>item.name===required.name&&item.visibility!=='privado');if(!method)throw new Wan2Error(`${entity.name} debe implementar públicamente ${required.name}() de ${name}`,entity.line);const compatible=method.returns===required.returns&&method.params.length===required.params.length&&method.params.every((param,index)=>param.type===required.params[index].type);if(!compatible)throw new Wan2Error(`La firma de ${entity.name}.${required.name} no coincide con ${name}`,method.line);}}}
for(const link of ast.links){if(!entities.has(link.from)||!entities.has(link.to))throw new Wan2Error('Vínculo contiene un ser inexistente',link.line);}for(const h of ast.handlers){if(!entities.has(h.event.subject)||!entities.has(h.event.object))throw new Wan2Error('Evento contiene un ser inexistente',h.line);}
const scan=(statements,fn=false,loopDepth=0)=>{for(const s of statements){if(s.t==='return'&&!fn)throw new Wan2Error('«devuelve» solo puede usarse dentro de una función',s.line);if((s.t==='break'||s.t==='continue')&&loopDepth===0)throw new Wan2Error(`«${s.t==='break'?'rompe':'continua'}» solo puede usarse dentro de un bucle`,s.line);if(s.t==='declare'&&s.type&&!types.has(s.type))throw new Wan2Error(`Tipo desconocido: ${s.type}`,s.line);if(s.t==='if'){scan(s.body,fn,loopDepth);if(s.elseBody)scan(s.elseBody,fn,loopDepth);}if(s.t==='repeat'||s.t==='while'||s.t==='for')scan(s.body,fn,loopDepth+1);}};
scan(ast.main);for(const h of ast.handlers)scan(h.body);for(const fn of ast.functions)scan(fn.body,true);for(const e of ast.entities){if(e.constructor)scan(e.constructor.body,true);for(const fn of e.methods)scan(fn.body,true);}
}
function validateSymbols(ast,{reserveNewWords=false,reserveCollections=false}={}){
 const entityNames=new Set(ast.entities.map(entity=>entity.name));
 const functionNames=new Set(ast.functions.map(fn=>fn.name));
 const reservedWords=new Set(['mundo','fin','palabra','contrato','ser','implementa','vinculo','cuando','hacer','nace','rasgo','privado','chon','fijo','dice','cambia','devuelve','emite','ocurre','mueve','si','sino','repite','mientras','para','desde','hasta','paso','rompe','continua','verdadero','falso','crea','yo','texto','numero','decimal','logico','nada','caracter']);
 if(reserveCollections){reservedWords.add('entero');reservedWords.add('lista');}
 const checkName=(name,line)=>{if(reserveNewWords&&reservedWords.has(name))throw new Wan2Error(`Palabra reservada: ${name}`,line);};
 if(reserveNewWords){
  checkName(ast.name,1);
  for(const contract of ast.contracts){checkName(contract.name,contract.line);for(const method of contract.methods){checkName(method.name,method.line);for(const param of method.params)checkName(param.name,method.line);}}
  for(const fn of ast.functions){checkName(fn.name,fn.line);for(const param of fn.params)checkName(param.name,fn.line);}
  for(const entity of ast.entities){
   checkName(entity.name,entity.line);
   for(const trait of entity.traits)checkName(trait.name,trait.line);
   if(entity.constructor)for(const param of entity.constructor.params)checkName(param.name,entity.constructor.line);
   for(const method of entity.methods){checkName(method.name,method.line);for(const param of method.params)checkName(param.name,method.line);}
  }
 }
 for(const name of entityNames)if(functionNames.has(name))throw new Wan2Error(`Nombre global duplicado: ${name}`,ast.entities.find(entity=>entity.name===name)?.line??1);
 const rootScope=new Set([...entityNames,...functionNames]);
 const hasSymbol=(name,scopes)=>scopes.some(scope=>scope.has(name));
 const requireSymbol=(name,scopes,line)=>{if(!hasSymbol(name,scopes))throw new Wan2Error(`Símbolo desconocido: ${name}`,line);};
 const checkExpression=(node,scopes,line)=>{
  switch(node.t){
   case 'lit':return;
   case 'get':requireSymbol(node.name,scopes,line);return;
   case 'construct':
    if(!entityNames.has(node.name))throw new Wan2Error(`Ser inexistente: ${node.name}`,line);
    for(const arg of node.args)checkExpression(arg,scopes,line);
    return;
   case 'member':checkExpression(node.base,scopes,line);return;
   case 'call':
    checkExpression(node.fn,scopes,line);
    for(const arg of node.args)checkExpression(arg,scopes,line);
    return;
   case 'list':
    for(const item of node.items)checkExpression(item,scopes,line);
    return;
   case 'index':
    checkExpression(node.base,scopes,line);
    checkExpression(node.index,scopes,line);
    return;
   case 'unary':checkExpression(node.expr,scopes,line);return;
   case 'binary':
    checkExpression(node.left,scopes,line);
    checkExpression(node.right,scopes,line);
    return;
   default:throw new Wan2Error(`Expresión no soportada: ${node.t}`,line);
  }
 };
 const checkStatements=(statements,scopes,currentScope)=>{
  for(const item of statements){
   switch(item.t){
    case 'declare':
     checkExpression(item.expr,scopes,item.line);
     checkName(item.name,item.line);
     if(currentScope.has(item.name))throw new Wan2Error(`Declaración duplicada: ${item.name}`,item.line);
     currentScope.add(item.name);
     break;
    case 'assign':
     requireSymbol(item.target[0],scopes,item.line);
     checkExpression(item.expr,scopes,item.line);
     break;
    case 'assignIndex':
     requireSymbol(item.name,scopes,item.line);
     checkExpression(item.index,scopes,item.line);
     checkExpression(item.expr,scopes,item.line);
     break;
    case 'move':
     requireSymbol(item.name,scopes,item.line);
     requireSymbol(item.target,scopes,item.line);
     break;
    case 'print':
    case 'return':
     if(item.expr)checkExpression(item.expr,scopes,item.line);
     break;
    case 'expr':checkExpression(item.expr,scopes,item.line);break;
    case 'emit':break;
    case 'if':{
     checkExpression(item.test,scopes,item.line);
     const thenScope=new Set();
     checkStatements(item.body,[...scopes,thenScope],thenScope);
     if(item.elseBody){
      const elseScope=new Set();
      checkStatements(item.elseBody,[...scopes,elseScope],elseScope);
     }
     break;
    }
    case 'repeat':{
     checkExpression(item.count,scopes,item.line);
     const loopScope=new Set();
     checkStatements(item.body,[...scopes,loopScope],loopScope);
     break;
    }
    case 'while':{
     checkExpression(item.test,scopes,item.line);
     const loopScope=new Set();
     checkStatements(item.body,[...scopes,loopScope],loopScope);
     break;
    }
    case 'for':{
     checkExpression(item.start,scopes,item.line);
     checkExpression(item.end,scopes,item.line);
     checkExpression(item.step,scopes,item.line);
     checkName(item.name,item.line);
     const loopScope=new Set([item.name]);
     checkStatements(item.body,[...scopes,loopScope],loopScope);
     break;
    }
    case 'break':
    case 'continue':break;
    default:throw new Wan2Error(`Instrucción no soportada: ${item.t}`,item.line);
   }
  }
 };
 for(const entity of ast.entities)for(const trait of entity.traits)if(trait.expr)checkExpression(trait.expr,[rootScope],trait.line);
 const mainScope=new Set(entityNames);
 checkStatements(ast.main,[rootScope,mainScope],mainScope);
 for(const handler of ast.handlers){
  const handlerParent=new Set(mainScope);
  const handlerScope=new Set();
  checkStatements(handler.body,[rootScope,handlerParent,handlerScope],handlerScope);
 }
 const checkFunction=(fn,hasReceiver=false)=>{
  const localScope=new Set();
  if(hasReceiver)localScope.add('yo');
  for(const param of fn.params){
   if(localScope.has(param.name))throw new Wan2Error(`Declaración duplicada: ${param.name}`,fn.line);
   localScope.add(param.name);
  }
  checkStatements(fn.body,[rootScope,localScope],localScope);
 };
 for(const fn of ast.functions)checkFunction(fn);
 for(const entity of ast.entities){
  if(entity.constructor)checkFunction(entity.constructor,true);
  for(const method of entity.methods)checkFunction(method,true);
 }
}
export function isV2(source){return /(?:^|\n)\s*(?:chon\s|fijo\s|hacer\s|nace\s*\(|rasgo\s+\S+\s*:\s*\S+|repite\s|devuelve\b|sino\s*$)/mu.test(source);}
export function isV3(source){return /(?:^|\n)\s*(?:contrato\s+\S+|ser\s+\S+\s+implementa\s)/mu.test(source);}
export function isV4(source){return /(?:^|\n)\s*privado\s+(?:rasgo|hacer)\s/mu.test(source);}
