import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
const db=new PGlite();
await db.exec('create role anon nologin; create role authenticated nologin;');
for(const f of ['001_factory_live','002_search_path','003_extended_rounds','004_classroom_v2','005_factory_claims','006_reset_trial_scope'])await db.exec(fs.readFileSync('sql/'+f+'.sql','utf8'));
console.log('Migration compiles');await db.close();
