// Each specimen uses its shipped font file, weight range and optical size.
const inter = {src:'/fonts/inter/variable.woff2', license:'/fonts/inter/OFL.txt', weights:[100,900]};
const geist = {license:'/video2ctx/OFL.txt', weights:[100,900]};
export const fontCatalog: {name:string; src:string; cuts?:[string,number][]; license:string; role:string; weights:number[]; sampleWeight:number; opticalSize?:number}[] = [
  {...inter, name:'Inter Display', role:'Headlines', opticalSize:32, sampleWeight:500},
  {...inter, name:'Inter', role:'Interface text', opticalSize:14, sampleWeight:400},
  {...geist, name:'Geist', role:'Geometric sans', src:'/video2ctx/Geist.woff2', sampleWeight:500},
  {name:'Montserrat', role:'Geometric headlines', src:'/fonts/montserrat/variable.woff2', license:'/fonts/montserrat/OFL.txt', weights:[100,900], sampleWeight:500},
  {name:'DM Sans', role:'Rounded sans', src:'/fonts/dmsans/variable.woff2', license:'/fonts/dmsans/OFL.txt', weights:[100,1000], sampleWeight:500},
  {name:'Bricolage Grotesque', role:'Expressive display', src:'/fonts/bricolagegrotesque/variable.woff2', license:'/fonts/bricolagegrotesque/OFL.txt', weights:[200,800], sampleWeight:700},
  {name:'Barlow Condensed', role:'Condensed headlines', src:'/fonts/barlowcondensed/600.woff2', license:'/fonts/barlowcondensed/OFL.txt', weights:[600,600], sampleWeight:600},
  {name:'Source Serif 4', role:'Display serif', src:'/fonts/sourceserif4/variable.woff2', license:'/fonts/sourceserif4/OFL.txt', weights:[200,900], sampleWeight:500},
  {name:'Instrument Serif', role:'Editorial serif', src:'/fonts/instrumentserif/400.woff2', license:'/fonts/instrumentserif/OFL.txt', weights:[400,400], sampleWeight:400},
  {name:'Lato', role:'Humanist interface text', src:'/fonts/lato/400.woff2', cuts:[['/fonts/lato/400.woff2',400],['/fonts/lato/700.woff2',700],['/fonts/lato/900.woff2',900]], license:'/fonts/lato/OFL.txt', weights:[400,900], sampleWeight:400},
  {...geist, name:'Geist Mono', role:'Code and metrics', src:'/video2ctx/GeistMono.woff2', sampleWeight:400},
  {...geist, name:'Geist Pixel Grid', role:'Pixel display', src:'/video2ctx/GeistPixel.woff2', weights:[500,500], sampleWeight:500},
];
