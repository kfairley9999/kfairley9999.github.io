/* Build-A-Bot interactive demo: simulated lead conversation. Runs fully client-side; nothing is sent anywhere. */
(function(){
  var root=document.querySelector('[data-demo]'); if(!root) return;
  var $=function(s){return root.querySelector(s)};
  var chat=$('[data-chat]'), quick=$('[data-quick]'), typeForm=$('[data-type]'), typeIn=$('[data-typein]'), logEl=$('[data-log]');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SC={
    turf:{biz:'Sunline Turf Co.',av:'ST',day:'Sunday',start:[23,4],source:'Website form',arrive:'New website form: “Thinking about turf for my yard.”',
      hello:'Hi! This is the Sunline Turf assistant 👋 Thanks for reaching out tonight. Four quick questions and I can set up your free estimate.\nFirst, what’s your first name?',
      q1:{label:'Project',ask:'Nice to meet you, {n}! What area are you thinking about?',opts:['Backyard','Front yard','Pet area','Putting green']},
      q2:{label:'Size',ask:'Got it. Roughly how big is the space?',opts:['Under 500 sq ft','500–1,000 sq ft','1,000+ sq ft','Not sure']},
      q3:{ask:'When are you hoping to get it done?',opts:['As soon as possible','In 1–3 months','Just researching'],hot:0},
      meet:'free on-site estimate',nurture:'No rush at all. Want me to text you a few example installs and check back in two weeks?',
      who:'the owner'},
    ins:{biz:'Harbor Point Insurance',av:'HP',day:'Saturday',start:[21,12],source:'Website quote form',arrive:'New quote request: “Looking to compare rates.”',
      hello:'Hi! This is the Harbor Point Insurance assistant 👋 Thanks for reaching out. I can’t quote or give coverage advice, but I can get you on the calendar with a licensed agent.\nFirst, what’s your first name?',
      q1:{label:'Coverage',ask:'Thanks, {n}! What kind of coverage are you looking at?',opts:['Auto','Home','Auto + home','Business']},
      q2:{label:'Renewal',ask:'When does your current policy renew?',opts:['Within 30 days','In 1–3 months','3+ months','No current policy']},
      q3:{ask:'How soon would you like to review options?',opts:['This week','This month','Just researching'],hot:0},
      meet:'15-minute call with a licensed agent',nurture:'Totally fine. Want me to send a short checklist of what to have ready and check back closer to your renewal?',
      who:'an agent'}
  };
  var s,st,clock,timers=[];
  function later(fn,ms){timers.push(setTimeout(fn,reduce?Math.min(ms,150):ms))}
  function clear(){timers.forEach(clearTimeout);timers=[]}
  function fmt(d,sec){var h=d.getHours(),m=d.getMinutes(),x=d.getSeconds(),ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+(m<10?'0':'')+m+(sec?':'+(x<10?'0':'')+x:'')+' '+ap}
  function tick(n){clock=new Date(clock.getTime()+n*1000)}
  function log(t){var li=document.createElement('li');li.innerHTML='<time>'+fmt(clock,true).replace(/ (AM|PM)/,'')+'</time><span></span>';li.lastChild.textContent=t;logEl.appendChild(li);logEl.scrollTop=logEl.scrollHeight}
  function field(k,v,cls){var b=root.querySelector('[data-f="'+k+'"]');if(!b)return;b.textContent=v;if(cls!==undefined)b.className='pill '+cls;b.classList.add('flash');setTimeout(function(){b.classList.remove('flash')},700)}
  function scrollChat(){
    var run=function(){
      var last=chat.lastElementChild;
      var prev=chat.style.scrollBehavior;
      chat.style.scrollBehavior='auto';
      chat.scrollTop=chat.scrollHeight;
      // Prefer container-nearest so only the chat pane moves, not the page.
      if(last&&typeof last.scrollIntoView==='function'){
        try{last.scrollIntoView({block:'end',inline:'nearest',behavior:'auto',container:'nearest'})}
        catch(e){}
        chat.scrollTop=chat.scrollHeight;
      }
      chat.style.scrollBehavior=prev;
    };
    requestAnimationFrame(function(){requestAnimationFrame(run)});
  }
  function add(cls,text,html){var d=document.createElement('div');d.className='msg '+cls;if(html)d.innerHTML=text;else d.textContent=text;chat.appendChild(d);scrollChat();return d}
  function bot(text,then,delay){
    var t=document.createElement('div');t.className='typing';t.innerHTML='<i></i><i></i><i></i>';
    later(function(){chat.appendChild(t);scrollChat()},250);
    later(function(){t.remove();tick(2);add('bot',text.replace('{n}',st.name||''));if(then)then()},delay||1100);
  }
  function me(text){tick(4);add('me',text)}
  function choices(opts,cb,go){
    typeForm.hidden=true;quick.innerHTML='';
    opts.forEach(function(o,i){var b=document.createElement('button');b.type='button';b.textContent=o;if(go&&i===0)b.className='go';b.addEventListener('click',function(){quick.innerHTML='';me(o);cb(o,i)});quick.appendChild(b)});scrollChat();
  }
  function ask(ph,validate,cb){
    quick.innerHTML='';typeForm.hidden=false;typeIn.value='';typeIn.placeholder=ph;scrollChat();
    typeForm.onsubmit=function(e){e.preventDefault();var v=typeIn.value.trim();var err=validate(v);if(err){typeIn.setCustomValidity(err);typeIn.reportValidity();typeIn.setCustomValidity('');return}typeForm.hidden=true;me(v);cb(v)};
  }
  function slots(){
    var out=[],d=new Date(),times=[[9,0],[13,30],[16,0]],i=0;
    while(out.length<3){d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);if(d.getDay()===0||d.getDay()===6)continue;var t=times[i++%3];var x=new Date(d);x.setHours(t[0],t[1]);out.push(x.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+' · '+fmt(x))}
    return out;
  }
  function start(key){
    clear();s=SC[key];st={};chat.innerHTML='';quick.innerHTML='';logEl.innerHTML='';typeForm.hidden=true;
    root.querySelectorAll('[data-scn]').forEach(function(b){b.setAttribute('aria-selected',String(b.dataset.scn===key))});
    $('[data-biz]').textContent=s.biz;$('[data-av]').textContent=s.av;
    root.querySelector('[data-l="q1"]').textContent=s.q1.label;root.querySelector('[data-l="q2"]').textContent=s.q2.label;
    ['name','q1','q2','q3','zip','booked'].forEach(function(k){root.querySelector('[data-f="'+k+'"]').textContent='—'});
    field('source','—');field('status','New','');
    clock=new Date();clock.setHours(s.start[0],s.start[1],0,0);
    add('sys','<b>'+s.day+' '+fmt(clock)+'</b> · '+s.arrive,true);
    log('Lead arrived ('+s.source.toLowerCase()+')');field('source',s.source);
    bot(s.hello,function(){log('Bot replied in 2 seconds');
      ask('Type your first name',function(v){return /^[A-Za-z][A-Za-z' .-]{0,29}$/.test(v)?'':'Please enter a first name.'},function(v){
        st.name=v.charAt(0).toUpperCase()+v.slice(1);field('name',st.name);
        bot(s.q1.ask,function(){choices(s.q1.opts,function(o){field('q1',o);
          bot(s.q2.ask,function(){choices(s.q2.opts,function(o){field('q2',o);
            bot(s.q3.ask,function(){choices(s.q3.opts,function(o,i){field('q3',o);st.research=(i===s.q3.opts.length-1);st.hot=(i===0);
              bot('Last one: what’s your ZIP code?',function(){
                ask('5-digit ZIP, e.g. 90014',function(v){return /^\d{5}$/.test(v)?'':'Please enter a 5-digit ZIP.'},function(z){field('zip',z);zipStep(z)});
              });
            })});
          })});
        })});
      });
    },1500);
  }
  function zipStep(z){
    var n=+z;
    if(n<90000||n>93599){field('status','Out of area','out');log('Out of service area · owner notified');
      bot('Thanks, '+st.name+'. That ZIP is outside the area we currently serve, so I don’t want to waste your time. I’ve passed your request to '+s.who+' in case they can point you to someone nearby.',done);return}
    if(st.research){field('status','Nurture','nurture');log('Qualified · nurture track');
      bot(s.nurture,function(){choices(['Yes, please','No thanks','Actually, book a time'],function(o,i){
        if(i===0){var f=new Date();f.setDate(f.getDate()+14);field('booked','Follow-up '+f.toLocaleDateString('en-US',{month:'short',day:'numeric'}));log('Follow-up scheduled in 14 days');bot('Done. I’ll check in then. Reply STOP anytime and I won’t text again.',done)}
        else if(i===1){log('Lead declined follow-up · closed politely');bot('No problem at all. If anything changes, just reply here. Have a great night!',done)}
        else offer();
      },true)});return}
    field('status',st.hot?'Hot':'Warm',st.hot?'hot':'warm');log('Qualified · '+(st.hot?'hot':'warm')+' lead');
    offer();
  }
  function offer(){
    var sl=slots();
    bot('Great news: you’re in our area. Here are the next open times for a '+s.meet+':',function(){
      choices(sl.concat(['None of these work']),function(o,i){
        if(i<3){field('booked',o);field('status','Booked','hot');log('Booked on owner’s calendar');
          bot('You’re booked for '+o.replace(' · ',' at ')+' ✅\nYou’ll get a reminder text the day before. Reply STOP anytime to opt out.',function(){tick(1);log('Owner texted a lead summary');done()});}
        else{log('Handed off to '+s.who+' to find a time');bot('No problem. I’ve asked '+s.who+' to text you tomorrow morning to find a time that works.',done)}
      },true);
    });
  }
  function done(){
    later(function(){add('sys','<b>Demo complete.</b> That whole conversation took under two minutes, at an hour when most offices are closed.',true);
      choices(['Restart demo','Try the '+(s===SC.turf?'insurance agency':'turf company')],function(o,i){start(i===0?(s===SC.turf?'turf':'ins'):(s===SC.turf?'ins':'turf'))});
      quick.querySelectorAll('button').forEach(function(b){b.onclick=null});
    },600);
  }
  root.querySelectorAll('[data-scn]').forEach(function(b){b.addEventListener('click',function(){start(b.dataset.scn)})});
  $('[data-reset]').addEventListener('click',function(){start(s===SC.ins?'ins':'turf')});
  if(window.ResizeObserver){
    var ro=new ResizeObserver(function(){scrollChat()});
    ro.observe(chat);
    var inwrap=$('[data-inwrap]');
    if(inwrap) ro.observe(inwrap);
  }
  window.addEventListener('resize',scrollChat);
  var started=false;
  function boot(){if(!started){started=true;start('turf')}}
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){boot();io.disconnect()}},{rootMargin:'200px 0px',threshold:0});
    io.observe(root);
    var r=root.getBoundingClientRect(), vh=window.innerHeight||0;
    if(r.bottom>0 && r.top<vh+200) boot();
  } else boot();
})();
