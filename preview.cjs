// Build a clean demo without reading any site's source or content store.
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const Hexo=require('hexo')
const work=fs.mkdtempSync(path.join(os.tmpdir(),'gx-theme-preview-'))
const theme='hexo-theme-guanxiang'
const files=['_config.yml',...['index','list','layout','page','post','archive','category','tag'].map(n=>'layout/'+n+'.ejs'),
 ...['theme.js','theme.css','style.css','lake.webp','snow.webp','logo.svg','logo-night.svg','apple-touch-icon.png','favicon.svg'].map(n=>'source/'+n)]
async function build(){
 for(const file of files){
   const dest=path.join(work,'themes',theme,file)
   fs.mkdirSync(path.dirname(dest),{recursive:true})
   fs.copyFileSync(path.join(__dirname,file),dest)
 }
 fs.mkdirSync(path.join(work,'source'))
 fs.writeFileSync(path.join(work,'_config.yml'),[
   'title: 观象','subtitle: HEXO THEME · GUANXIANG','description: 东方山水阅读主题 · 宣纸与玄夜',
   'url: https://gx.dosbat.com','language: zh-CN','theme: '+theme,'author: isslower'
 ].join('\n'))
 fs.writeFileSync(path.join(work,'package.json'),JSON.stringify({hexo:{version:Hexo.version||'8.1.2'}}))
 const app=new Hexo(work,{silent:true})
 await app.init()
 await app.loadPlugin(require.resolve('hexo-renderer-ejs'))
 app.extend.generator.register('empty-demo',()=>({path:'index.html',layout:'index',data:{posts:[]}}))
 await app.call('generate',{})
 await app.exit()
 const dir=path.join(work,'public')
 const expected=['index.html',...files.filter(f=>f.startsWith('source/')).map(f=>f.slice(7))]
 require('node:assert/strict').deepEqual(fs.readdirSync(dir).sort(),expected.sort())
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8')
 if(!html.includes('暂无公开文章')||!html.includes('theme.js')||!html.includes('theme.css'))throw Error('Unexpected preview')
 fs.writeFileSync(path.join(dir,'CNAME'),'gx.dosbat.com\n')
 fs.writeFileSync(path.join(dir,'.nojekyll'),'')
 console.log('Preview verified:',expected.length,'assets')
}
build().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
 if(!process.env.GX_KEEP_PREVIEW)fs.rmSync(work,{recursive:true,force:true})
})



