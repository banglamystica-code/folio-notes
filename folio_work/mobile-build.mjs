import { spawn } from 'node:child_process';
import { existsSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
const api=join(process.cwd(),'src','app','api'),parked=join(process.cwd(),'.mobile-api-temp');
if(existsSync(parked))rmSync(parked,{recursive:true,force:true});if(existsSync(api))renameSync(api,parked);
const child=spawn(process.platform==='win32'?'npx.cmd':'npx',['next','build'],{stdio:'inherit',env:{...process.env,NEXT_PUBLIC_OFFLINE_MODE:'true'}});
const restore=()=>{if(existsSync(parked)&&!existsSync(api))renameSync(parked,api)};
child.on('exit',code=>{restore();process.exit(code??1)});child.on('error',e=>{restore();console.error(e);process.exit(1)});
