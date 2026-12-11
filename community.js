/* Communauté : likes, photos « I folded it », commentaires, suggestions, file de modération.
   Tout passe par l'API Supabase ; la sécurité est assurée par les règles RLS de supabase/schema.sql. */
(function(){
  var A=window.OSEA;if(!A)return;
  var URL_="https://efcjninbnwinecrchhow.supabase.co",KEY="sb_publishable_Y59Aj5wHT9SdqUpS1z7b6g_KR3L15Ub";
  var el=A.el,enc=encodeURIComponent,modCache=null,modFor=null;
  var HEART='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 5 6 5c2 0 3.4 1.1 4 2.2h4C14.600 6.100 16 5 18 5c3.300 0 5.100 3.400 3.600 6.800C19.500 16.400 12 21 12 21z" fill="currentColor"/></svg>';

  function api(path,o){
    o=o||{};
    return A.token().then(function(tok){
      var h={apikey:KEY};
      if(tok)h.Authorization="Bearer "+tok;
      if(o.json!==undefined)h["Content-Type"]="application/json";
      if(o.prefer)h.Prefer=o.prefer;
      if(o.type)h["Content-Type"]=o.type;
      return fetch(URL_+path,{method:o.method||"GET",headers:h,body:o.json!==undefined?JSON.stringify(o.json):o.body}).then(function(r){
        return r.text().then(function(t){
          if(!r.ok){var m="";try{m=JSON.parse(t).message||""}catch(e){}throw new Error(m||"Something went wrong ("+r.status+").")}
          return t?JSON.parse(t):null})})})
  }
  function who(p){return p&&p.username||"A folder"}
  function safeImg(u){return typeof u==="string"&&/^https:\/\//.test(u)}
  function photoUrl(path){return URL_+"/storage/v1/object/public/folded/"+path.split("/").map(enc).join("/")}
  function day(s){try{return new Date(s).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}catch(e){return ""}}
  function panel(title){var s=el("section","","panel");s.append(el("h3",title));return s}
  function avatar(p){var a=el("span","","av");if(p&&safeImg(p.avatar_url)){var i=el("img");i.src=p.avatar_url;i.alt="";i.referrerPolicy="no-referrer";i.loading="lazy";a.append(i)}return a}
  function btn(text,cls,fn){var b=el("button",text,cls||"");b.type="button";if(fn)b.onclick=fn;return b}
  function needSignIn(msg){A.signIn(msg||"Sign in to do this.")}

  /* ---- Likes ---- */
  var bars=[];
  function likeBar(m){
    var wrap=el("div","","likebar"),b=btn("","likebtn"),n=el("span","0","count");
    b.innerHTML=HEART;b.append(n);b.setAttribute("aria-pressed","false");b.title="Like this model";
    wrap.append(b);
    var state={n:0,mine:false,busy:false};
    function paint(){n.textContent=String(state.n);b.setAttribute("aria-pressed",String(state.mine));b.setAttribute("aria-label",(state.mine?"Unlike":"Like")+" this model, "+state.n+" likes")}
    function load(){
      api("/rest/v1/like_counts?model_id=eq."+enc(m.id)+"&select=n").then(function(r){state.n=r&&r[0]?r[0].n:0;paint()},function(){});
      var u=A.user();state.mine=false;paint();
      if(u)api("/rest/v1/likes?model_id=eq."+enc(m.id)+"&user_id=eq."+u.id+"&select=model_id").then(function(r){state.mine=!!(r&&r.length);paint()},function(){})
    }
    b.onclick=function(){
      var u=A.user();if(!u){needSignIn("Sign in to like models.");return}
      if(state.busy)return;state.busy=true;
      var was=state.mine;state.mine=!was;state.n+=was?-1:1;paint();
      var p=was?api("/rest/v1/likes?model_id=eq."+enc(m.id)+"&user_id=eq."+u.id,{method:"DELETE",prefer:"return=minimal"})
               :api("/rest/v1/likes",{method:"POST",json:{model_id:m.id},prefer:"return=minimal"});
      p.catch(function(){state.mine=was;state.n+=was?1:-1;paint();b.title="Could not save your like. Try again."}).then(function(){state.busy=false})
    };
    load();bars.push({wrap:wrap,load:load});
    return wrap
  }
  A.onChange(function(){bars=bars.filter(function(x){return x.wrap.isConnected});bars.forEach(function(x){x.load()})});

  /* ---- Photos « I folded it » ---- */
  function shrink(file){
    return new Promise(function(ok,fail){
      var u=URL.createObjectURL(file),i=new Image();
      i.onload=function(){URL.revokeObjectURL(u);var s=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(i.width*s));c.height=Math.max(1,Math.round(i.height*s));c.getContext("2d").drawImage(i,0,0,c.width,c.height);c.toBlob(function(b){b?ok(b):fail(new Error("Could not read the photo."))},"image/jpeg",.85)};
      i.onerror=function(){URL.revokeObjectURL(u);fail(new Error("This file is not a photo we can read."))};
      i.src=u})
  }
  function foldedPanel(m){
    var p=panel("I folded it"),list=el("div","","cgrid"),note=el("p","","muted"),add=btn("Add your photo","primary",function(){photoForm(m,refresh)});
    p.append(list,note,add);
    function refresh(){
      api("/rest/v1/folded?model_id=eq."+enc(m.id)+"&status=eq.approved&select=id,photo_path,caption,created_at,profiles(username,avatar_url)&order=created_at.desc&limit=24").then(function(rows){
        list.replaceChildren();
        (rows||[]).forEach(function(r){
          var f=el("figure","","cfig"),a=el("a"),i=el("img");a.href=photoUrl(r.photo_path);a.target="_blank";a.rel="noopener";
          i.src=photoUrl(r.photo_path);i.alt="Folded by "+who(r.profiles);i.loading="lazy";a.append(i);f.append(a);
          var c=el("figcaption");c.append(avatar(r.profiles),el("span",who(r.profiles)));if(r.caption)c.append(el("em",r.caption));f.append(c);list.append(f)});
        if(!rows||!rows.length)note.textContent="Nobody has shared a photo of this model yet. Be the first!"; else note.textContent=""
      },function(){note.textContent="Photos could not be loaded right now."});
      var u=A.user();
      if(u)api("/rest/v1/folded?model_id=eq."+enc(m.id)+"&user_id=eq."+u.id+"&status=neq.approved&select=status").then(function(r){
        if(r&&r.length){var pend=r.filter(function(x){return x.status==="pending"}).length;if(pend)note.textContent=(note.textContent?note.textContent+" ":"")+"Your photo is waiting for a moderator."}},function(){})
    }
    A.onChange(function(){if(p.isConnected)refresh()});
    refresh();return p
  }
  function photoForm(m,done){
    if(!A.user()){needSignIn("Sign in to add a photo.");return}
    var file=el("input");file.type="file";file.accept="image/jpeg,image/png,image/webp";file.id="cf-file";
    var fl=el("label","Photo of the origami you folded");fl.htmlFor="cf-file";
    var cap=el("textarea");cap.maxLength=300;cap.rows=2;cap.id="cf-cap";cap.placeholder="Paper, size, how it went (optional)";
    var cl=el("label","Caption");cl.htmlFor="cf-cap";
    var ok=el("input");ok.type="checkbox";ok.id="cf-ok";
    var okl=el("label");okl.htmlFor="cf-ok";okl.className="check";okl.append(ok," I folded this myself and took the photo. I accept the ");var r=el("a","community rules");r.href="privacy.html#rules";r.target="_blank";okl.append(r,".");
    var msg=el("p","","muted"),go=btn("Send for review","primary");
    go.onclick=function(){
      var f=file.files&&file.files[0];
      if(!f){msg.textContent="Choose a photo first.";return}
      if(!ok.checked){msg.textContent="Please tick the box to confirm.";return}
      if(f.size>25*1024*1024){msg.textContent="That photo is too large (25 MB max).";return}
      go.disabled=true;msg.textContent="Sending…";
      var u=A.user(),path=u.id+"/"+(window.crypto&&crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2))+".jpg";
      shrink(f).then(function(blob){return api("/storage/v1/object/folded/"+path.split("/").map(enc).join("/"),{method:"POST",body:blob,type:"image/jpeg"})})
      .then(function(){return api("/rest/v1/folded",{method:"POST",json:{model_id:m.id,photo_path:path,caption:cap.value.trim()||null},prefer:"return=minimal"})})
      .then(function(){A.show([el("h2","Thank you!"),el("p","Your photo was sent. A moderator will check it before it appears on the page."),A.closeBtn(true)]);if(done)done()},
      function(e){go.disabled=false;msg.textContent="Could not send: "+e.message})
    };
    A.show([el("h2","Add your photo"),el("p","Only photos of origami you folded yourself, taken by you. Never other people's diagrams. Location data is removed from the photo.","muted"),fl,file,cl,cap,okl,msg,go,A.closeBtn()])
  }

  /* ---- Commentaires ---- */
  function commentsPanel(m){
    var p=panel("Comments"),list=el("div","","clist"),note=el("p","","muted"),form=el("div","","cform");
    p.append(list,note,form);
    function drawForm(){
      form.replaceChildren();
      if(!A.user()){form.append(btn("Sign in to comment","",function(){needSignIn("Sign in to comment.")}));return}
      var t=el("textarea");t.maxLength=1000;t.rows=3;t.placeholder="Write a comment";t.setAttribute("aria-label","Your comment");
      var msg=el("p","","muted"),go=btn("Post","primary");
      go.onclick=function(){
        var v=t.value.trim();if(!v){msg.textContent="Write something first.";return}
        go.disabled=true;msg.textContent="Sending…";
        api("/rest/v1/comments",{method:"POST",json:{model_id:m.id,body:v},prefer:"return=minimal"}).then(function(){t.value="";msg.textContent="Thanks! A moderator will check your comment before it appears.";go.disabled=false},function(e){msg.textContent="Could not send: "+e.message;go.disabled=false})
      };
      form.append(t,go,msg)
    }
    function refresh(){
      api("/rest/v1/comments?model_id=eq."+enc(m.id)+"&status=eq.approved&select=id,body,created_at,profiles(username,avatar_url)&order=created_at.asc&limit=50").then(function(rows){
        list.replaceChildren();
        (rows||[]).forEach(function(c){var d=el("div","","comment"),h=el("p","","who");h.append(avatar(c.profiles),el("b",who(c.profiles)),el("span",day(c.created_at),"muted"));d.append(h,el("p",c.body));list.append(d)});
        note.textContent=rows&&rows.length?"":"No comments yet."
      },function(){note.textContent="Comments could not be loaded right now."})
    }
    A.onChange(function(){if(p.isConnected){drawForm();refresh()}});
    drawForm();refresh();return p
  }

  /* ---- Suggestion d'un modèle ---- */
  function addModel(){
    if(!A.user()){needSignIn("Sign in to suggest a model.");return}
    function field(id,label,ph,max,area){var l=el("label",label);l.htmlFor=id;var i=el(area?"textarea":"input");i.id=id;i.maxLength=max;i.placeholder=ph||"";if(area)i.rows=3;return [l,i]}
    var n=field("sg-n","Name of the model *","e.g. Koi",120),d=field("sg-d","Designer","e.g. Robert J. Lang",120),u=field("sg-u","Where to find it (link)","https://…",300),o=field("sg-o","Notes","Book, paper, difficulty… (optional)",1000,true);
    var msg=el("p","","muted"),go=btn("Send suggestion","primary");
    go.onclick=function(){
      var name=n[1].value.trim();if(!name){msg.textContent="Please give the name of the model.";return}
      var link=u[1].value.trim();if(link&&!/^https?:\/\//i.test(link)){msg.textContent="The link must start with http:// or https://.";return}
      go.disabled=true;msg.textContent="Sending…";
      api("/rest/v1/suggestions",{method:"POST",json:{name:name,designer:d[1].value.trim()||null,source_url:link||null,note:o[1].value.trim()||null},prefer:"return=minimal"})
      .then(function(){A.show([el("h2","Thank you!"),el("p","Your suggestion was sent. A moderator will look at it. Please give credit to the designer: the site never shows diagrams without permission."),A.closeBtn(true)])},function(e){go.disabled=false;msg.textContent="Could not send: "+e.message})
    };
    A.show([el("h2","Suggest a model"),el("p","Tell us about an origami model that is missing. Always name its designer.","muted")].concat(n,d,u,o,[msg,go,A.closeBtn()]))
  }

  /* ---- Modération ---- */
  function isModerator(){
    var u=A.user();if(!u)return Promise.resolve(false);
    if(modFor===u.id&&modCache!==null)return modCache;
    modFor=u.id;
    modCache=api("/rest/v1/rpc/is_moderator",{method:"POST",json:{}}).then(function(r){return r===true},function(){return false});
    return modCache
  }
  function moderation(){
    var box=el("div","","modq"),head=el("h2","Moderation queue");
    A.show([head,box,A.closeBtn()]);box.append(el("p","Loading…","muted"));
    function item(kind,row,text,acts){
      var d=el("div","","moditem"),h=el("p","","who");h.append(el("b",who(row.profiles)),el("span",row.model_id?" · "+row.model_id:"","muted"));d.append(h);
      if(kind==="photo"){var i=el("img");i.src=photoUrl(row.photo_path);i.alt="Pending photo";i.loading="lazy";d.append(i)}
      if(text)d.append(el("p",text));
      var bar=el("div","","modbar");
      acts.forEach(function(a){bar.append(btn(a[0],a[2]||"",function(){
        bar.querySelectorAll("button").forEach(function(x){x.disabled=true});
        api("/rest/v1/"+a[3]+"?id=eq."+row.id,{method:"PATCH",json:{status:a[1]},prefer:"return=minimal"}).then(function(){d.remove();if(!box.querySelector(".moditem"))box.append(el("p","Nothing left to review.","muted"))},function(e){bar.querySelectorAll("button").forEach(function(x){x.disabled=false});bar.append(el("span"," "+e.message,"muted"))})
      }))});
      d.append(bar);return d}
    Promise.all([
      api("/rest/v1/folded?status=eq.pending&select=id,model_id,photo_path,caption,profiles(username)&order=created_at.asc&limit=50"),
      api("/rest/v1/comments?status=eq.pending&select=id,model_id,body,profiles(username)&order=created_at.asc&limit=50"),
      api("/rest/v1/suggestions?status=eq.open&select=id,name,designer,source_url,note,profiles(username)&order=created_at.asc&limit=50")
    ]).then(function(r){
      box.replaceChildren();
      (r[0]||[]).forEach(function(x){box.append(item("photo",x,x.caption||"",[["Approve","approved","primary","folded"],["Decline","declined","","folded"]]))});
      (r[1]||[]).forEach(function(x){box.append(item("comment",x,x.body,[["Approve","approved","primary","comments"],["Decline","declined","","comments"]]))});
      (r[2]||[]).forEach(function(x){var t=x.name+(x.designer?" by "+x.designer:"")+(x.source_url?" — "+x.source_url:"")+(x.note?"\n"+x.note:"");var d=item("suggestion",x,t,[["Mark as added","added","primary","suggestions"],["Decline","declined","","suggestions"]]);d.querySelector("p:nth-of-type(2)").style.whiteSpace="pre-wrap";box.append(d)});
      if(!box.children.length)box.append(el("p","Nothing waiting for review.","muted"))
    },function(e){box.replaceChildren(el("p","Could not load the queue: "+e.message,"muted"))})
  }

  window.OSEC={likeBar:likeBar,folded:foldedPanel,comments:commentsPanel,addModel:addModel,isModerator:isModerator,moderation:moderation}
})();
