(() => {
  const byId = id => document.getElementById(id);
  const el = (tag, text) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    return node;
  };
  const entries = journalEntries.slice().sort((a,b) => b.date.localeCompare(a.date));
  const dateOf = iso => new Date(iso + 'T12:00:00');
  const label = (iso, full = false) => dateOf(iso).toLocaleDateString('en-US',
    {month: full ? 'long' : 'short', day: 'numeric', year: full ? 'numeric' : undefined});
  const link = (entry, base = '') => {
    const a = el('a', entry.title);
    a.href = base + '#' + entry.id;
    return a;
  };
  if (byId('recent')) {
    for (const entry of entries.slice(0, 3)) {
      const a = link(entry, 'journal/index.html');
      const time = el('time', label(entry.date));
      time.dateTime = entry.date;
      a.prepend(time);
      byId('recent').append(a);
    }
    const today = new Date().toLocaleDateString('sv-SE', {timeZone:'America/Los_Angeles'});
    const archive = byId('past-news');
    const current = byId('news').querySelector('.posters');
    for (const poster of Array.from(current.children)) {
      const {start, end} = poster.dataset;
      if (today > end) {
        poster.querySelector('strong').textContent = start ? 'Event details ↗' : 'View special issue ↗';
        archive.hidden = false;
        archive.querySelector('.posters').append(poster);
      } else if (start && today >= start) {
        poster.querySelector('strong').textContent = 'Event details ↗';
      }
    }
    if (!current.children.length) {
      archive.open = true;
      byId('news-title').textContent = 'Around My Universe';
      byId('news').querySelector('.deck').textContent = 'Editorial work and events.';
    }
    return;
  }
  const topics = ['All', 'Today I Learned', 'Research Sparks', 'Through My Lens', 'Little Joys', 'Quiet Reflections'];
  const monthOf = d => d.slice(0,7);
  const initial = monthOf(entries[0].date);
  const first = monthOf(entries[entries.length-1].date);
  let topic = 'All', month = initial, day = '', all = true;
  function redraw() {
    const matches = entries.filter(e => topic === 'All' || e.category === topic);
    const results = matches.filter(e => all || (day ? e.date === day : monthOf(e.date) === month));
    for (const button of byId('filters').children)
      button.setAttribute('aria-pressed', button.textContent === topic);
    const start = dateOf(month + '-01');
    byId('month').textContent = start.toLocaleDateString('en-US',{month:'long',year:'numeric'});
    byId('previous').disabled = month <= first;
    byId('next').disabled = month >= initial;
    const calendar = byId('calendar');
    calendar.replaceChildren(...['Su','Mo','Tu','We','Th','Fr','Sa'].map(s => el('span',s)));
    for(let i=0;i<start.getDay();i++) calendar.append(el('span'));
    const dates = new Set(matches.map(e=>e.date));
    const count = new Date(start.getFullYear(),start.getMonth()+1,0).getDate();
    for(let i=1;i<=count;i++) {
      const value = month + '-' + String(i).padStart(2,'0');
      const cell = el(dates.has(value) ? 'button' : 'span', i);
      if (dates.has(value)) {
        cell.setAttribute('aria-label',label(value,true));
        cell.setAttribute('aria-pressed',day===value);
        cell.onclick = () => {
          day = day===value ? '' : value;
          all = false;
          filter();
          byId('calendar').querySelector('[aria-label="'+label(value,true)+'"]').focus({preventScroll:true});
        };
      }
      calendar.append(cell);
    }
    byId('index-list').replaceChildren(...results.map(e => link(e)));
    byId('status').textContent = results.length ?
      (all ? 'All dates' : day ? label(day,true) : byId('month').textContent) + ' · ' + results.length + (results.length===1?' entry':' entries') :
      'No entries here yet. Try another topic or show all dates.';
    byId('entries').replaceChildren(...results.map(entry=>{
      const post = el('article');
      post.id=entry.id;
      post.dataset.topic=entry.category;
      const meta=el('p',entry.category);
      meta.className='eyebrow';
      const time=el('time',label(entry.date,true));
      time.dateTime=entry.date;
      meta.append(time);
      const title=el('h2');
      title.append(link(entry));
      post.append(meta,title);
      for (const para of entry.body.split(/\n+/)) post.append(el('p',para));
      if (entry.photos) {
        const gallery = el('div');
        gallery.className = 'photo-strip';
        for (const photo of entry.photos) {
          const a = el('a');
          a.href = photo.src;
          a.style.flexGrow = photo.width / photo.height;
          const img = el('img');
          Object.assign(img, photo, {loading:'lazy'});
          a.append(img);
          gallery.append(a);
        }
        post.append(gallery);
      } else if (entry.image) {
        const img = el('img');
        Object.assign(img, {src:entry.image, alt:entry.alt, loading:'lazy'});
        post.append(img);
      }
      return post;
    }));
  }
  function filter(){
    if(location.hash)history.replaceState(null,'',location.href.split('#')[0]);
    redraw();
  }
  for(const name of topics) {
    const button=el('button',name);
    button.onclick=()=>{topic=name;day='';all=true;month=monthOf(entries.find(e=>name==='All'||e.category===name)?.date || initial);filter()};
    byId('filters').append(button);
  }
  function shift(n) {
    const d=dateOf(month+'-01');
    d.setMonth(d.getMonth()+n);
    month=monthOf(d.toLocaleDateString('sv-SE'));
    all=false;day='';filter();
  }
  byId('previous').onclick=()=>shift(-1);
  byId('next').onclick=()=>shift(1);
  byId('reset').onclick=()=>{all=true;day='';month=initial;filter()};
  function followHash(){
    const entry=entries.find(e=>'#'+e.id===location.hash);
    if(!entry)return;
    if (!byId(entry.id)) {topic='All';day='';all=true;month=monthOf(entry.date);redraw()}
    byId(entry.id).scrollIntoView();
  }
  redraw();
  window.addEventListener('hashchange',followHash);
  if(location.hash)window.addEventListener('load',followHash,{once:true});
})();
