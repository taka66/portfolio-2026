// The immutable vertex buffer holds branch positions and twinkle phases.
// Only the camera, clock and draw impulse change between frames.
const vertex = `#version 300 es
in vec4 position;
in vec2 seed;
uniform vec2 resolution;
uniform vec4 frame;
out vec3 color;
out float core;
out float bright;
void main(){
 float time=frame.x, rotation=frame.y, burst=frame.z, scale=frame.w;
 float a=position.z+rotation;
 float radius=position.y+burst*118.*cos(seed.x);
 vec3 p=vec3(radius*cos(a),439.*position.x-230.+burst*(145.*sin(seed.x)-84.),radius*sin(a));
 float focus=1./(1.-p.z/2000.);
 gl_Position=vec4(vec2(p.x*focus,-p.y-p.z*.18)*scale*2./resolution,0.,1.);
 float size=position.w*focus*scale;
 float facing=.72+.27*sin(a);
 float shimmer=.78+.22*cos(seed.x-time*2.);
 bright=facing*shimmer;
 color=mix(vec3(1.,.54,.13),vec3(1.,.87,.49),seed.y);
 if(position.w>1.65) color=vec3(1.,.86,.59);
 if(seed.x<.36&&seed.y<.5)color=vec3(1.,.23,.08);
 gl_PointSize=max(2.,size*(position.w>1.68?10.:3.));
 core=max(.65,size*.63)/gl_PointSize;
 bright*=min(1.,size*size+.1);
}`;
const fragment = `#version 300 es
precision mediump float;
in vec3 color;
in float core;
in float bright;
out vec4 result;
void main(){
 vec2 q=gl_PointCoord-.5;
 float d=length(q);
 float light=1.-smoothstep(core*.28,core*1.25,d);
 float glow=.73*exp(-7.5*d)*(1.-smoothstep(.32,.5,d));
 float rays=exp(-min(abs(q.x),abs(q.y))*66.)*(1.-smoothstep(.0,.46,d));
 float strength=bright*(light+.41*rays+glow);
 result=vec4(color*strength,min(1.,strength));
}`;

type Dot = {
  h: number;
  r: number;
  sin: number;
  cos: number;
  size: number;
  phase: number;
  hot: boolean;
};
export function lights(el: HTMLCanvasElement, dots: Dot[]) {
  const gl = el.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const program = gl.createProgram(),
    buffer = gl.createBuffer();
  if (!program || !buffer) return;
  const release = () => {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(null);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      release();
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    release();
    return;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array(
      dots.flatMap((d) => [
        d.h,
        d.r,
        Math.atan2(d.sin, d.cos),
        d.size,
        d.phase,
        Number(d.hot),
      ]),
    ),
    gl.STATIC_DRAW,
  );
  for (const [name, count, offset] of [
    ["position", 4, 0],
    ["seed", 2, 16],
  ] as const) {
    const attr = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, count, gl.FLOAT, false, 24, offset);
  }
  const frame = gl.getUniformLocation(program, "frame"),
    resolution = gl.getUniformLocation(program, "resolution");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  return {
    release,
    paint(t: number, turn: number, burst: number, k: number) {
      if (gl.isContextLost()) return false;
      gl.viewport(0, 0, el.width, el.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(resolution, el.width, el.height);
      gl.uniform4f(frame, t, turn, burst, k);
      gl.drawArrays(gl.POINTS, 0, dots.length);
      return true;
    },
  };
}
