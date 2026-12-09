/** Routes with an approved, more specific theme must retain their palette. */
export function hasDedicatedDesign(path:string){
 const match=path.replace(/\/+$/,'').match(/^\/(fr|en)(?:\/(.*))?$/);
 if(!match)return false;
 const rest=match[2]??'';
 return rest===''||['explore','guides','local','whats-on','saved','ask'].includes(rest)||
 /^(place|guides|stay|account)(\/|$)/.test(rest)||
 /^local\/archives\//.test(rest)||/^villa\/[^/]+\/?$/.test(rest)||rest==='design/home';
}
