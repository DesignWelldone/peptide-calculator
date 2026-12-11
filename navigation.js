/* Navigation owns no records and uses the app's existing view/history controller. */
/* House menu (team #194): the places are the bottom bar; the page name at top left, its arrow lists the parts of
   Vials and Tools (the old menu button and drawer are gone; Settings lives in ⋮). */
const VIAL_PLACES = {home:['Home','navHome'], tracker:['Track','navTracker'], inventory:['Vials','navInventory'], calculator:['Vials','navInventory'],
  history:['Vials','navInventory'], weight:['Weight','navWeight'], board:['Tools','navTools'], nasal:['Tools','navTools'], more:['Settings',''], usage:['Your usage','']};
const VIAL_PARTS = {Vials:[['inventory','Inventory','Active vials and unopened stock'],['calculator','Reconstitute','Calculate and save a vial setup'],['history','History','Saved reconstitutions']],
  Tools:[['board','Status board','Summary for this device'],['nasal','Intranasal calculator','Nasal spray calculations']]};
let vialLastTool = 'board';
function vialToolsView(){ return vialLastTool; }   // Tools opens the tool used last
function syncVialTitle(view){
  const [name, navId] = VIAL_PLACES[view] || ['VialTrack',''];
  q('vialPageName').textContent = name;
  const icon = navId && q(navId)?.querySelector('svg');
  q('vialPageIcon').innerHTML = icon ? icon.outerHTML : '';
  q('vialPageIcon').hidden = !icon;
  q('vialPageTitle').classList.toggle('noParts', !VIAL_PARTS[name]);
  if(view === 'board' || view === 'nasal') vialLastTool = view;
}
function openVialParts(button){
  const parts = VIAL_PARTS[q('vialPageName').textContent];
  const panel = q('vialParts');
  if(!parts){ return; }
  if(panel.matches(':popover-open')){ panel.hidePopover(); return; }
  q('vialPartsTitle').textContent = q('vialPageName').textContent;
  const rows = q('vialPartsRows'); rows.textContent = '';
  for(const [view, label, hint] of parts){
    const b = document.createElement('button'); b.type = 'button';
    b.innerHTML = '<span></span><small></small>'; b.firstChild.textContent = label; b.lastChild.textContent = hint;
    if(view === currentView) b.setAttribute('aria-current','page');
    b.addEventListener('click', () => { panel.hidePopover(); showView(view); });
    rows.append(b);
  }
  const sheet = window.matchMedia('(max-width: 700px)').matches;
  panel.classList.toggle('p1-sheet', sheet);
  if(!sheet){ const r = button.getBoundingClientRect(); panel.style.setProperty('--options-top', (r.bottom+8)+'px'); panel.style.setProperty('--options-left', Math.max(12, r.left)+'px'); }
  panel.showPopover();
}
q('vialParts').addEventListener('toggle',()=>q('vialPageTitle').setAttribute('aria-expanded',String(q('vialParts').matches(':popover-open'))));
function syncVialNavigation(view){
  closeVialOptions();
  if(q('vialParts').matches(':popover-open')) q('vialParts').hidePopover();
  syncVialTitle(view);
  q('vialOptionsRefresh').hidden = view !== 'board';
  const context=q('vialContext');
  context.classList.toggle('hidden', !['inventory','calculator','history'].includes(view));
  q('vialToolsContext').classList.toggle('hidden', !['board','nasal'].includes(view));
  document.querySelectorAll('.vialContext [data-vial-view]').forEach(button=>{
    if(button.dataset.vialView===view) button.setAttribute('aria-current','page'); else button.removeAttribute('aria-current');
  });
}
document.body.dataset.vialView=currentView;
syncVialNavigation(currentView);


function positionVialOptions(){
  // Team #169: on phones the ⋮ menu is the house bottom sheet (grip, drag down to close); wider screens keep the drop-down.
  const sheet=window.matchMedia('(max-width: 700px)').matches;
  q('vialOptions').classList.toggle('p1-sheet', sheet);
  q('vialOptions').scrollTop=0;
  if(sheet) return;
  const bounds=q('vialOptionsButton').getBoundingClientRect();
  q('vialOptions').style.setProperty('--options-top', (bounds.bottom+8)+'px');
  q('vialOptions').style.setProperty('--options-right', Math.max(12,innerWidth-bounds.right)+'px');
}
function openVialOptions(){ positionVialOptions();q('vialOptions').showPopover(); }
function closeVialOptions(){ if(q('vialOptions').matches(':popover-open')) q('vialOptions').hidePopover(); }
q('vialOptions').addEventListener('toggle',()=>q('vialOptionsButton').setAttribute('aria-expanded',String(q('vialOptions').matches(':popover-open'))));
