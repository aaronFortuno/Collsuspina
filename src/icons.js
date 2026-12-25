const paths={
 logo:'M3 19V9l9-6 9 6v10l-9 3-9-3Zm9 3V12l9-3M3 9l9 3M7 10v6l2 .7v-6',
 plan:'M3 3h18v18H3z M12 3v7m0 4v7M3 13h5m8-3h5',
 cube:'M12 2 2.8 7.3v10L12 22l9.2-4.7v-10L12 2ZM3 7l9 5 9-5M12 12v10',
 walk:'M10 5a2 2 0 1 1 4 0 2 2 0 1 1-4 0M5 13l1.5-4L11 7l3 5 4 1M11 8l-1 6 4 3 1 5 M10 14 8 19l-4 3',
 undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',redo:'M15 5l6 6-6 6m6-6H10a6 6 0 0 0-6 6v2',down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9.1 9a3 3 0 1 1 4.1 2.8c-1 .5-1.2 1.1-1.2 2.2m0 3h.01',
 folder:'M2 20V4h7l3 3h10v13zM2 10h20',save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',open:'M12 16V4M7 9l5-5 5 5M4 15v5h16v-5',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',fit:'M9 3H4v5M4 16v5h5m6 0h5v-5m0-8V3h-5M9 9h6v6H9z',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',spin:'M16 5c4 1 6 3.5 6 6s-3 6-10 6S2 14 2 11s3-5 7-6M9 13l4 4-4 4',mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
 settings:'M3 6h2m4 0h12M3 18h10m4 0h4M3 12h12m4 0h2M5 4h4v4H5zm10 6h4v4h-4zm-2 6h4v4h-4z',
 sun:'M7 12a5 5 0 1 1 10 0 5 5 0 0 1-10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.7 1.7m12.6 12.6L20 20M4 20l1.7-1.7M20 4l-1.7 1.7',
 morning:'M2 18h20M6 21h12M6 15a6 6 0 0 1 12 0M12 6V2m-3 3 3-3 3 3M3 6l2 2m14 0 2-2M2 13h1m18 0h1',
 evening:'M2 18h20M6 21h12M6 15a6 6 0 0 1 12 0M12 6V2m-3 1 3 3 3-3M3 6l2 2m14 0 2-2M2 13h1m18 0h1',
 moon:'M20 15a9.1 9.1 0 0 1-11-12A9.4 9.4 0 1 0 20 15ZM17 3v6m-3-3h6',
 sofa:'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M6 14h12v-2a2 2 0 1 1 4 0v6H2v-6a2 2 0 1 1 4 0v2ZM5 18v2m14-2v2',
 desk:'M2 12h20M4 12v9m16-9v9M6 3h12v6H6zm6 6v3',seat:'M6 3v17m12-17v17M6 5h12M6 9h12M4 14h16',bed:'M3 5v15M3 16h18v4m0-4v-5H10v5M6 11a1 1 0 1 0 2 0 1 1 0 1 0-2 0',table:'M2 9h20v3H2zM5 12v8m14-8v8M9 6h6',
 kitchen:'M2 9h20v12H2zM9 9v12m6-12v12M6 7V5a2 2 0 0 1 4 0M4 13h1m6 0h1m5 0h3m-3 3h3',
 bath:'M2 11h20m-19 0v2a6 6 0 0 0 6 6h6a6 6 0 0 0 6-6v-2M6 11V5a2 2 0 0 1 4 0v1M8 19l-1 2m9-2 1 2',
 closet:'M4 3h16v17H4zM12 3v17M9 10v3m6-3v3M6 20v1m12-1v1',wash:'M4 2h16v20H4zM4 7h16M7 4h.3M8 14a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
 select:'M4 3l16 8-7 2-3 7z',pan:'M9 20v-1l-6-7 2-2 4 3V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6l-3 7H9z',
 wall:'M3 5h4v4H3zm14 10h4v4h-4zM7 7h12v8',door:'M3 21h18M6 21V3h12v18M6 3l9 3v15m-3-9v1',window:'M3 3h18v18H3zM12 3v18M3 10h18',
 measure:'M3 16 16 3l5 5L8 21zM7 12l3 3m0-6 2 2m1-5 3 3',copy:'M8 8h13v13H8zM15 5V3H3v12h2',
 trash:'M3 6h18M6 6l1 15h10l1-15M10 6V3h4v3m-4 4v7m4-7v7',
 close:'M5 5l14 14M5 19 19 5',check:'m4 12 5 5L20 6',rotate:'M3 12a9 9 0 1 1 3 7M3 5v7h7',
 photo:'M3 7h4l2-3h6l2 3h4v13H3zm5 6a4 4 0 1 1 8 0 4 4 0 1 1-8 0',
 leaf:'M4 19C-1 7 15 9 19 2c5 11-2 19-12 16m-4 4 11-11',fire:'M12 2c0 5-7 7-7 13a7 7 0 0 0 14 0c0-3-1-5-3-7v3z',
 lamp:'M5 11l3-8h8l3 8zM12 11v9m-4 0h8',tv:'M2 4h20v13H2zm10 13v3m-4 0h8',rug:'M3 5h18v14H3zm3 3h12v8H6z',
 art:'M2 4h20v16H2zM3 17l6-6 5 5 3-3 5 5M15 9h.1',piano:'M2 5h20v14H2zM6 5v14m4-14v14m4-14v14m4-14v14',
 fridge:'M5 2h14v20H5zM5 10h14m-11 3v4M8 6v2',post:'M7 3h10v18H7zm-2 0h14M5 21h14',
 panel:'M3 4h18v16H3zm12 0v16',edit:'M15 5l4 4M4 20l5-1L21 7l-4-4L5 15z',box:'M4 4h16v16H4zm0 7h16M9 8h6'
}
export function icon(name,size=19){return '<svg class="icon" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[name]||paths.box)+'"/></svg>'}
export function cutIcon(j){
 const h=[4,11,19][j],a=10+h*.53,b=a+10,d=a+20
 return '<svg class="sample" width="57" height="41" viewBox="0 0 58 47" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"><path d="M5 '+b+'L29 '+a+' 53 '+b+' 29 '+d+'Z" fill="currentColor" fill-opacity=".09"/><path d="M5 '+b+'V'+(b-h)+'L29 '+(a-h)+' 53 '+(b-h)+'V'+b+'L29 '+a+'z" fill="currentColor" fill-opacity=".18"/><path d="M29 '+(a-h)+'v'+h+'M29 '+a+'l-10 4v-'+h+'l10-4" fill="white"/><path d="M5 '+(b-h/2)+'L29 '+(d-h/2)+' 53 '+(b-h/2)+'v'+(h*.5)+'L29 '+d+' 5 '+b+'z" fill="white"/><path d="M29 '+d+'v-'+(h*.5)+'"/></svg>'
}
