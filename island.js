const sky = document.querySelector('.sky');
const enter = document.querySelector('#enter');
const stops = document.querySelector('.stops');
const controls = document.querySelector('.controls');
const guide = document.querySelector('.guide');
const dialog = document.querySelector('dialog');
const room = document.querySelector('#room');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Waypoints are percentages of the island image, measured at Healshu's feet.
const routes = {
  about: [[49,72],[40,71],[30,70]],
  school: [[49,72],[60,71],[72,67]],
  lab: [[49,63],[38,56],[30,45],[28,40],[35,35]],
  talks: [[49,63],[61,56],[68,45],[70,40],[66,35]],
  notes: [[49,63],[38,56],[30,46],[41,45],[50,44]]
};
let trip;

function showRoom(id) {
  room.replaceChildren(document.getElementById(id).content.cloneNode(true));
  room.querySelector('h2').id = 'room-title';
  dialog.showModal();
}

function resetGuide() {
  trip?.cancel();
  trip = null;
  guide.className = 'guide';
  stops.querySelector('.active')?.classList.remove('active');
}

function explore(event) {
  event.preventDefault();
  sky.classList.add('inside');
  stops.hidden = controls.hidden = false;
  if (event.detail === 0) stops.querySelector('button').focus({preventScroll:true});
}

function cover() {
  resetGuide();
  sky.classList.remove('inside');
  stops.hidden = controls.hidden = true;
  enter.focus({preventScroll:true});
}

function visit(button) {
  resetGuide();
  const id = button.dataset.room;
  button.classList.add('active');
  if (reduced.matches || !guide.animate) {
    showRoom(id);
    return;
  }
  guide.classList.toggle('left', ['about','lab','notes'].includes(id));
  guide.classList.add('walking');
  const path = [[49,78], ...routes[id]];
  trip = guide.animate(path.map(([x,y]) => ({left:x+'%',top:y+'%'})),
    {duration:path.length*190,fill:'forwards'});
  trip.onfinish = event => {
    if (event.target !== trip) return;
    guide.classList.remove('walking');
    showRoom(id);
  };
}

enter.addEventListener('click', explore);
document.querySelector('.land').addEventListener('click', event => {
  if (!sky.classList.contains('inside')) explore(event);
});
document.querySelector('#back').addEventListener('click', cover);
document.querySelector('.brand').addEventListener('click', cover);
document.querySelector('#connect').addEventListener('click', event => {
  event.preventDefault();
  resetGuide();
  showRoom('hello');
});
stops.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) visit(button);
});
document.addEventListener('keydown', event => {
  if (stops.hidden || dialog.open || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === 'Escape') return cover();
  const keys = {ArrowUp:'lab', ArrowRight:'talks', ArrowLeft:'about', ArrowDown:'school'};
  const id = keys[event.key];
  if (!id) return;
  event.preventDefault();
  const button = stops.querySelector('[data-room="'+id+'"]');
  button.focus({preventScroll:true});
  if (!event.repeat) visit(button);
});
dialog.addEventListener('click', event => {
  if (event.target.closest('a')) dialog.close();
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener('close', resetGuide);
