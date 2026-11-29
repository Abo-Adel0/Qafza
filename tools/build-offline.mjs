import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=file=>readFile(new URL('public/'+file,root),'utf8');
const [locale,engine,render,app,css,html]=await Promise.all(['locale.mjs','engine.mjs','render.mjs','app.mjs','style.css','index.html'].map(read));
function wrap(name,src){
 const exported=[...src.matchAll(/^export (?:function|const) (\w+)/gm)].map(match=>match[1]);
 const body=src.replace(/^export /gm,'').replace(/^import \{([^}]+)\} from '\.\/(\w+)\.mjs';$/gm,'const {$1}=$2;');
 return 'const '+name+'=(()=>{\n'+body+'\nreturn {'+exported.join(',')+'};})();';
}
const script=[wrap('locale',locale),wrap('engine',engine),wrap('render',render),wrap('app',app)].join('\n');
const result=html.replace('<link rel="stylesheet" href="/style.css">',()=>'<style>'+css+'</style>')
 .replace('<script type="module" src="/app.mjs"></script>',()=>'<script type="module">'+script+'</script>');
await writeFile(new URL('PLAY-OFFLINE.html',root),result);
