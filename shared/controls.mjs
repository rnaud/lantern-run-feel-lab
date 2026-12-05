const CONTROL_SURFACE='button,canvas,.touch,.dpad,.controls,.console-controls,.stage,.screen,.hud';
export function installControlGuards(release=()=>{}) {
  const onControl=target=>target instanceof Element
    && !target.closest('input,textarea,select,[contenteditable]')
    && !!target.closest(CONTROL_SURFACE);
  for(const type of ['contextmenu','selectstart','dragstart']) {
    document.addEventListener(type,event=>{
      if(!onControl(event.target))return;
      event.preventDefault();
      // A system long-press can interrupt the normal pointer-up sequence.
      release();
    },{capture:true});
  }
  window.addEventListener('pointercancel',release,{capture:true});
  window.addEventListener('pagehide',release);
}
