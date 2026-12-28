async function call(action, payload = {}) {
 const response = await fetch('/api/wellness', {method:'POST', headers:{'Content-Type':'application/json'}, credentials:'same-origin', body:JSON.stringify({action,...payload})});
 const data = await response.json();
 if (!response.ok) throw Object.assign(new Error(data.error || 'Unable to save your data'), {status:response.status});
 return data;
}
const entity = name => ({
 list:(sort)=>call('list',{entity:name,sort}),
 filter:(filter)=>call('list',{entity:name,filter}),
 create:(data)=>call('create',{entity:name,data}),
 update:(id,data)=>call('update',{entity:name,id,data}),
 delete:(id)=>call('delete',{entity:name,id}),
});
export const wellness = {
 auth:{me:()=>call('profile'),updateMe:data=>call('updateProfile',{data}),setDailyLimit:(date,calorie_limit)=>call('setDailyLimit',{data:{date,calorie_limit}})},
 entities:Object.fromEntries(['CalorieEntry','FastingSession','TimerSession','SavedMenu','SavedActivity'].map(name=>[name,entity(name)]))
};
