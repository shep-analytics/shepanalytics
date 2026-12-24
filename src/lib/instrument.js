import * as T from 'three';

const MAX_COPY = 12;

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

const field = `${quiet}${palette}
varying vec2 vUv;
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
	gl_FragColor = vec4(min(c,ceiling),1.);
}`;

const glass = `${quiet}${palette}
varying vec2 vUv;
varying float fresnel;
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
	gl_FragColor = vec4(tint,power*visibility*mix(1.,.12,quiet()));
}`;

// Per role, front lens then back lens: [tilt x, tilt y, added scale, z].
const postures = [
	[[.10, .08, 0, .04], [-.10, -.08, .03, -.04]],
	[[.06, .35, .16, .32], [-.06, -.35, .16, -.32]],
	[[.58, .42, .04, 0], [-.52, -.38, .04, 0]],
	[[.30, -.46, .04, .26], [.30, -.46, .04, -.26]]
];

export function instrument(canvas, state, onlive) {
	const context = canvas.getContext('webgl2', {alpha:false, antialias:true});
	if (!context) return;
	const renderer = new T.WebGLRenderer({ canvas, context });
	const scene = new T.Scene();
	const camera = new T.PerspectiveCamera(45, 1, .1, 30);
	camera.position.z = 5;
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const mode = [0,1,2,3].map((i) => +(i === state.role));
	const boxes = Array.from({length:MAX_COPY},() => new T.Vector4());
	const uniforms = {
		copy:{value:boxes}, copies:{value:0}, ratio:{value:1}, hush:{value:1}, visibility:{value:0},
		uMode:{value:new T.Vector4(...mode)}, uPlate:{value:new T.Vector2()}, uAspect:{value:1},
		offset:{value:new T.Vector2()}, time:{value:0}, stage:{value:0}, edge:{value:0}, depth:{value:0}
	};
	const ground = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
		uniforms, depthWrite:false, depthTest:false, fragmentShader:field,
		vertexShader:`varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}`
	}));
	scene.add(ground);
	const geometry = new T.CircleGeometry(1,512);
	const material = new T.ShaderMaterial({
		uniforms, transparent:true, depthWrite:false, side:T.DoubleSide,
		fragmentShader:glass,
		vertexShader:`
			varying vec2 vUv;
			varying float fresnel;
			void main(){
				vUv=uv;
				vec4 pos=modelViewMatrix*vec4(position,1.);
				fresnel=pow(1.-abs(dot(normalize(-pos.xyz),normalize(normalMatrix*normal))),3.);
				gl_Position=projectionMatrix*pos;
			}`
	});
	const lenses = [0,1].map(() => {
		const mesh = new T.Mesh(geometry,material);
		scene.add(mesh);
		return mesh;
	});
	const target = new T.Vector2(), velocity = new T.Vector2(), force = new T.Vector2();
	const offset = uniforms.offset.value;
	function pointer(e) { target.set(e.clientX/innerWidth-.5,.5-e.clientY/innerHeight); }
	function resize(){
		camera.aspect = innerWidth/innerHeight;
		camera.updateProjectionMatrix();
		renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
		renderer.setSize(innerWidth,innerHeight,false);
		uniforms.ratio.value = renderer.getPixelRatio();
		uniforms.uAspect.value = camera.aspect;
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
			boxes[n++].set(r.left+r.width/2, innerHeight-r.top-r.height/2, r.width/2, r.height/2);
		}
		uniforms.copies.value = n;
	}
	const posture = (lens, axis) => mode.reduce((sum,weight,m) => sum + weight*postures[m][lens][axis],0);
	let frame, previous = 0, turn = state.turn;
	function draw(now) {
		frame = requestAnimationFrame(draw);
		const dt = Math.min((now-previous)/1000,.05);
		previous = now;
		velocity.addScaledVector(force.subVectors(target,offset),80*dt).multiplyScalar(Math.exp(-12*dt));
		offset.addScaledVector(velocity,dt);
		const {role,depth,edge,stage,home,plate} = state;
		const blend = motion.matches ? 1 : 1-Math.exp(-dt*3);
		turn += (state.turn-turn)*blend;
		// One rate for all four channels keeps their sum at 1.
		for (let i = 0; i < 4; i++) mode[i] += ((i === role ? 1 : 0)-mode[i])*blend;
		uniforms.uMode.value.fromArray(mode);
		uniforms.uPlate.value.set(plate.x,plate.y);
		uniforms.time.value += dt;
		uniforms.stage.value = stage;
		uniforms.edge.value = edge;
		uniforms.depth.value = home ? depth : 1;
		const aspect = camera.aspect, mobile = innerWidth<=768;
		uniforms.visibility.value = home ? .68 - depth*.58 + stage*.4 : .45;
		uniforms.hush.value = home ? 0 : 1;
		shade();
		// The lenses center on the measured portrait; `half` is half the view height in world units at z = 0.
		const half = camera.position.z*Math.tan(camera.fov*Math.PI/360);
		const cx = (plate.x*2-1)*half*aspect, cy = (plate.y*2-1)*half;
		const base = mobile ? Math.min(1.408*aspect,.663) : Math.min(aspect,1680/innerHeight)*.88;
		lenses.forEach((lens,i) => {
			const a = 1-edge, side = i ? -1 : 1;
			lens.position.set(a*(cx+offset.x*.12+depth*i*.12),a*(cy+offset.y*.12)-edge*i*.45,a*posture(i,3)-depth*side*.6);
			lens.scale.setScalar(base*(1+posture(i,2)) + edge*aspect*1.5);
			lens.rotation.set(a*(posture(i,0)+offset.y*.14)+edge*Math.PI/2,a*(posture(i,1)+offset.x*.22+depth*.42),turn*.28+i*.8);
		});
		renderer.render(scene,camera);
	}
	// Three rebuilds its own GPU state on restore; here we park the loop and hand the ground to the etching.
	function lost(e) {
		e.preventDefault();
		cancelAnimationFrame(frame);
		onlive(false);
	}
	function restored() {
		resize();
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(draw);
		onlive(true);
	}
	canvas.addEventListener('webglcontextlost',lost);
	canvas.addEventListener('webglcontextrestored',restored);
	frame = requestAnimationFrame(draw);
	onlive(true);
	return () => {
		cancelAnimationFrame(frame);
		canvas.removeEventListener('webglcontextlost',lost);
		canvas.removeEventListener('webglcontextrestored',restored);
		window.removeEventListener('pointermove',pointer);
		window.removeEventListener('resize',resize);
		geometry.dispose();
		material.dispose();
		ground.geometry.dispose();
		ground.material.dispose();
		renderer.clear();
		renderer.dispose();
	};
}
