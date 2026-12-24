// Raw WebGL2: one full-screen triangle for the contour field, two discs for the lenses.
const MAX_COPY = 12;
const RIM = 512;
const NEAR = .1, FAR = 30, EYE = 5, FOCAL = 1/Math.tan(Math.PI/8);

const head = `#version 300 es
precision highp float;
precision highp int;
`;

// 1 behind copy, falling to 0 in open space. Boxes are viewport pixels, origin bottom left.
const quiet = `
uniform vec4 copy[${MAX_COPY}];
uniform int copies;
uniform float ratio,hush;
float quiet(){
	vec2 at = gl_FragCoord.xy/ratio;
	float gap = 1e4;
	for(int i=0;i<${MAX_COPY};i++){
		if(i>=copies) break;
		gap = min(gap,length(max(abs(at-copy[i].xy)-copy[i].zw,0.)));
	}
	return max(hush,1.-smoothstep(10.,84.,gap));
}`;

// uMode is one hot across the four roles once settled, a normalized blend in between.
const palette = `
uniform vec4 uMode;
uniform float stage;
const vec3 HLTH = vec3(.839,.231,.478);
vec3 roleRim(){
	vec3 rim = uMode.x*vec3(.624,1.,.851) + uMode.y*HLTH
		+ uMode.z*vec3(.529,.851,.937) + uMode.w*vec3(.910,.788,.608);
	return mix(rim,HLTH,stage);
}
vec3 roleCeiling(){
	vec3 peak = uMode.x*vec3(.24,.39,.36) + uMode.y*vec3(.34,.14,.23)
		+ uMode.z*vec3(.19,.33,.40) + uMode.w*vec3(.37,.32,.23);
	return mix(peak,vec3(.40,.15,.26),stage);
}`;

const field = `${head}${quiet}${palette}
in vec2 vUv;
out vec4 color;
uniform float uAspect,time,edge,depth;
uniform vec2 offset,uPlate;
// Fades out where the phase outruns the pixel grid, so poles never flood solid.
float contour(float ph){
	float fw = max(fwidth(ph),.002);
	return (1.-smoothstep(0.,1.15,abs(fract(ph)-.5)/fw))*(1.-smoothstep(.35,.75,fw));
}
void main(){
	vec2 p = vUv + offset*.012;
	vec2 q = (p-uPlate)*vec2(uAspect,1.);
	float x = p.x, y = p.y, r = length(q);
	float drift = sin(time*.18)*.04;

	// 01: laminar wavefront, folded around the plate.
	float fold = sin(x*7. + drift + .12 + y*4.);
	float ridge = y - .19 + fold*.086 + .045*cos(12.*x + 8.*y + drift)
		- .62*pow(x,4.) + .12*(x-.4)*(y-.7);
	float ph0 = (ridge + .06*sin(12.*ridge + .4 + 3.*x))*54. + 1.6*sin(x*13.+y*9.+drift+1.);
	// 02: radial wavefronts leaving the aperture.
	float ph1 = r*14. - time*.12 + .35*sin(r*6. + time*.2);
	// 03: loss landscape, a saddle with diagonal asymptotes.
	float ph2 = (q.x*q.x - q.y*q.y)*18. + .65*sin(q.x*5. + q.y*5. + drift*3.);
	// 04: Cassini ovals around two foci.
	vec2 f1 = q - vec2(-.34,.12), f2 = q - vec2(.34,-.12);
	float ph3 = log(max(length(f1)*length(f2),.001))*4.5 + .25*sin((q.x-q.y)*6. + drift*2.);

	// Every phase settles into the same ruled lines at the essays.
	float ruled = y*32.;
	vec4 iso = vec4(
		contour(mix(ph0,ruled,edge)),
		contour(mix(ph1,ruled,edge))*mix(smoothstep(.05,.16,r),1.,edge),
		contour(mix(ph2,ruled,edge)),
		contour(mix(ph3,ruled,edge))
	);
	float isoline = clamp(dot(uMode,iso),0.,1.);

	float band = exp(-abs(ridge)*6.) + .2*exp(-abs(ridge-.75)*6.);
	float reach = exp(-r*1.1);
	float intensity = dot(uMode,vec4(.45+.75*band, .42+.5*reach, .5+.55*reach, .5+.55*reach));
	float mask = 1.-smoothstep(.18,.39,y)*(1.-smoothstep(.38,.67,x));
	vec3 quartz = vec3(.56,.66,.72);
	vec3 rim = roleRim();
	vec3 ground = vec3(.03137,.06667,.08235);
	float halo = exp(-r*3.5);
	vec3 light = mix(quartz,rim,.72+stage*.28);
	float calm = quiet();
	float amplitude = mix(.12,.28,mask)*intensity*(1.-depth*.68)+.014;
	float lit = amplitude*1.7 + stage*(.12+.34*intensity);
	vec3 c = ground + halo*light*mix(.082+stage*.13,.082,calm) + light*isoline*mix(lit,amplitude,calm);
	// The calm ceiling holds porcelain type above 12:1 in every role; open space may peak at twice that.
	vec3 ceiling = mix(roleCeiling(),vec3(.098,.155,.175),calm);
	color = vec4(min(c,ceiling),1.);
}`;

const glass = `${head}${quiet}${palette}
in vec2 vUv;
in float fresnel;
out vec4 color;
uniform float visibility;
void main(){
	vec2 p = 2.*vUv-1.;
	float radius = length(p);
	float dist = (1.-radius)/max(fwidth(radius),.0001);
	float boundary = 1.-smoothstep(.2,1.5,dist);
	float angle = atan(p.y,p.x);
	float spec = pow(.5+.5*cos(angle*3.),4.);
	vec3 tint = mix(vec3(.56,.66,.72),roleRim(),.75+stage*.25);
	float power = boundary*(.16+spec*.28+fresnel*.25)+pow(radius,12.)*.03;
	color = vec4(tint,power*visibility*mix(1.,.12,quiet()));
}`;

const fieldVertex = `${head}
layout(location=0) in vec2 position;
out vec2 vUv;
void main(){ vUv = position*.5+.5; gl_Position = vec4(position,0.,1.); }`;

// Perspective at 45 degrees from z = EYE. Scale is uniform, so the disc normal is the third column of the rotation.
const glassVertex = `${head}
layout(location=0) in vec2 position;
uniform mat3 spin;
uniform vec3 at;
uniform float size,uAspect;
out vec2 vUv;
out float fresnel;
void main(){
	vUv = position*.5+.5;
	vec3 pos = spin*vec3(position*size,0.) + at - vec3(0.,0.,${EYE.toFixed(1)});
	fresnel = pow(1.-abs(dot(normalize(-pos),normalize(spin[2]))),3.);
	gl_Position = vec4(pos.x*${FOCAL}/uAspect, pos.y*${FOCAL}, (pos.z*${(NEAR+FAR).toFixed(1)}+${(2*NEAR*FAR).toFixed(1)})/${(NEAR-FAR).toFixed(1)}, -pos.z);
}`;

// Per role, front lens then back lens: [tilt x, tilt y, added scale, z].
const postures = [
	[[.10, .08, 0, .04], [-.10, -.08, .03, -.04]],
	[[.06, .35, .16, .32], [-.06, -.35, .16, -.32]],
	[[.58, .42, .04, 0], [-.52, -.38, .04, 0]],
	[[.30, -.46, .04, .26], [.30, -.46, .04, -.26]]
];

// A triangle that covers the view, then the disc as a fan: center first, rim closed on itself.
const vertices = new Float32Array(2*(3+1+RIM+1));
vertices.set([-1,-1, 3,-1, -1,3]);
for (let i = 0; i <= RIM; i++) vertices.set([Math.cos(i/RIM*2*Math.PI),Math.sin(i/RIM*2*Math.PI)],8+2*i);

// Column-major rotation, X then Y then Z.
function rotate(out, x, y, z) {
	const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
	out[0] = c*e; out[1] = a*f+b*e*d; out[2] = b*f-a*e*d;
	out[3] = -c*f; out[4] = a*e-b*f*d; out[5] = b*e+a*f*d;
	out[6] = d; out[7] = -b*c; out[8] = a*c;
}

// Compiles off the main thread where the driver allows; reading the link status in `finish` waits for it.
function build(gl, vertex, fragment) {
	const program = gl.createProgram();
	for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
		const shader = gl.createShader(type);
		gl.shaderSource(shader,source);
		gl.compileShader(shader);
		gl.attachShader(program,shader);
		gl.deleteShader(shader);
	}
	gl.linkProgram(program);
	return program;
}

function finish(gl, program) {
	if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
	const at = {};
	for (let i = gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)-1; i >= 0; i--) {
		const name = gl.getActiveUniform(program,i).name.replace('[0]','');
		at[name] = gl.getUniformLocation(program,name);
	}
	return at;
}

export function instrument(canvas, state, onlive) {
	const gl = canvas.getContext('webgl2', {alpha:false, antialias:true, depth:false});
	if (!gl) return;
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const mode = [0,1,2,3].map((i) => +(i === state.role));
	const boxes = new Float32Array(4*MAX_COPY);
	const offset = {x:0,y:0}, target = {x:0,y:0}, velocity = {x:0,y:0};
	const lenses = [0,1].map(() => ({x:0, y:0, z:0, size:1, spin:new Float32Array(9)}));
	let copies = 0, ratio = 1, aspect = 1, time = 0;
	let programs, buffer, parallel, back, front;
	function start() {
		parallel = gl.getExtension('KHR_parallel_shader_compile');
		programs = [build(gl,fieldVertex,field),build(gl,glassVertex,glass)];
		buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
		gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
		gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
		frame = requestAnimationFrame(warm);
	}
	// Holds the etching until both programs are linked, so the first live frame is a finished one.
	function warm(now) {
		if (parallel && !programs.every((p) => gl.getProgramParameter(p,parallel.COMPLETION_STATUS_KHR))) {
			frame = requestAnimationFrame(warm);
			return;
		}
		[back,front] = programs.map((p) => finish(gl,p));
		if (!back || !front) return;
		draw(now);
		onlive(true);
	}
	function pointer(e) { target.x = e.clientX/innerWidth-.5; target.y = .5-e.clientY/innerHeight; }
	function resize(){
		aspect = innerWidth/innerHeight;
		ratio = Math.min(devicePixelRatio,1.6);
		canvas.width = Math.floor(innerWidth*ratio);
		canvas.height = Math.floor(innerHeight*ratio);
		gl.viewport(0,0,canvas.width,canvas.height);
	}
	resize();
	window.addEventListener('resize',resize);
	window.addEventListener('pointermove',pointer);
	function shade() {
		let n = 0;
		for (const el of state.copy) {
			const r = el.getBoundingClientRect();
			if (n === MAX_COPY) break;
			if (!r.width || r.bottom < -90 || r.top > innerHeight+90) continue;
			boxes.set([r.left+r.width/2, innerHeight-r.top-r.height/2, r.width/2, r.height/2],4*n++);
		}
		copies = n;
	}
	const posture = (lens, axis) => mode.reduce((sum,weight,m) => sum + weight*postures[m][lens][axis],0);
	let frame, previous = 0, turn = state.turn;
	function draw(now) {
		frame = requestAnimationFrame(draw);
		const dt = Math.min((now-previous)/1000,.05);
		previous = now;
		const drag = Math.exp(-12*dt);
		for (const axis of ['x','y']) {
			velocity[axis] = (velocity[axis]+(target[axis]-offset[axis])*80*dt)*drag;
			offset[axis] += velocity[axis]*dt;
		}
		const {role,depth,edge,stage,home,plate} = state;
		const blend = motion.matches ? 1 : 1-Math.exp(-dt*3);
		turn += (state.turn-turn)*blend;
		// One rate for all four channels keeps their sum at 1.
		for (let i = 0; i < 4; i++) mode[i] += ((i === role ? 1 : 0)-mode[i])*blend;
		time += dt;
		const mobile = innerWidth<=768;
		shade();
		// The lenses center on the measured portrait; `half` is half the view height in world units at z = 0.
		const half = EYE/FOCAL;
		const cx = (plate.x*2-1)*half*aspect, cy = (plate.y*2-1)*half;
		const base = mobile ? Math.min(1.408*aspect,.663) : Math.min(aspect,1680/innerHeight)*.88;
		lenses.forEach((lens,i) => {
			const a = 1-edge, side = i ? -1 : 1;
			lens.x = a*(cx+offset.x*.12+depth*i*.12);
			lens.y = a*(cy+offset.y*.12)-edge*i*.45;
			lens.z = a*posture(i,3)-depth*side*.6;
			lens.size = base*(1+posture(i,2)) + edge*aspect*1.5;
			rotate(lens.spin,a*(posture(i,0)+offset.y*.14)+edge*Math.PI/2,a*(posture(i,1)+offset.x*.22+depth*.42),turn*.28+i*.8);
		});
		programs.forEach((program,i) => {
			const at = i ? front : back;
			gl.useProgram(program);
			gl.uniform4fv(at.copy,boxes);
			gl.uniform1i(at.copies,copies);
			gl.uniform1f(at.ratio,ratio);
			gl.uniform1f(at.hush,home ? 0 : 1);
			gl.uniform4fv(at.uMode,mode);
			gl.uniform1f(at.stage,stage);
			gl.uniform1f(at.uAspect,aspect);
		});
		gl.uniform1f(front.visibility,home ? .68 - depth*.58 + stage*.4 : .45);
		gl.useProgram(programs[0]);
		gl.uniform2f(back.uPlate,plate.x,plate.y);
		gl.uniform2f(back.offset,offset.x,offset.y);
		gl.uniform1f(back.time,time);
		gl.uniform1f(back.edge,edge);
		gl.uniform1f(back.depth,home ? depth : 1);
		gl.disable(gl.BLEND);
		gl.drawArrays(gl.TRIANGLES,0,3);
		gl.useProgram(programs[1]);
		gl.enable(gl.BLEND);
		// Far lens first.
		for (const lens of lenses[1].z < lenses[0].z ? [lenses[1],lenses[0]] : lenses) {
			gl.uniformMatrix3fv(front.spin,false,lens.spin);
			gl.uniform3f(front.at,lens.x,lens.y,lens.z);
			gl.uniform1f(front.size,lens.size);
			gl.drawArrays(gl.TRIANGLE_FAN,3,RIM+2);
		}
	}
	// A lost context takes every GPU object with it: park the loop, hand the ground to the etching, rebuild on restore.
	function lost(e) {
		e.preventDefault();
		cancelAnimationFrame(frame);
		onlive(false);
	}
	function restored() {
		resize();
		cancelAnimationFrame(frame);
		start();
	}
	canvas.addEventListener('webglcontextlost',lost);
	canvas.addEventListener('webglcontextrestored',restored);
	start();
	return () => {
		cancelAnimationFrame(frame);
		canvas.removeEventListener('webglcontextlost',lost);
		canvas.removeEventListener('webglcontextrestored',restored);
		window.removeEventListener('pointermove',pointer);
		window.removeEventListener('resize',resize);
		programs.forEach((p) => gl.deleteProgram(p));
		gl.deleteBuffer(buffer);
		gl.clear(gl.COLOR_BUFFER_BIT);
	};
}
