// the rivals' paints as their own roads give them (people.json colours), set on the showroom pages
(()=>{const P={Leo:paintFinish([1.0,.74,.04],{flake:.35,rims:'silver'}),Conrad:paintFinish([.56,.575,.59],{flake:.7,rims:'silver',chrome:true}),
 Bianca:paintFinish([.022,.042,.135],{flake:.55,size:1.6,pearl:[.07,.13,.34,.3],rims:'silver',chrome:true}),Grant:paintFinish([.19,.20,.215],{flake:.55,rims:'gunmetal',chrome:true}),
 Alexander:paintFinish([.86,.86,.84],{flake:.25,rims:'silver'}),Marina:paintFinish([.55,.56,.58],{flake:.5,rims:'silver',chrome:true}),
 Sebastian:[.03,.2,.11],Julian:[.78,.78,.75],Tripp:[.43,.42,.4],Theo:[.6,.03,.04],Gemma:[.04,.2,.62],Scarlett:[.03,.03,.04]};
 for(const o of SS.o)if(P[o.d.name])o.d.paint=P[o.d.name]})();
