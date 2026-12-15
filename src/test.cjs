const {chromium}=require("playwright");
const executablePath=process.env.HOME+"/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell";
module.exports=()=>chromium.launch({executablePath});
if(require.main===module)module.exports().then(async b=>{console.log(b.version()); await b.close()})
