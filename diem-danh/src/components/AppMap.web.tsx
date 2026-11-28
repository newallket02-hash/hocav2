// Bản web (chỉ để xem thử trên Chrome): Leaflet chạy trong iframe.
import { createElement, useEffect, useRef } from 'react';
import { View } from 'react-native';
import { CENTER } from '../config';
import type { AppMapProps } from './mapTypes';

const HTML = `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#m{height:100%;margin:0}
.mk{display:flex;align-items:center;justify-content:center;border-radius:50%;box-shadow:0 4px 10px rgba(0,0,0,.3);border:3px solid #fff;font-size:18px;width:38px;height:38px;background:#fff}</style>
</head><body><div id="m"></div><script>
var C=[${CENTER.latitude},${CENTER.longitude}];
var map=L.map('m',{zoomControl:false}).setView(C,16);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
var circle=L.circle(C,{radius:300,color:'#7c3aed',fillColor:'#7c3aed',fillOpacity:.1,weight:2}).addTo(map);
var markers={};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
window.addEventListener('message',function(e){
  var d=e.data;if(!d||d.type!=='state')return;
  circle.setRadius(d.radius);
  var seen={};
  d.markers.forEach(function(m){
    seen[m.id]=1;
    var ic=L.divIcon({className:'',html:'<div class="mk" style="border-color:'+esc(m.color)+';opacity:'+(m.dim?.55:1)+'">'+esc(m.emoji)+'</div>',iconSize:[38,38],iconAnchor:[19,19]});
    if(markers[m.id])markers[m.id].setLatLng([m.latitude,m.longitude]).setIcon(ic);
    else markers[m.id]=L.marker([m.latitude,m.longitude],{icon:ic}).addTo(map);
    if(m.title)markers[m.id].bindTooltip(esc(m.title));
  });
  Object.keys(markers).forEach(function(k){if(!seen[k]){map.removeLayer(markers[k]);delete markers[k]}});
  if(d.focus&&d.focus.key!==window.__fk){
    window.__fk=d.focus.key;var p=d.focus.points;
    if(p.length===1)map.setView([p[0].latitude,p[0].longitude],17);
    else map.fitBounds(p.map(function(x){return [x.latitude,x.longitude]}),{padding:[35,35],maxZoom:17});
  }
});
parent.postMessage({type:'ready'},'*');
</script></body></html>`;

export default function AppMap({ radius, markers, focus, style }: AppMapProps) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const loaded = useRef(false);
  const latest = useRef({ radius, markers, focus });
  latest.current = { radius, markers, focus };

  const send = () => {
    if (!loaded.current) return;
    frame.current?.contentWindow?.postMessage({ type: 'state', ...latest.current }, '*');
  };

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === 'ready' && e.source === frame.current?.contentWindow) {
        loaded.current = true;
        send();
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  useEffect(send, [radius, markers, focus]);

  return (
    <View style={[{ flex: 1 }, style]}>
      {createElement('iframe', {
        ref: frame,
        srcDoc: HTML,
        title: 'map',
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
}
