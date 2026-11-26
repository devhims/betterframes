fn ring(p:vec2f,radius:f32,t:f32,strength:f32,base:vec3f) -> vec3f {
  let a = atan2(p.y,p.x);
  let bend = 0.039*cos(3.0*a-0.5+t*0.009)+0.021*sin(4.0*a+0.4);
  let d = length(p)-radius*(1.0+bend);
  let face = 0.5+0.5*cos(a-0.72);
  let spread = 1.0 + 0.006*radius;
  let outer = mix(params.first.rgb,params.second.rgb,face);
  let inner = mix(params.second.rgb,params.first.rgb,face);
  var c = mix(base,outer,exp(-square((d-3.3*spread)/(4.6*spread)))*strength);
  c = mix(c,vec3f(1.0,0.98,0.94),exp(-square(d/(2.5*spread)))*strength*0.72);
  return mix(c,inner,exp(-square((d+3.6*spread)/(4.1*spread)))*strength);
}
@fragment fn fs_main(@location(0) uv:vec2f) -> @location(0) vec4f {
  let p = (uv-0.5)*vec2f(640.0,360.0);
  let t = params.first.w;
  var bg = mix(vec3f(0.96,0.89,0.84),vec3f(0.91,0.86,0.90),smoothstep(0.08,0.80,uv.x));
  bg = mix(bg,vec3f(0.98,0.89,0.60),exp(-dot((uv-vec2f(0.18,0.83))*vec2f(3.8,2.9),(uv-vec2f(0.18,0.83))*vec2f(3.8,2.9)))*0.90);
  let r = 42.0+1.04*t+0.0086*t*t;
  var c = ring(p,r,t,0.77-0.67*smoothstep(20.0,90.0,t),bg);
  let age = max(0.0,t-48.0);
  c = ring(p,3.0+age*(0.96+0.019*age),t,0.81*smoothstep(0.0,9.0,age),c);
  return vec4f(c,1.0);
}
