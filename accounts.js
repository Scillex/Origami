/* Comptes (GitHub pour l'instant) avec Supabase. La clé « publishable » est publique par conception :
   ce qui protège les données, ce sont les règles RLS de supabase/schema.sql. */
(function(){
  var URL_="https://efcjninbnwinecrchhow.supabase.co",KEY="sb_publishable_Y59Aj5wHT9SdqUpS1z7b6g_KR3L15Ub";
  var STORE="sb-efcjninbnwinecrchhow-auth-token";
  var btn=document.querySelector("header .me"),box=document.getElementById("infobox"),inner=document.getElementById("info");
  if(!btn||!box||!inner)return;
  var client=null,loading=null,user=null,subs=[];
  function el(tag,text,cls){var e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
  function stored(){try{return !!localStorage.getItem(STORE)}catch(e){return false}}
  function returning(){return /[?&]code=/.test(location.search)||/access_token=/.test(location.hash)}
  function load(){
    if(loading)return loading;
    loading=new Promise(function(ok,fail){
      var s=document.createElement("script");s.src="vendor/supabase.js";
      s.onload=function(){
        try{
          client=window.supabase.createClient(URL_,KEY,{auth:{flowType:"pkce",detectSessionInUrl:true,persistSession:true,autoRefreshToken:true}});
          client.auth.onAuthStateChange(function(_e,session){user=session&&session.user||null;draw();clean()});
          client.auth.getSession().then(function(r){user=r.data&&r.data.session&&r.data.session.user||null;draw();clean();ok(client)},fail)
        }catch(e){fail(e)}
      };
      s.onerror=function(){fail(new Error("Could not load the sign-in code."))};
      document.head.append(s)
    });
    loading.catch(function(){loading=null});
    return loading
  }
  function clean(){
    if(/[?&]code=/.test(location.search)){try{var u=new URL(location.href);u.searchParams.delete("code");history.replaceState(null,"",u.pathname+u.search+u.hash)}catch(e){}}
  }
  function name(){var m=user&&user.user_metadata||{};return m.user_name||m.full_name||m.name||"folder"}
  function draw(){
    var pic=user&&user.user_metadata&&user.user_metadata.avatar_url;
    btn.classList.toggle("in",!!user);
    btn.setAttribute("aria-label",user?"Account of "+name():"Sign in");
    btn.title=user?"Signed in as "+name():"Sign in";
    var old=btn.querySelector("img.avatar");if(old)old.remove();
    var svg=btn.querySelector("svg");
    if(pic){var i=el("img","","avatar");i.src=pic;i.alt="";i.referrerPolicy="no-referrer";btn.append(i);if(svg)svg.style.display="none"}
    else if(svg)svg.style.display="";
    subs.forEach(function(f){try{f(user)}catch(e){}})
  }
  function show(children){inner.replaceChildren.apply(inner,children);if(!box.open)box.showModal()}
  function closeBtn(primary){var c=el("button","Close",primary?"primary":"");c.type="button";c.onclick=function(){box.close()};return c}
  function signedOut(msg){
    var go=el("button","Continue with GitHub","primary"),note=el("p",msg||"","muted");
    go.type="button";
    go.onclick=function(){
      go.disabled=true;note.textContent="Opening GitHub…";
      load().then(function(c){
        var back=location.origin+location.pathname.replace(/index\.html$/,"");
        return c.auth.signInWithOAuth({provider:"github",options:{redirectTo:back}})
      }).then(function(r){if(r&&r.error)throw r.error}).catch(function(e){go.disabled=false;note.textContent="Sign-in did not start: "+(e&&e.message||"try again later")+"."})
    };
    var more=el("p","Searching never needs an account. We keep your public GitHub name, picture and email, plus what you choose to post. Google and Discord sign-in are coming.","muted");
    var prev=el("a","See how accounts will work");prev.href="preview.html";var priv=el("a","Privacy and community rules");priv.href="privacy.html";
    show([el("h2","Sign in"),el("p","An account lets you like models, share photos of origami you folded, and comment. Everything you post is checked by a moderator first."),go,note,more,priv,prev,closeBtn()])
  }
  function signedIn(){
    var out=el("button","Sign out","primary");out.type="button";
    out.onclick=function(){out.disabled=true;load().then(function(c){return c.auth.signOut()}).then(function(){box.close()},function(){out.disabled=false})};
    var who=el("p","Signed in as "+name()+".");
    show([el("h2","Your account"),who,el("p","You can like models, add photos of origami you folded, comment, and suggest models. A moderator checks photos and comments before they appear.","muted"),out,closeBtn()]);
    if(window.OSEC&&window.OSEC.isModerator)window.OSEC.isModerator().then(function(yes){
      if(yes&&box.open&&inner.contains(out)){var m=el("button","Moderation queue");m.type="button";m.onclick=function(){window.OSEC.moderation()};inner.insertBefore(m,out)}})
  }
  window.OSEA={
    user:function(){return user},
    onChange:function(f){subs.push(f)},
    show:show,closeBtn:closeBtn,el:el,
    signIn:function(msg){signedOut(msg)},
    token:function(){
      if(!user&&!stored())return Promise.resolve(null);
      return load().then(function(c){return c.auth.getSession()}).then(function(r){return r.data&&r.data.session?r.data.session.access_token:null},function(){return null})
    }
  };
  btn.addEventListener("click",function(){
    if(user){signedIn();return}
    if(stored()||returning()){load().then(function(){user?signedIn():signedOut()},function(e){signedOut(e.message)})}
    else signedOut()
  });
  if(stored()||returning())load().catch(function(){})
})();
