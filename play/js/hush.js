import {canHush,seal} from './verified.js';

export function hushButton(){
 return canHush() ? `<button type="button" class="hush-play" data-a="hushplay">
   <span class="hush-art" aria-hidden="true"></span>
   <span class="hush-label"><small>ANOMALY ${seal()}</small><strong>Play as The Hush</strong><span>Every battle mode · solo or with friends</span></span>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8Z"/></svg>
 </button>` : '';
}
