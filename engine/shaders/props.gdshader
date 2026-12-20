// Furniture and props of the captured places (wing, hall): a port of assets/places/<scene>/props.frag.
// The web's material logic is kept (ptex colour, paux = gloss / metal / glow, pnrm = tangent-space relief with
// the tangent frame taken from how the atlas lies on the surface); its lamps, shadows, fog and grading are
// dropped, Godot lights the props.
// Mesh: UV = atlas uv, UV2.x = texture layer (see tools/capture_glb.py).
shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;
uniform mat4 place_inv = mat4(1.0);
uniform mat4 place_m = mat4(1.0);

uniform vec3 eye;
uniform sampler2DArray ptex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray paux : filter_linear_mipmap, repeat_enable;
uniform sampler2DArray pnrm : filter_linear_mipmap_anisotropic, repeat_enable;

varying vec3 v_w;
varying float v_layer;

void vertex(){
	vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;
	v_w=vec3(p.x,-p.z,p.y);
	v_layer=UV2.x;
}

void fragment(){
	vec3 uv=vec3(UV,v_layer);
	// view space: V towards the eye, N turned to face it (the web draws both sides)
	vec3 V=normalize(-VERTEX);
	vec3 N=normalize(NORMAL);
	if(dot(V,N)<0.) N=-N;
	vec3 p1=dFdx(VERTEX);
	vec3 p2=dFdy(VERTEX);
	vec2 t1=dFdx(UV);
	vec2 t2=dFdy(UV);
	vec3 Nm=texture(pnrm,vec3(UV,min(v_layer,2.0)),-.4).xyz*2.-1.;
	if(v_layer<2.5){
		vec3 q2=cross(p2,N);
		vec3 q1=cross(N,p1);
		vec3 T=q2*t1.x+q1*t2.x;
		vec3 B=q2*t1.y+q1*t2.y;
		float m=max(dot(T,T),dot(B,B));
		if(m>0.){
			m=inversesqrt(m);
			// view space is right-handed with screen y up while the web's dFdy runs the same way on screen,
			// so the frame is built exactly as the web builds it in world space
			N=normalize(T*m*Nm.x-B*m*Nm.y+N*max(Nm.z,.2));
		}
	}
	if(dot(V,N)<0.) N=normalize(N-V*dot(V,N)*1.02);

	vec3 base=texture(ptex,uv).rgb;
	vec3 mx=texture(paux,uv).rgb;
	float gloss=mx.r;
	float metal=mx.g;
	float glow=mx.b*3.;
	// the dark surround of a flame card
	if(glow>1.8&&dot(base,vec3(.34))<.0065) discard;

	// things darken towards the floor, as the walls do (as the web: height above z=0)
	float ao=.58+.42*smoothstep(0.,.45,v_w.z);

	ALBEDO=base*(1.-.35*metal);
	// the web keeps most of a metal's colour as diffuse (base*metal*(ambient + half the light)), so only part metallic here
	METALLIC=metal*.6;
	// web specular: Blinn exponent mix(10, 90, gloss^2), strength gloss^2
	ROUGHNESS=mix(.82,.28,gloss*gloss);
	SPECULAR=mix(.12,.5,gloss);
	NORMAL=N;
	AO=ao;
	AO_LIGHT_AFFECT=.35;
	EMISSION=base*glow*1.25;
}
