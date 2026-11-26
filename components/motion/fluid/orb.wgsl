@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let p = (uv - 0.5) * 2.09;
  let t = params.first.w;
  let a = atan2(p.y, p.x);
  let pinch = smoothstep(1.35,2.10,t)*0.12*exp(-square((p.x-0.23)/0.55))*smoothstep(0.18,0.85,p.y);
  let r = length(p) + pinch + 0.028*sin(3.0*a - t*2.2) + 0.013*cos(2.0*a+t);
  let alpha = 1.0 - smoothstep(0.98,1.0,r);
  let turn = smoothstep(0.90,2.48,t);
  let q = p + vec2f(0.05*sin(4.0*p.y+t),0.09*sin(3.2*p.x-1.7*t));
  let amber = mix(vec2f(0.10,0.46), vec2f(0.42,-0.30), turn);
  let lemon = mix(vec2f(0.12,-0.60), vec2f(-0.52,0.16),turn);
  var col = vec3f(0.95,0.92,0.88);
  col = mix(col,vec3f(0.67,0.77,0.92), exp(-4.8*dot(p-vec2f(-0.3,-0.80),p-vec2f(-0.3,-0.80))) * (1.0-smoothstep(0.32,0.82,t)));
  col = mix(col,params.second.rgb, exp(-1.75*dot(q-lemon,q-lemon))*smoothstep(0.38,1.14,t));
  let d = length((q-amber)*vec2f(0.93,1.10));
  col = mix(col,params.first.rgb, (1.0-smoothstep(0.15,1.15,d))*(1.0-0.50*exp(-square((t-1.64)/0.57))));
  col = mix(col,params.second.rgb,0.60*exp(-square((p.y-0.90)/0.14)-square(p.x/0.67))*(1.0-smoothstep(0.2,0.8,t)));
  col = mix(col,vec3f(1.0,0.98,0.94),smoothstep(0.82,1.0,r)*0.95);
  return vec4f(col*alpha,alpha);
}
