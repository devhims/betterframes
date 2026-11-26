@fragment fn fs_main(@location(0) uv:vec2f) -> @location(0) vec4f {
  let f = params.first.w;
  let y = uv.y-0.5;
  let gray = vec3f(0.796);
  let center = 1.0-smoothstep(0.30,0.52,abs(uv.x-0.5));
  var col = mix(gray,vec3f(0.61,0.75,0.86),exp(-7.2*abs(y)));
  let violet = mix(vec3f(0.82,0.73,0.81),params.first.rgb,smoothstep(-0.30,-0.03,y));
  col = mix(col,violet,0.85*center*smoothstep(-0.44,-0.19,y));
  if (y>=0.0) {
    col = mix(gray,vec3f(0.85,0.76,0.83),center*exp(-18.0*y)*0.70);
    col = mix(col,vec3f(0.85,0.68,0.55),smoothstep(0.30,0.52,y+0.050*cos(6.28*uv.x)));
  }
  let growth = pow(smoothstep(99.0,143.0,f),1.3);
  let right = uv.x>0.5;
  let dx = (uv.x-select(0.25,0.74,right))/max(0.001,0.15*growth);
  let dy = y*select(-1.0,1.0,right)/max(0.001,0.34*growth);
  let tip = 0.45-0.39*dx+0.095*sin(4.7*dx+growth);
  let shape = (1.0-smoothstep(0.73,1.18,abs(dx))) * (1.0-smoothstep(tip-0.29,tip+0.22,dy)) * smoothstep(-0.23,0.10,dy);
  return vec4f(mix(col, params.second.rgb, growth*shape),1.0);
}
