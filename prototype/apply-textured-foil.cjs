const fs=require('fs'),path=require('path'),assert=require('assert');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');

module.exports=page=>{
 const modes='<button data-mode="plain">原色对照</button></div>';
 assert(page.includes(modes),'Surface mode controls not found');
 page=page.replace(modes,'<button data-mode="textured">扇形光栅</button><button data-mode="plain">原色对照</button></div><p id="texturedNote" class="textured-note" hidden>细密光栅从上缘中点向下放射，纹路固定，随角度逐条明暗变化。<button id="texturedExampleButton" type="button">森林示例</button>，也可点击上方的画面按钮切换照片。</p>');
 page=page.replace('</style>',read('textured-foil.css')+'</style>');
 page=page.replace('</script>',read('textured-foil.js')+'</script>');
 assert(page.includes('function paintTexturedFoil()'));
 new Function(page.match(/<script>([\s\S]*?)<\/script>/)[1]);
 return page;
};
