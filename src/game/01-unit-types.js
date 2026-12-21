/* ---------- definitions ---------- */
const D={
 cc:{n:'Operations HQ',b:1,w:3,h:3,hp:3200,cost:2000,bt:30,pw:3,sight:9,lbl:'HQ'},
 pp:{n:'Microreactor',b:1,w:2,h:2,hp:900,cost:600,bt:9,pw:6,sight:5,lbl:'PWR'},
 sc:{n:'Logistics Hub',b:1,w:3,h:2,hp:1500,cost:1200,bt:13,pw:-1,sight:6,lbl:'SUP',makes:['truck','sdr'],free:'truck'},
 bk:{n:'Training Center',b:1,w:2,h:2,hp:1000,cost:500,bt:9,pw:-1,sight:6,lbl:'BAR',makes:['rifle','atgm','stinger','fpv','sf','eng','med','cyb'],req:'pp'},
 wf:{n:'Vehicle Plant',b:1,w:3,h:3,hp:1900,cost:1500,bt:16,pw:-2,sight:6,lbl:'FAC',makes:['scout','apc','ifv','mbt','rdog','shorad','mlrs','d9','mbr'],req:'sc'},
 af:{n:'Drone Airfield',b:1,w:3,h:3,hp:1400,cost:1400,bt:16,pw:-2,sight:7,lbl:'AIR',makes:['loiter','ucav','heli'],req:'wf'},
 tc:{n:'Research Lab',b:1,w:2,h:2,hp:1200,cost:1800,bt:20,pw:-3,sight:6,lbl:'TEC',req:'wf'},
 sfc:{n:'SOF Compound',b:1,w:2,h:2,hp:1300,cost:1400,bt:16,pw:-2,sight:7,lbl:'SOF',req:'bk',hint:'unlocks Special Forces at the Training Center'},
 stc:{n:'Space Command',b:1,w:3,h:3,hp:1600,cost:2500,bt:25,pw:-4,sight:7,lbl:'SAT',req:'tc',hint:'reveals the whole map (not enemy units) · unlocks SAT SWEEP'},
 gt:{n:'Sentry Gun',b:1,w:1,h:1,hp:750,cost:500,bt:7,pw:-1,sight:7,req:'bk',range:195,dmg:20,rof:.38,wt:'cannon',ag:1,aa:0},
 rdr:{n:'Radar',b:1,w:1,h:1,hp:520,cost:900,bt:9,pw:-2,sight:9,req:'tc',radar:720},
 sam:{n:'SAM Site',b:1,w:1,h:1,hp:600,cost:650,bt:7,pw:-1,sight:9,req:'bk',range:285,dmg:75,rof:1.3,wt:'aa',ag:0,aa:1,pj:'aa'},
 rifle:{n:'Rifle Squad',cost:150,bt:4,hp:95,spd:44,range:125,dmg:8,rof:.45,wt:'bullet',ag:1,aa:1,arm:'inf',sight:6,r:8},
 atgm:{n:'AT Missile Team',cost:300,bt:6,hp:85,spd:40,range:195,dmg:62,rof:2.6,wt:'missile',ag:1,aa:0,arm:'inf',sight:7,r:8,pj:'missile'},
 stinger:{n:'AA Missile Team',cost:300,bt:6,hp:85,spd:42,range:240,dmg:60,rof:1.6,wt:'aa',ag:0,aa:1,arm:'inf',sight:8,r:8,pj:'aa'},
 fpv:{n:'FPV Team',cost:450,bt:8,hp:75,spd:40,range:310,dmg:78,rof:4.2,wt:'missile',ag:1,aa:0,arm:'inf',sight:8,r:8,pj:'fpv',splash:22,req:'wf'},
 d9:{n:'Combat Dozer',cost:1500,bt:12,hp:2600,spd:30,range:0,dmg:0,rof:1,wt:'bullet',ag:0,aa:0,arm:'heavy',sight:6,r:16,dozer:1},
 truck:{n:'Supply Hauler',cost:500,bt:7,hp:320,spd:64,range:0,dmg:0,rof:1,arm:'light',sight:5,r:12,truck:1},
 scout:{n:'Recon UGV',cost:450,bt:6,hp:250,spd:100,range:150,dmg:14,rof:.3,wt:'bullet',ag:1,aa:1,arm:'light',sight:10,r:11,tur:1},
 ifv:{n:'IFV',cost:700,bt:9,hp:430,spd:72,range:165,dmg:21,rof:.45,wt:'cannon',ag:1,aa:1,arm:'light',sight:7,r:13,tur:1},
 mbt:{n:'Main Battle Tank',cost:1100,bt:13,hp:820,spd:56,range:185,dmg:88,rof:2,wt:'shell',ag:1,aa:0,arm:'heavy',sight:7,r:15,tur:1,pj:'shell',aps:1},
 shorad:{n:'Laser SHORAD',cost:850,bt:10,hp:360,spd:72,range:370,dmg:46,rof:.8,wt:'aa',ag:0,aa:1,arm:'light',sight:12,r:13,tur:1,laser:1},
 mlrs:{n:'Rocket Artillery',cost:1400,bt:15,hp:300,spd:52,range:430,minR:110,dmg:78,rof:7,wt:'rocket',ag:1,aa:0,arm:'light',sight:7,r:14,tur:1,pj:'rocket',splash:46,burst:4,req:'tc'},
 loiter:{n:'Loitering Munition',cost:300,bt:5,hp:55,spd:150,range:0,dmg:240,rof:1,wt:'kami',ag:1,aa:0,arm:'air',sight:7,r:8,air:1,kami:1,splash:34},
 ucav:{n:'Strike UCAV',cost:1200,bt:14,hp:270,spd:118,range:205,dmg:115,rof:3.4,wt:'missile',ag:1,aa:0,arm:'air',sight:11,r:13,air:1,pj:'missile'},
 heli:{n:'Attack Helo',cost:1500,bt:16,hp:480,spd:98,range:185,dmg:26,rof:.4,wt:'cannon',ag:1,aa:1,asw:1,arm:'air',sight:9,r:13,air:1,req:'tc'},
 rdog:{n:'Robo Dog',cost:650,bt:8,hp:340,spd:90,range:150,dmg:9,rof:1.1,burst:8,bi:.07,wt:'bullet',ag:1,aa:1,arm:'light',sight:8,r:10,tur:1,req:'tc',leg:1},
 sf:{n:'Special Forces',cost:650,bt:9,hp:170,spd:50,range:185,dmg:22,rof:.42,wt:'bullet',ag:1,aa:1,arm:'inf',sight:9,r:8,req:'sfc',sf:1},
 mbr:{n:'Bridge Layer',cost:2000,bt:12,hp:1150,spd:32,range:0,dmg:0,rof:1,wt:'bullet',ag:0,aa:0,arm:'heavy',sight:6,r:16,brl:1},
 eng:{n:'Engineer',cost:300,bt:5,hp:80,spd:42,range:0,dmg:0,rof:1,wt:'bullet',ag:0,aa:0,arm:'inf',sight:6,r:8,eng:1},
 med:{n:'Combat Medic',cost:250,bt:5,hp:85,spd:46,range:0,dmg:0,rof:1,wt:'bullet',ag:0,aa:0,arm:'inf',sight:6,r:8,med:1},
 cyb:{n:'Cyborg Trooper',cost:900,bt:11,hp:480,spd:36,range:205,dmg:34,rof:.34,wt:'bullet',ag:1,aa:1,arm:'inf',sight:8,r:11,req:'tc',cyb:1},
 sdr:{n:'Supply Drone',cost:500,bt:6,hp:150,spd:175,range:0,dmg:0,rof:1,arm:'air',sight:6,r:10,air:1,truck:1,carry:100,sdr:1,req:'tc'},
 apc:{n:'APC',cost:700,bt:9,hp:520,spd:76,range:140,dmg:9,rof:.3,wt:'bullet',ag:1,aa:1,arm:'light',sight:7,r:14,tur:1,cap:6},
 rd:{n:'Repair Depot',b:1,w:2,h:2,hp:1000,cost:800,bt:10,pw:-1,sight:6,lbl:'REP',req:'wf',heal:1},
 rl:{n:'Rocket Battery',b:1,w:2,h:2,hp:1300,cost:2000,bt:20,pw:-3,sight:7,lbl:'RKT',req:'tc',aim:1,arange:1500,reload:40,salvo:8,dmg:170,splash:58},
 ny:{n:'Shipyard',b:1,w:3,h:3,hp:1700,cost:1200,bt:15,pw:-2,sight:8,lbl:'NAV',makes:['pb','aav','lhd','ffg','ddg','dcs','ss','cg'],req:'sc',coastal:1,hint:'place on any explored shoreline away from enemy bases'},
 cb:{n:'Coastal Battery',b:1,w:1,h:1,hp:850,cost:900,bt:9,pw:-1,sight:11,req:'ny',range:390,dmg:120,rof:3.2,wt:'missile',ag:1,aa:0,navOnly:1,pj:'missile',shore:1,hint:'must be near the coast'},
 pb:{n:'Patrol Boat',cost:500,bt:6,hp:320,spd:112,range:175,dmg:15,rof:.35,wt:'cannon',ag:1,aa:1,arm:'ship',sight:9,r:24,tur:1,nav:1},
 aav:{n:'Amphibious AAV',cost:650,bt:8,hp:400,spd:60,range:155,dmg:18,rof:.45,wt:'cannon',ag:1,aa:0,arm:'light',sight:7,r:13,tur:1,amph:1,cap:3},
 lhd:{n:'Amphibious Assault Ship',cost:1500,bt:16,hp:1300,spd:74,range:230,dmg:16,rof:.4,wt:'cannon',ag:1,aa:1,arm:'ship',sight:9,r:50,tur:1,nav:1,cap:10,icap:8,vcap:2,lhd:1},
 ffg:{n:'Frigate',cost:1300,bt:14,hp:950,spd:80,range:300,dmg:82,rof:2.4,wt:'missile',ag:1,aa:0,asw:1,arm:'ship',sight:10,r:34,tur:1,nav:1,pj:'missile',w2:{range:310,dmg:58,rof:1,wt:'aa',ag:0,aa:1,pj:'aa'}},
 ddg:{n:'Destroyer',cost:1700,bt:17,hp:1250,spd:72,range:330,dmg:56,rof:1.35,wt:'shell',ag:1,aa:0,asw:1,arm:'ship',sight:10,r:40,tur:1,nav:1,pj:'shell',splash:18,w2:{range:260,dmg:42,rof:.8,wt:'aa',ag:0,aa:1,pj:'aa'}},
 dcs:{n:'Drone Carrier',cost:1600,bt:17,hp:1050,spd:64,range:420,dmg:0,rof:1,wt:'missile',ag:1,aa:0,arm:'ship',sight:13,r:42,nav:1,carrier:2,w2:{range:230,dmg:26,rof:.6,wt:'aa',ag:0,aa:1,pj:'aa'}},
 cdr:{n:'Strike Drone',cost:150,bt:0,hp:80,spd:175,range:215,dmg:72,rof:1.1,wt:'missile',ag:1,aa:0,arm:'air',sight:7,r:8,air:1,pj:'missile',cdr:1,nosel:1},
 ss:{n:'Attack Submarine',cost:1200,bt:14,hp:560,spd:70,range:230,dmg:170,rof:3.6,wt:'torp',ag:1,aa:0,navOnly:1,arm:'ship',sight:8,r:26,nav:1,sub:1,pj:'torp'},
 f47:{n:'Stealth Fighter',cost:1800,bt:18,hp:380,spd:190,range:230,dmg:90,rof:1.2,wt:'aa',ag:0,aa:1,arm:'air',sight:11,r:15,air:1,pj:'aa',req:'tc'},
 snp:{n:'Sniper Team',cost:600,bt:8,hp:70,spd:42,range:340,dmg:90,rof:3,wt:'bullet',ag:1,aa:0,arm:'inf',sight:11,r:8},
 mor:{n:'Mortar Team',cost:500,bt:7,hp:80,spd:38,range:360,minR:90,dmg:45,rof:3.5,wt:'rocket',ag:1,aa:0,arm:'inf',sight:7,r:9,pj:'shell',splash:30},
 /* design-review only */f47g:{n:'Stealth Fighter (ground attack)',cost:0,bt:1,hp:380,spd:190,range:0,dmg:0,rof:1,arm:'air',sight:9,r:15,air:1},f47p:{n:'Stealth Fighter (parked)',cost:0,bt:1,hp:380,spd:190,range:0,dmg:0,rof:1,arm:'air',sight:9,r:15,air:1},zxup:{n:'X-BAT hover',cost:0,bt:1,hp:270,spd:118,range:0,dmg:0,rof:1,arm:'air',sight:9,r:13,air:1},
 tltr:{n:'Heavy lifter (ramp open)',cost:0,bt:1,hp:600,spd:110,range:0,dmg:0,rof:1,arm:'air',sight:8,r:18,air:1},tlts:{n:'Heavy lifter (sling load)',cost:0,bt:1,hp:600,spd:110,range:0,dmg:0,rof:1,arm:'air',sight:8,r:18,air:1},tltc:{n:'Heavy lifter (cruise)',cost:0,bt:1,hp:600,spd:110,range:0,dmg:0,rof:1,arm:'air',sight:8,r:18,air:1},tlt:{n:'Tiltrotor',cost:900,bt:1,hp:600,spd:110,range:0,dmg:0,rof:1,arm:'air',sight:8,r:18,air:1},qdf:{n:'Ducted-fan lifter',cost:900,bt:1,hp:600,spd:110,range:0,dmg:0,rof:1,arm:'air',sight:8,r:18,air:1},cox:{n:'Coaxial compound',cost:900,bt:1,hp:600,spd:110,range:0,dmg:0,rof:1,arm:'air',sight:8,r:18,air:1},
 zpall:{n:'Stances',cost:0,bt:1,hp:95,spd:44,range:0,dmg:0,rof:1,arm:'inf',sight:6,r:8},zpw:{n:'Walk',cost:0,bt:1,hp:95,spd:44,range:0,dmg:0,rof:1,arm:'inf',sight:6,r:8},zpr:{n:'Run',cost:0,bt:1,hp:95,spd:44,range:0,dmg:0,rof:1,arm:'inf',sight:6,r:8},zpk:{n:'Kneel',cost:0,bt:1,hp:95,spd:44,range:0,dmg:0,rof:1,arm:'inf',sight:6,r:8},zpp:{n:'Prone',cost:0,bt:1,hp:95,spd:44,range:0,dmg:0,rof:1,arm:'inf',sight:6,r:8},
 cg:{n:'Missile Cruiser',cost:2400,bt:24,hp:1450,spd:62,range:580,minR:140,dmg:135,rof:6.5,wt:'rocket',ag:1,aa:0,arm:'ship',sight:10,r:44,tur:1,nav:1,pj:'rocket',splash:50,burst:3,req:'tc',w2:{range:330,dmg:66,rof:1.1,wt:'aa',ag:0,aa:1,pj:'aa'}}
};
for(const[w,h]of[[1,1],[2,1],[1,2],[2,2]])D['gh'+w+h]={n:'Occupied Building',b:1,w,h,hp:700+w*h*450,cost:0,bt:0,pw:0,sight:9,cap:w*h>=4?6:w*h>=2?4:3,gar:1};
for(const k in D){D[k].k=k;if(D[k].b)D[k].arm='bldg'}
const MULT={bullet:{inf:1,light:.45,heavy:.1,air:.5,bldg:.14,ship:.15},cannon:{inf:.8,light:1,heavy:.38,air:.9,bldg:.42,ship:.5},shell:{inf:.35,light:1,heavy:1,air:0,bldg:.8,ship:.9},missile:{inf:.3,light:1.1,heavy:1.25,air:.8,bldg:.55,ship:1.15},rocket:{inf:1.1,light:.9,heavy:.5,air:0,bldg:1.3,ship:.8},aa:{inf:0,light:0,heavy:0,air:1,bldg:0,ship:0},kami:{inf:1,light:1,heavy:.8,air:0,bldg:.7,ship:.9},torp:{inf:0,light:0,heavy:0,air:0,bldg:0,ship:1.6}};
const PJS={shell:560,missile:300,fpv:165,aa:430,rocket:340,torp:200,brk:430};
const POW={sweep:{n:'SAT SWEEP',cd:120,req:'stc'},scan:{n:'SAT SCAN',cd:60,req:'cc'},strike:{n:'CRUISE',cd:150,req:'tc'},swarm:{n:'SWARM',cd:200,req:'tc'}};
const MMC0=['#5ab0ff','#ff5a4a','#6ee36a','#c58bff','#ffa040','#ffe35a'],MMCB=['#5ab0ff','#ffb000','#f4f4f4','#c58bff','#ff8fcf','#ffe35a'],MMC=MMC0.slice(),CN0=['Blue','Red','Green','Purple','Orange','Yellow'],CNB=['Blue','Orange','White','Purple','Pink','Yellow'],CNAME=CN0.slice();
function applyCB(){const on=SET.cb==='1';for(let i=0;i<PAL.length;i++){PAL[i]=on?PALCB[i]:PAL0[i];MMC[i]=on?MMCB[i]:MMC0[i];CNAME[i]=on?CNB[i]:CN0[i]}for(const k in geoCache)delete geoCache[k]}

