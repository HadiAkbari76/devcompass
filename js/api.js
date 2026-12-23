/* DevCompass — ارتباط با بک‌اند: آنلاین حساب سرور، آفلاین حساب محلی */
window.DC_API=(function(){
"use strict";
var online=location.protocol==="http:"||location.protocol==="https:",timer=null;
function call(path,method,body){
  return fetch(path,{method:method,credentials:"same-origin",headers:{"content-type":"application/json"},body:body?JSON.stringify(body):undefined})
    .then(function(res){return res.json().catch(function(){return{}}).then(function(data){
      if(!res.ok)throw{message:data.error||"خطای سرور"};return data})});
}
return{
  online:online,
  // خطای سرور با پیام فارسی؛ قطع شبکه بدون پیام تا برنامه به حساب محلی برگردد
  auth:function(mode,name,email,password){
    return call("/api/auth/"+mode,"POST",{name:name,email:email,password:password})
      .then(function(d){return d.user})
      .catch(function(ex){if(ex&&ex.message)throw ex;throw null});
  },
  logout:function(){if(online)call("/api/auth/logout","POST",{}).catch(function(){})},
  me:function(){
    if(!online)return Promise.resolve(null);
    return call("/api/me","GET").then(function(d){return d.user}).catch(function(){return null});
  },
  pullProgress:function(){
    return call("/api/progress","GET").then(function(d){return d.progress}).catch(function(){return null});
  },
  // ذخیرهٔ پیشرفت روی سرور با تأخیر کوتاه، تا با هر کلیک درخواست نفرستد
  pushProgress:function(profile){
    if(!online)return;clearTimeout(timer);
    timer=setTimeout(function(){call("/api/progress","PUT",{progress:profile}).catch(function(){})},800);
  }
};
})();
