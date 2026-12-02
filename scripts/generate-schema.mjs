import fs from 'node:fs/promises';
import {build} from 'rolldown';
import {generateSQLiteDrizzleJson,generateSQLiteMigration} from 'drizzle-kit/api';
await fs.mkdir('.sites-runtime',{recursive:true});
await build({input:'db/schema.ts',external:['drizzle-orm','drizzle-orm/sqlite-core'],output:{file:'.sites-runtime/schema.mjs',format:'esm'}});
const schema=await import('../.sites-runtime/schema.mjs');
const empty=await generateSQLiteDrizzleJson({});const next=await generateSQLiteDrizzleJson(schema,empty.id);
const sql=await generateSQLiteMigration(empty,next);
await fs.mkdir('drizzle/meta',{recursive:true});
try{await fs.access('drizzle/0000_unipilot.sql');throw new Error('Initial migration exists. Use an incremental migration instead.')}catch(e){if(e.code!=='ENOENT')throw e}
await fs.writeFile('drizzle/0000_unipilot.sql',sql.join('\n--> statement-breakpoint\n'));
await fs.writeFile('drizzle/meta/0000_snapshot.json',JSON.stringify(next,null,2));
await fs.writeFile('drizzle/meta/_journal.json',JSON.stringify({version:'7',dialect:'sqlite',entries:[{idx:0,version:'6',when:Date.now(),tag:'0000_unipilot',breakpoints:true}]},null,2));console.log(`${sql.length} schema statements generated`);
