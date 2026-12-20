// Lamp halos of the road (the web game's haloPr): a soft disc that keeps at least a pixel or two, hidden by whatever stands in front of it.
// Instance colour: rgb = light, a = radius (m). Instance custom: x = how far it is seen (0 = with the fog), y,z = stretch of road where it is drawn.
shader_type spatial;
render_mode blend_add,unshaded,depth_draw_never,cull_disabled,fog_disabled,shadows_disabled;
uniform float cur_s;
uniform float far = 300.;
varying vec3 co;
void vertex(){
	vec3 a=(MODEL_MATRIX*vec4(0.,0.,0.,1.)).xyz;vec3 eye=CAMERA_POSITION_WORLD;float d=length(a-eye);
	vec3 p=a+(eye-a)/d*min(.5,d*.2);vec4 q=PROJECTION_MATRIX*(VIEW_MATRIX*vec4(p,1.));
	float focus=PROJECTION_MATRIX[1][1],asp=PROJECTION_MATRIX[0][0]/PROJECTION_MATRIX[1][1];
	vec4 e=INSTANCE_CUSTOM;float lim=e.x>0.?e.x:far*2.6,r=COLOR.a*focus/q.w,m=.0078,g=max(r,m);
	co=pow(COLOR.rgb,vec3(2.2))*clamp(r/m*1.6,.5,1.)*(1.-smoothstep(lim*.55,lim,d));
	if(cur_s<e.y||cur_s>e.z||q.w<.4||d>lim){POSITION=vec4(2.,2.,2.,1.);}
	else{g=min(g,.5);POSITION=q+vec4((UV*2.-1.)*vec2(g*asp,-g)*q.w,0.,0.);}
}
void fragment(){vec2 v=UV*2.-1.;float d=dot(v,v);if(d>1.)discard;float r=sqrt(d);ALBEDO=co*(.62*exp(-d*38.)+.26*exp(-r*7.)+.05*(1.-r))*(1.-d)*2.2;}
