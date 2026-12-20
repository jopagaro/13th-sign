// The web game's night sky: painted cloud from the bay sheet, haze at the horizon and the glow of the city.
shader_type sky;
uniform sampler2D bay : filter_linear, repeat_enable;
uniform vec4 air = vec4(.083,.108,.176,150.);
uniform vec3 cg;
void sky(){
	vec3 d=vec3(EYEDIR.x,-EYEDIR.z,EYEDIR.y);float x=fract(.71+atan(d.x,d.y)/3.14159);float tw=step(x,.5);if(x<.5)x=1.-x;
	vec3 c=textureLod(bay,vec2(min(x,.997),clamp(.285-d.z*.6,0.,.285)),0.).rgb*.88;
	vec2 mq=vec2(x,clamp(.285-d.z*.6,0.,.285));c=mix(c,textureLod(bay,mq-vec2(.2,0.),0.).rgb*.88,tw*smoothstep(.1,.045,length((mq-vec2(.872,.112))*vec2(1.78,1.))));
	float z=max(d.z,0.);vec3 haze=air.rgb*.96;
	float to=pow(clamp(dot(normalize(d.xy+1e-5),cg.xy),0.,1.),5.);haze+=vec3(.36,.19,.1)*cg.z*to*exp(-z*8.);
	c=mix(c,haze,clamp(exp(-z*8.5)*1.02,0.,1.));COLOR=pow(c,vec3(2.2));
}
