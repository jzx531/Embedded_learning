import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FileBlob,PresentationFile} from '@oai/artifact-tool';
const B=path.dirname(fileURLToPath(import.meta.url));
const p=await PresentationFile.importPptx(await FileBlob.load(path.join(B,'source.pptx')));
const previous=await PresentationFile.importPptx(await FileBlob.load(path.join(B,'previous.pptx')));
const layout=p.layouts.items.find(x=>x.name==='空白');
const C={ink:'#151515',gray:'#666666',blue:'#087EAD',orange:'#AF641F',green:'#35744B',light:'#CBD1D8',pale:'#F3F7FA'};
function shape(s,geo,x,y,w,h,fill='none',stroke='none',width=1){return s.shapes.add({geometry:geo,position:{left:x,top:y,width:w,height:h},fill,line:{fill:stroke,width:stroke==='none'?0:width}});}
function txt(s,t,x,y,w,h,size=24,color=C.ink,bold=false,align='left'){
 const a=shape(s,'rect',x,y,w,h);a.text=t;a.text.style={typeface:'Arial',fontSize:size,color,bold,alignment:align,verticalAlignment:'top',wrap:'square',autoFit:'none',insets:{top:0,bottom:0,left:0,right:0}};return a;
}
function line(s,x,y,dx,dy,color=C.light,width=2){const len=Math.hypot(dx,dy);return s.shapes.add({geometry:'line',position:{left:x+dx/2-len/2,top:y+dy/2,width:len,height:0,rotation:Math.atan2(dy,dx)*180/Math.PI},fill:'none',line:{fill:color,width}});}
function arrow(s,x1,y1,x2,y2,color=C.blue,width=3){
 const a=shape(s,'rect',x1-.05,y1-.05,.1,.1),b=shape(s,'rect',x2-.05,y2-.05,.1,.1);
 return s.shapes.connect(a,b,{kind:'straight',fromSide:'right',toSide:'left',line:{fill:color,width},tail:{type:'triangle',width:'sm',length:'sm'}});
}
function dot(s,x,y,r=6,color=C.blue){return shape(s,'ellipse',x-r,y-r,r*2,r*2,color);}
function poly(s,points,color=C.blue,width=3){for(let i=1;i<points.length;i++)line(s,...points[i-1],points[i][0]-points[i-1][0],points[i][1]-points[i-1][1],color,width);}
function slide(title,sub,notes){
 const s=p.slides.add({layoutId:layout.id});s.background.fill='#FFFFFF';
 txt(s,title,80,48,1120,53,37.33,C.ink,true);line(s,70,112,1140,0,'#C9CDD3',7.5);line(s,70,655,1140,0,C.light,1);
 txt(s,sub,84,136,1110,54,24,C.ink,true);txt(s,String(p.slides.items.length),1165,684,40,24,16,C.gray,false,'right');
 s.speakerNotes.textFrame.setText(notes+'\n\n依据：上一版26.12.5_二维速度算法扩展.pptx中已核对的theta_velocity源代码说明与合成数据结果。新增算法保持独立，尚未接入采集、目标关联或GUI。原界面继续使用最近1秒平均径向速度。图中的路径及拟合点为算法示意，非实测。');return s;
}
function cite(s,t){txt(s,t,84,622,1110,25,16,C.gray);}
await fs.mkdir(path.join(B,'source-render'),{recursive:true});
for(let i=0;i<4;i++)await fs.writeFile(path.join(B,'source-render',`slide-${i+1}.png`),new Uint8Array(await (await p.export({slide:p.slides.items[i],format:'png',scale:1})).arrayBuffer()));

// 5. Motion cases: editable technical illustrations replace formula derivations.
{
 const s=slide('径向运动与平面运动','同时跟踪目标的距离与方位角，补充横向运动信息',
 '原算法显示[R(t)-Rinterp(t-1s)]/1s，等于最近一秒平均径向速度，正号远离。新算法使用连续同一目标的R和theta得到XY平面轨迹，再拟合求导。斜向轨迹的总速率可大于径向分量。围绕基站等半径运动时，距离导数为0而切向速度非零。只有一个方位角时输出观测平面内速度，不是完整三维速度。');
 const centers=[250,640,1030];
 for(let i=0;i<3;i++){const x=centers[i];txt(s,['径向靠近','斜向移动','绕站圆弧'][i],x-145,218,290,40,28,C.blue,true,'center');dot(s,x,454,9,C.ink);txt(s,'基站',x-48,472,96,32,21,C.gray,false,'center');}
 // Same radial line, changing range.
 line(s,250,454,0,-166,C.light,2);dot(s,250,284,7);arrow(s,250,296,250,393,C.blue,4);dot(s,250,407,7);
 txt(s,'距离缩短',290,326,130,34,21,C.gray);
 // A diagonal movement changes both bearing and distance.
 line(s,640,454,-99,-113,C.light,2);line(s,640,454,81,-174,C.light,2);
 dot(s,541,341,7);arrow(s,553,337,707,284,C.blue,4);dot(s,721,280,7);
 txt(s,'距离、角度都变化',540,388,230,32,21,C.gray);
 // Arc of constant radius around the station.
 const arc=Array.from({length:31},(_,i)=>{const a=(-58+i*116/30)*Math.PI/180;return [1030+155*Math.sin(a),454-155*Math.cos(a)];});
 poly(s,arc,C.blue,4);line(s,1030,454,arc[0][0]-1030,arc[0][1]-454,C.light,2);line(s,1030,454,arc.at(-1)[0]-1030,arc.at(-1)[1]-454,C.light,2);
 dot(s,...arc[0],7);dot(s,...arc.at(-1),7);arrow(s,1106,319,1149,366,C.blue,4);
 txt(s,'距离近似不变',958,393,190,32,21,C.gray);
 const labels=[['径向速度可描述运动','径向分量绝对值即总速率'],['径向只包含部分运动','需同时估计横向速度'],['旧读数可能接近 0','新算法可得到非零总速率']];
 labels.forEach((v,i)=>{txt(s,v[0],centers[i]-170,532,340,34,23,C.ink,true,'center');txt(s,v[1],centers[i]-170,573,340,32,22,C.gray,false,'center');});
 cite(s,'运动几何示意。估计范围为观测平面，前提是持续关联同一目标');
}
// 6. Four-stage data flow and one compact coordinate equation pair.
{
 const s=slide('二维测速的基本流程','每次观测包含测量时刻、距离和角度，轨迹拟合后输出平面速度',
 '输入为PolarObservation(timestamp_s,range_m,angle_deg,track_id,context_id)。设备时间采用峰的measurement_time_s，或原始beam驻留中点。坐标约定x向右y向前theta从+y朝+x为正，输入度内部转换为弧度。新算法不做找峰或目标关联。默认保留最近1s、至少7个点且跨度≥0.6s。拟合为带协方差白化的Cauchy IRLS二次曲线，导数在最后一个观测处求值。');
 const xs=[84,372,660,948];
 const data=[['连续观测','同一目标的 t、R、θ'],['还原位置','把极坐标变为平面点'],['拟合轨迹','平滑噪声，减弱异常点'],['输出速度','当前方向与总速率']];
 const ns=data.map((v,i)=>{const a=shape(s,'rect',xs[i],216,242,116,'#FFFFFF',C.blue,1.5);txt(s,v[0],xs[i]+12,231,218,36,26,C.blue,true);txt(s,v[1],xs[i]+12,284,218,34,21);return a;});
 for(let i=1;i<ns.length;i++)s.shapes.connect(ns[i-1],ns[i],{kind:'straight',fromSide:'right',toSide:'left',line:{fill:C.blue,width:2},tail:{type:'triangle',width:'sm',length:'sm'}});
 // Local coordinates of one target observation.
 arrow(s,153,562,505,562,C.gray,1.5);arrow(s,153,562,153,376,C.gray,1.5);
 line(s,153,562,224,-139,C.blue,3);line(s,377,423,0,139,C.light,1);line(s,153,423,224,0,C.light,1);dot(s,377,423,7);
 txt(s,'R',245,478,60,35,25,C.blue,true);txt(s,'θ',169,482,50,35,25,C.blue,true);txt(s,'目标位置',397,393,160,32,23,C.blue,true);
 txt(s,'x（右）',467,570,110,30,20,C.gray);txt(s,'y（前）',110,352,110,30,20,C.gray);
 txt(s,'x = R sin θ，y = R cos θ',660,390,535,48,29,C.blue,true);
 txt(s,'按实际测量时刻连接各位置点\n角度排序不改变原始波束采样时刻',660,460,535,79,24);
 txt(s,'默认观察最近 1 秒内的轨迹',660,564,535,35,25,C.orange,true);
 cite(s,'adapters.py：测量时刻与输入转换    estimator.py：位置转换和滑窗估计');
}
// 7. Illustrative fit and tangent, no matrix or iteration formulas.
{
 const s=slide('轨迹拟合与当前速度','用一段连续观测估计轨迹趋势，在最新位置取运动方向与速度',
 '图中点和曲线仅为解释拟合的人工示意，不是测量数据或拟合性能证据。实际算法使用极坐标噪声一阶传播的XY协方差进行Cholesky白化，保留XY相关性。Cauchy IRLS按每个二维白化残差统一降权，默认尺度2.5、最多30轮。二次曲线以最后观测时刻居中并按窗口长度缩放，一次项除以window_s得到末端导数vx,vy。大绝对时间戳不直接进入高阶项。此输出是滑窗平滑的末端导数，不是一秒均速，也不是瞬时速度真值。窗口长度存在响应和噪声权衡。');
 arrow(s,110,535,660,535,C.gray,1.5);arrow(s,110,535,110,218,C.gray,1.5);
 const curve=Array.from({length:45},(_,i)=>{const u=i/44;return [145+435*u,479-39*u-152*u*u];});
 poly(s,curve,C.blue,4);
 const offsets=[7,-9,5,-4,8,-7,9,-5,6,-3];
 for(let i=0;i<10;i++){const u=i/9,x=145+435*u,y=479-39*u-152*u*u;dot(s,x,y+offsets[i],5,C.gray);}
 dot(s,360,265,7,C.orange);line(s,360,274,0,109,C.orange,1.5);txt(s,'偶发跳点：降低权重',215,218,360,35,23,C.orange,true);
 arrow(s,580,288,645,237,C.green,4);txt(s,'当前运动方向',428,196,240,34,23,C.green,true);
 txt(s,'连续位置观测',140,552,220,32,22,C.gray);txt(s,'平滑拟合轨迹',396,552,242,32,22,C.blue,true);
 txt(s,'速度大小',729,223,457,37,28,C.blue,true);
 txt(s,'v = √(vx² + vy²)',729,282,457,50,33,C.blue,true);
 txt(s,'vx、vy 是曲线末端的速度分量',729,346,457,36,23);
 txt(s,'至少 7 个点，覆盖至少 0.6 秒\n切换目标或数据中断后重新积累\n拟合质量不足时暂不输出速度',729,422,457,116,24);
 txt(s,'轨迹点与曲线为示意，非实测数据',110,590,550,26,18,C.gray);
 cite(s,'estimator.py：稳健二次拟合与末端求导。短窗口更灵敏，也更容易受噪声影响');
}
// 8. Retain verified comparisons, cut the table and all detailed derivations.
{
 const s=slide('仿真对照与当前进展','距离相近的横向运动，也能在新算法中产生非零总速率',
 '对照来自上一版已验证的cli.py demo，seed20261127，20Hz，0~4s共81点，表内为t=4s末帧、无噪合成数据。径向靠近真值0.6，新总速率0.600000，旧径向−0.600000。斜向真值0.854400，新总速率0.854400，旧径向0.177453。圆周R=5m角速度0.3rad/s真值1.5，新总速率1.513105，旧径向0。二次有限窗口的曲率近似导致圆周偏差。另一次含噪合成静止测试，假设σR=0.05m、σθ=1°，末帧总速率0.295094，反映角度噪声与求模正偏，不是现场精度。独立模块16项测试本地与服务器通过，尚未接入GUI。未来需稳定身份、context与断流过期处理，实测静止误报/真值误差。');
 const values=[['运动场景','真实总速率','旧径向读数','新总速率'],['径向靠近','0.600','−0.600','0.600'],['斜向直线','0.854','0.177','0.854'],['等半径圆周','1.500','0.000','1.513']];
 const t=s.tables.add({rows:4,columns:4,left:84,top:219,width:1104,height:252,columnWidths:[300,268,268,268],values});t.borders.assign({fill:'#D9DEE3',width:1,style:'solid'});
 for(let r=0;r<4;r++){t.rows[r].height=63;for(let c=0;c<4;c++){const cell=t.getCell(r,c);cell.fill=r===0?'#EAF3F8':'#FFFFFF';cell.text.style={typeface:'Arial',fontSize:26,bold:r===0,color:r===0?C.blue:C.ink,alignment:c===0?'left':'center',verticalAlignment:'middle'};}}
 txt(s,'无噪合成数据末帧，单位 m/s。圆周真值为 5 m × 0.3 rad/s',84,483,1104,31,21,C.gray);
 txt(s,'含噪静止仿真仍有非零读数，需实测标定并评估误报',84,529,1104,36,24,C.orange,true);
 txt(s,'独立模块已通过 16 项测试，尚未接入实时界面',84,577,1104,35,25,C.blue,true);
 cite(s,'cli.py、test_estimator.py    合成数据验证不代表现场测速精度');
}
await (await PresentationFile.exportPptx(p)).save(path.join(B,'candidate.pptx'));
await fs.mkdir(path.join(B,'draft-render'),{recursive:true});
for(let i=4;i<p.slides.items.length;i++){await fs.writeFile(path.join(B,'draft-render',`slide-${i+1}.png`),new Uint8Array(await (await p.export({slide:p.slides.items[i],format:'png',scale:1})).arrayBuffer()));console.log('Rendered',i+1);}
console.log('Exported',p.slides.items.length,'slides');
