const fs=require('fs'),es=require('esbuild'),z=require('zlib');
const read=p=>fs.readFileSync(p,'utf8');
const app=read('src/scene.js');
// Build only the app's real stage for this isolated comparison.
const end=app.indexOf('if (LOOK_SOFT) {');
if(end<0)throw Error('Check lighting boundary');
const entry=app.slice(0,end)+read('blender/study.js');
const js=es.buildSync({stdin:{contents:entry,resolveDir:process.cwd()+'/src'},bundle:true,minify:true,write:false}).outputFiles[0].text;
const embed=names=>names.map(n=>'<script type=text/plain id='+n+'>'+z.gzipSync(fs.readFileSync('blender/'+(n==='Nom'?'NomPrevious':n)+'.glb')).toString('base64')+'</script>').join('');
fs.writeFileSync('blender/Shoulders.html',read('blender/study.html')+embed(['Barry','Nom','NomSoft'])+'<script>'+js.replaceAll('</script','<\\/script')+'</script>');
// Inject the test hook in memory only, never overwrite the release scene.
const source=app.slice(0,end)+read('blender/app-preview.js');
const full=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()+'/src'},bundle:true,minify:true,write:false}).outputFiles[0].text;
const template=read('build.mjs').split('const html = `')[1].split('<script>')[0];
fs.writeFileSync('blender/RigPreview.html',template+embed(['Barry','NomSoft'])+'<script>'+full.replaceAll('</script','<\\/script')+'</script></body></html>');
