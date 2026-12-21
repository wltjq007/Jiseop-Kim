import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLoginLink} from '../lib/web-login-link.ts';
const project='https://project.supabase.co',site='https://life.example.site';
const parse=t=>parseLoginLink(t,project,site);
const mail=`${project}/auth/v1/verify?token=abc123DEF456&type=magiclink&redirect_to=${encodeURIComponent(site+'/settings/')}`;
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt=iss=>`${b64({alg:'HS256'})}.${b64({iss})}.c2ln`;

test('a mail link becomes a token hash of the same type',()=>{
  assert.deepEqual(parse('  '+mail+'\n'),{kind:'verify',token_hash:'abc123DEF456',type:'magiclink'});
  assert.equal(parse(mail.replace('magiclink','signup')).type,'signup');
});
test('the Gmail redirect wrapper is unwrapped',()=>{
  assert.equal(parse('https://www.google.com/url?q='+encodeURIComponent(mail)+'&sa=D').token_hash,'abc123DEF456');
});
test('an address left on the Sites sign-in page still carries the session',()=>{
  const r=parse(`${site}/settings/#access_token=${jwt(project+'/auth/v1')}&refresh_token=refresh123&type=magiclink`);
  assert.equal(r.kind,'tokens');assert.equal(r.refresh_token,'refresh123');
});
test('other projects, hosts, types and plain text are rejected',()=>{
  for(const t of ['','hello','https://evil.example/auth/v1/verify?token=abc123DEF456&type=magiclink',
    mail.replace('magiclink','recovery'),mail.replace('abc123DEF456','pkce_abc123DEF'),
    `${site}/settings/`,`${site}/settings/#access_token=${jwt('https://other.supabase.co/auth/v1')}&refresh_token=refresh123`])
    assert.throws(()=>parse(t),Error,t);
});
