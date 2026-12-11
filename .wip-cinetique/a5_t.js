const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:560}});
await p.goto('http://127.0.0.1:5173/media/simulations/chimie/cinetique-tableau/figures.html?fig=fig_2016R');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>[!!Tableau.rectRepere('zzz'),!!Tableau.rectRepere('lecture'),!!Tableau.rectRepere('montage')]));
await p.evaluate(()=>executeAICommand('play_until',{moment:'lecture'}));await p.waitForTimeout(20000);
console.log(await p.evaluate(()=>[!!Tableau.rectRepere('lecture'),!!Tableau.rectRepere('montage'),!!Tableau.rectRepere('colonne')]));await b.close()})();
