// The web game's character material (courtyard/shaders.js charPr): what each part of a person is made of. Godot lights it.
shader_type spatial;
render_mode cull_disabled,diffuse_burley;
uniform sampler2D atlas : filter_linear_mipmap;
uniform vec3 sweater = vec3(.035,.05,.115);uniform vec3 hair = vec3(1.);uniform vec3 skin = vec3(1.);
uniform vec3 trousers = vec3(.6,.52,.37);uniform vec3 shirt = vec3(.5,.62,.86);uniform vec3 shoe = vec3(.27,.14,.07);uniform vec3 metal = vec3(.6,.6,.62);
uniform float fade = 1.;
varying flat int vk;varying vec3 rest;
void vertex(){vk=int(COLOR.r*255.+.5);rest=VERTEX;}
void fragment(){
 int k=vk;vec3 base;float gloss=.04;
 if(k<=4){vec4 q=texture(atlas,UV);if(q.a<.4)discard;base=q.rgb;if(k==1)base*=skin;if(k==2){base*=hair;gloss=.22;}if(k==3){base*=.78;gloss=.25;}}
 else if(k==5)base=vec3(.62,.385,.25)*skin;
 else if(k==6)base=sweater*(.86+.14*sin(rest.x*820.));
 else if(k==7)base=shirt;else if(k==8)base=trousers;else if(k==9){base=shoe;gloss=.35;}else if(k==10)base=vec3(.04,.035,.03);else{base=metal;gloss=.8;}
 ALBEDO=base*1.25;ROUGHNESS=gloss>.5?.25:gloss>.2?.45:.8;SPECULAR=.35;METALLIC=k>10?.8:0.;
 RIM=.35;RIM_TINT=.4;
 if(fade<1.&&fract(sin(dot(FRAGCOORD.xy,vec2(12.9898,78.233)))*43758.5)>fade)discard;
}
