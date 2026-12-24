import * as T from 'three';

const field = `
varying vec2 vUv;
uniform float uFrequency,uOrder,uSaddle,uFocus,time,stage,edge,depth;
uniform vec2 offset;
void main(){
	vec2 p = vUv + offset*.012;
	float x = p.x, y = p.y;
	float drift = sin(time*.18)*.04;
	// Nonlinear phase warp folds the contour field around the plate.
	float fold = sin(x*7. + drift + uOrder*.3 + y*4.);
	float ridge = y - .19 + fold*.086 + .045*cos(12.*x + 8.*y + drift)
		- .62*pow(x,4.) + uSaddle*(x-.4)*(y-.7);
	float phase = (ridge + .06*sin(12.*ridge + uOrder + 3.*x))*uFrequency;
	phase += 1.6*sin(x*13.+y*9.+drift+uFocus);
	phase = mix(phase, y*32.,edge);
	float width = max(.001, fwidth(phase));
	float isoline = 1.-smoothstep(.0,1.05,abs(fract(phase)-.5)/width);
	float intensity = exp(-abs(ridge)*6.) + .2*exp(-abs(ridge-.75)*6.);
	float mask = 1.-smoothstep(.18,.39,y)*(1.-smoothstep(.38,.67,x));
	vec3 quartz = vec3(.56,.66,.72);
	vec3 rim = mix(vec3(.624,1.,.851), vec3(.839,.231,.478),stage);
	vec3 ground = vec3(.03137,.06667,.08235);
	float halo = exp(-length((p-vec2(.74,.51))*vec2(1.6,1.))*3.5);
	vec3 light = mix(quartz,rim,.48+stage*.52);
	float amplitude = mix(.025,.28,mask)*intensity*(1.-depth*.68);
	vec3 c = ground + halo*light*.082 + light*isoline*(amplitude+.014);
	gl_FragColor = vec4(min(c,vec3(.115,.182,.20)),1.);
}`;

const glass = `
varying vec2 vUv;
varying float fresnel;
uniform float stage,visibility;
void main(){
	vec2 p = 2.*vUv-1.;
	float radius = length(p);
	float dist = (1.-radius)/max(fwidth(radius),.0001);
	float boundary = 1.-smoothstep(.2,1.5,dist);
	float angle = atan(p.y,p.x);
	float ticks = step(.985, radius)*smoothstep(.96,1.,cos(angle*180.));
	float spec = pow(.5+.5*cos(angle*3.),4.);
	vec3 tint = mix(vec3(.56,.66,.72),vec3(.839,.231,.478),stage);
	float power = boundary*(.16+spec*.48+fresnel*.25)+ticks*.24+pow(radius,12.)*.03;
	gl_FragColor = vec4(tint,power*visibility);
}`;

const stops = [
	[78, .4, .12, 1],
	[60, 2, -.25, 3],
	[92, 3, .35, 2],
	[70, 1.5, -.42, 5]
];

export function instrument(canvas, state) {
	const context = canvas.getContext('webgl2', {alpha:false, antialias:true});
	if (!context) return;
	const renderer = new T.WebGLRenderer({ canvas, context });
	const scene = new T.Scene();
	const camera = new T.PerspectiveCamera(45, 1, .1, 30);
	camera.position.z = 5;
	const names = ['uFrequency','uOrder','uSaddle','uFocus'];
	const uniforms = { visibility:{value:0}, offset:{value:new T.Vector2()}, time:{value:0}, stage:{value:0}, edge:{value:0}, depth:{value:0} };
	names.forEach((name,i) => uniforms[name] = {value: stops[0][i]});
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
	const lenses = [0,1,2].map(() => {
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
	}
	resize();
	window.addEventListener('resize',resize);
	window.addEventListener('pointermove',pointer);
	let frame, previous = 0, turn = 0;
	function draw(now) {
		frame = requestAnimationFrame(draw);
		if (now-previous < 1000/45) return;
		const dt = Math.min(.05,(now-previous)/1000);
		previous = now;
		velocity.addScaledVector(force.subVectors(target,offset),80*dt).multiplyScalar(Math.exp(-12*dt));
		offset.addScaledVector(velocity,dt);
		const {role,depth,edge,stage,home} = state;
		const blend = 1-Math.exp(-dt*3);
		turn += (role-turn)*blend;
		names.forEach((name,i) => {
			const u = uniforms[name];
			u.value += (stops[role][i]-u.value)*blend;
		});
		uniforms.time.value += dt;
		uniforms.stage.value = stage;
		uniforms.edge.value = edge;
		uniforms.depth.value = home ? depth : 1;
		const aspect = camera.aspect, mobile = innerWidth<=760;
		uniforms.visibility.value = home ? .68 - depth*.58 + stage*.13 : .055;
		lenses.forEach((lens,i) => {
			const a = 1-edge;
			const radius = mobile ? Math.min(1.59*aspect,.79) : Math.min(aspect,1680/innerHeight)*(.88+.072*i);
			lens.position.set(a*((mobile?0:.978*Math.min(aspect,1680/innerHeight))+offset.x*.12+depth*i*.12),a*((mobile ? .79 : -.095)+offset.y*.12)-edge*i*.45,depth*(i-1)*.85);
			lens.scale.setScalar(radius + edge*aspect*1.5);
			lens.rotation.set(a*(.16*i+offset.y*.14+turn*.09)+edge*Math.PI/2,a*(.12*i+offset.x*.22+depth*.42),turn*.28+i*.8);
		});
		renderer.render(scene,camera);
	}
	frame = requestAnimationFrame(draw);
	return () => {
		cancelAnimationFrame(frame);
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
