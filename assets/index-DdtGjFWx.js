var Ah=Object.defineProperty;var Ch=(s,t,e)=>t in s?Ah(s,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):s[t]=e;var E=(s,t,e)=>Ch(s,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(i){if(i.ep)return;i.ep=!0;const o=e(i);fetch(i.href,o)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ba="175",Di={ROTATE:0,DOLLY:1,PAN:2},Ri={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Rh=0,vl=1,Ph=2,vd=1,xd=2,bn=3,Fn=0,Oe=1,sn=2,zn=0,ki=1,xl=2,yl=3,bl=4,Lh=5,Qn=100,Ih=101,Dh=102,kh=103,Nh=104,zh=200,Oh=201,Uh=202,Bh=203,Wr=204,Xr=205,Fh=206,Vh=207,Hh=208,Gh=209,Wh=210,Xh=211,$h=212,qh=213,jh=214,$r=0,qr=1,jr=2,Oi=3,Kr=4,Yr=5,Zr=6,Jr=7,yd=0,Kh=1,Yh=2,On=0,Zh=1,Jh=2,Qh=3,bd=4,tu=5,eu=6,nu=7,_d=300,Ui=301,Bi=302,Qr=303,ta=304,Go=306,ea=1e3,ei=1001,na=1002,Xe=1003,iu=1004,Ps=1005,hn=1006,Yo=1007,ni=1008,wn=1009,Sd=1010,Md=1011,xs=1012,Fa=1013,oi=1014,un=1015,As=1016,Va=1017,Ha=1018,ys=1020,wd=35902,Ed=1021,Td=1022,rn=1023,Ad=1024,Cd=1025,bs=1026,_s=1027,Ga=1028,Wa=1029,Rd=1030,Xa=1031,$a=1033,yo=33776,bo=33777,_o=33778,So=33779,ia=35840,sa=35841,oa=35842,ra=35843,aa=36196,la=37492,ca=37496,da=37808,ha=37809,ua=37810,fa=37811,pa=37812,ma=37813,ga=37814,va=37815,xa=37816,ya=37817,ba=37818,_a=37819,Sa=37820,Ma=37821,Mo=36492,wa=36494,Ea=36495,Pd=36283,Ta=36284,Aa=36285,Ca=36286,su=3200,ou=3201,Ld=0,ru=1,kn="",Ce="srgb",Fi="srgb-linear",Co="linear",oe="srgb",ui=7680,_l=519,au=512,lu=513,cu=514,Id=515,du=516,hu=517,uu=518,fu=519,Sl=35044,Ml="300 es",_n=2e3,Ro=2001;class ci{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const o=i.indexOf(e);o!==-1&&i.splice(o,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let o=0,r=i.length;o<r;o++)i[o].call(this,t);t.target=null}}}const Te=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],hs=Math.PI/180,Po=180/Math.PI;function Gi(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Te[s&255]+Te[s>>8&255]+Te[s>>16&255]+Te[s>>24&255]+"-"+Te[t&255]+Te[t>>8&255]+"-"+Te[t>>16&15|64]+Te[t>>24&255]+"-"+Te[e&63|128]+Te[e>>8&255]+"-"+Te[e>>16&255]+Te[e>>24&255]+Te[n&255]+Te[n>>8&255]+Te[n>>16&255]+Te[n>>24&255]).toLowerCase()}function qt(s,t,e){return Math.max(t,Math.min(e,s))}function pu(s,t){return(s%t+t)%t}function Zo(s,t,e){return(1-e)*s+e*t}function Ki(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function ke(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const mu={DEG2RAD:hs};class ft{constructor(t=0,e=0){ft.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(qt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),o=this.x-t.x,r=this.y-t.y;return this.x=o*n-r*i+t.x,this.y=o*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Gt{constructor(t,e,n,i,o,r,a,l,c){Gt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,o,r,a,l,c)}set(t,e,n,i,o,r,a,l,c){const d=this.elements;return d[0]=t,d[1]=i,d[2]=a,d[3]=e,d[4]=o,d[5]=l,d[6]=n,d[7]=r,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,o=this.elements,r=n[0],a=n[3],l=n[6],c=n[1],d=n[4],h=n[7],u=n[2],p=n[5],g=n[8],v=i[0],m=i[3],f=i[6],y=i[1],b=i[4],x=i[7],w=i[2],M=i[5],T=i[8];return o[0]=r*v+a*y+l*w,o[3]=r*m+a*b+l*M,o[6]=r*f+a*x+l*T,o[1]=c*v+d*y+h*w,o[4]=c*m+d*b+h*M,o[7]=c*f+d*x+h*T,o[2]=u*v+p*y+g*w,o[5]=u*m+p*b+g*M,o[8]=u*f+p*x+g*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],d=t[8];return e*r*d-e*a*c-n*o*d+n*a*l+i*o*c-i*r*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],d=t[8],h=d*r-a*c,u=a*l-d*o,p=c*o-r*l,g=e*h+n*u+i*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=h*v,t[1]=(i*c-d*n)*v,t[2]=(a*n-i*r)*v,t[3]=u*v,t[4]=(d*e-i*l)*v,t[5]=(i*o-a*e)*v,t[6]=p*v,t[7]=(n*l-c*e)*v,t[8]=(r*e-n*o)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,o,r,a){const l=Math.cos(o),c=Math.sin(o);return this.set(n*l,n*c,-n*(l*r+c*a)+r+t,-i*c,i*l,-i*(-c*r+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Jo.makeScale(t,e)),this}rotate(t){return this.premultiply(Jo.makeRotation(-t)),this}translate(t,e){return this.premultiply(Jo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Jo=new Gt;function Dd(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Lo(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function gu(){const s=Lo("canvas");return s.style.display="block",s}const wl={};function wo(s){s in wl||(wl[s]=!0,console.warn(s))}function vu(s,t,e){return new Promise(function(n,i){function o(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(o,e);break;default:n()}}setTimeout(o,e)})}function xu(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function yu(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const El=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Tl=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function bu(){const s={enabled:!0,workingColorSpace:Fi,spaces:{},convert:function(i,o,r){return this.enabled===!1||o===r||!o||!r||(this.spaces[o].transfer===oe&&(i.r=Sn(i.r),i.g=Sn(i.g),i.b=Sn(i.b)),this.spaces[o].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[o].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===oe&&(i.r=Ni(i.r),i.g=Ni(i.g),i.b=Ni(i.b))),i},fromWorkingColorSpace:function(i,o){return this.convert(i,this.workingColorSpace,o)},toWorkingColorSpace:function(i,o){return this.convert(i,o,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===kn?Co:this.spaces[i].transfer},getLuminanceCoefficients:function(i,o=this.workingColorSpace){return i.fromArray(this.spaces[o].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,o,r){return i.copy(this.spaces[o].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Fi]:{primaries:t,whitePoint:n,transfer:Co,toXYZ:El,fromXYZ:Tl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ce},outputColorSpaceConfig:{drawingBufferColorSpace:Ce}},[Ce]:{primaries:t,whitePoint:n,transfer:oe,toXYZ:El,fromXYZ:Tl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ce}}}),s}const te=bu();function Sn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ni(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let fi;class _u{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{fi===void 0&&(fi=Lo("canvas")),fi.width=t.width,fi.height=t.height;const i=fi.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=fi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Lo("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),o=i.data;for(let r=0;r<o.length;r++)o[r]=Sn(o[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Sn(e[n]/255)*255):e[n]=Sn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Su=0;class qa{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Su++}),this.uuid=Gi(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let o;if(Array.isArray(i)){o=[];for(let r=0,a=i.length;r<a;r++)i[r].isDataTexture?o.push(Qo(i[r].image)):o.push(Qo(i[r]))}else o=Qo(i);n.url=o}return e||(t.images[this.uuid]=n),n}}function Qo(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?_u.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Mu=0;class Re extends ci{constructor(t=Re.DEFAULT_IMAGE,e=Re.DEFAULT_MAPPING,n=ei,i=ei,o=hn,r=ni,a=rn,l=wn,c=Re.DEFAULT_ANISOTROPY,d=kn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Mu++}),this.uuid=Gi(),this.name="",this.source=new qa(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=o,this.minFilter=r,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ft(0,0),this.repeat=new ft(1,1),this.center=new ft(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==_d)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ea:t.x=t.x-Math.floor(t.x);break;case ei:t.x=t.x<0?0:1;break;case na:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ea:t.y=t.y-Math.floor(t.y);break;case ei:t.y=t.y<0?0:1;break;case na:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Re.DEFAULT_IMAGE=null;Re.DEFAULT_MAPPING=_d;Re.DEFAULT_ANISOTROPY=1;class ae{constructor(t=0,e=0,n=0,i=1){ae.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,o=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*o,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*o,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*o,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,o;const l=t.elements,c=l[0],d=l[4],h=l[8],u=l[1],p=l[5],g=l[9],v=l[2],m=l[6],f=l[10];if(Math.abs(d-u)<.01&&Math.abs(h-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+v)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(c+1)/2,x=(p+1)/2,w=(f+1)/2,M=(d+u)/4,T=(h+v)/4,R=(g+m)/4;return b>x&&b>w?b<.01?(n=0,i=.707106781,o=.707106781):(n=Math.sqrt(b),i=M/n,o=T/n):x>w?x<.01?(n=.707106781,i=0,o=.707106781):(i=Math.sqrt(x),n=M/i,o=R/i):w<.01?(n=.707106781,i=.707106781,o=0):(o=Math.sqrt(w),n=T/o,i=R/o),this.set(n,i,o,e),this}let y=Math.sqrt((m-g)*(m-g)+(h-v)*(h-v)+(u-d)*(u-d));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(h-v)/y,this.z=(u-d)/y,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this.z=qt(this.z,t.z,e.z),this.w=qt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this.z=qt(this.z,t,e),this.w=qt(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class wu extends ci{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ae(0,0,t,e),this.scissorTest=!1,this.viewport=new ae(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:hn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const o=new Re(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);o.flipY=!1,o.generateMipmaps=n.generateMipmaps,o.internalFormat=n.internalFormat,this.textures=[];const r=n.count;for(let a=0;a<r;a++)this.textures[a]=o.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,o=this.textures.length;i<o;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new qa(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ri extends wu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class kd extends Re{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Eu extends Re{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ai{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,o,r,a){let l=n[i+0],c=n[i+1],d=n[i+2],h=n[i+3];const u=o[r+0],p=o[r+1],g=o[r+2],v=o[r+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=d,t[e+3]=h;return}if(a===1){t[e+0]=u,t[e+1]=p,t[e+2]=g,t[e+3]=v;return}if(h!==v||l!==u||c!==p||d!==g){let m=1-a;const f=l*u+c*p+d*g+h*v,y=f>=0?1:-1,b=1-f*f;if(b>Number.EPSILON){const w=Math.sqrt(b),M=Math.atan2(w,f*y);m=Math.sin(m*M)/w,a=Math.sin(a*M)/w}const x=a*y;if(l=l*m+u*x,c=c*m+p*x,d=d*m+g*x,h=h*m+v*x,m===1-a){const w=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=w,c*=w,d*=w,h*=w}}t[e]=l,t[e+1]=c,t[e+2]=d,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,i,o,r){const a=n[i],l=n[i+1],c=n[i+2],d=n[i+3],h=o[r],u=o[r+1],p=o[r+2],g=o[r+3];return t[e]=a*g+d*h+l*p-c*u,t[e+1]=l*g+d*u+c*h-a*p,t[e+2]=c*g+d*p+a*u-l*h,t[e+3]=d*g-a*h-l*u-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,o=t._z,r=t._order,a=Math.cos,l=Math.sin,c=a(n/2),d=a(i/2),h=a(o/2),u=l(n/2),p=l(i/2),g=l(o/2);switch(r){case"XYZ":this._x=u*d*h+c*p*g,this._y=c*p*h-u*d*g,this._z=c*d*g+u*p*h,this._w=c*d*h-u*p*g;break;case"YXZ":this._x=u*d*h+c*p*g,this._y=c*p*h-u*d*g,this._z=c*d*g-u*p*h,this._w=c*d*h+u*p*g;break;case"ZXY":this._x=u*d*h-c*p*g,this._y=c*p*h+u*d*g,this._z=c*d*g+u*p*h,this._w=c*d*h-u*p*g;break;case"ZYX":this._x=u*d*h-c*p*g,this._y=c*p*h+u*d*g,this._z=c*d*g-u*p*h,this._w=c*d*h+u*p*g;break;case"YZX":this._x=u*d*h+c*p*g,this._y=c*p*h+u*d*g,this._z=c*d*g-u*p*h,this._w=c*d*h-u*p*g;break;case"XZY":this._x=u*d*h-c*p*g,this._y=c*p*h-u*d*g,this._z=c*d*g+u*p*h,this._w=c*d*h+u*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],o=e[8],r=e[1],a=e[5],l=e[9],c=e[2],d=e[6],h=e[10],u=n+a+h;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(d-l)*p,this._y=(o-c)*p,this._z=(r-i)*p}else if(n>a&&n>h){const p=2*Math.sqrt(1+n-a-h);this._w=(d-l)/p,this._x=.25*p,this._y=(i+r)/p,this._z=(o+c)/p}else if(a>h){const p=2*Math.sqrt(1+a-n-h);this._w=(o-c)/p,this._x=(i+r)/p,this._y=.25*p,this._z=(l+d)/p}else{const p=2*Math.sqrt(1+h-n-a);this._w=(r-i)/p,this._x=(o+c)/p,this._y=(l+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(qt(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,o=t._z,r=t._w,a=e._x,l=e._y,c=e._z,d=e._w;return this._x=n*d+r*a+i*c-o*l,this._y=i*d+r*l+o*a-n*c,this._z=o*d+r*c+n*l-i*a,this._w=r*d-n*a-i*l-o*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,o=this._z,r=this._w;let a=r*t._w+n*t._x+i*t._y+o*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=r,this._x=n,this._y=i,this._z=o,this;const l=1-a*a;if(l<=Number.EPSILON){const p=1-e;return this._w=p*r+e*this._w,this._x=p*n+e*this._x,this._y=p*i+e*this._y,this._z=p*o+e*this._z,this.normalize(),this}const c=Math.sqrt(l),d=Math.atan2(c,a),h=Math.sin((1-e)*d)/c,u=Math.sin(e*d)/c;return this._w=r*h+this._w*u,this._x=n*h+this._x*u,this._y=i*h+this._y*u,this._z=o*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),o=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),o*Math.sin(e),o*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class N{constructor(t=0,e=0,n=0){N.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Al.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Al.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,o=t.elements;return this.x=o[0]*e+o[3]*n+o[6]*i,this.y=o[1]*e+o[4]*n+o[7]*i,this.z=o[2]*e+o[5]*n+o[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,o=t.elements,r=1/(o[3]*e+o[7]*n+o[11]*i+o[15]);return this.x=(o[0]*e+o[4]*n+o[8]*i+o[12])*r,this.y=(o[1]*e+o[5]*n+o[9]*i+o[13])*r,this.z=(o[2]*e+o[6]*n+o[10]*i+o[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,o=t.x,r=t.y,a=t.z,l=t.w,c=2*(r*i-a*n),d=2*(a*e-o*i),h=2*(o*n-r*e);return this.x=e+l*c+r*h-a*d,this.y=n+l*d+a*c-o*h,this.z=i+l*h+o*d-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i,this.y=o[1]*e+o[5]*n+o[9]*i,this.z=o[2]*e+o[6]*n+o[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this.z=qt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this.z=qt(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,o=t.z,r=e.x,a=e.y,l=e.z;return this.x=i*l-o*a,this.y=o*r-n*l,this.z=n*a-i*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return tr.copy(this).projectOnVector(t),this.sub(tr)}reflect(t){return this.sub(tr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(qt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const tr=new N,Al=new ai;class di{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Qe.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Qe.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Qe.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const o=n.getAttribute("position");if(e===!0&&o!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=o.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,Qe):Qe.fromBufferAttribute(o,r),Qe.applyMatrix4(t.matrixWorld),this.expandByPoint(Qe);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ls.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ls.copy(n.boundingBox)),Ls.applyMatrix4(t.matrixWorld),this.union(Ls)}const i=t.children;for(let o=0,r=i.length;o<r;o++)this.expandByObject(i[o],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Qe),Qe.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Yi),Is.subVectors(this.max,Yi),pi.subVectors(t.a,Yi),mi.subVectors(t.b,Yi),gi.subVectors(t.c,Yi),Tn.subVectors(mi,pi),An.subVectors(gi,mi),Xn.subVectors(pi,gi);let e=[0,-Tn.z,Tn.y,0,-An.z,An.y,0,-Xn.z,Xn.y,Tn.z,0,-Tn.x,An.z,0,-An.x,Xn.z,0,-Xn.x,-Tn.y,Tn.x,0,-An.y,An.x,0,-Xn.y,Xn.x,0];return!er(e,pi,mi,gi,Is)||(e=[1,0,0,0,1,0,0,0,1],!er(e,pi,mi,gi,Is))?!1:(Ds.crossVectors(Tn,An),e=[Ds.x,Ds.y,Ds.z],er(e,pi,mi,gi,Is))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Qe).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Qe).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(mn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),mn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),mn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),mn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),mn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),mn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),mn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),mn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(mn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const mn=[new N,new N,new N,new N,new N,new N,new N,new N],Qe=new N,Ls=new di,pi=new N,mi=new N,gi=new N,Tn=new N,An=new N,Xn=new N,Yi=new N,Is=new N,Ds=new N,$n=new N;function er(s,t,e,n,i){for(let o=0,r=s.length-3;o<=r;o+=3){$n.fromArray(s,o);const a=i.x*Math.abs($n.x)+i.y*Math.abs($n.y)+i.z*Math.abs($n.z),l=t.dot($n),c=e.dot($n),d=n.dot($n);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>a)return!1}return!0}const Tu=new di,Zi=new N,nr=new N;class Wi{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Tu.setFromPoints(t).getCenter(n);let i=0;for(let o=0,r=t.length;o<r;o++)i=Math.max(i,n.distanceToSquared(t[o]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Zi.subVectors(t,this.center);const e=Zi.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Zi,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(nr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Zi.copy(t.center).add(nr)),this.expandByPoint(Zi.copy(t.center).sub(nr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const gn=new N,ir=new N,ks=new N,Cn=new N,sr=new N,Ns=new N,or=new N;class ja{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,gn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=gn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(gn.copy(this.origin).addScaledVector(this.direction,e),gn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){ir.copy(t).add(e).multiplyScalar(.5),ks.copy(e).sub(t).normalize(),Cn.copy(this.origin).sub(ir);const o=t.distanceTo(e)*.5,r=-this.direction.dot(ks),a=Cn.dot(this.direction),l=-Cn.dot(ks),c=Cn.lengthSq(),d=Math.abs(1-r*r);let h,u,p,g;if(d>0)if(h=r*l-a,u=r*a-l,g=o*d,h>=0)if(u>=-g)if(u<=g){const v=1/d;h*=v,u*=v,p=h*(h+r*u+2*a)+u*(r*h+u+2*l)+c}else u=o,h=Math.max(0,-(r*u+a)),p=-h*h+u*(u+2*l)+c;else u=-o,h=Math.max(0,-(r*u+a)),p=-h*h+u*(u+2*l)+c;else u<=-g?(h=Math.max(0,-(-r*o+a)),u=h>0?-o:Math.min(Math.max(-o,-l),o),p=-h*h+u*(u+2*l)+c):u<=g?(h=0,u=Math.min(Math.max(-o,-l),o),p=u*(u+2*l)+c):(h=Math.max(0,-(r*o+a)),u=h>0?o:Math.min(Math.max(-o,-l),o),p=-h*h+u*(u+2*l)+c);else u=r>0?-o:o,h=Math.max(0,-(r*u+a)),p=-h*h+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(ir).addScaledVector(ks,u),p}intersectSphere(t,e){gn.subVectors(t.center,this.origin);const n=gn.dot(this.direction),i=gn.dot(gn)-n*n,o=t.radius*t.radius;if(i>o)return null;const r=Math.sqrt(o-i),a=n-r,l=n+r;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,o,r,a,l;const c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),d>=0?(o=(t.min.y-u.y)*d,r=(t.max.y-u.y)*d):(o=(t.max.y-u.y)*d,r=(t.min.y-u.y)*d),n>r||o>i||((o>n||isNaN(n))&&(n=o),(r<i||isNaN(i))&&(i=r),h>=0?(a=(t.min.z-u.z)*h,l=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,l=(t.min.z-u.z)*h),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,gn)!==null}intersectTriangle(t,e,n,i,o){sr.subVectors(e,t),Ns.subVectors(n,t),or.crossVectors(sr,Ns);let r=this.direction.dot(or),a;if(r>0){if(i)return null;a=1}else if(r<0)a=-1,r=-r;else return null;Cn.subVectors(this.origin,t);const l=a*this.direction.dot(Ns.crossVectors(Cn,Ns));if(l<0)return null;const c=a*this.direction.dot(sr.cross(Cn));if(c<0||l+c>r)return null;const d=-a*Cn.dot(or);return d<0?null:this.at(d/r,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class le{constructor(t,e,n,i,o,r,a,l,c,d,h,u,p,g,v,m){le.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,o,r,a,l,c,d,h,u,p,g,v,m)}set(t,e,n,i,o,r,a,l,c,d,h,u,p,g,v,m){const f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=i,f[1]=o,f[5]=r,f[9]=a,f[13]=l,f[2]=c,f[6]=d,f[10]=h,f[14]=u,f[3]=p,f[7]=g,f[11]=v,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new le().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/vi.setFromMatrixColumn(t,0).length(),o=1/vi.setFromMatrixColumn(t,1).length(),r=1/vi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*o,e[5]=n[5]*o,e[6]=n[6]*o,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,o=t.z,r=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),d=Math.cos(o),h=Math.sin(o);if(t.order==="XYZ"){const u=r*d,p=r*h,g=a*d,v=a*h;e[0]=l*d,e[4]=-l*h,e[8]=c,e[1]=p+g*c,e[5]=u-v*c,e[9]=-a*l,e[2]=v-u*c,e[6]=g+p*c,e[10]=r*l}else if(t.order==="YXZ"){const u=l*d,p=l*h,g=c*d,v=c*h;e[0]=u+v*a,e[4]=g*a-p,e[8]=r*c,e[1]=r*h,e[5]=r*d,e[9]=-a,e[2]=p*a-g,e[6]=v+u*a,e[10]=r*l}else if(t.order==="ZXY"){const u=l*d,p=l*h,g=c*d,v=c*h;e[0]=u-v*a,e[4]=-r*h,e[8]=g+p*a,e[1]=p+g*a,e[5]=r*d,e[9]=v-u*a,e[2]=-r*c,e[6]=a,e[10]=r*l}else if(t.order==="ZYX"){const u=r*d,p=r*h,g=a*d,v=a*h;e[0]=l*d,e[4]=g*c-p,e[8]=u*c+v,e[1]=l*h,e[5]=v*c+u,e[9]=p*c-g,e[2]=-c,e[6]=a*l,e[10]=r*l}else if(t.order==="YZX"){const u=r*l,p=r*c,g=a*l,v=a*c;e[0]=l*d,e[4]=v-u*h,e[8]=g*h+p,e[1]=h,e[5]=r*d,e[9]=-a*d,e[2]=-c*d,e[6]=p*h+g,e[10]=u-v*h}else if(t.order==="XZY"){const u=r*l,p=r*c,g=a*l,v=a*c;e[0]=l*d,e[4]=-h,e[8]=c*d,e[1]=u*h+v,e[5]=r*d,e[9]=p*h-g,e[2]=g*h-p,e[6]=a*d,e[10]=v*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Au,t,Cu)}lookAt(t,e,n){const i=this.elements;return Be.subVectors(t,e),Be.lengthSq()===0&&(Be.z=1),Be.normalize(),Rn.crossVectors(n,Be),Rn.lengthSq()===0&&(Math.abs(n.z)===1?Be.x+=1e-4:Be.z+=1e-4,Be.normalize(),Rn.crossVectors(n,Be)),Rn.normalize(),zs.crossVectors(Be,Rn),i[0]=Rn.x,i[4]=zs.x,i[8]=Be.x,i[1]=Rn.y,i[5]=zs.y,i[9]=Be.y,i[2]=Rn.z,i[6]=zs.z,i[10]=Be.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,o=this.elements,r=n[0],a=n[4],l=n[8],c=n[12],d=n[1],h=n[5],u=n[9],p=n[13],g=n[2],v=n[6],m=n[10],f=n[14],y=n[3],b=n[7],x=n[11],w=n[15],M=i[0],T=i[4],R=i[8],S=i[12],_=i[1],C=i[5],I=i[9],D=i[13],z=i[2],V=i[6],G=i[10],W=i[14],O=i[3],j=i[7],K=i[11],Q=i[15];return o[0]=r*M+a*_+l*z+c*O,o[4]=r*T+a*C+l*V+c*j,o[8]=r*R+a*I+l*G+c*K,o[12]=r*S+a*D+l*W+c*Q,o[1]=d*M+h*_+u*z+p*O,o[5]=d*T+h*C+u*V+p*j,o[9]=d*R+h*I+u*G+p*K,o[13]=d*S+h*D+u*W+p*Q,o[2]=g*M+v*_+m*z+f*O,o[6]=g*T+v*C+m*V+f*j,o[10]=g*R+v*I+m*G+f*K,o[14]=g*S+v*D+m*W+f*Q,o[3]=y*M+b*_+x*z+w*O,o[7]=y*T+b*C+x*V+w*j,o[11]=y*R+b*I+x*G+w*K,o[15]=y*S+b*D+x*W+w*Q,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],o=t[12],r=t[1],a=t[5],l=t[9],c=t[13],d=t[2],h=t[6],u=t[10],p=t[14],g=t[3],v=t[7],m=t[11],f=t[15];return g*(+o*l*h-i*c*h-o*a*u+n*c*u+i*a*p-n*l*p)+v*(+e*l*p-e*c*u+o*r*u-i*r*p+i*c*d-o*l*d)+m*(+e*c*h-e*a*p-o*r*h+n*r*p+o*a*d-n*c*d)+f*(-i*a*d-e*l*h+e*a*u+i*r*h-n*r*u+n*l*d)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],d=t[8],h=t[9],u=t[10],p=t[11],g=t[12],v=t[13],m=t[14],f=t[15],y=h*m*c-v*u*c+v*l*p-a*m*p-h*l*f+a*u*f,b=g*u*c-d*m*c-g*l*p+r*m*p+d*l*f-r*u*f,x=d*v*c-g*h*c+g*a*p-r*v*p-d*a*f+r*h*f,w=g*h*l-d*v*l-g*a*u+r*v*u+d*a*m-r*h*m,M=e*y+n*b+i*x+o*w;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/M;return t[0]=y*T,t[1]=(v*u*o-h*m*o-v*i*p+n*m*p+h*i*f-n*u*f)*T,t[2]=(a*m*o-v*l*o+v*i*c-n*m*c-a*i*f+n*l*f)*T,t[3]=(h*l*o-a*u*o-h*i*c+n*u*c+a*i*p-n*l*p)*T,t[4]=b*T,t[5]=(d*m*o-g*u*o+g*i*p-e*m*p-d*i*f+e*u*f)*T,t[6]=(g*l*o-r*m*o-g*i*c+e*m*c+r*i*f-e*l*f)*T,t[7]=(r*u*o-d*l*o+d*i*c-e*u*c-r*i*p+e*l*p)*T,t[8]=x*T,t[9]=(g*h*o-d*v*o-g*n*p+e*v*p+d*n*f-e*h*f)*T,t[10]=(r*v*o-g*a*o+g*n*c-e*v*c-r*n*f+e*a*f)*T,t[11]=(d*a*o-r*h*o-d*n*c+e*h*c+r*n*p-e*a*p)*T,t[12]=w*T,t[13]=(d*v*i-g*h*i+g*n*u-e*v*u-d*n*m+e*h*m)*T,t[14]=(g*a*i-r*v*i-g*n*l+e*v*l+r*n*m-e*a*m)*T,t[15]=(r*h*i-d*a*i+d*n*l-e*h*l-r*n*u+e*a*u)*T,this}scale(t){const e=this.elements,n=t.x,i=t.y,o=t.z;return e[0]*=n,e[4]*=i,e[8]*=o,e[1]*=n,e[5]*=i,e[9]*=o,e[2]*=n,e[6]*=i,e[10]*=o,e[3]*=n,e[7]*=i,e[11]*=o,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),o=1-n,r=t.x,a=t.y,l=t.z,c=o*r,d=o*a;return this.set(c*r+n,c*a-i*l,c*l+i*a,0,c*a+i*l,d*a+n,d*l-i*r,0,c*l-i*a,d*l+i*r,o*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,o,r){return this.set(1,n,o,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,o=e._x,r=e._y,a=e._z,l=e._w,c=o+o,d=r+r,h=a+a,u=o*c,p=o*d,g=o*h,v=r*d,m=r*h,f=a*h,y=l*c,b=l*d,x=l*h,w=n.x,M=n.y,T=n.z;return i[0]=(1-(v+f))*w,i[1]=(p+x)*w,i[2]=(g-b)*w,i[3]=0,i[4]=(p-x)*M,i[5]=(1-(u+f))*M,i[6]=(m+y)*M,i[7]=0,i[8]=(g+b)*T,i[9]=(m-y)*T,i[10]=(1-(u+v))*T,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let o=vi.set(i[0],i[1],i[2]).length();const r=vi.set(i[4],i[5],i[6]).length(),a=vi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(o=-o),t.x=i[12],t.y=i[13],t.z=i[14],tn.copy(this);const c=1/o,d=1/r,h=1/a;return tn.elements[0]*=c,tn.elements[1]*=c,tn.elements[2]*=c,tn.elements[4]*=d,tn.elements[5]*=d,tn.elements[6]*=d,tn.elements[8]*=h,tn.elements[9]*=h,tn.elements[10]*=h,e.setFromRotationMatrix(tn),n.x=o,n.y=r,n.z=a,this}makePerspective(t,e,n,i,o,r,a=_n){const l=this.elements,c=2*o/(e-t),d=2*o/(n-i),h=(e+t)/(e-t),u=(n+i)/(n-i);let p,g;if(a===_n)p=-(r+o)/(r-o),g=-2*r*o/(r-o);else if(a===Ro)p=-r/(r-o),g=-r*o/(r-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,o,r,a=_n){const l=this.elements,c=1/(e-t),d=1/(n-i),h=1/(r-o),u=(e+t)*c,p=(n+i)*d;let g,v;if(a===_n)g=(r+o)*h,v=-2*h;else if(a===Ro)g=o*h,v=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const vi=new N,tn=new le,Au=new N(0,0,0),Cu=new N(1,1,1),Rn=new N,zs=new N,Be=new N,Cl=new le,Rl=new ai;class cn{constructor(t=0,e=0,n=0,i=cn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,o=i[0],r=i[4],a=i[8],l=i[1],c=i[5],d=i[9],h=i[2],u=i[6],p=i[10];switch(e){case"XYZ":this._y=Math.asin(qt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-r,o)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-qt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,o),this._z=0);break;case"ZXY":this._x=Math.asin(qt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,o));break;case"ZYX":this._y=Math.asin(-qt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,o)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(qt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,o)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-qt(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,o)):(this._x=Math.atan2(-d,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Cl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Cl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Rl.setFromEuler(this),this.setFromQuaternion(Rl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}cn.DEFAULT_ORDER="XYZ";class Nd{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Ru=0;const Pl=new N,xi=new ai,vn=new le,Os=new N,Ji=new N,Pu=new N,Lu=new ai,Ll=new N(1,0,0),Il=new N(0,1,0),Dl=new N(0,0,1),kl={type:"added"},Iu={type:"removed"},yi={type:"childadded",child:null},rr={type:"childremoved",child:null};class fe extends ci{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ru++}),this.uuid=Gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=fe.DEFAULT_UP.clone();const t=new N,e=new cn,n=new ai,i=new N(1,1,1);function o(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(o),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new le},normalMatrix:{value:new Gt}}),this.matrix=new le,this.matrixWorld=new le,this.matrixAutoUpdate=fe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Nd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return xi.setFromAxisAngle(t,e),this.quaternion.multiply(xi),this}rotateOnWorldAxis(t,e){return xi.setFromAxisAngle(t,e),this.quaternion.premultiply(xi),this}rotateX(t){return this.rotateOnAxis(Ll,t)}rotateY(t){return this.rotateOnAxis(Il,t)}rotateZ(t){return this.rotateOnAxis(Dl,t)}translateOnAxis(t,e){return Pl.copy(t).applyQuaternion(this.quaternion),this.position.add(Pl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ll,t)}translateY(t){return this.translateOnAxis(Il,t)}translateZ(t){return this.translateOnAxis(Dl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(vn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Os.copy(t):Os.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Ji.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?vn.lookAt(Ji,Os,this.up):vn.lookAt(Os,Ji,this.up),this.quaternion.setFromRotationMatrix(vn),i&&(vn.extractRotation(i.matrixWorld),xi.setFromRotationMatrix(vn),this.quaternion.premultiply(xi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(kl),yi.child=t,this.dispatchEvent(yi),yi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Iu),rr.child=t,this.dispatchEvent(rr),rr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),vn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),vn.multiply(t.parent.matrixWorld)),t.applyMatrix4(vn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(kl),yi.child=t,this.dispatchEvent(yi),yi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let o=0,r=i.length;o<r;o++)i[o].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ji,t,Pu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ji,Lu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let o=0,r=i.length;o<r;o++)i[o].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function o(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=o(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){const h=l[c];o(t.shapes,h)}else o(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(o(t.materials,this.material[l]));i.material=a}else i.material=o(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];i.animations.push(o(t.animations,l))}}if(e){const a=r(t.geometries),l=r(t.materials),c=r(t.textures),d=r(t.images),h=r(t.shapes),u=r(t.skeletons),p=r(t.animations),g=r(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=i,n;function r(a){const l=[];for(const c in a){const d=a[c];delete d.metadata,l.push(d)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}fe.DEFAULT_UP=new N(0,1,0);fe.DEFAULT_MATRIX_AUTO_UPDATE=!0;fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const en=new N,xn=new N,ar=new N,yn=new N,bi=new N,_i=new N,Nl=new N,lr=new N,cr=new N,dr=new N,hr=new ae,ur=new ae,fr=new ae;class Ye{constructor(t=new N,e=new N,n=new N){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),en.subVectors(t,e),i.cross(en);const o=i.lengthSq();return o>0?i.multiplyScalar(1/Math.sqrt(o)):i.set(0,0,0)}static getBarycoord(t,e,n,i,o){en.subVectors(i,e),xn.subVectors(n,e),ar.subVectors(t,e);const r=en.dot(en),a=en.dot(xn),l=en.dot(ar),c=xn.dot(xn),d=xn.dot(ar),h=r*c-a*a;if(h===0)return o.set(0,0,0),null;const u=1/h,p=(c*l-a*d)*u,g=(r*d-a*l)*u;return o.set(1-p-g,g,p)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,yn)===null?!1:yn.x>=0&&yn.y>=0&&yn.x+yn.y<=1}static getInterpolation(t,e,n,i,o,r,a,l){return this.getBarycoord(t,e,n,i,yn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(o,yn.x),l.addScaledVector(r,yn.y),l.addScaledVector(a,yn.z),l)}static getInterpolatedAttribute(t,e,n,i,o,r){return hr.setScalar(0),ur.setScalar(0),fr.setScalar(0),hr.fromBufferAttribute(t,e),ur.fromBufferAttribute(t,n),fr.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(hr,o.x),r.addScaledVector(ur,o.y),r.addScaledVector(fr,o.z),r}static isFrontFacing(t,e,n,i){return en.subVectors(n,e),xn.subVectors(t,e),en.cross(xn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return en.subVectors(this.c,this.b),xn.subVectors(this.a,this.b),en.cross(xn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Ye.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Ye.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,o){return Ye.getInterpolation(t,this.a,this.b,this.c,e,n,i,o)}containsPoint(t){return Ye.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Ye.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,o=this.c;let r,a;bi.subVectors(i,n),_i.subVectors(o,n),lr.subVectors(t,n);const l=bi.dot(lr),c=_i.dot(lr);if(l<=0&&c<=0)return e.copy(n);cr.subVectors(t,i);const d=bi.dot(cr),h=_i.dot(cr);if(d>=0&&h<=d)return e.copy(i);const u=l*h-d*c;if(u<=0&&l>=0&&d<=0)return r=l/(l-d),e.copy(n).addScaledVector(bi,r);dr.subVectors(t,o);const p=bi.dot(dr),g=_i.dot(dr);if(g>=0&&p<=g)return e.copy(o);const v=p*c-l*g;if(v<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(_i,a);const m=d*g-p*h;if(m<=0&&h-d>=0&&p-g>=0)return Nl.subVectors(o,i),a=(h-d)/(h-d+(p-g)),e.copy(i).addScaledVector(Nl,a);const f=1/(m+v+u);return r=v*f,a=u*f,e.copy(n).addScaledVector(bi,r).addScaledVector(_i,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const zd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Pn={h:0,s:0,l:0},Us={h:0,s:0,l:0};function pr(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Wt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ce){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,te.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=te.workingColorSpace){return this.r=t,this.g=e,this.b=n,te.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=te.workingColorSpace){if(t=pu(t,1),e=qt(e,0,1),n=qt(n,0,1),e===0)this.r=this.g=this.b=n;else{const o=n<=.5?n*(1+e):n+e-n*e,r=2*n-o;this.r=pr(r,o,t+1/3),this.g=pr(r,o,t),this.b=pr(r,o,t-1/3)}return te.toWorkingColorSpace(this,i),this}setStyle(t,e=Ce){function n(o){o!==void 0&&parseFloat(o)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let o;const r=i[1],a=i[2];switch(r){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,e);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,e);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const o=i[1],r=o.length;if(r===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(o,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ce){const n=zd[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Sn(t.r),this.g=Sn(t.g),this.b=Sn(t.b),this}copyLinearToSRGB(t){return this.r=Ni(t.r),this.g=Ni(t.g),this.b=Ni(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ce){return te.fromWorkingColorSpace(Ae.copy(this),t),Math.round(qt(Ae.r*255,0,255))*65536+Math.round(qt(Ae.g*255,0,255))*256+Math.round(qt(Ae.b*255,0,255))}getHexString(t=Ce){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=te.workingColorSpace){te.fromWorkingColorSpace(Ae.copy(this),e);const n=Ae.r,i=Ae.g,o=Ae.b,r=Math.max(n,i,o),a=Math.min(n,i,o);let l,c;const d=(a+r)/2;if(a===r)l=0,c=0;else{const h=r-a;switch(c=d<=.5?h/(r+a):h/(2-r-a),r){case n:l=(i-o)/h+(i<o?6:0);break;case i:l=(o-n)/h+2;break;case o:l=(n-i)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=d,t}getRGB(t,e=te.workingColorSpace){return te.fromWorkingColorSpace(Ae.copy(this),e),t.r=Ae.r,t.g=Ae.g,t.b=Ae.b,t}getStyle(t=Ce){te.fromWorkingColorSpace(Ae.copy(this),t);const e=Ae.r,n=Ae.g,i=Ae.b;return t!==Ce?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Pn),this.setHSL(Pn.h+t,Pn.s+e,Pn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Pn),t.getHSL(Us);const n=Zo(Pn.h,Us.h,e),i=Zo(Pn.s,Us.s,e),o=Zo(Pn.l,Us.l,e);return this.setHSL(n,i,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,o=t.elements;return this.r=o[0]*e+o[3]*n+o[6]*i,this.g=o[1]*e+o[4]*n+o[7]*i,this.b=o[2]*e+o[5]*n+o[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ae=new Wt;Wt.NAMES=zd;let Du=0;class Xi extends ci{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Du++}),this.uuid=Gi(),this.name="",this.type="Material",this.blending=ki,this.side=Fn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Wr,this.blendDst=Xr,this.blendEquation=Qn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Wt(0,0,0),this.blendAlpha=0,this.depthFunc=Oi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=_l,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ui,this.stencilZFail=ui,this.stencilZPass=ui,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ki&&(n.blending=this.blending),this.side!==Fn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Wr&&(n.blendSrc=this.blendSrc),this.blendDst!==Xr&&(n.blendDst=this.blendDst),this.blendEquation!==Qn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Oi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==_l&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ui&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ui&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ui&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(o){const r=[];for(const a in o){const l=o[a];delete l.metadata,r.push(l)}return r}if(e){const o=i(t.textures),r=i(t.images);o.length>0&&(n.textures=o),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let o=0;o!==i;++o)n[o]=e[o].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Vn extends Xi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new cn,this.combine=yd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const xe=new N,Bs=new ft;let ku=0;class an{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ku++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Sl,this.updateRanges=[],this.gpuType=un,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,o=this.itemSize;i<o;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Bs.fromBufferAttribute(this,e),Bs.applyMatrix3(t),this.setXY(e,Bs.x,Bs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)xe.fromBufferAttribute(this,e),xe.applyMatrix3(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)xe.fromBufferAttribute(this,e),xe.applyMatrix4(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)xe.fromBufferAttribute(this,e),xe.applyNormalMatrix(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)xe.fromBufferAttribute(this,e),xe.transformDirection(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Ki(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ke(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ki(e,this.array)),e}setX(t,e){return this.normalized&&(e=ke(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ki(e,this.array)),e}setY(t,e){return this.normalized&&(e=ke(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ki(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ke(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ki(e,this.array)),e}setW(t,e){return this.normalized&&(e=ke(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ke(e,this.array),n=ke(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=ke(e,this.array),n=ke(n,this.array),i=ke(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,o){return t*=this.itemSize,this.normalized&&(e=ke(e,this.array),n=ke(n,this.array),i=ke(i,this.array),o=ke(o,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Sl&&(t.usage=this.usage),t}}class Od extends an{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Ud extends an{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ce extends an{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Nu=0;const je=new le,mr=new fe,Si=new N,Fe=new di,Qi=new di,Me=new N;class Pe extends ci{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Nu++}),this.uuid=Gi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Dd(t)?Ud:Od)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const o=new Gt().getNormalMatrix(t);n.applyNormalMatrix(o),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return je.makeRotationFromQuaternion(t),this.applyMatrix4(je),this}rotateX(t){return je.makeRotationX(t),this.applyMatrix4(je),this}rotateY(t){return je.makeRotationY(t),this.applyMatrix4(je),this}rotateZ(t){return je.makeRotationZ(t),this.applyMatrix4(je),this}translate(t,e,n){return je.makeTranslation(t,e,n),this.applyMatrix4(je),this}scale(t,e,n){return je.makeScale(t,e,n),this.applyMatrix4(je),this}lookAt(t){return mr.lookAt(t),mr.updateMatrix(),this.applyMatrix4(mr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Si).negate(),this.translate(Si.x,Si.y,Si.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,o=t.length;i<o;i++){const r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new ce(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const o=t[i];e.setXYZ(i,o.x,o.y,o.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new di);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const o=e[n];Fe.setFromBufferAttribute(o),this.morphTargetsRelative?(Me.addVectors(this.boundingBox.min,Fe.min),this.boundingBox.expandByPoint(Me),Me.addVectors(this.boundingBox.max,Fe.max),this.boundingBox.expandByPoint(Me)):(this.boundingBox.expandByPoint(Fe.min),this.boundingBox.expandByPoint(Fe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Wi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){const n=this.boundingSphere.center;if(Fe.setFromBufferAttribute(t),e)for(let o=0,r=e.length;o<r;o++){const a=e[o];Qi.setFromBufferAttribute(a),this.morphTargetsRelative?(Me.addVectors(Fe.min,Qi.min),Fe.expandByPoint(Me),Me.addVectors(Fe.max,Qi.max),Fe.expandByPoint(Me)):(Fe.expandByPoint(Qi.min),Fe.expandByPoint(Qi.max))}Fe.getCenter(n);let i=0;for(let o=0,r=t.count;o<r;o++)Me.fromBufferAttribute(t,o),i=Math.max(i,n.distanceToSquared(Me));if(e)for(let o=0,r=e.length;o<r;o++){const a=e[o],l=this.morphTargetsRelative;for(let c=0,d=a.count;c<d;c++)Me.fromBufferAttribute(a,c),l&&(Si.fromBufferAttribute(t,c),Me.add(Si)),i=Math.max(i,n.distanceToSquared(Me))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,o=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new an(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),a=[],l=[];for(let R=0;R<n.count;R++)a[R]=new N,l[R]=new N;const c=new N,d=new N,h=new N,u=new ft,p=new ft,g=new ft,v=new N,m=new N;function f(R,S,_){c.fromBufferAttribute(n,R),d.fromBufferAttribute(n,S),h.fromBufferAttribute(n,_),u.fromBufferAttribute(o,R),p.fromBufferAttribute(o,S),g.fromBufferAttribute(o,_),d.sub(c),h.sub(c),p.sub(u),g.sub(u);const C=1/(p.x*g.y-g.x*p.y);isFinite(C)&&(v.copy(d).multiplyScalar(g.y).addScaledVector(h,-p.y).multiplyScalar(C),m.copy(h).multiplyScalar(p.x).addScaledVector(d,-g.x).multiplyScalar(C),a[R].add(v),a[S].add(v),a[_].add(v),l[R].add(m),l[S].add(m),l[_].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let R=0,S=y.length;R<S;++R){const _=y[R],C=_.start,I=_.count;for(let D=C,z=C+I;D<z;D+=3)f(t.getX(D+0),t.getX(D+1),t.getX(D+2))}const b=new N,x=new N,w=new N,M=new N;function T(R){w.fromBufferAttribute(i,R),M.copy(w);const S=a[R];b.copy(S),b.sub(w.multiplyScalar(w.dot(S))).normalize(),x.crossVectors(M,S);const C=x.dot(l[R])<0?-1:1;r.setXYZW(R,b.x,b.y,b.z,C)}for(let R=0,S=y.length;R<S;++R){const _=y[R],C=_.start,I=_.count;for(let D=C,z=C+I;D<z;D+=3)T(t.getX(D+0)),T(t.getX(D+1)),T(t.getX(D+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new an(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);const i=new N,o=new N,r=new N,a=new N,l=new N,c=new N,d=new N,h=new N;if(t)for(let u=0,p=t.count;u<p;u+=3){const g=t.getX(u+0),v=t.getX(u+1),m=t.getX(u+2);i.fromBufferAttribute(e,g),o.fromBufferAttribute(e,v),r.fromBufferAttribute(e,m),d.subVectors(r,o),h.subVectors(i,o),d.cross(h),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),a.add(d),l.add(d),c.add(d),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,p=e.count;u<p;u+=3)i.fromBufferAttribute(e,u+0),o.fromBufferAttribute(e,u+1),r.fromBufferAttribute(e,u+2),d.subVectors(r,o),h.subVectors(i,o),d.cross(h),n.setXYZ(u+0,d.x,d.y,d.z),n.setXYZ(u+1,d.x,d.y,d.z),n.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Me.fromBufferAttribute(t,e),Me.normalize(),t.setXYZ(e,Me.x,Me.y,Me.z)}toNonIndexed(){function t(a,l){const c=a.array,d=a.itemSize,h=a.normalized,u=new c.constructor(l.length*d);let p=0,g=0;for(let v=0,m=l.length;v<m;v++){a.isInterleavedBufferAttribute?p=l[v]*a.data.stride+a.offset:p=l[v]*d;for(let f=0;f<d;f++)u[g++]=c[p++]}return new an(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Pe,n=this.index.array,i=this.attributes;for(const a in i){const l=i[a],c=t(l,n);e.setAttribute(a,c)}const o=this.morphAttributes;for(const a in o){const l=[],c=o[a];for(let d=0,h=c.length;d<h;d++){const u=c[d],p=t(u,n);l.push(p)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let a=0,l=r.length;a<l;a++){const c=r[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let o=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],d=[];for(let h=0,u=c.length;h<u;h++){const p=c[h];d.push(p.toJSON(t.data))}d.length>0&&(i[l]=d,o=!0)}o&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const i=t.attributes;for(const c in i){const d=i[c];this.setAttribute(c,d.clone(e))}const o=t.morphAttributes;for(const c in o){const d=[],h=o[c];for(let u=0,p=h.length;u<p;u++)d.push(h[u].clone(e));this.morphAttributes[c]=d}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let c=0,d=r.length;c<d;c++){const h=r[c];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const zl=new le,qn=new ja,Fs=new Wi,Ol=new N,Vs=new N,Hs=new N,Gs=new N,gr=new N,Ws=new N,Ul=new N,Xs=new N;class lt extends fe{constructor(t=new Pe,e=new Vn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=i.length;o<r;o++){const a=i[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,o=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const a=this.morphTargetInfluences;if(o&&a){Ws.set(0,0,0);for(let l=0,c=o.length;l<c;l++){const d=a[l],h=o[l];d!==0&&(gr.fromBufferAttribute(h,t),r?Ws.addScaledVector(gr,d):Ws.addScaledVector(gr.sub(e),d))}e.add(Ws)}return e}raycast(t,e){const n=this.geometry,i=this.material,o=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Fs.copy(n.boundingSphere),Fs.applyMatrix4(o),qn.copy(t.ray).recast(t.near),!(Fs.containsPoint(qn.origin)===!1&&(qn.intersectSphere(Fs,Ol)===null||qn.origin.distanceToSquared(Ol)>(t.far-t.near)**2))&&(zl.copy(o).invert(),qn.copy(t.ray).applyMatrix4(zl),!(n.boundingBox!==null&&qn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,qn)))}_computeIntersections(t,e,n){let i;const o=this.geometry,r=this.material,a=o.index,l=o.attributes.position,c=o.attributes.uv,d=o.attributes.uv1,h=o.attributes.normal,u=o.groups,p=o.drawRange;if(a!==null)if(Array.isArray(r))for(let g=0,v=u.length;g<v;g++){const m=u[g],f=r[m.materialIndex],y=Math.max(m.start,p.start),b=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let x=y,w=b;x<w;x+=3){const M=a.getX(x),T=a.getX(x+1),R=a.getX(x+2);i=$s(this,f,t,n,c,d,h,M,T,R),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,p.start),v=Math.min(a.count,p.start+p.count);for(let m=g,f=v;m<f;m+=3){const y=a.getX(m),b=a.getX(m+1),x=a.getX(m+2);i=$s(this,r,t,n,c,d,h,y,b,x),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(r))for(let g=0,v=u.length;g<v;g++){const m=u[g],f=r[m.materialIndex],y=Math.max(m.start,p.start),b=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let x=y,w=b;x<w;x+=3){const M=x,T=x+1,R=x+2;i=$s(this,f,t,n,c,d,h,M,T,R),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let m=g,f=v;m<f;m+=3){const y=m,b=m+1,x=m+2;i=$s(this,r,t,n,c,d,h,y,b,x),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}}function zu(s,t,e,n,i,o,r,a){let l;if(t.side===Oe?l=n.intersectTriangle(r,o,i,!0,a):l=n.intersectTriangle(i,o,r,t.side===Fn,a),l===null)return null;Xs.copy(a),Xs.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(Xs);return c<e.near||c>e.far?null:{distance:c,point:Xs.clone(),object:s}}function $s(s,t,e,n,i,o,r,a,l,c){s.getVertexPosition(a,Vs),s.getVertexPosition(l,Hs),s.getVertexPosition(c,Gs);const d=zu(s,t,e,n,Vs,Hs,Gs,Ul);if(d){const h=new N;Ye.getBarycoord(Ul,Vs,Hs,Gs,h),i&&(d.uv=Ye.getInterpolatedAttribute(i,a,l,c,h,new ft)),o&&(d.uv1=Ye.getInterpolatedAttribute(o,a,l,c,h,new ft)),r&&(d.normal=Ye.getInterpolatedAttribute(r,a,l,c,h,new N),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));const u={a,b:l,c,normal:new N,materialIndex:0};Ye.getNormal(Vs,Hs,Gs,u.normal),d.face=u,d.barycoord=h}return d}class St extends Pe{constructor(t=1,e=1,n=1,i=1,o=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:o,depthSegments:r};const a=this;i=Math.floor(i),o=Math.floor(o),r=Math.floor(r);const l=[],c=[],d=[],h=[];let u=0,p=0;g("z","y","x",-1,-1,n,e,t,r,o,0),g("z","y","x",1,-1,n,e,-t,r,o,1),g("x","z","y",1,1,t,n,e,i,r,2),g("x","z","y",1,-1,t,n,-e,i,r,3),g("x","y","z",1,-1,t,e,n,i,o,4),g("x","y","z",-1,-1,t,e,-n,i,o,5),this.setIndex(l),this.setAttribute("position",new ce(c,3)),this.setAttribute("normal",new ce(d,3)),this.setAttribute("uv",new ce(h,2));function g(v,m,f,y,b,x,w,M,T,R,S){const _=x/T,C=w/R,I=x/2,D=w/2,z=M/2,V=T+1,G=R+1;let W=0,O=0;const j=new N;for(let K=0;K<G;K++){const Q=K*C-D;for(let ct=0;ct<V;ct++){const Lt=ct*_-I;j[v]=Lt*y,j[m]=Q*b,j[f]=z,c.push(j.x,j.y,j.z),j[v]=0,j[m]=0,j[f]=M>0?1:-1,d.push(j.x,j.y,j.z),h.push(ct/T),h.push(1-K/R),W+=1}}for(let K=0;K<R;K++)for(let Q=0;Q<T;Q++){const ct=u+Q+V*K,Lt=u+Q+V*(K+1),X=u+(Q+1)+V*(K+1),st=u+(Q+1)+V*K;l.push(ct,Lt,st),l.push(Lt,X,st),O+=6}a.addGroup(p,O,S),p+=O,u+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new St(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Vi(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Ie(s){const t={};for(let e=0;e<s.length;e++){const n=Vi(s[e]);for(const i in n)t[i]=n[i]}return t}function Ou(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Bd(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:te.workingColorSpace}const Uu={clone:Vi,merge:Ie};var Bu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Fu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Hn extends Xi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Bu,this.fragmentShader=Fu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Vi(t.uniforms),this.uniformsGroups=Ou(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const r=this.uniforms[i].value;r&&r.isTexture?e.uniforms[i]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[i]={type:"m4",value:r.toArray()}:e.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Fd extends fe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new le,this.projectionMatrix=new le,this.projectionMatrixInverse=new le,this.coordinateSystem=_n}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Ln=new N,Bl=new ft,Fl=new ft;class ze extends Fd{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Po*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(hs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Po*2*Math.atan(Math.tan(hs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ln.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ln.x,Ln.y).multiplyScalar(-t/Ln.z),Ln.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ln.x,Ln.y).multiplyScalar(-t/Ln.z)}getViewSize(t,e){return this.getViewBounds(t,Bl,Fl),e.subVectors(Fl,Bl)}setViewOffset(t,e,n,i,o,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(hs*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,o=-.5*i;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;o+=r.offsetX*i/l,e-=r.offsetY*n/c,i*=r.width/l,n*=r.height/c}const a=this.filmOffset;a!==0&&(o+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Mi=-90,wi=1;class Vu extends fe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new ze(Mi,wi,t,e);i.layers=this.layers,this.add(i);const o=new ze(Mi,wi,t,e);o.layers=this.layers,this.add(o);const r=new ze(Mi,wi,t,e);r.layers=this.layers,this.add(r);const a=new ze(Mi,wi,t,e);a.layers=this.layers,this.add(a);const l=new ze(Mi,wi,t,e);l.layers=this.layers,this.add(l);const c=new ze(Mi,wi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,o,r,a,l]=e;for(const c of e)this.remove(c);if(t===_n)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ro)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[o,r,a,l,c,d]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,o),t.setRenderTarget(n,1,i),t.render(e,r),t.setRenderTarget(n,2,i),t.render(e,a),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,d),t.setRenderTarget(h,u,p),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Vd extends Re{constructor(t=[],e=Ui,n,i,o,r,a,l,c,d){super(t,e,n,i,o,r,a,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Hu extends ri{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Vd(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:hn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new St(5,5,5),o=new Hn({name:"CubemapFromEquirect",uniforms:Vi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Oe,blending:zn});o.uniforms.tEquirect.value=e;const r=new lt(i,o),a=e.minFilter;return e.minFilter===ni&&(e.minFilter=hn),new Vu(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){const o=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,i);t.setRenderTarget(o)}}class Zt extends fe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Gu={type:"move"};class vr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Zt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Zt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Zt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,o=null,r=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){r=!0;for(const v of t.hand.values()){const m=e.getJointPose(v,n),f=this._getHandJoint(c,v);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}const d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=d.position.distanceTo(h.position),p=.02,g=.005;c.inputState.pinching&&u>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(o=e.getPose(t.gripSpace,n),o!==null&&(l.matrix.fromArray(o.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,o.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(o.linearVelocity)):l.hasLinearVelocity=!1,o.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(o.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&o!==null&&(i=o),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Gu)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=o!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Zt;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Io{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Wt(t),this.near=e,this.far=n}clone(){return new Io(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Wu extends fe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new cn,this.environmentIntensity=1,this.environmentRotation=new cn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Xu extends Re{constructor(t=null,e=1,n=1,i,o,r,a,l,c=Xe,d=Xe,h,u){super(null,r,a,l,c,d,i,o,h,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Vl extends an{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ei=new le,Hl=new le,qs=[],Gl=new di,$u=new le,ts=new lt,es=new Wi;class Un extends lt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Vl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,$u)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new di),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ei),Gl.copy(t.boundingBox).applyMatrix4(Ei),this.boundingBox.union(Gl)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Wi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ei),es.copy(t.boundingSphere).applyMatrix4(Ei),this.boundingSphere.union(es)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,o=n.length+1,r=t*o+1;for(let a=0;a<n.length;a++)n[a]=i[r+a]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(ts.geometry=this.geometry,ts.material=this.material,ts.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),es.copy(this.boundingSphere),es.applyMatrix4(n),t.ray.intersectsSphere(es)!==!1))for(let o=0;o<i;o++){this.getMatrixAt(o,Ei),Hl.multiplyMatrices(n,Ei),ts.matrixWorld=Hl,ts.raycast(t,qs);for(let r=0,a=qs.length;r<a;r++){const l=qs[r];l.instanceId=o,l.object=this,e.push(l)}qs.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Vl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Xu(new Float32Array(i*this.count),i,this.count,Ga,un));const o=this.morphTexture.source.data.data;let r=0;for(let c=0;c<n.length;c++)r+=n[c];const a=this.geometry.morphTargetsRelative?1:1-r,l=i*t;o[l]=a,o.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const xr=new N,qu=new N,ju=new Gt;class Dn{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=xr.subVectors(n,e).cross(qu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(xr),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/i;return o<0||o>1?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||ju.getNormalMatrix(t),i=this.coplanarPoint(xr).applyMatrix4(t),o=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const jn=new Wi,js=new N;class Ka{constructor(t=new Dn,e=new Dn,n=new Dn,i=new Dn,o=new Dn,r=new Dn){this.planes=[t,e,n,i,o,r]}set(t,e,n,i,o,r){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(o),a[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=_n){const n=this.planes,i=t.elements,o=i[0],r=i[1],a=i[2],l=i[3],c=i[4],d=i[5],h=i[6],u=i[7],p=i[8],g=i[9],v=i[10],m=i[11],f=i[12],y=i[13],b=i[14],x=i[15];if(n[0].setComponents(l-o,u-c,m-p,x-f).normalize(),n[1].setComponents(l+o,u+c,m+p,x+f).normalize(),n[2].setComponents(l+r,u+d,m+g,x+y).normalize(),n[3].setComponents(l-r,u-d,m-g,x-y).normalize(),n[4].setComponents(l-a,u-h,m-v,x-b).normalize(),e===_n)n[5].setComponents(l+a,u+h,m+v,x+b).normalize();else if(e===Ro)n[5].setComponents(a,h,v,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),jn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),jn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(jn)}intersectsSprite(t){return jn.center.set(0,0,0),jn.radius=.7071067811865476,jn.applyMatrix4(t.matrixWorld),this.intersectsSphere(jn)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let o=0;o<6;o++)if(e[o].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(js.x=i.normal.x>0?t.max.x:t.min.x,js.y=i.normal.y>0?t.max.y:t.min.y,js.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(js)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Hd extends Xi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Wt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Do=new N,ko=new N,Wl=new le,ns=new ja,Ks=new Wi,yr=new N,Xl=new N;class Ku extends fe{constructor(t=new Pe,e=new Hd){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let i=1,o=e.count;i<o;i++)Do.fromBufferAttribute(e,i-1),ko.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=Do.distanceTo(ko);t.setAttribute("lineDistance",new ce(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,o=t.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ks.copy(n.boundingSphere),Ks.applyMatrix4(i),Ks.radius+=o,t.ray.intersectsSphere(Ks)===!1)return;Wl.copy(i).invert(),ns.copy(t.ray).applyMatrix4(Wl);const a=o/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,d=n.index,u=n.attributes.position;if(d!==null){const p=Math.max(0,r.start),g=Math.min(d.count,r.start+r.count);for(let v=p,m=g-1;v<m;v+=c){const f=d.getX(v),y=d.getX(v+1),b=Ys(this,t,ns,l,f,y,v);b&&e.push(b)}if(this.isLineLoop){const v=d.getX(g-1),m=d.getX(p),f=Ys(this,t,ns,l,v,m,g-1);f&&e.push(f)}}else{const p=Math.max(0,r.start),g=Math.min(u.count,r.start+r.count);for(let v=p,m=g-1;v<m;v+=c){const f=Ys(this,t,ns,l,v,v+1,v);f&&e.push(f)}if(this.isLineLoop){const v=Ys(this,t,ns,l,g-1,p,g-1);v&&e.push(v)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=i.length;o<r;o++){const a=i[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}}function Ys(s,t,e,n,i,o,r){const a=s.geometry.attributes.position;if(Do.fromBufferAttribute(a,i),ko.fromBufferAttribute(a,o),e.distanceSqToSegment(Do,ko,yr,Xl)>n)return;yr.applyMatrix4(s.matrixWorld);const c=t.ray.origin.distanceTo(yr);if(!(c<t.near||c>t.far))return{distance:c,point:Xl.clone().applyMatrix4(s.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:s}}const $l=new N,ql=new N;class Gd extends Ku{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let i=0,o=e.count;i<o;i+=2)$l.fromBufferAttribute(e,i),ql.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+$l.distanceTo(ql);t.setAttribute("lineDistance",new ce(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class No extends Re{constructor(t,e,n,i,o,r,a,l,c){super(t,e,n,i,o,r,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Wd extends Re{constructor(t,e,n=oi,i,o,r,a=Xe,l=Xe,c,d=bs){if(d!==bs&&d!==_s)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super(null,i,o,r,a,l,d,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new qa(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class fn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),o=0;e.push(0);for(let r=1;r<=t;r++)n=this.getPoint(r/t),o+=n.distanceTo(i),e.push(o),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const o=n.length;let r;e?r=e:r=t*n[o-1];let a=0,l=o-1,c;for(;a<=l;)if(i=Math.floor(a+(l-a)/2),c=n[i]-r,c<0)a=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===r)return i/(o-1);const d=n[i],u=n[i+1]-d,p=(r-d)/u;return(i+p)/(o-1)}getTangent(t,e){let i=t-1e-4,o=t+1e-4;i<0&&(i=0),o>1&&(o=1);const r=this.getPoint(i),a=this.getPoint(o),l=e||(r.isVector2?new ft:new N);return l.copy(a).sub(r).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new N,i=[],o=[],r=[],a=new N,l=new le;for(let p=0;p<=t;p++){const g=p/t;i[p]=this.getTangentAt(g,new N)}o[0]=new N,r[0]=new N;let c=Number.MAX_VALUE;const d=Math.abs(i[0].x),h=Math.abs(i[0].y),u=Math.abs(i[0].z);d<=c&&(c=d,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),u<=c&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),o[0].crossVectors(i[0],a),r[0].crossVectors(i[0],o[0]);for(let p=1;p<=t;p++){if(o[p]=o[p-1].clone(),r[p]=r[p-1].clone(),a.crossVectors(i[p-1],i[p]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(qt(i[p-1].dot(i[p]),-1,1));o[p].applyMatrix4(l.makeRotationAxis(a,g))}r[p].crossVectors(i[p],o[p])}if(e===!0){let p=Math.acos(qt(o[0].dot(o[t]),-1,1));p/=t,i[0].dot(a.crossVectors(o[0],o[t]))>0&&(p=-p);for(let g=1;g<=t;g++)o[g].applyMatrix4(l.makeRotationAxis(i[g],p*g)),r[g].crossVectors(i[g],o[g])}return{tangents:i,normals:o,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Ya extends fn{constructor(t=0,e=0,n=1,i=1,o=0,r=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=o,this.aEndAngle=r,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new ft){const n=e,i=Math.PI*2;let o=this.aEndAngle-this.aStartAngle;const r=Math.abs(o)<Number.EPSILON;for(;o<0;)o+=i;for(;o>i;)o-=i;o<Number.EPSILON&&(r?o=0:o=i),this.aClockwise===!0&&!r&&(o===i?o=-i:o=o-i);const a=this.aStartAngle+t*o;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=l-this.aX,p=c-this.aY;l=u*d-p*h+this.aX,c=u*h+p*d+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Yu extends Ya{constructor(t,e,n,i,o,r){super(t,e,n,n,i,o,r),this.isArcCurve=!0,this.type="ArcCurve"}}function Za(){let s=0,t=0,e=0,n=0;function i(o,r,a,l){s=o,t=a,e=-3*o+3*r-2*a-l,n=2*o-2*r+a+l}return{initCatmullRom:function(o,r,a,l,c){i(r,a,c*(a-o),c*(l-r))},initNonuniformCatmullRom:function(o,r,a,l,c,d,h){let u=(r-o)/c-(a-o)/(c+d)+(a-r)/d,p=(a-r)/d-(l-r)/(d+h)+(l-a)/h;u*=d,p*=d,i(r,a,u,p)},calc:function(o){const r=o*o,a=r*o;return s+t*o+e*r+n*a}}}const Zs=new N,br=new Za,_r=new Za,Sr=new Za;class Zu extends fn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new N){const n=e,i=this.points,o=i.length,r=(o-(this.closed?0:1))*t;let a=Math.floor(r),l=r-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/o)+1)*o:l===0&&a===o-1&&(a=o-2,l=1);let c,d;this.closed||a>0?c=i[(a-1)%o]:(Zs.subVectors(i[0],i[1]).add(i[0]),c=Zs);const h=i[a%o],u=i[(a+1)%o];if(this.closed||a+2<o?d=i[(a+2)%o]:(Zs.subVectors(i[o-1],i[o-2]).add(i[o-1]),d=Zs),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(h),p),v=Math.pow(h.distanceToSquared(u),p),m=Math.pow(u.distanceToSquared(d),p);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),br.initNonuniformCatmullRom(c.x,h.x,u.x,d.x,g,v,m),_r.initNonuniformCatmullRom(c.y,h.y,u.y,d.y,g,v,m),Sr.initNonuniformCatmullRom(c.z,h.z,u.z,d.z,g,v,m)}else this.curveType==="catmullrom"&&(br.initCatmullRom(c.x,h.x,u.x,d.x,this.tension),_r.initCatmullRom(c.y,h.y,u.y,d.y,this.tension),Sr.initCatmullRom(c.z,h.z,u.z,d.z,this.tension));return n.set(br.calc(l),_r.calc(l),Sr.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new N().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function jl(s,t,e,n,i){const o=(n-t)*.5,r=(i-e)*.5,a=s*s,l=s*a;return(2*e-2*n+o+r)*l+(-3*e+3*n-2*o-r)*a+o*s+e}function Ju(s,t){const e=1-s;return e*e*t}function Qu(s,t){return 2*(1-s)*s*t}function tf(s,t){return s*s*t}function us(s,t,e,n){return Ju(s,t)+Qu(s,e)+tf(s,n)}function ef(s,t){const e=1-s;return e*e*e*t}function nf(s,t){const e=1-s;return 3*e*e*s*t}function sf(s,t){return 3*(1-s)*s*s*t}function of(s,t){return s*s*s*t}function fs(s,t,e,n,i){return ef(s,t)+nf(s,e)+sf(s,n)+of(s,i)}class Xd extends fn{constructor(t=new ft,e=new ft,n=new ft,i=new ft){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new ft){const n=e,i=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(fs(t,i.x,o.x,r.x,a.x),fs(t,i.y,o.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class rf extends fn{constructor(t=new N,e=new N,n=new N,i=new N){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new N){const n=e,i=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(fs(t,i.x,o.x,r.x,a.x),fs(t,i.y,o.y,r.y,a.y),fs(t,i.z,o.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class $d extends fn{constructor(t=new ft,e=new ft){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ft){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ft){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class af extends fn{constructor(t=new N,e=new N){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new N){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new N){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class qd extends fn{constructor(t=new ft,e=new ft,n=new ft){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ft){const n=e,i=this.v0,o=this.v1,r=this.v2;return n.set(us(t,i.x,o.x,r.x),us(t,i.y,o.y,r.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class lf extends fn{constructor(t=new N,e=new N,n=new N){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new N){const n=e,i=this.v0,o=this.v1,r=this.v2;return n.set(us(t,i.x,o.x,r.x),us(t,i.y,o.y,r.y),us(t,i.z,o.z,r.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class jd extends fn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ft){const n=e,i=this.points,o=(i.length-1)*t,r=Math.floor(o),a=o-r,l=i[r===0?r:r-1],c=i[r],d=i[r>i.length-2?i.length-1:r+1],h=i[r>i.length-3?i.length-1:r+2];return n.set(jl(a,l.x,c.x,d.x,h.x),jl(a,l.y,c.y,d.y,h.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new ft().fromArray(i))}return this}}var Ra=Object.freeze({__proto__:null,ArcCurve:Yu,CatmullRomCurve3:Zu,CubicBezierCurve:Xd,CubicBezierCurve3:rf,EllipseCurve:Ya,LineCurve:$d,LineCurve3:af,QuadraticBezierCurve:qd,QuadraticBezierCurve3:lf,SplineCurve:jd});class cf extends fn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ra[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let o=0;for(;o<i.length;){if(i[o]>=n){const r=i[o]-n,a=this.curves[o],l=a.getLength(),c=l===0?0:1-r/l;return a.getPointAt(c,e)}o++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,o=this.curves;i<o.length;i++){const r=o[i],a=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,l=r.getPoints(a);for(let c=0;c<l.length;c++){const d=l[c];n&&n.equals(d)||(e.push(d),n=d)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new Ra[i.type]().fromJSON(i))}return this}}class Kl extends cf{constructor(t){super(),this.type="Path",this.currentPoint=new ft,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new $d(this.currentPoint.clone(),new ft(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const o=new qd(this.currentPoint.clone(),new ft(t,e),new ft(n,i));return this.curves.push(o),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,o,r){const a=new Xd(this.currentPoint.clone(),new ft(t,e),new ft(n,i),new ft(o,r));return this.curves.push(a),this.currentPoint.set(o,r),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new jd(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,o,r){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,i,o,r),this}absarc(t,e,n,i,o,r){return this.absellipse(t,e,n,n,i,o,r),this}ellipse(t,e,n,i,o,r,a,l){const c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(t+c,e+d,n,i,o,r,a,l),this}absellipse(t,e,n,i,o,r,a,l){const c=new Ya(t,e,n,i,o,r,a,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Ss extends Pe{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const o=[],r=[],a=[],l=[],c=new N,d=new ft;r.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let h=0,u=3;h<=e;h++,u+=3){const p=n+h/e*i;c.x=t*Math.cos(p),c.y=t*Math.sin(p),r.push(c.x,c.y,c.z),a.push(0,0,1),d.x=(r[u]/t+1)/2,d.y=(r[u+1]/t+1)/2,l.push(d.x,d.y)}for(let h=1;h<=e;h++)o.push(h,h+1,0);this.setIndex(o),this.setAttribute("position",new ce(r,3)),this.setAttribute("normal",new ce(a,3)),this.setAttribute("uv",new ce(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ss(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class En extends Pe{constructor(t=1,e=1,n=1,i=32,o=1,r=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:o,openEnded:r,thetaStart:a,thetaLength:l};const c=this;i=Math.floor(i),o=Math.floor(o);const d=[],h=[],u=[],p=[];let g=0;const v=[],m=n/2;let f=0;y(),r===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(d),this.setAttribute("position",new ce(h,3)),this.setAttribute("normal",new ce(u,3)),this.setAttribute("uv",new ce(p,2));function y(){const x=new N,w=new N;let M=0;const T=(e-t)/n;for(let R=0;R<=o;R++){const S=[],_=R/o,C=_*(e-t)+t;for(let I=0;I<=i;I++){const D=I/i,z=D*l+a,V=Math.sin(z),G=Math.cos(z);w.x=C*V,w.y=-_*n+m,w.z=C*G,h.push(w.x,w.y,w.z),x.set(V,T,G).normalize(),u.push(x.x,x.y,x.z),p.push(D,1-_),S.push(g++)}v.push(S)}for(let R=0;R<i;R++)for(let S=0;S<o;S++){const _=v[S][R],C=v[S+1][R],I=v[S+1][R+1],D=v[S][R+1];(t>0||S!==0)&&(d.push(_,C,D),M+=3),(e>0||S!==o-1)&&(d.push(C,I,D),M+=3)}c.addGroup(f,M,0),f+=M}function b(x){const w=g,M=new ft,T=new N;let R=0;const S=x===!0?t:e,_=x===!0?1:-1;for(let I=1;I<=i;I++)h.push(0,m*_,0),u.push(0,_,0),p.push(.5,.5),g++;const C=g;for(let I=0;I<=i;I++){const z=I/i*l+a,V=Math.cos(z),G=Math.sin(z);T.x=S*G,T.y=m*_,T.z=S*V,h.push(T.x,T.y,T.z),u.push(0,_,0),M.x=V*.5+.5,M.y=G*.5*_+.5,p.push(M.x,M.y),g++}for(let I=0;I<i;I++){const D=w+I,z=C+I;x===!0?d.push(z,z+1,D):d.push(z+1,z,D),R+=3}c.addGroup(f,R,x===!0?1:2),f+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new En(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ja extends En{constructor(t=1,e=1,n=32,i=1,o=!1,r=0,a=Math.PI*2){super(0,t,e,n,i,o,r,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:o,thetaStart:r,thetaLength:a}}static fromJSON(t){return new Ja(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}const Js=new N,Qs=new N,Mr=new N,to=new Ye;class df extends Pe{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const i=Math.pow(10,4),o=Math.cos(hs*e),r=t.getIndex(),a=t.getAttribute("position"),l=r?r.count:a.count,c=[0,0,0],d=["a","b","c"],h=new Array(3),u={},p=[];for(let g=0;g<l;g+=3){r?(c[0]=r.getX(g),c[1]=r.getX(g+1),c[2]=r.getX(g+2)):(c[0]=g,c[1]=g+1,c[2]=g+2);const{a:v,b:m,c:f}=to;if(v.fromBufferAttribute(a,c[0]),m.fromBufferAttribute(a,c[1]),f.fromBufferAttribute(a,c[2]),to.getNormal(Mr),h[0]=`${Math.round(v.x*i)},${Math.round(v.y*i)},${Math.round(v.z*i)}`,h[1]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,h[2]=`${Math.round(f.x*i)},${Math.round(f.y*i)},${Math.round(f.z*i)}`,!(h[0]===h[1]||h[1]===h[2]||h[2]===h[0]))for(let y=0;y<3;y++){const b=(y+1)%3,x=h[y],w=h[b],M=to[d[y]],T=to[d[b]],R=`${x}_${w}`,S=`${w}_${x}`;S in u&&u[S]?(Mr.dot(u[S].normal)<=o&&(p.push(M.x,M.y,M.z),p.push(T.x,T.y,T.z)),u[S]=null):R in u||(u[R]={index0:c[y],index1:c[b],normal:Mr.clone()})}}for(const g in u)if(u[g]){const{index0:v,index1:m}=u[g];Js.fromBufferAttribute(a,v),Qs.fromBufferAttribute(a,m),p.push(Js.x,Js.y,Js.z),p.push(Qs.x,Qs.y,Qs.z)}this.setAttribute("position",new ce(p,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class Kd extends Kl{constructor(t){super(t),this.uuid=Gi(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new Kl().fromJSON(i))}return this}}function hf(s,t,e=2){const n=t&&t.length,i=n?t[0]*e:s.length;let o=Yd(s,0,i,e,!0);const r=[];if(!o||o.next===o.prev)return r;let a,l,c;if(n&&(o=gf(s,t,o,e)),s.length>80*e){a=1/0,l=1/0;let d=-1/0,h=-1/0;for(let u=e;u<i;u+=e){const p=s[u],g=s[u+1];p<a&&(a=p),g<l&&(l=g),p>d&&(d=p),g>h&&(h=g)}c=Math.max(d-a,h-l),c=c!==0?32767/c:0}return Ms(o,r,e,a,l,c,0),r}function Yd(s,t,e,n,i){let o;if(i===Af(s,t,e,n)>0)for(let r=t;r<e;r+=n)o=Yl(r/n|0,s[r],s[r+1],o);else for(let r=e-n;r>=t;r-=n)o=Yl(r/n|0,s[r],s[r+1],o);return o&&Hi(o,o.next)&&(Es(o),o=o.next),o}function li(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(Hi(e,e.next)||pe(e.prev,e,e.next)===0)){if(Es(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Ms(s,t,e,n,i,o,r){if(!s)return;!r&&o&&_f(s,n,i,o);let a=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(o?ff(s,n,i,o):uf(s)){t.push(l.i,s.i,c.i),Es(s),s=c.next,a=c.next;continue}if(s=c,s===a){r?r===1?(s=pf(li(s),t),Ms(s,t,e,n,i,o,2)):r===2&&mf(s,t,e,n,i,o):Ms(li(s),t,e,n,i,o,1);break}}}function uf(s){const t=s.prev,e=s,n=s.next;if(pe(t,e,n)>=0)return!1;const i=t.x,o=e.x,r=n.x,a=t.y,l=e.y,c=n.y,d=Math.min(i,o,r),h=Math.min(a,l,c),u=Math.max(i,o,r),p=Math.max(a,l,c);let g=n.next;for(;g!==t;){if(g.x>=d&&g.x<=u&&g.y>=h&&g.y<=p&&rs(i,a,o,l,r,c,g.x,g.y)&&pe(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function ff(s,t,e,n){const i=s.prev,o=s,r=s.next;if(pe(i,o,r)>=0)return!1;const a=i.x,l=o.x,c=r.x,d=i.y,h=o.y,u=r.y,p=Math.min(a,l,c),g=Math.min(d,h,u),v=Math.max(a,l,c),m=Math.max(d,h,u),f=Pa(p,g,t,e,n),y=Pa(v,m,t,e,n);let b=s.prevZ,x=s.nextZ;for(;b&&b.z>=f&&x&&x.z<=y;){if(b.x>=p&&b.x<=v&&b.y>=g&&b.y<=m&&b!==i&&b!==r&&rs(a,d,l,h,c,u,b.x,b.y)&&pe(b.prev,b,b.next)>=0||(b=b.prevZ,x.x>=p&&x.x<=v&&x.y>=g&&x.y<=m&&x!==i&&x!==r&&rs(a,d,l,h,c,u,x.x,x.y)&&pe(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;b&&b.z>=f;){if(b.x>=p&&b.x<=v&&b.y>=g&&b.y<=m&&b!==i&&b!==r&&rs(a,d,l,h,c,u,b.x,b.y)&&pe(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;x&&x.z<=y;){if(x.x>=p&&x.x<=v&&x.y>=g&&x.y<=m&&x!==i&&x!==r&&rs(a,d,l,h,c,u,x.x,x.y)&&pe(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function pf(s,t){let e=s;do{const n=e.prev,i=e.next.next;!Hi(n,i)&&Jd(n,e,e.next,i)&&ws(n,i)&&ws(i,n)&&(t.push(n.i,e.i,i.i),Es(e),Es(e.next),e=s=i),e=e.next}while(e!==s);return li(e)}function mf(s,t,e,n,i,o){let r=s;do{let a=r.next.next;for(;a!==r.prev;){if(r.i!==a.i&&wf(r,a)){let l=Qd(r,a);r=li(r,r.next),l=li(l,l.next),Ms(r,t,e,n,i,o,0),Ms(l,t,e,n,i,o,0);return}a=a.next}r=r.next}while(r!==s)}function gf(s,t,e,n){const i=[];for(let o=0,r=t.length;o<r;o++){const a=t[o]*n,l=o<r-1?t[o+1]*n:s.length,c=Yd(s,a,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Mf(c))}i.sort(vf);for(let o=0;o<i.length;o++)e=xf(i[o],e);return e}function vf(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function xf(s,t){const e=yf(s,t);if(!e)return t;const n=Qd(e,s);return li(n,n.next),li(e,e.next)}function yf(s,t){let e=t;const n=s.x,i=s.y;let o=-1/0,r;if(Hi(s,e))return e;do{if(Hi(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){const h=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=n&&h>o&&(o=h,r=e.x<e.next.x?e:e.next,h===n))return r}e=e.next}while(e!==t);if(!r)return null;const a=r,l=r.x,c=r.y;let d=1/0;e=r;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Zd(i<c?n:o,i,l,c,i<c?o:n,i,e.x,e.y)){const h=Math.abs(i-e.y)/(n-e.x);ws(e,s)&&(h<d||h===d&&(e.x>r.x||e.x===r.x&&bf(r,e)))&&(r=e,d=h)}e=e.next}while(e!==a);return r}function bf(s,t){return pe(s.prev,s,t.prev)<0&&pe(t.next,s,s.next)<0}function _f(s,t,e,n){let i=s;do i.z===0&&(i.z=Pa(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Sf(i)}function Sf(s){let t,e=1;do{let n=s,i;s=null;let o=null;for(t=0;n;){t++;let r=n,a=0;for(let c=0;c<e&&(a++,r=r.nextZ,!!r);c++);let l=e;for(;a>0||l>0&&r;)a!==0&&(l===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,a--):(i=r,r=r.nextZ,l--),o?o.nextZ=i:s=i,i.prevZ=o,o=i;n=r}o.nextZ=null,e*=2}while(t>1);return s}function Pa(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Mf(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Zd(s,t,e,n,i,o,r,a){return(i-r)*(t-a)>=(s-r)*(o-a)&&(s-r)*(n-a)>=(e-r)*(t-a)&&(e-r)*(o-a)>=(i-r)*(n-a)}function rs(s,t,e,n,i,o,r,a){return!(s===r&&t===a)&&Zd(s,t,e,n,i,o,r,a)}function wf(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Ef(s,t)&&(ws(s,t)&&ws(t,s)&&Tf(s,t)&&(pe(s.prev,s,t.prev)||pe(s,t.prev,t))||Hi(s,t)&&pe(s.prev,s,s.next)>0&&pe(t.prev,t,t.next)>0)}function pe(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Hi(s,t){return s.x===t.x&&s.y===t.y}function Jd(s,t,e,n){const i=no(pe(s,t,e)),o=no(pe(s,t,n)),r=no(pe(e,n,s)),a=no(pe(e,n,t));return!!(i!==o&&r!==a||i===0&&eo(s,e,t)||o===0&&eo(s,n,t)||r===0&&eo(e,s,n)||a===0&&eo(e,t,n))}function eo(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function no(s){return s>0?1:s<0?-1:0}function Ef(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Jd(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function ws(s,t){return pe(s.prev,s,s.next)<0?pe(s,t,s.next)>=0&&pe(s,s.prev,t)>=0:pe(s,t,s.prev)<0||pe(s,s.next,t)<0}function Tf(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,o=(s.y+t.y)/2;do e.y>o!=e.next.y>o&&e.next.y!==e.y&&i<(e.next.x-e.x)*(o-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Qd(s,t){const e=La(s.i,s.x,s.y),n=La(t.i,t.x,t.y),i=s.next,o=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,o.next=n,n.prev=o,n}function Yl(s,t,e,n){const i=La(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Es(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function La(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Af(s,t,e,n){let i=0;for(let o=t,r=e-n;o<e;o+=n)i+=(s[r]-s[o])*(s[o+1]+s[r+1]),r=o;return i}class Cf{static triangulate(t,e,n=2){return hf(t,e,n)}}class ps{static area(t){const e=t.length;let n=0;for(let i=e-1,o=0;o<e;i=o++)n+=t[i].x*t[o].y-t[o].x*t[i].y;return n*.5}static isClockWise(t){return ps.area(t)<0}static triangulateShape(t,e){const n=[],i=[],o=[];Zl(t),Jl(n,t);let r=t.length;e.forEach(Zl);for(let l=0;l<e.length;l++)i.push(r),r+=e[l].length,Jl(n,e[l]);const a=Cf.triangulate(n,i);for(let l=0;l<a.length;l+=3)o.push(a.slice(l,l+3));return o}}function Zl(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Jl(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class Qa extends Pe{constructor(t=new Kd([new ft(.5,.5),new ft(-.5,.5),new ft(-.5,-.5),new ft(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,i=[],o=[];for(let a=0,l=t.length;a<l;a++){const c=t[a];r(c)}this.setAttribute("position",new ce(i,3)),this.setAttribute("uv",new ce(o,2)),this.computeVertexNormals();function r(a){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,d=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1;let u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,p=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:p-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const f=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:Rf;let b,x=!1,w,M,T,R;f&&(b=f.getSpacedPoints(d),x=!0,u=!1,w=f.computeFrenetFrames(d,!1),M=new N,T=new N,R=new N),u||(m=0,p=0,g=0,v=0);const S=a.extractPoints(c);let _=S.shape;const C=S.holes;if(!ps.isClockWise(_)){_=_.reverse();for(let it=0,ot=C.length;it<ot;it++){const tt=C[it];ps.isClockWise(tt)&&(C[it]=tt.reverse())}}function D(it){const tt=10000000000000001e-36;let mt=it[0];for(let et=1;et<=it.length;et++){const L=et%it.length,A=it[L],F=A.x-mt.x,Y=A.y-mt.y,nt=F*F+Y*Y,J=Math.max(Math.abs(A.x),Math.abs(A.y),Math.abs(mt.x),Math.abs(mt.y)),Pt=tt*J*J;if(nt<=Pt){it.splice(L,1),et--;continue}mt=A}}D(_),C.forEach(D);const z=C.length,V=_;for(let it=0;it<z;it++){const ot=C[it];_=_.concat(ot)}function G(it,ot,tt){return ot||console.error("THREE.ExtrudeGeometry: vec does not exist"),it.clone().addScaledVector(ot,tt)}const W=_.length;function O(it,ot,tt){let mt,et,L;const A=it.x-ot.x,F=it.y-ot.y,Y=tt.x-it.x,nt=tt.y-it.y,J=A*A+F*F,Pt=A*nt-F*Y;if(Math.abs(Pt)>Number.EPSILON){const pt=Math.sqrt(J),wt=Math.sqrt(Y*Y+nt*nt),Kt=ot.x-F/pt,ut=ot.y+A/pt,Tt=tt.x-nt/wt,Nt=tt.y+Y/wt,zt=((Tt-Kt)*nt-(Nt-ut)*Y)/(A*nt-F*Y);mt=Kt+A*zt-it.x,et=ut+F*zt-it.y;const Et=mt*mt+et*et;if(Et<=2)return new ft(mt,et);L=Math.sqrt(Et/2)}else{let pt=!1;A>Number.EPSILON?Y>Number.EPSILON&&(pt=!0):A<-Number.EPSILON?Y<-Number.EPSILON&&(pt=!0):Math.sign(F)===Math.sign(nt)&&(pt=!0),pt?(mt=-F,et=A,L=Math.sqrt(J)):(mt=A,et=F,L=Math.sqrt(J/2))}return new ft(mt/L,et/L)}const j=[];for(let it=0,ot=V.length,tt=ot-1,mt=it+1;it<ot;it++,tt++,mt++)tt===ot&&(tt=0),mt===ot&&(mt=0),j[it]=O(V[it],V[tt],V[mt]);const K=[];let Q,ct=j.concat();for(let it=0,ot=z;it<ot;it++){const tt=C[it];Q=[];for(let mt=0,et=tt.length,L=et-1,A=mt+1;mt<et;mt++,L++,A++)L===et&&(L=0),A===et&&(A=0),Q[mt]=O(tt[mt],tt[L],tt[A]);K.push(Q),ct=ct.concat(Q)}const Lt=[],X=[];for(let it=0;it<m;it++){const ot=it/m,tt=p*Math.cos(ot*Math.PI/2),mt=g*Math.sin(ot*Math.PI/2)+v;for(let et=0,L=V.length;et<L;et++){const A=G(V[et],j[et],mt);Vt(A.x,A.y,-tt),ot==0&&Lt.push(A)}for(let et=0,L=z;et<L;et++){const A=C[et];Q=K[et];const F=[];for(let Y=0,nt=A.length;Y<nt;Y++){const J=G(A[Y],Q[Y],mt);Vt(J.x,J.y,-tt),ot==0&&F.push(J)}ot==0&&X.push(F)}}const st=ps.triangulateShape(Lt,X),dt=st.length,at=g+v;for(let it=0;it<W;it++){const ot=u?G(_[it],ct[it],at):_[it];x?(T.copy(w.normals[0]).multiplyScalar(ot.x),M.copy(w.binormals[0]).multiplyScalar(ot.y),R.copy(b[0]).add(T).add(M),Vt(R.x,R.y,R.z)):Vt(ot.x,ot.y,0)}for(let it=1;it<=d;it++)for(let ot=0;ot<W;ot++){const tt=u?G(_[ot],ct[ot],at):_[ot];x?(T.copy(w.normals[it]).multiplyScalar(tt.x),M.copy(w.binormals[it]).multiplyScalar(tt.y),R.copy(b[it]).add(T).add(M),Vt(R.x,R.y,R.z)):Vt(tt.x,tt.y,h/d*it)}for(let it=m-1;it>=0;it--){const ot=it/m,tt=p*Math.cos(ot*Math.PI/2),mt=g*Math.sin(ot*Math.PI/2)+v;for(let et=0,L=V.length;et<L;et++){const A=G(V[et],j[et],mt);Vt(A.x,A.y,h+tt)}for(let et=0,L=C.length;et<L;et++){const A=C[et];Q=K[et];for(let F=0,Y=A.length;F<Y;F++){const nt=G(A[F],Q[F],mt);x?Vt(nt.x,nt.y+b[d-1].y,b[d-1].x+tt):Vt(nt.x,nt.y,h+tt)}}}Mt(),Ot();function Mt(){const it=i.length/3;if(u){let ot=0,tt=W*ot;for(let mt=0;mt<dt;mt++){const et=st[mt];jt(et[2]+tt,et[1]+tt,et[0]+tt)}ot=d+m*2,tt=W*ot;for(let mt=0;mt<dt;mt++){const et=st[mt];jt(et[0]+tt,et[1]+tt,et[2]+tt)}}else{for(let ot=0;ot<dt;ot++){const tt=st[ot];jt(tt[2],tt[1],tt[0])}for(let ot=0;ot<dt;ot++){const tt=st[ot];jt(tt[0]+W*d,tt[1]+W*d,tt[2]+W*d)}}n.addGroup(it,i.length/3-it,0)}function Ot(){const it=i.length/3;let ot=0;It(V,ot),ot+=V.length;for(let tt=0,mt=C.length;tt<mt;tt++){const et=C[tt];It(et,ot),ot+=et.length}n.addGroup(it,i.length/3-it,1)}function It(it,ot){let tt=it.length;for(;--tt>=0;){const mt=tt;let et=tt-1;et<0&&(et=it.length-1);for(let L=0,A=d+m*2;L<A;L++){const F=W*L,Y=W*(L+1),nt=ot+mt+F,J=ot+et+F,Pt=ot+et+Y,pt=ot+mt+Y;Ft(nt,J,Pt,pt)}}}function Vt(it,ot,tt){l.push(it),l.push(ot),l.push(tt)}function jt(it,ot,tt){k(it),k(ot),k(tt);const mt=i.length/3,et=y.generateTopUV(n,i,mt-3,mt-2,mt-1);ee(et[0]),ee(et[1]),ee(et[2])}function Ft(it,ot,tt,mt){k(it),k(ot),k(mt),k(ot),k(tt),k(mt);const et=i.length/3,L=y.generateSideWallUV(n,i,et-6,et-3,et-2,et-1);ee(L[0]),ee(L[1]),ee(L[3]),ee(L[1]),ee(L[2]),ee(L[3])}function k(it){i.push(l[it*3+0]),i.push(l[it*3+1]),i.push(l[it*3+2])}function ee(it){o.push(it.x),o.push(it.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Pf(e,n,t)}static fromJSON(t,e){const n=[];for(let o=0,r=t.shapes.length;o<r;o++){const a=e[t.shapes[o]];n.push(a)}const i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Ra[i.type]().fromJSON(i)),new Qa(n,t.options)}}const Rf={generateTopUV:function(s,t,e,n,i){const o=t[e*3],r=t[e*3+1],a=t[n*3],l=t[n*3+1],c=t[i*3],d=t[i*3+1];return[new ft(o,r),new ft(a,l),new ft(c,d)]},generateSideWallUV:function(s,t,e,n,i,o){const r=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[n*3],d=t[n*3+1],h=t[n*3+2],u=t[i*3],p=t[i*3+1],g=t[i*3+2],v=t[o*3],m=t[o*3+1],f=t[o*3+2];return Math.abs(a-d)<Math.abs(r-c)?[new ft(r,1-l),new ft(c,1-h),new ft(u,1-g),new ft(v,1-f)]:[new ft(a,1-l),new ft(d,1-h),new ft(p,1-g),new ft(m,1-f)]}};function Pf(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){const o=s[n];e.shapes.push(o.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class ln extends Pe{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const o=t/2,r=e/2,a=Math.floor(n),l=Math.floor(i),c=a+1,d=l+1,h=t/a,u=e/l,p=[],g=[],v=[],m=[];for(let f=0;f<d;f++){const y=f*u-r;for(let b=0;b<c;b++){const x=b*h-o;g.push(x,-y,0),v.push(0,0,1),m.push(b/a),m.push(1-f/l)}}for(let f=0;f<l;f++)for(let y=0;y<a;y++){const b=y+c*f,x=y+c*(f+1),w=y+1+c*(f+1),M=y+1+c*f;p.push(b,x,M),p.push(x,w,M)}this.setIndex(p),this.setAttribute("position",new ce(g,3)),this.setAttribute("normal",new ce(v,3)),this.setAttribute("uv",new ce(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ln(t.width,t.height,t.widthSegments,t.heightSegments)}}class zo extends Pe{constructor(t=1,e=32,n=16,i=0,o=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:o,thetaStart:r,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(r+a,Math.PI);let c=0;const d=[],h=new N,u=new N,p=[],g=[],v=[],m=[];for(let f=0;f<=n;f++){const y=[],b=f/n;let x=0;f===0&&r===0?x=.5/e:f===n&&l===Math.PI&&(x=-.5/e);for(let w=0;w<=e;w++){const M=w/e;h.x=-t*Math.cos(i+M*o)*Math.sin(r+b*a),h.y=t*Math.cos(r+b*a),h.z=t*Math.sin(i+M*o)*Math.sin(r+b*a),g.push(h.x,h.y,h.z),u.copy(h).normalize(),v.push(u.x,u.y,u.z),m.push(M+x,1-b),y.push(c++)}d.push(y)}for(let f=0;f<n;f++)for(let y=0;y<e;y++){const b=d[f][y+1],x=d[f][y],w=d[f+1][y],M=d[f+1][y+1];(f!==0||r>0)&&p.push(b,x,M),(f!==n-1||l<Math.PI)&&p.push(x,w,M)}this.setIndex(p),this.setAttribute("position",new ce(g,3)),this.setAttribute("normal",new ce(v,3)),this.setAttribute("uv",new ce(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new zo(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Ct extends Xi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Wt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Wt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ld,this.normalScale=new ft(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new cn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Lf extends Xi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=su,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class If extends Xi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Wo extends fe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Wt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Df extends Wo{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(fe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Wt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const wr=new le,Ql=new N,tc=new N;class tl{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ft(512,512),this.map=null,this.mapPass=null,this.matrix=new le,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ka,this._frameExtents=new ft(1,1),this._viewportCount=1,this._viewports=[new ae(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Ql.setFromMatrixPosition(t.matrixWorld),e.position.copy(Ql),tc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(tc),e.updateMatrixWorld(),wr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(wr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(wr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class kf extends tl{constructor(){super(new ze(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){const e=this.camera,n=Po*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height,o=t.distance||e.far;(n!==e.fov||i!==e.aspect||o!==e.far)&&(e.fov=n,e.aspect=i,e.far=o,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}}class Nf extends Wo{constructor(t,e,n=0,i=Math.PI/3,o=0,r=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(fe.DEFAULT_UP),this.updateMatrix(),this.target=new fe,this.distance=n,this.angle=i,this.penumbra=o,this.decay=r,this.map=null,this.shadow=new kf}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const ec=new le,is=new N,Er=new N;class zf extends tl{constructor(){super(new ze(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ft(4,2),this._viewportCount=6,this._viewports=[new ae(2,1,1,1),new ae(0,1,1,1),new ae(3,1,1,1),new ae(1,1,1,1),new ae(3,0,1,1),new ae(1,0,1,1)],this._cubeDirections=[new N(1,0,0),new N(-1,0,0),new N(0,0,1),new N(0,0,-1),new N(0,1,0),new N(0,-1,0)],this._cubeUps=[new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,0,1),new N(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,i=this.matrix,o=t.distance||n.far;o!==n.far&&(n.far=o,n.updateProjectionMatrix()),is.setFromMatrixPosition(t.matrixWorld),n.position.copy(is),Er.copy(n.position),Er.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Er),n.updateMatrixWorld(),i.makeTranslation(-is.x,-is.y,-is.z),ec.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ec)}}class th extends Wo{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new zf}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class eh extends Fd{constructor(t=-1,e=1,n=1,i=-1,o=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=o,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,o,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let o=n-t,r=n+t,a=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=c*this.view.offsetX,r=o+c*this.view.width,a-=d*this.view.offsetY,l=a-d*this.view.height}this.projectionMatrix.makeOrthographic(o,r,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Of extends tl{constructor(){super(new eh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Uf extends Wo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(fe.DEFAULT_UP),this.updateMatrix(),this.target=new fe,this.shadow=new Of}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Bf extends ze{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}class nc{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=qt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(qt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class Ff extends ci{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){if(t===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}}function ic(s,t,e,n){const i=Vf(n);switch(e){case Ed:return s*t;case Ad:return s*t;case Cd:return s*t*2;case Ga:return s*t/i.components*i.byteLength;case Wa:return s*t/i.components*i.byteLength;case Rd:return s*t*2/i.components*i.byteLength;case Xa:return s*t*2/i.components*i.byteLength;case Td:return s*t*3/i.components*i.byteLength;case rn:return s*t*4/i.components*i.byteLength;case $a:return s*t*4/i.components*i.byteLength;case yo:case bo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case _o:case So:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case sa:case ra:return Math.max(s,16)*Math.max(t,8)/4;case ia:case oa:return Math.max(s,8)*Math.max(t,8)/2;case aa:case la:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ca:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case da:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ha:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case ua:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case fa:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case pa:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case ma:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case ga:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case va:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case xa:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case ya:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case ba:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case _a:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Sa:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Ma:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Mo:case wa:case Ea:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Pd:case Ta:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Aa:case Ca:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Vf(s){switch(s){case wn:case Sd:return{byteLength:1,components:1};case xs:case Md:case As:return{byteLength:2,components:1};case Va:case Ha:return{byteLength:2,components:4};case oi:case Fa:case un:return{byteLength:4,components:1};case wd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ba}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ba);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function nh(){let s=null,t=!1,e=null,n=null;function i(o,r){e(o,r),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(o){e=o},setContext:function(o){s=o}}}function Hf(s){const t=new WeakMap;function e(a,l){const c=a.array,d=a.usage,h=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,d),a.onUploadCallback();let p;if(c instanceof Float32Array)p=s.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?p=s.HALF_FLOAT:p=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=s.SHORT;else if(c instanceof Uint32Array)p=s.UNSIGNED_INT;else if(c instanceof Int32Array)p=s.INT;else if(c instanceof Int8Array)p=s.BYTE;else if(c instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,l,c){const d=l.array,h=l.updateRanges;if(s.bindBuffer(c,a),h.length===0)s.bufferSubData(c,0,d);else{h.sort((p,g)=>p.start-g.start);let u=0;for(let p=1;p<h.length;p++){const g=h[u],v=h[p];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++u,h[u]=v)}h.length=u+1;for(let p=0,g=h.length;p<g;p++){const v=h[p];s.bufferSubData(c,v.start*d.BYTES_PER_ELEMENT,d,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function o(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(s.deleteBuffer(l.buffer),t.delete(a))}function r(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const d=t.get(a);(!d||d.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:i,remove:o,update:r}}var Gf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Wf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Xf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$f=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,qf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,jf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Kf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Yf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Zf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Jf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Qf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,tp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ep=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,np=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ip=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,sp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,op=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,rp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ap=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,lp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,cp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,dp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,hp=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,up=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,fp=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,pp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,mp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,gp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,vp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,xp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,yp="gl_FragColor = linearToOutputTexel( gl_FragColor );",bp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,_p=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Sp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Mp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,wp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ep=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Tp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ap=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Cp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Rp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Pp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Lp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ip=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Dp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,kp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Np=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,zp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Op=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Up=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Bp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Vp=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Hp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Gp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Wp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Xp=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,$p=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qp=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jp=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Kp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Yp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Zp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Jp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Qp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,tm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,em=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,nm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,im=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,om=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,am=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,lm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,dm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,hm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,um=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,fm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,pm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,mm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,gm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,vm=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,xm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ym=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,bm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,_m=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Sm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Mm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,wm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Em=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Tm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Am=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Cm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Rm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Pm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Lm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Im=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Dm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,km=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Nm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,zm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Om=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Um=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Bm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Fm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Vm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Hm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Gm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xm=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$m=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,qm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Km=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Ym=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Zm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Jm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Qm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,eg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ng=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ig=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,og=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ag=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,cg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,dg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,hg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ug=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,fg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,vg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,xg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,bg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,_g=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$t={alphahash_fragment:Gf,alphahash_pars_fragment:Wf,alphamap_fragment:Xf,alphamap_pars_fragment:$f,alphatest_fragment:qf,alphatest_pars_fragment:jf,aomap_fragment:Kf,aomap_pars_fragment:Yf,batching_pars_vertex:Zf,batching_vertex:Jf,begin_vertex:Qf,beginnormal_vertex:tp,bsdfs:ep,iridescence_fragment:np,bumpmap_pars_fragment:ip,clipping_planes_fragment:sp,clipping_planes_pars_fragment:op,clipping_planes_pars_vertex:rp,clipping_planes_vertex:ap,color_fragment:lp,color_pars_fragment:cp,color_pars_vertex:dp,color_vertex:hp,common:up,cube_uv_reflection_fragment:fp,defaultnormal_vertex:pp,displacementmap_pars_vertex:mp,displacementmap_vertex:gp,emissivemap_fragment:vp,emissivemap_pars_fragment:xp,colorspace_fragment:yp,colorspace_pars_fragment:bp,envmap_fragment:_p,envmap_common_pars_fragment:Sp,envmap_pars_fragment:Mp,envmap_pars_vertex:wp,envmap_physical_pars_fragment:Np,envmap_vertex:Ep,fog_vertex:Tp,fog_pars_vertex:Ap,fog_fragment:Cp,fog_pars_fragment:Rp,gradientmap_pars_fragment:Pp,lightmap_pars_fragment:Lp,lights_lambert_fragment:Ip,lights_lambert_pars_fragment:Dp,lights_pars_begin:kp,lights_toon_fragment:zp,lights_toon_pars_fragment:Op,lights_phong_fragment:Up,lights_phong_pars_fragment:Bp,lights_physical_fragment:Fp,lights_physical_pars_fragment:Vp,lights_fragment_begin:Hp,lights_fragment_maps:Gp,lights_fragment_end:Wp,logdepthbuf_fragment:Xp,logdepthbuf_pars_fragment:$p,logdepthbuf_pars_vertex:qp,logdepthbuf_vertex:jp,map_fragment:Kp,map_pars_fragment:Yp,map_particle_fragment:Zp,map_particle_pars_fragment:Jp,metalnessmap_fragment:Qp,metalnessmap_pars_fragment:tm,morphinstance_vertex:em,morphcolor_vertex:nm,morphnormal_vertex:im,morphtarget_pars_vertex:sm,morphtarget_vertex:om,normal_fragment_begin:rm,normal_fragment_maps:am,normal_pars_fragment:lm,normal_pars_vertex:cm,normal_vertex:dm,normalmap_pars_fragment:hm,clearcoat_normal_fragment_begin:um,clearcoat_normal_fragment_maps:fm,clearcoat_pars_fragment:pm,iridescence_pars_fragment:mm,opaque_fragment:gm,packing:vm,premultiplied_alpha_fragment:xm,project_vertex:ym,dithering_fragment:bm,dithering_pars_fragment:_m,roughnessmap_fragment:Sm,roughnessmap_pars_fragment:Mm,shadowmap_pars_fragment:wm,shadowmap_pars_vertex:Em,shadowmap_vertex:Tm,shadowmask_pars_fragment:Am,skinbase_vertex:Cm,skinning_pars_vertex:Rm,skinning_vertex:Pm,skinnormal_vertex:Lm,specularmap_fragment:Im,specularmap_pars_fragment:Dm,tonemapping_fragment:km,tonemapping_pars_fragment:Nm,transmission_fragment:zm,transmission_pars_fragment:Om,uv_pars_fragment:Um,uv_pars_vertex:Bm,uv_vertex:Fm,worldpos_vertex:Vm,background_vert:Hm,background_frag:Gm,backgroundCube_vert:Wm,backgroundCube_frag:Xm,cube_vert:$m,cube_frag:qm,depth_vert:jm,depth_frag:Km,distanceRGBA_vert:Ym,distanceRGBA_frag:Zm,equirect_vert:Jm,equirect_frag:Qm,linedashed_vert:tg,linedashed_frag:eg,meshbasic_vert:ng,meshbasic_frag:ig,meshlambert_vert:sg,meshlambert_frag:og,meshmatcap_vert:rg,meshmatcap_frag:ag,meshnormal_vert:lg,meshnormal_frag:cg,meshphong_vert:dg,meshphong_frag:hg,meshphysical_vert:ug,meshphysical_frag:fg,meshtoon_vert:pg,meshtoon_frag:mg,points_vert:gg,points_frag:vg,shadow_vert:xg,shadow_frag:yg,sprite_vert:bg,sprite_frag:_g},gt={common:{diffuse:{value:new Wt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new ft(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Wt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Wt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new Wt(16777215)},opacity:{value:1},center:{value:new ft(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},dn={basic:{uniforms:Ie([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.fog]),vertexShader:$t.meshbasic_vert,fragmentShader:$t.meshbasic_frag},lambert:{uniforms:Ie([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Wt(0)}}]),vertexShader:$t.meshlambert_vert,fragmentShader:$t.meshlambert_frag},phong:{uniforms:Ie([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Wt(0)},specular:{value:new Wt(1118481)},shininess:{value:30}}]),vertexShader:$t.meshphong_vert,fragmentShader:$t.meshphong_frag},standard:{uniforms:Ie([gt.common,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.roughnessmap,gt.metalnessmap,gt.fog,gt.lights,{emissive:{value:new Wt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag},toon:{uniforms:Ie([gt.common,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.gradientmap,gt.fog,gt.lights,{emissive:{value:new Wt(0)}}]),vertexShader:$t.meshtoon_vert,fragmentShader:$t.meshtoon_frag},matcap:{uniforms:Ie([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,{matcap:{value:null}}]),vertexShader:$t.meshmatcap_vert,fragmentShader:$t.meshmatcap_frag},points:{uniforms:Ie([gt.points,gt.fog]),vertexShader:$t.points_vert,fragmentShader:$t.points_frag},dashed:{uniforms:Ie([gt.common,gt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$t.linedashed_vert,fragmentShader:$t.linedashed_frag},depth:{uniforms:Ie([gt.common,gt.displacementmap]),vertexShader:$t.depth_vert,fragmentShader:$t.depth_frag},normal:{uniforms:Ie([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,{opacity:{value:1}}]),vertexShader:$t.meshnormal_vert,fragmentShader:$t.meshnormal_frag},sprite:{uniforms:Ie([gt.sprite,gt.fog]),vertexShader:$t.sprite_vert,fragmentShader:$t.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$t.background_vert,fragmentShader:$t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:$t.backgroundCube_vert,fragmentShader:$t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$t.cube_vert,fragmentShader:$t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$t.equirect_vert,fragmentShader:$t.equirect_frag},distanceRGBA:{uniforms:Ie([gt.common,gt.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$t.distanceRGBA_vert,fragmentShader:$t.distanceRGBA_frag},shadow:{uniforms:Ie([gt.lights,gt.fog,{color:{value:new Wt(0)},opacity:{value:1}}]),vertexShader:$t.shadow_vert,fragmentShader:$t.shadow_frag}};dn.physical={uniforms:Ie([dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new ft(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new Wt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new ft},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new Wt(0)},specularColor:{value:new Wt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new ft},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag};const io={r:0,b:0,g:0},Kn=new cn,Sg=new le;function Mg(s,t,e,n,i,o,r){const a=new Wt(0);let l=o===!0?0:1,c,d,h=null,u=0,p=null;function g(b){let x=b.isScene===!0?b.background:null;return x&&x.isTexture&&(x=(b.backgroundBlurriness>0?e:t).get(x)),x}function v(b){let x=!1;const w=g(b);w===null?f(a,l):w&&w.isColor&&(f(w,1),x=!0);const M=s.xr.getEnvironmentBlendMode();M==="additive"?n.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(s.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function m(b,x){const w=g(x);w&&(w.isCubeTexture||w.mapping===Go)?(d===void 0&&(d=new lt(new St(1,1,1),new Hn({name:"BackgroundCubeMaterial",uniforms:Vi(dn.backgroundCube.uniforms),vertexShader:dn.backgroundCube.vertexShader,fragmentShader:dn.backgroundCube.fragmentShader,side:Oe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(M,T,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(d)),Kn.copy(x.backgroundRotation),Kn.x*=-1,Kn.y*=-1,Kn.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(Kn.y*=-1,Kn.z*=-1),d.material.uniforms.envMap.value=w,d.material.uniforms.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(Sg.makeRotationFromEuler(Kn)),d.material.toneMapped=te.getTransfer(w.colorSpace)!==oe,(h!==w||u!==w.version||p!==s.toneMapping)&&(d.material.needsUpdate=!0,h=w,u=w.version,p=s.toneMapping),d.layers.enableAll(),b.unshift(d,d.geometry,d.material,0,0,null)):w&&w.isTexture&&(c===void 0&&(c=new lt(new ln(2,2),new Hn({name:"BackgroundMaterial",uniforms:Vi(dn.background.uniforms),vertexShader:dn.background.vertexShader,fragmentShader:dn.background.fragmentShader,side:Fn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=w,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=te.getTransfer(w.colorSpace)!==oe,w.matrixAutoUpdate===!0&&w.updateMatrix(),c.material.uniforms.uvTransform.value.copy(w.matrix),(h!==w||u!==w.version||p!==s.toneMapping)&&(c.material.needsUpdate=!0,h=w,u=w.version,p=s.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function f(b,x){b.getRGB(io,Bd(s)),n.buffers.color.setClear(io.r,io.g,io.b,x,r)}function y(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(b,x=1){a.set(b),l=x,f(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(b){l=b,f(a,l)},render:v,addToRenderList:m,dispose:y}}function wg(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null);let o=i,r=!1;function a(_,C,I,D,z){let V=!1;const G=h(D,I,C);o!==G&&(o=G,c(o.object)),V=p(_,D,I,z),V&&g(_,D,I,z),z!==null&&t.update(z,s.ELEMENT_ARRAY_BUFFER),(V||r)&&(r=!1,x(_,C,I,D),z!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function l(){return s.createVertexArray()}function c(_){return s.bindVertexArray(_)}function d(_){return s.deleteVertexArray(_)}function h(_,C,I){const D=I.wireframe===!0;let z=n[_.id];z===void 0&&(z={},n[_.id]=z);let V=z[C.id];V===void 0&&(V={},z[C.id]=V);let G=V[D];return G===void 0&&(G=u(l()),V[D]=G),G}function u(_){const C=[],I=[],D=[];for(let z=0;z<e;z++)C[z]=0,I[z]=0,D[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:I,attributeDivisors:D,object:_,attributes:{},index:null}}function p(_,C,I,D){const z=o.attributes,V=C.attributes;let G=0;const W=I.getAttributes();for(const O in W)if(W[O].location>=0){const K=z[O];let Q=V[O];if(Q===void 0&&(O==="instanceMatrix"&&_.instanceMatrix&&(Q=_.instanceMatrix),O==="instanceColor"&&_.instanceColor&&(Q=_.instanceColor)),K===void 0||K.attribute!==Q||Q&&K.data!==Q.data)return!0;G++}return o.attributesNum!==G||o.index!==D}function g(_,C,I,D){const z={},V=C.attributes;let G=0;const W=I.getAttributes();for(const O in W)if(W[O].location>=0){let K=V[O];K===void 0&&(O==="instanceMatrix"&&_.instanceMatrix&&(K=_.instanceMatrix),O==="instanceColor"&&_.instanceColor&&(K=_.instanceColor));const Q={};Q.attribute=K,K&&K.data&&(Q.data=K.data),z[O]=Q,G++}o.attributes=z,o.attributesNum=G,o.index=D}function v(){const _=o.newAttributes;for(let C=0,I=_.length;C<I;C++)_[C]=0}function m(_){f(_,0)}function f(_,C){const I=o.newAttributes,D=o.enabledAttributes,z=o.attributeDivisors;I[_]=1,D[_]===0&&(s.enableVertexAttribArray(_),D[_]=1),z[_]!==C&&(s.vertexAttribDivisor(_,C),z[_]=C)}function y(){const _=o.newAttributes,C=o.enabledAttributes;for(let I=0,D=C.length;I<D;I++)C[I]!==_[I]&&(s.disableVertexAttribArray(I),C[I]=0)}function b(_,C,I,D,z,V,G){G===!0?s.vertexAttribIPointer(_,C,I,z,V):s.vertexAttribPointer(_,C,I,D,z,V)}function x(_,C,I,D){v();const z=D.attributes,V=I.getAttributes(),G=C.defaultAttributeValues;for(const W in V){const O=V[W];if(O.location>=0){let j=z[W];if(j===void 0&&(W==="instanceMatrix"&&_.instanceMatrix&&(j=_.instanceMatrix),W==="instanceColor"&&_.instanceColor&&(j=_.instanceColor)),j!==void 0){const K=j.normalized,Q=j.itemSize,ct=t.get(j);if(ct===void 0)continue;const Lt=ct.buffer,X=ct.type,st=ct.bytesPerElement,dt=X===s.INT||X===s.UNSIGNED_INT||j.gpuType===Fa;if(j.isInterleavedBufferAttribute){const at=j.data,Mt=at.stride,Ot=j.offset;if(at.isInstancedInterleavedBuffer){for(let It=0;It<O.locationSize;It++)f(O.location+It,at.meshPerAttribute);_.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let It=0;It<O.locationSize;It++)m(O.location+It);s.bindBuffer(s.ARRAY_BUFFER,Lt);for(let It=0;It<O.locationSize;It++)b(O.location+It,Q/O.locationSize,X,K,Mt*st,(Ot+Q/O.locationSize*It)*st,dt)}else{if(j.isInstancedBufferAttribute){for(let at=0;at<O.locationSize;at++)f(O.location+at,j.meshPerAttribute);_.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let at=0;at<O.locationSize;at++)m(O.location+at);s.bindBuffer(s.ARRAY_BUFFER,Lt);for(let at=0;at<O.locationSize;at++)b(O.location+at,Q/O.locationSize,X,K,Q*st,Q/O.locationSize*at*st,dt)}}else if(G!==void 0){const K=G[W];if(K!==void 0)switch(K.length){case 2:s.vertexAttrib2fv(O.location,K);break;case 3:s.vertexAttrib3fv(O.location,K);break;case 4:s.vertexAttrib4fv(O.location,K);break;default:s.vertexAttrib1fv(O.location,K)}}}}y()}function w(){R();for(const _ in n){const C=n[_];for(const I in C){const D=C[I];for(const z in D)d(D[z].object),delete D[z];delete C[I]}delete n[_]}}function M(_){if(n[_.id]===void 0)return;const C=n[_.id];for(const I in C){const D=C[I];for(const z in D)d(D[z].object),delete D[z];delete C[I]}delete n[_.id]}function T(_){for(const C in n){const I=n[C];if(I[_.id]===void 0)continue;const D=I[_.id];for(const z in D)d(D[z].object),delete D[z];delete I[_.id]}}function R(){S(),r=!0,o!==i&&(o=i,c(o.object))}function S(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:R,resetDefaultState:S,dispose:w,releaseStatesOfGeometry:M,releaseStatesOfProgram:T,initAttributes:v,enableAttribute:m,disableUnusedAttributes:y}}function Eg(s,t,e){let n;function i(c){n=c}function o(c,d){s.drawArrays(n,c,d),e.update(d,n,1)}function r(c,d,h){h!==0&&(s.drawArraysInstanced(n,c,d,h),e.update(d,n,h))}function a(c,d,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,h);let p=0;for(let g=0;g<h;g++)p+=d[g];e.update(p,n,1)}function l(c,d,h,u){if(h===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)r(c[g],d[g],u[g]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,d,0,u,0,h);let g=0;for(let v=0;v<h;v++)g+=d[v]*u[v];e.update(g,n,1)}}this.setMode=i,this.render=o,this.renderInstances=r,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Tg(s,t,e,n){let i;function o(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(T){return!(T!==rn&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){const R=T===As&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==wn&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==un&&!R)}function l(T){if(T==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const d=l(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);const h=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),f=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),b=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=g>0,M=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:u,maxTextures:p,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:y,maxVaryings:b,maxFragmentUniforms:x,vertexTextures:w,maxSamples:M}}function Ag(s){const t=this;let e=null,n=0,i=!1,o=!1;const r=new Dn,a=new Gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const p=h.length!==0||u||n!==0||i;return i=u,n=h.length,p},this.beginShadows=function(){o=!0,d(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(h,u){e=d(h,u,0)},this.setState=function(h,u,p){const g=h.clippingPlanes,v=h.clipIntersection,m=h.clipShadows,f=s.get(h);if(!i||g===null||g.length===0||o&&!m)o?d(null):c();else{const y=o?0:n,b=y*4;let x=f.clippingState||null;l.value=x,x=d(g,u,b,p);for(let w=0;w!==b;++w)x[w]=e[w];f.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function d(h,u,p,g){const v=h!==null?h.length:0;let m=null;if(v!==0){if(m=l.value,g!==!0||m===null){const f=p+v*4,y=u.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<f)&&(m=new Float32Array(f));for(let b=0,x=p;b!==v;++b,x+=4)r.copy(h[b]).applyMatrix4(y,a),r.normal.toArray(m,x),m[x+3]=r.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function Cg(s){let t=new WeakMap;function e(r,a){return a===Qr?r.mapping=Ui:a===ta&&(r.mapping=Bi),r}function n(r){if(r&&r.isTexture){const a=r.mapping;if(a===Qr||a===ta)if(t.has(r)){const l=t.get(r).texture;return e(l,r.mapping)}else{const l=r.image;if(l&&l.height>0){const c=new Hu(l.height);return c.fromEquirectangularTexture(s,r),t.set(r,c),r.addEventListener("dispose",i),e(c.texture,r.mapping)}else return null}}return r}function i(r){const a=r.target;a.removeEventListener("dispose",i);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function o(){t=new WeakMap}return{get:n,dispose:o}}const Pi=4,sc=[.125,.215,.35,.446,.526,.582],ti=20,Tr=new eh,oc=new Wt;let Ar=null,Cr=0,Rr=0,Pr=!1;const Jn=(1+Math.sqrt(5))/2,Ti=1/Jn,rc=[new N(-Jn,Ti,0),new N(Jn,Ti,0),new N(-Ti,0,Jn),new N(Ti,0,Jn),new N(0,Jn,-Ti),new N(0,Jn,Ti),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],Rg=new N;class ac{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100,o={}){const{size:r=256,position:a=Rg}=o;Ar=this._renderer.getRenderTarget(),Cr=this._renderer.getActiveCubeFace(),Rr=this._renderer.getActiveMipmapLevel(),Pr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=dc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=cc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Ar,Cr,Rr),this._renderer.xr.enabled=Pr,t.scissorTest=!1,so(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ui||t.mapping===Bi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Ar=this._renderer.getRenderTarget(),Cr=this._renderer.getActiveCubeFace(),Rr=this._renderer.getActiveMipmapLevel(),Pr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:hn,minFilter:hn,generateMipmaps:!1,type:As,format:rn,colorSpace:Fi,depthBuffer:!1},i=lc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=lc(t,e,n);const{_lodMax:o}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Pg(o)),this._blurMaterial=Lg(o,t,e)}return i}_compileMaterial(t){const e=new lt(this._lodPlanes[0],t);this._renderer.compile(e,Tr)}_sceneToCubeUV(t,e,n,i,o){const l=new ze(90,1,e,n),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,p=h.toneMapping;h.getClearColor(oc),h.toneMapping=On,h.autoClear=!1;const g=new Vn({name:"PMREM.Background",side:Oe,depthWrite:!1,depthTest:!1}),v=new lt(new St,g);let m=!1;const f=t.background;f?f.isColor&&(g.color.copy(f),t.background=null,m=!0):(g.color.copy(oc),m=!0);for(let y=0;y<6;y++){const b=y%3;b===0?(l.up.set(0,c[y],0),l.position.set(o.x,o.y,o.z),l.lookAt(o.x+d[y],o.y,o.z)):b===1?(l.up.set(0,0,c[y]),l.position.set(o.x,o.y,o.z),l.lookAt(o.x,o.y+d[y],o.z)):(l.up.set(0,c[y],0),l.position.set(o.x,o.y,o.z),l.lookAt(o.x,o.y,o.z+d[y]));const x=this._cubeSize;so(i,b*x,y>2?x:0,x,x),h.setRenderTarget(i),m&&h.render(v,l),h.render(t,l)}v.geometry.dispose(),v.material.dispose(),h.toneMapping=p,h.autoClear=u,t.background=f}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===Ui||t.mapping===Bi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=dc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=cc());const o=i?this._cubemapMaterial:this._equirectMaterial,r=new lt(this._lodPlanes[0],o),a=o.uniforms;a.envMap.value=t;const l=this._cubeSize;so(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(r,Tr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let o=1;o<i;o++){const r=Math.sqrt(this._sigmas[o]*this._sigmas[o]-this._sigmas[o-1]*this._sigmas[o-1]),a=rc[(i-o-1)%rc.length];this._blur(t,o-1,o,r,a)}e.autoClear=n}_blur(t,e,n,i,o){const r=this._pingPongRenderTarget;this._halfBlur(t,r,e,n,i,"latitudinal",o),this._halfBlur(r,t,n,n,i,"longitudinal",o)}_halfBlur(t,e,n,i,o,r,a){const l=this._renderer,c=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new lt(this._lodPlanes[i],c),u=c.uniforms,p=this._sizeLods[n]-1,g=isFinite(o)?Math.PI/(2*p):2*Math.PI/(2*ti-1),v=o/g,m=isFinite(o)?1+Math.floor(d*v):ti;m>ti&&console.warn(`sigmaRadians, ${o}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ti}`);const f=[];let y=0;for(let T=0;T<ti;++T){const R=T/v,S=Math.exp(-R*R/2);f.push(S),T===0?y+=S:T<m&&(y+=2*S)}for(let T=0;T<f.length;T++)f[T]=f[T]/y;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=f,u.latitudinal.value=r==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:b}=this;u.dTheta.value=g,u.mipInt.value=b-n;const x=this._sizeLods[i],w=3*x*(i>b-Pi?i-b+Pi:0),M=4*(this._cubeSize-x);so(e,w,M,3*x,2*x),l.setRenderTarget(e),l.render(h,Tr)}}function Pg(s){const t=[],e=[],n=[];let i=s;const o=s-Pi+1+sc.length;for(let r=0;r<o;r++){const a=Math.pow(2,i);e.push(a);let l=1/a;r>s-Pi?l=sc[r-s+Pi-1]:r===0&&(l=0),n.push(l);const c=1/(a-2),d=-c,h=1+c,u=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,g=6,v=3,m=2,f=1,y=new Float32Array(v*g*p),b=new Float32Array(m*g*p),x=new Float32Array(f*g*p);for(let M=0;M<p;M++){const T=M%3*2/3-1,R=M>2?0:-1,S=[T,R,0,T+2/3,R,0,T+2/3,R+1,0,T,R,0,T+2/3,R+1,0,T,R+1,0];y.set(S,v*g*M),b.set(u,m*g*M);const _=[M,M,M,M,M,M];x.set(_,f*g*M)}const w=new Pe;w.setAttribute("position",new an(y,v)),w.setAttribute("uv",new an(b,m)),w.setAttribute("faceIndex",new an(x,f)),t.push(w),i>Pi&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function lc(s,t,e){const n=new ri(s,t,e);return n.texture.mapping=Go,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function so(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function Lg(s,t,e){const n=new Float32Array(ti),i=new N(0,1,0);return new Hn({name:"SphericalGaussianBlur",defines:{n:ti,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:el(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:zn,depthTest:!1,depthWrite:!1})}function cc(){return new Hn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:el(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:zn,depthTest:!1,depthWrite:!1})}function dc(){return new Hn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:el(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:zn,depthTest:!1,depthWrite:!1})}function el(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Ig(s){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===Qr||l===ta,d=l===Ui||l===Bi;if(c||d){let h=t.get(a);const u=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new ac(s)),h=c?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{const p=a.image;return c&&p&&p.height>0||d&&p&&i(p)?(e===null&&(e=new ac(s)),h=c?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",o),h.texture):null}}}return a}function i(a){let l=0;const c=6;for(let d=0;d<c;d++)a[d]!==void 0&&l++;return l===c}function o(a){const l=a.target;l.removeEventListener("dispose",o);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function r(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:r}}function Dg(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&wo("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function kg(s,t,e,n){const i={},o=new WeakMap;function r(h){const u=h.target;u.index!==null&&t.remove(u.index);for(const g in u.attributes)t.remove(u.attributes[g]);u.removeEventListener("dispose",r),delete i[u.id];const p=o.get(u);p&&(t.remove(p),o.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return i[u.id]===!0||(u.addEventListener("dispose",r),i[u.id]=!0,e.memory.geometries++),u}function l(h){const u=h.attributes;for(const p in u)t.update(u[p],s.ARRAY_BUFFER)}function c(h){const u=[],p=h.index,g=h.attributes.position;let v=0;if(p!==null){const y=p.array;v=p.version;for(let b=0,x=y.length;b<x;b+=3){const w=y[b+0],M=y[b+1],T=y[b+2];u.push(w,M,M,T,T,w)}}else if(g!==void 0){const y=g.array;v=g.version;for(let b=0,x=y.length/3-1;b<x;b+=3){const w=b+0,M=b+1,T=b+2;u.push(w,M,M,T,T,w)}}else return;const m=new(Dd(u)?Ud:Od)(u,1);m.version=v;const f=o.get(h);f&&t.remove(f),o.set(h,m)}function d(h){const u=o.get(h);if(u){const p=h.index;p!==null&&u.version<p.version&&c(h)}else c(h);return o.get(h)}return{get:a,update:l,getWireframeAttribute:d}}function Ng(s,t,e){let n;function i(u){n=u}let o,r;function a(u){o=u.type,r=u.bytesPerElement}function l(u,p){s.drawElements(n,p,o,u*r),e.update(p,n,1)}function c(u,p,g){g!==0&&(s.drawElementsInstanced(n,p,o,u*r,g),e.update(p,n,g))}function d(u,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,o,u,0,g);let m=0;for(let f=0;f<g;f++)m+=p[f];e.update(m,n,1)}function h(u,p,g,v){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<u.length;f++)c(u[f]/r,p[f],v[f]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,o,u,0,v,0,g);let f=0;for(let y=0;y<g;y++)f+=p[y]*v[y];e.update(f,n,1)}}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function zg(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,r,a){switch(e.calls++,r){case s.TRIANGLES:e.triangles+=a*(o/3);break;case s.LINES:e.lines+=a*(o/2);break;case s.LINE_STRIP:e.lines+=a*(o-1);break;case s.LINE_LOOP:e.lines+=a*o;break;case s.POINTS:e.points+=a*o;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Og(s,t,e){const n=new WeakMap,i=new ae;function o(r,a,l){const c=r.morphTargetInfluences,d=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=d!==void 0?d.length:0;let u=n.get(a);if(u===void 0||u.count!==h){let _=function(){R.dispose(),n.delete(a),a.removeEventListener("dispose",_)};var p=_;u!==void 0&&u.texture.dispose();const g=a.morphAttributes.position!==void 0,v=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,f=a.morphAttributes.position||[],y=a.morphAttributes.normal||[],b=a.morphAttributes.color||[];let x=0;g===!0&&(x=1),v===!0&&(x=2),m===!0&&(x=3);let w=a.attributes.position.count*x,M=1;w>t.maxTextureSize&&(M=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);const T=new Float32Array(w*M*4*h),R=new kd(T,w,M,h);R.type=un,R.needsUpdate=!0;const S=x*4;for(let C=0;C<h;C++){const I=f[C],D=y[C],z=b[C],V=w*M*4*C;for(let G=0;G<I.count;G++){const W=G*S;g===!0&&(i.fromBufferAttribute(I,G),T[V+W+0]=i.x,T[V+W+1]=i.y,T[V+W+2]=i.z,T[V+W+3]=0),v===!0&&(i.fromBufferAttribute(D,G),T[V+W+4]=i.x,T[V+W+5]=i.y,T[V+W+6]=i.z,T[V+W+7]=0),m===!0&&(i.fromBufferAttribute(z,G),T[V+W+8]=i.x,T[V+W+9]=i.y,T[V+W+10]=i.z,T[V+W+11]=z.itemSize===4?i.w:1)}}u={count:h,texture:R,size:new ft(w,M)},n.set(a,u),a.addEventListener("dispose",_)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",r.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const v=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(s,"morphTargetBaseInfluence",v),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:o}}function Ug(s,t,e,n){let i=new WeakMap;function o(l){const c=n.render.frame,d=l.geometry,h=t.get(l,d);if(i.get(h)!==c&&(t.update(h),i.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;i.get(u)!==c&&(u.update(),i.set(u,c))}return h}function r(){i=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:o,dispose:r}}const ih=new Re,hc=new Wd(1,1),sh=new kd,oh=new Eu,rh=new Vd,uc=[],fc=[],pc=new Float32Array(16),mc=new Float32Array(9),gc=new Float32Array(4);function $i(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let o=uc[i];if(o===void 0&&(o=new Float32Array(i),uc[i]=o),t!==0){n.toArray(o,0);for(let r=1,a=0;r!==t;++r)a+=e,s[r].toArray(o,a)}return o}function _e(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Se(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Xo(s,t){let e=fc[t];e===void 0&&(e=new Int32Array(t),fc[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Bg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Fg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(_e(e,t))return;s.uniform2fv(this.addr,t),Se(e,t)}}function Vg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(_e(e,t))return;s.uniform3fv(this.addr,t),Se(e,t)}}function Hg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(_e(e,t))return;s.uniform4fv(this.addr,t),Se(e,t)}}function Gg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(_e(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Se(e,t)}else{if(_e(e,n))return;gc.set(n),s.uniformMatrix2fv(this.addr,!1,gc),Se(e,n)}}function Wg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(_e(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Se(e,t)}else{if(_e(e,n))return;mc.set(n),s.uniformMatrix3fv(this.addr,!1,mc),Se(e,n)}}function Xg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(_e(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Se(e,t)}else{if(_e(e,n))return;pc.set(n),s.uniformMatrix4fv(this.addr,!1,pc),Se(e,n)}}function $g(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function qg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(_e(e,t))return;s.uniform2iv(this.addr,t),Se(e,t)}}function jg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(_e(e,t))return;s.uniform3iv(this.addr,t),Se(e,t)}}function Kg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(_e(e,t))return;s.uniform4iv(this.addr,t),Se(e,t)}}function Yg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Zg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(_e(e,t))return;s.uniform2uiv(this.addr,t),Se(e,t)}}function Jg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(_e(e,t))return;s.uniform3uiv(this.addr,t),Se(e,t)}}function Qg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(_e(e,t))return;s.uniform4uiv(this.addr,t),Se(e,t)}}function t0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let o;this.type===s.SAMPLER_2D_SHADOW?(hc.compareFunction=Id,o=hc):o=ih,e.setTexture2D(t||o,i)}function e0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||oh,i)}function n0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||rh,i)}function i0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||sh,i)}function s0(s){switch(s){case 5126:return Bg;case 35664:return Fg;case 35665:return Vg;case 35666:return Hg;case 35674:return Gg;case 35675:return Wg;case 35676:return Xg;case 5124:case 35670:return $g;case 35667:case 35671:return qg;case 35668:case 35672:return jg;case 35669:case 35673:return Kg;case 5125:return Yg;case 36294:return Zg;case 36295:return Jg;case 36296:return Qg;case 35678:case 36198:case 36298:case 36306:case 35682:return t0;case 35679:case 36299:case 36307:return e0;case 35680:case 36300:case 36308:case 36293:return n0;case 36289:case 36303:case 36311:case 36292:return i0}}function o0(s,t){s.uniform1fv(this.addr,t)}function r0(s,t){const e=$i(t,this.size,2);s.uniform2fv(this.addr,e)}function a0(s,t){const e=$i(t,this.size,3);s.uniform3fv(this.addr,e)}function l0(s,t){const e=$i(t,this.size,4);s.uniform4fv(this.addr,e)}function c0(s,t){const e=$i(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function d0(s,t){const e=$i(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function h0(s,t){const e=$i(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function u0(s,t){s.uniform1iv(this.addr,t)}function f0(s,t){s.uniform2iv(this.addr,t)}function p0(s,t){s.uniform3iv(this.addr,t)}function m0(s,t){s.uniform4iv(this.addr,t)}function g0(s,t){s.uniform1uiv(this.addr,t)}function v0(s,t){s.uniform2uiv(this.addr,t)}function x0(s,t){s.uniform3uiv(this.addr,t)}function y0(s,t){s.uniform4uiv(this.addr,t)}function b0(s,t,e){const n=this.cache,i=t.length,o=Xo(e,i);_e(n,o)||(s.uniform1iv(this.addr,o),Se(n,o));for(let r=0;r!==i;++r)e.setTexture2D(t[r]||ih,o[r])}function _0(s,t,e){const n=this.cache,i=t.length,o=Xo(e,i);_e(n,o)||(s.uniform1iv(this.addr,o),Se(n,o));for(let r=0;r!==i;++r)e.setTexture3D(t[r]||oh,o[r])}function S0(s,t,e){const n=this.cache,i=t.length,o=Xo(e,i);_e(n,o)||(s.uniform1iv(this.addr,o),Se(n,o));for(let r=0;r!==i;++r)e.setTextureCube(t[r]||rh,o[r])}function M0(s,t,e){const n=this.cache,i=t.length,o=Xo(e,i);_e(n,o)||(s.uniform1iv(this.addr,o),Se(n,o));for(let r=0;r!==i;++r)e.setTexture2DArray(t[r]||sh,o[r])}function w0(s){switch(s){case 5126:return o0;case 35664:return r0;case 35665:return a0;case 35666:return l0;case 35674:return c0;case 35675:return d0;case 35676:return h0;case 5124:case 35670:return u0;case 35667:case 35671:return f0;case 35668:case 35672:return p0;case 35669:case 35673:return m0;case 5125:return g0;case 36294:return v0;case 36295:return x0;case 36296:return y0;case 35678:case 36198:case 36298:case 36306:case 35682:return b0;case 35679:case 36299:case 36307:return _0;case 35680:case 36300:case 36308:case 36293:return S0;case 36289:case 36303:case 36311:case 36292:return M0}}class E0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=s0(e.type)}}class T0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=w0(e.type)}}class A0{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let o=0,r=i.length;o!==r;++o){const a=i[o];a.setValue(t,e[a.id],n)}}}const Lr=/(\w+)(\])?(\[|\.)?/g;function vc(s,t){s.seq.push(t),s.map[t.id]=t}function C0(s,t,e){const n=s.name,i=n.length;for(Lr.lastIndex=0;;){const o=Lr.exec(n),r=Lr.lastIndex;let a=o[1];const l=o[2]==="]",c=o[3];if(l&&(a=a|0),c===void 0||c==="["&&r+2===i){vc(e,c===void 0?new E0(a,s,t):new T0(a,s,t));break}else{let h=e.map[a];h===void 0&&(h=new A0(a),vc(e,h)),e=h}}}class Eo{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const o=t.getActiveUniform(e,i),r=t.getUniformLocation(e,o.name);C0(o,r,this)}}setValue(t,e,n,i){const o=this.map[e];o!==void 0&&o.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let o=0,r=e.length;o!==r;++o){const a=e[o],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,o=t.length;i!==o;++i){const r=t[i];r.id in e&&n.push(r)}return n}}function xc(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const R0=37297;let P0=0;function L0(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),o=Math.min(t+6,e.length);for(let r=i;r<o;r++){const a=r+1;n.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return n.join(`
`)}const yc=new Gt;function I0(s){te._getMatrix(yc,te.workingColorSpace,s);const t=`mat3( ${yc.elements.map(e=>e.toFixed(4))} )`;switch(te.getTransfer(s)){case Co:return[t,"LinearTransferOETF"];case oe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function bc(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const o=/ERROR: 0:(\d+)/.exec(i);if(o){const r=parseInt(o[1]);return e.toUpperCase()+`

`+i+`

`+L0(s.getShaderSource(t),r)}else return i}function D0(s,t){const e=I0(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function k0(s,t){let e;switch(t){case Zh:e="Linear";break;case Jh:e="Reinhard";break;case Qh:e="Cineon";break;case bd:e="ACESFilmic";break;case eu:e="AgX";break;case nu:e="Neutral";break;case tu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const oo=new N;function N0(){te.getLuminanceCoefficients(oo);const s=oo.x.toFixed(4),t=oo.y.toFixed(4),e=oo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function z0(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(as).join(`
`)}function O0(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function U0(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const o=s.getActiveAttrib(t,i),r=o.name;let a=1;o.type===s.FLOAT_MAT2&&(a=2),o.type===s.FLOAT_MAT3&&(a=3),o.type===s.FLOAT_MAT4&&(a=4),e[r]={type:o.type,location:s.getAttribLocation(t,r),locationSize:a}}return e}function as(s){return s!==""}function _c(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Sc(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const B0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ia(s){return s.replace(B0,V0)}const F0=new Map;function V0(s,t){let e=$t[t];if(e===void 0){const n=F0.get(t);if(n!==void 0)e=$t[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Ia(e)}const H0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Mc(s){return s.replace(H0,G0)}function G0(s,t,e,n){let i="";for(let o=parseInt(t);o<parseInt(e);o++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return i}function wc(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function W0(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===vd?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===xd?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===bn&&(t="SHADOWMAP_TYPE_VSM"),t}function X0(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Ui:case Bi:t="ENVMAP_TYPE_CUBE";break;case Go:t="ENVMAP_TYPE_CUBE_UV";break}return t}function $0(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Bi:t="ENVMAP_MODE_REFRACTION";break}return t}function q0(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case yd:t="ENVMAP_BLENDING_MULTIPLY";break;case Kh:t="ENVMAP_BLENDING_MIX";break;case Yh:t="ENVMAP_BLENDING_ADD";break}return t}function j0(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function K0(s,t,e,n){const i=s.getContext(),o=e.defines;let r=e.vertexShader,a=e.fragmentShader;const l=W0(e),c=X0(e),d=$0(e),h=q0(e),u=j0(e),p=z0(e),g=O0(o),v=i.createProgram();let m,f,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(as).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(as).join(`
`),f.length>0&&(f+=`
`)):(m=[wc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+d:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(as).join(`
`),f=[wc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+d:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==On?"#define TONE_MAPPING":"",e.toneMapping!==On?$t.tonemapping_pars_fragment:"",e.toneMapping!==On?k0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",$t.colorspace_pars_fragment,D0("linearToOutputTexel",e.outputColorSpace),N0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(as).join(`
`)),r=Ia(r),r=_c(r,e),r=Sc(r,e),a=Ia(a),a=_c(a,e),a=Sc(a,e),r=Mc(r),a=Mc(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",e.glslVersion===Ml?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ml?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const b=y+m+r,x=y+f+a,w=xc(i,i.VERTEX_SHADER,b),M=xc(i,i.FRAGMENT_SHADER,x);i.attachShader(v,w),i.attachShader(v,M),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function T(C){if(s.debug.checkShaderErrors){const I=i.getProgramInfoLog(v).trim(),D=i.getShaderInfoLog(w).trim(),z=i.getShaderInfoLog(M).trim();let V=!0,G=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(V=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,w,M);else{const W=bc(i,w,"vertex"),O=bc(i,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+I+`
`+W+`
`+O)}else I!==""?console.warn("THREE.WebGLProgram: Program Info Log:",I):(D===""||z==="")&&(G=!1);G&&(C.diagnostics={runnable:V,programLog:I,vertexShader:{log:D,prefix:m},fragmentShader:{log:z,prefix:f}})}i.deleteShader(w),i.deleteShader(M),R=new Eo(i,v),S=U0(i,v)}let R;this.getUniforms=function(){return R===void 0&&T(this),R};let S;this.getAttributes=function(){return S===void 0&&T(this),S};let _=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=i.getProgramParameter(v,R0)),_},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=P0++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=w,this.fragmentShader=M,this}let Y0=0;class Z0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),o=this._getShaderStage(n),r=this._getShaderCacheForMaterial(t);return r.has(i)===!1&&(r.add(i),i.usedTimes++),r.has(o)===!1&&(r.add(o),o.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new J0(t),e.set(t,n)),n}}class J0{constructor(t){this.id=Y0++,this.code=t,this.usedTimes=0}}function Q0(s,t,e,n,i,o,r){const a=new Nd,l=new Z0,c=new Set,d=[],h=i.logarithmicDepthBuffer,u=i.vertexTextures;let p=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(S){return c.add(S),S===0?"uv":`uv${S}`}function m(S,_,C,I,D){const z=I.fog,V=D.geometry,G=S.isMeshStandardMaterial?I.environment:null,W=(S.isMeshStandardMaterial?e:t).get(S.envMap||G),O=W&&W.mapping===Go?W.image.height:null,j=g[S.type];S.precision!==null&&(p=i.getMaxPrecision(S.precision),p!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",p,"instead."));const K=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,Q=K!==void 0?K.length:0;let ct=0;V.morphAttributes.position!==void 0&&(ct=1),V.morphAttributes.normal!==void 0&&(ct=2),V.morphAttributes.color!==void 0&&(ct=3);let Lt,X,st,dt;if(j){const se=dn[j];Lt=se.vertexShader,X=se.fragmentShader}else Lt=S.vertexShader,X=S.fragmentShader,l.update(S),st=l.getVertexShaderID(S),dt=l.getFragmentShaderID(S);const at=s.getRenderTarget(),Mt=s.state.buffers.depth.getReversed(),Ot=D.isInstancedMesh===!0,It=D.isBatchedMesh===!0,Vt=!!S.map,jt=!!S.matcap,Ft=!!W,k=!!S.aoMap,ee=!!S.lightMap,it=!!S.bumpMap,ot=!!S.normalMap,tt=!!S.displacementMap,mt=!!S.emissiveMap,et=!!S.metalnessMap,L=!!S.roughnessMap,A=S.anisotropy>0,F=S.clearcoat>0,Y=S.dispersion>0,nt=S.iridescence>0,J=S.sheen>0,Pt=S.transmission>0,pt=A&&!!S.anisotropyMap,wt=F&&!!S.clearcoatMap,Kt=F&&!!S.clearcoatNormalMap,ut=F&&!!S.clearcoatRoughnessMap,Tt=nt&&!!S.iridescenceMap,Nt=nt&&!!S.iridescenceThicknessMap,zt=J&&!!S.sheenColorMap,Et=J&&!!S.sheenRoughnessMap,Yt=!!S.specularMap,Xt=!!S.specularColorMap,de=!!S.specularIntensityMap,U=Pt&&!!S.transmissionMap,xt=Pt&&!!S.thicknessMap,Z=!!S.gradientMap,rt=!!S.alphaMap,bt=S.alphaTest>0,yt=!!S.alphaHash,Ht=!!S.extensions;let me=On;S.toneMapped&&(at===null||at.isXRRenderTarget===!0)&&(me=s.toneMapping);const Ee={shaderID:j,shaderType:S.type,shaderName:S.name,vertexShader:Lt,fragmentShader:X,defines:S.defines,customVertexShaderID:st,customFragmentShaderID:dt,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:p,batching:It,batchingColor:It&&D._colorsTexture!==null,instancing:Ot,instancingColor:Ot&&D.instanceColor!==null,instancingMorph:Ot&&D.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:at===null?s.outputColorSpace:at.isXRRenderTarget===!0?at.texture.colorSpace:Fi,alphaToCoverage:!!S.alphaToCoverage,map:Vt,matcap:jt,envMap:Ft,envMapMode:Ft&&W.mapping,envMapCubeUVHeight:O,aoMap:k,lightMap:ee,bumpMap:it,normalMap:ot,displacementMap:u&&tt,emissiveMap:mt,normalMapObjectSpace:ot&&S.normalMapType===ru,normalMapTangentSpace:ot&&S.normalMapType===Ld,metalnessMap:et,roughnessMap:L,anisotropy:A,anisotropyMap:pt,clearcoat:F,clearcoatMap:wt,clearcoatNormalMap:Kt,clearcoatRoughnessMap:ut,dispersion:Y,iridescence:nt,iridescenceMap:Tt,iridescenceThicknessMap:Nt,sheen:J,sheenColorMap:zt,sheenRoughnessMap:Et,specularMap:Yt,specularColorMap:Xt,specularIntensityMap:de,transmission:Pt,transmissionMap:U,thicknessMap:xt,gradientMap:Z,opaque:S.transparent===!1&&S.blending===ki&&S.alphaToCoverage===!1,alphaMap:rt,alphaTest:bt,alphaHash:yt,combine:S.combine,mapUv:Vt&&v(S.map.channel),aoMapUv:k&&v(S.aoMap.channel),lightMapUv:ee&&v(S.lightMap.channel),bumpMapUv:it&&v(S.bumpMap.channel),normalMapUv:ot&&v(S.normalMap.channel),displacementMapUv:tt&&v(S.displacementMap.channel),emissiveMapUv:mt&&v(S.emissiveMap.channel),metalnessMapUv:et&&v(S.metalnessMap.channel),roughnessMapUv:L&&v(S.roughnessMap.channel),anisotropyMapUv:pt&&v(S.anisotropyMap.channel),clearcoatMapUv:wt&&v(S.clearcoatMap.channel),clearcoatNormalMapUv:Kt&&v(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ut&&v(S.clearcoatRoughnessMap.channel),iridescenceMapUv:Tt&&v(S.iridescenceMap.channel),iridescenceThicknessMapUv:Nt&&v(S.iridescenceThicknessMap.channel),sheenColorMapUv:zt&&v(S.sheenColorMap.channel),sheenRoughnessMapUv:Et&&v(S.sheenRoughnessMap.channel),specularMapUv:Yt&&v(S.specularMap.channel),specularColorMapUv:Xt&&v(S.specularColorMap.channel),specularIntensityMapUv:de&&v(S.specularIntensityMap.channel),transmissionMapUv:U&&v(S.transmissionMap.channel),thicknessMapUv:xt&&v(S.thicknessMap.channel),alphaMapUv:rt&&v(S.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(ot||A),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!V.attributes.uv&&(Vt||rt),fog:!!z,useFog:S.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Mt,skinning:D.isSkinnedMesh===!0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:ct,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:S.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:me,decodeVideoTexture:Vt&&S.map.isVideoTexture===!0&&te.getTransfer(S.map.colorSpace)===oe,decodeVideoTextureEmissive:mt&&S.emissiveMap.isVideoTexture===!0&&te.getTransfer(S.emissiveMap.colorSpace)===oe,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===sn,flipSided:S.side===Oe,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:Ht&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&S.extensions.multiDraw===!0||It)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return Ee.vertexUv1s=c.has(1),Ee.vertexUv2s=c.has(2),Ee.vertexUv3s=c.has(3),c.clear(),Ee}function f(S){const _=[];if(S.shaderID?_.push(S.shaderID):(_.push(S.customVertexShaderID),_.push(S.customFragmentShaderID)),S.defines!==void 0)for(const C in S.defines)_.push(C),_.push(S.defines[C]);return S.isRawShaderMaterial===!1&&(y(_,S),b(_,S),_.push(s.outputColorSpace)),_.push(S.customProgramCacheKey),_.join()}function y(S,_){S.push(_.precision),S.push(_.outputColorSpace),S.push(_.envMapMode),S.push(_.envMapCubeUVHeight),S.push(_.mapUv),S.push(_.alphaMapUv),S.push(_.lightMapUv),S.push(_.aoMapUv),S.push(_.bumpMapUv),S.push(_.normalMapUv),S.push(_.displacementMapUv),S.push(_.emissiveMapUv),S.push(_.metalnessMapUv),S.push(_.roughnessMapUv),S.push(_.anisotropyMapUv),S.push(_.clearcoatMapUv),S.push(_.clearcoatNormalMapUv),S.push(_.clearcoatRoughnessMapUv),S.push(_.iridescenceMapUv),S.push(_.iridescenceThicknessMapUv),S.push(_.sheenColorMapUv),S.push(_.sheenRoughnessMapUv),S.push(_.specularMapUv),S.push(_.specularColorMapUv),S.push(_.specularIntensityMapUv),S.push(_.transmissionMapUv),S.push(_.thicknessMapUv),S.push(_.combine),S.push(_.fogExp2),S.push(_.sizeAttenuation),S.push(_.morphTargetsCount),S.push(_.morphAttributeCount),S.push(_.numDirLights),S.push(_.numPointLights),S.push(_.numSpotLights),S.push(_.numSpotLightMaps),S.push(_.numHemiLights),S.push(_.numRectAreaLights),S.push(_.numDirLightShadows),S.push(_.numPointLightShadows),S.push(_.numSpotLightShadows),S.push(_.numSpotLightShadowsWithMaps),S.push(_.numLightProbes),S.push(_.shadowMapType),S.push(_.toneMapping),S.push(_.numClippingPlanes),S.push(_.numClipIntersection),S.push(_.depthPacking)}function b(S,_){a.disableAll(),_.supportsVertexTextures&&a.enable(0),_.instancing&&a.enable(1),_.instancingColor&&a.enable(2),_.instancingMorph&&a.enable(3),_.matcap&&a.enable(4),_.envMap&&a.enable(5),_.normalMapObjectSpace&&a.enable(6),_.normalMapTangentSpace&&a.enable(7),_.clearcoat&&a.enable(8),_.iridescence&&a.enable(9),_.alphaTest&&a.enable(10),_.vertexColors&&a.enable(11),_.vertexAlphas&&a.enable(12),_.vertexUv1s&&a.enable(13),_.vertexUv2s&&a.enable(14),_.vertexUv3s&&a.enable(15),_.vertexTangents&&a.enable(16),_.anisotropy&&a.enable(17),_.alphaHash&&a.enable(18),_.batching&&a.enable(19),_.dispersion&&a.enable(20),_.batchingColor&&a.enable(21),S.push(a.mask),a.disableAll(),_.fog&&a.enable(0),_.useFog&&a.enable(1),_.flatShading&&a.enable(2),_.logarithmicDepthBuffer&&a.enable(3),_.reverseDepthBuffer&&a.enable(4),_.skinning&&a.enable(5),_.morphTargets&&a.enable(6),_.morphNormals&&a.enable(7),_.morphColors&&a.enable(8),_.premultipliedAlpha&&a.enable(9),_.shadowMapEnabled&&a.enable(10),_.doubleSided&&a.enable(11),_.flipSided&&a.enable(12),_.useDepthPacking&&a.enable(13),_.dithering&&a.enable(14),_.transmission&&a.enable(15),_.sheen&&a.enable(16),_.opaque&&a.enable(17),_.pointsUvs&&a.enable(18),_.decodeVideoTexture&&a.enable(19),_.decodeVideoTextureEmissive&&a.enable(20),_.alphaToCoverage&&a.enable(21),S.push(a.mask)}function x(S){const _=g[S.type];let C;if(_){const I=dn[_];C=Uu.clone(I.uniforms)}else C=S.uniforms;return C}function w(S,_){let C;for(let I=0,D=d.length;I<D;I++){const z=d[I];if(z.cacheKey===_){C=z,++C.usedTimes;break}}return C===void 0&&(C=new K0(s,_,S,o),d.push(C)),C}function M(S){if(--S.usedTimes===0){const _=d.indexOf(S);d[_]=d[d.length-1],d.pop(),S.destroy()}}function T(S){l.remove(S)}function R(){l.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:x,acquireProgram:w,releaseProgram:M,releaseShaderCache:T,programs:d,dispose:R}}function tv(){let s=new WeakMap;function t(r){return s.has(r)}function e(r){let a=s.get(r);return a===void 0&&(a={},s.set(r,a)),a}function n(r){s.delete(r)}function i(r,a,l){s.get(r)[a]=l}function o(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:o}}function ev(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function Ec(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Tc(){const s=[];let t=0;const e=[],n=[],i=[];function o(){t=0,e.length=0,n.length=0,i.length=0}function r(h,u,p,g,v,m){let f=s[t];return f===void 0?(f={id:h.id,object:h,geometry:u,material:p,groupOrder:g,renderOrder:h.renderOrder,z:v,group:m},s[t]=f):(f.id=h.id,f.object=h,f.geometry=u,f.material=p,f.groupOrder=g,f.renderOrder=h.renderOrder,f.z=v,f.group=m),t++,f}function a(h,u,p,g,v,m){const f=r(h,u,p,g,v,m);p.transmission>0?n.push(f):p.transparent===!0?i.push(f):e.push(f)}function l(h,u,p,g,v,m){const f=r(h,u,p,g,v,m);p.transmission>0?n.unshift(f):p.transparent===!0?i.unshift(f):e.unshift(f)}function c(h,u){e.length>1&&e.sort(h||ev),n.length>1&&n.sort(u||Ec),i.length>1&&i.sort(u||Ec)}function d(){for(let h=t,u=s.length;h<u;h++){const p=s[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:o,push:a,unshift:l,finish:d,sort:c}}function nv(){let s=new WeakMap;function t(n,i){const o=s.get(n);let r;return o===void 0?(r=new Tc,s.set(n,[r])):i>=o.length?(r=new Tc,o.push(r)):r=o[i],r}function e(){s=new WeakMap}return{get:t,dispose:e}}function iv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new N,color:new Wt};break;case"SpotLight":e={position:new N,direction:new N,color:new Wt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new Wt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new Wt,groundColor:new Wt};break;case"RectAreaLight":e={color:new Wt,position:new N,halfWidth:new N,halfHeight:new N};break}return s[t.id]=e,e}}}function sv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ft};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ft};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ft,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let ov=0;function rv(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function av(s){const t=new iv,e=sv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new N);const i=new N,o=new le,r=new le;function a(c){let d=0,h=0,u=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let p=0,g=0,v=0,m=0,f=0,y=0,b=0,x=0,w=0,M=0,T=0;c.sort(rv);for(let S=0,_=c.length;S<_;S++){const C=c[S],I=C.color,D=C.intensity,z=C.distance,V=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)d+=I.r*D,h+=I.g*D,u+=I.b*D;else if(C.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(C.sh.coefficients[G],D);T++}else if(C.isDirectionalLight){const G=t.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const W=C.shadow,O=e.get(C);O.shadowIntensity=W.intensity,O.shadowBias=W.bias,O.shadowNormalBias=W.normalBias,O.shadowRadius=W.radius,O.shadowMapSize=W.mapSize,n.directionalShadow[p]=O,n.directionalShadowMap[p]=V,n.directionalShadowMatrix[p]=C.shadow.matrix,y++}n.directional[p]=G,p++}else if(C.isSpotLight){const G=t.get(C);G.position.setFromMatrixPosition(C.matrixWorld),G.color.copy(I).multiplyScalar(D),G.distance=z,G.coneCos=Math.cos(C.angle),G.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),G.decay=C.decay,n.spot[v]=G;const W=C.shadow;if(C.map&&(n.spotLightMap[w]=C.map,w++,W.updateMatrices(C),C.castShadow&&M++),n.spotLightMatrix[v]=W.matrix,C.castShadow){const O=e.get(C);O.shadowIntensity=W.intensity,O.shadowBias=W.bias,O.shadowNormalBias=W.normalBias,O.shadowRadius=W.radius,O.shadowMapSize=W.mapSize,n.spotShadow[v]=O,n.spotShadowMap[v]=V,x++}v++}else if(C.isRectAreaLight){const G=t.get(C);G.color.copy(I).multiplyScalar(D),G.halfWidth.set(C.width*.5,0,0),G.halfHeight.set(0,C.height*.5,0),n.rectArea[m]=G,m++}else if(C.isPointLight){const G=t.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),G.distance=C.distance,G.decay=C.decay,C.castShadow){const W=C.shadow,O=e.get(C);O.shadowIntensity=W.intensity,O.shadowBias=W.bias,O.shadowNormalBias=W.normalBias,O.shadowRadius=W.radius,O.shadowMapSize=W.mapSize,O.shadowCameraNear=W.camera.near,O.shadowCameraFar=W.camera.far,n.pointShadow[g]=O,n.pointShadowMap[g]=V,n.pointShadowMatrix[g]=C.shadow.matrix,b++}n.point[g]=G,g++}else if(C.isHemisphereLight){const G=t.get(C);G.skyColor.copy(C.color).multiplyScalar(D),G.groundColor.copy(C.groundColor).multiplyScalar(D),n.hemi[f]=G,f++}}m>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=gt.LTC_FLOAT_1,n.rectAreaLTC2=gt.LTC_FLOAT_2):(n.rectAreaLTC1=gt.LTC_HALF_1,n.rectAreaLTC2=gt.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=h,n.ambient[2]=u;const R=n.hash;(R.directionalLength!==p||R.pointLength!==g||R.spotLength!==v||R.rectAreaLength!==m||R.hemiLength!==f||R.numDirectionalShadows!==y||R.numPointShadows!==b||R.numSpotShadows!==x||R.numSpotMaps!==w||R.numLightProbes!==T)&&(n.directional.length=p,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=f,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=b,n.pointShadowMap.length=b,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=b,n.spotLightMatrix.length=x+w-M,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=M,n.numLightProbes=T,R.directionalLength=p,R.pointLength=g,R.spotLength=v,R.rectAreaLength=m,R.hemiLength=f,R.numDirectionalShadows=y,R.numPointShadows=b,R.numSpotShadows=x,R.numSpotMaps=w,R.numLightProbes=T,n.version=ov++)}function l(c,d){let h=0,u=0,p=0,g=0,v=0;const m=d.matrixWorldInverse;for(let f=0,y=c.length;f<y;f++){const b=c[f];if(b.isDirectionalLight){const x=n.directional[h];x.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),h++}else if(b.isSpotLight){const x=n.spot[p];x.position.setFromMatrixPosition(b.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),p++}else if(b.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(b.matrixWorld),x.position.applyMatrix4(m),r.identity(),o.copy(b.matrixWorld),o.premultiply(m),r.extractRotation(o),x.halfWidth.set(b.width*.5,0,0),x.halfHeight.set(0,b.height*.5,0),x.halfWidth.applyMatrix4(r),x.halfHeight.applyMatrix4(r),g++}else if(b.isPointLight){const x=n.point[u];x.position.setFromMatrixPosition(b.matrixWorld),x.position.applyMatrix4(m),u++}else if(b.isHemisphereLight){const x=n.hemi[v];x.direction.setFromMatrixPosition(b.matrixWorld),x.direction.transformDirection(m),v++}}}return{setup:a,setupView:l,state:n}}function Ac(s){const t=new av(s),e=[],n=[];function i(d){c.camera=d,e.length=0,n.length=0}function o(d){e.push(d)}function r(d){n.push(d)}function a(){t.setup(e)}function l(d){t.setupView(e,d)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:a,setupLightsView:l,pushLight:o,pushShadow:r}}function lv(s){let t=new WeakMap;function e(i,o=0){const r=t.get(i);let a;return r===void 0?(a=new Ac(s),t.set(i,[a])):o>=r.length?(a=new Ac(s),r.push(a)):a=r[o],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const cv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,dv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function hv(s,t,e){let n=new Ka;const i=new ft,o=new ft,r=new ae,a=new Lf({depthPacking:ou}),l=new If,c={},d=e.maxTextureSize,h={[Fn]:Oe,[Oe]:Fn,[sn]:sn},u=new Hn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ft},radius:{value:4}},vertexShader:cv,fragmentShader:dv}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const g=new Pe;g.setAttribute("position",new an(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new lt(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=vd;let f=this.type;this.render=function(M,T,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;const S=s.getRenderTarget(),_=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),I=s.state;I.setBlending(zn),I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);const D=f!==bn&&this.type===bn,z=f===bn&&this.type!==bn;for(let V=0,G=M.length;V<G;V++){const W=M[V],O=W.shadow;if(O===void 0){console.warn("THREE.WebGLShadowMap:",W,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;i.copy(O.mapSize);const j=O.getFrameExtents();if(i.multiply(j),o.copy(O.mapSize),(i.x>d||i.y>d)&&(i.x>d&&(o.x=Math.floor(d/j.x),i.x=o.x*j.x,O.mapSize.x=o.x),i.y>d&&(o.y=Math.floor(d/j.y),i.y=o.y*j.y,O.mapSize.y=o.y)),O.map===null||D===!0||z===!0){const Q=this.type!==bn?{minFilter:Xe,magFilter:Xe}:{};O.map!==null&&O.map.dispose(),O.map=new ri(i.x,i.y,Q),O.map.texture.name=W.name+".shadowMap",O.camera.updateProjectionMatrix()}s.setRenderTarget(O.map),s.clear();const K=O.getViewportCount();for(let Q=0;Q<K;Q++){const ct=O.getViewport(Q);r.set(o.x*ct.x,o.y*ct.y,o.x*ct.z,o.y*ct.w),I.viewport(r),O.updateMatrices(W,Q),n=O.getFrustum(),x(T,R,O.camera,W,this.type)}O.isPointLightShadow!==!0&&this.type===bn&&y(O,R),O.needsUpdate=!1}f=this.type,m.needsUpdate=!1,s.setRenderTarget(S,_,C)};function y(M,T){const R=t.update(v);u.defines.VSM_SAMPLES!==M.blurSamples&&(u.defines.VSM_SAMPLES=M.blurSamples,p.defines.VSM_SAMPLES=M.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new ri(i.x,i.y)),u.uniforms.shadow_pass.value=M.map.texture,u.uniforms.resolution.value=M.mapSize,u.uniforms.radius.value=M.radius,s.setRenderTarget(M.mapPass),s.clear(),s.renderBufferDirect(T,null,R,u,v,null),p.uniforms.shadow_pass.value=M.mapPass.texture,p.uniforms.resolution.value=M.mapSize,p.uniforms.radius.value=M.radius,s.setRenderTarget(M.map),s.clear(),s.renderBufferDirect(T,null,R,p,v,null)}function b(M,T,R,S){let _=null;const C=R.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(C!==void 0)_=C;else if(_=R.isPointLight===!0?l:a,s.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const I=_.uuid,D=T.uuid;let z=c[I];z===void 0&&(z={},c[I]=z);let V=z[D];V===void 0&&(V=_.clone(),z[D]=V,T.addEventListener("dispose",w)),_=V}if(_.visible=T.visible,_.wireframe=T.wireframe,S===bn?_.side=T.shadowSide!==null?T.shadowSide:T.side:_.side=T.shadowSide!==null?T.shadowSide:h[T.side],_.alphaMap=T.alphaMap,_.alphaTest=T.alphaTest,_.map=T.map,_.clipShadows=T.clipShadows,_.clippingPlanes=T.clippingPlanes,_.clipIntersection=T.clipIntersection,_.displacementMap=T.displacementMap,_.displacementScale=T.displacementScale,_.displacementBias=T.displacementBias,_.wireframeLinewidth=T.wireframeLinewidth,_.linewidth=T.linewidth,R.isPointLight===!0&&_.isMeshDistanceMaterial===!0){const I=s.properties.get(_);I.light=R}return _}function x(M,T,R,S,_){if(M.visible===!1)return;if(M.layers.test(T.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&_===bn)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,M.matrixWorld);const D=t.update(M),z=M.material;if(Array.isArray(z)){const V=D.groups;for(let G=0,W=V.length;G<W;G++){const O=V[G],j=z[O.materialIndex];if(j&&j.visible){const K=b(M,j,S,_);M.onBeforeShadow(s,M,T,R,D,K,O),s.renderBufferDirect(R,null,D,K,M,O),M.onAfterShadow(s,M,T,R,D,K,O)}}}else if(z.visible){const V=b(M,z,S,_);M.onBeforeShadow(s,M,T,R,D,V,null),s.renderBufferDirect(R,null,D,V,M,null),M.onAfterShadow(s,M,T,R,D,V,null)}}const I=M.children;for(let D=0,z=I.length;D<z;D++)x(I[D],T,R,S,_)}function w(M){M.target.removeEventListener("dispose",w);for(const R in c){const S=c[R],_=M.target.uuid;_ in S&&(S[_].dispose(),delete S[_])}}}const uv={[$r]:qr,[jr]:Zr,[Kr]:Jr,[Oi]:Yr,[qr]:$r,[Zr]:jr,[Jr]:Kr,[Yr]:Oi};function fv(s,t){function e(){let U=!1;const xt=new ae;let Z=null;const rt=new ae(0,0,0,0);return{setMask:function(bt){Z!==bt&&!U&&(s.colorMask(bt,bt,bt,bt),Z=bt)},setLocked:function(bt){U=bt},setClear:function(bt,yt,Ht,me,Ee){Ee===!0&&(bt*=me,yt*=me,Ht*=me),xt.set(bt,yt,Ht,me),rt.equals(xt)===!1&&(s.clearColor(bt,yt,Ht,me),rt.copy(xt))},reset:function(){U=!1,Z=null,rt.set(-1,0,0,0)}}}function n(){let U=!1,xt=!1,Z=null,rt=null,bt=null;return{setReversed:function(yt){if(xt!==yt){const Ht=t.get("EXT_clip_control");yt?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT),xt=yt;const me=bt;bt=null,this.setClear(me)}},getReversed:function(){return xt},setTest:function(yt){yt?at(s.DEPTH_TEST):Mt(s.DEPTH_TEST)},setMask:function(yt){Z!==yt&&!U&&(s.depthMask(yt),Z=yt)},setFunc:function(yt){if(xt&&(yt=uv[yt]),rt!==yt){switch(yt){case $r:s.depthFunc(s.NEVER);break;case qr:s.depthFunc(s.ALWAYS);break;case jr:s.depthFunc(s.LESS);break;case Oi:s.depthFunc(s.LEQUAL);break;case Kr:s.depthFunc(s.EQUAL);break;case Yr:s.depthFunc(s.GEQUAL);break;case Zr:s.depthFunc(s.GREATER);break;case Jr:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}rt=yt}},setLocked:function(yt){U=yt},setClear:function(yt){bt!==yt&&(xt&&(yt=1-yt),s.clearDepth(yt),bt=yt)},reset:function(){U=!1,Z=null,rt=null,bt=null,xt=!1}}}function i(){let U=!1,xt=null,Z=null,rt=null,bt=null,yt=null,Ht=null,me=null,Ee=null;return{setTest:function(se){U||(se?at(s.STENCIL_TEST):Mt(s.STENCIL_TEST))},setMask:function(se){xt!==se&&!U&&(s.stencilMask(se),xt=se)},setFunc:function(se,Ze,pn){(Z!==se||rt!==Ze||bt!==pn)&&(s.stencilFunc(se,Ze,pn),Z=se,rt=Ze,bt=pn)},setOp:function(se,Ze,pn){(yt!==se||Ht!==Ze||me!==pn)&&(s.stencilOp(se,Ze,pn),yt=se,Ht=Ze,me=pn)},setLocked:function(se){U=se},setClear:function(se){Ee!==se&&(s.clearStencil(se),Ee=se)},reset:function(){U=!1,xt=null,Z=null,rt=null,bt=null,yt=null,Ht=null,me=null,Ee=null}}}const o=new e,r=new n,a=new i,l=new WeakMap,c=new WeakMap;let d={},h={},u=new WeakMap,p=[],g=null,v=!1,m=null,f=null,y=null,b=null,x=null,w=null,M=null,T=new Wt(0,0,0),R=0,S=!1,_=null,C=null,I=null,D=null,z=null;const V=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,W=0;const O=s.getParameter(s.VERSION);O.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(O)[1]),G=W>=1):O.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),G=W>=2);let j=null,K={};const Q=s.getParameter(s.SCISSOR_BOX),ct=s.getParameter(s.VIEWPORT),Lt=new ae().fromArray(Q),X=new ae().fromArray(ct);function st(U,xt,Z,rt){const bt=new Uint8Array(4),yt=s.createTexture();s.bindTexture(U,yt),s.texParameteri(U,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(U,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ht=0;Ht<Z;Ht++)U===s.TEXTURE_3D||U===s.TEXTURE_2D_ARRAY?s.texImage3D(xt,0,s.RGBA,1,1,rt,0,s.RGBA,s.UNSIGNED_BYTE,bt):s.texImage2D(xt+Ht,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,bt);return yt}const dt={};dt[s.TEXTURE_2D]=st(s.TEXTURE_2D,s.TEXTURE_2D,1),dt[s.TEXTURE_CUBE_MAP]=st(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),dt[s.TEXTURE_2D_ARRAY]=st(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),dt[s.TEXTURE_3D]=st(s.TEXTURE_3D,s.TEXTURE_3D,1,1),o.setClear(0,0,0,1),r.setClear(1),a.setClear(0),at(s.DEPTH_TEST),r.setFunc(Oi),it(!1),ot(vl),at(s.CULL_FACE),k(zn);function at(U){d[U]!==!0&&(s.enable(U),d[U]=!0)}function Mt(U){d[U]!==!1&&(s.disable(U),d[U]=!1)}function Ot(U,xt){return h[U]!==xt?(s.bindFramebuffer(U,xt),h[U]=xt,U===s.DRAW_FRAMEBUFFER&&(h[s.FRAMEBUFFER]=xt),U===s.FRAMEBUFFER&&(h[s.DRAW_FRAMEBUFFER]=xt),!0):!1}function It(U,xt){let Z=p,rt=!1;if(U){Z=u.get(xt),Z===void 0&&(Z=[],u.set(xt,Z));const bt=U.textures;if(Z.length!==bt.length||Z[0]!==s.COLOR_ATTACHMENT0){for(let yt=0,Ht=bt.length;yt<Ht;yt++)Z[yt]=s.COLOR_ATTACHMENT0+yt;Z.length=bt.length,rt=!0}}else Z[0]!==s.BACK&&(Z[0]=s.BACK,rt=!0);rt&&s.drawBuffers(Z)}function Vt(U){return g!==U?(s.useProgram(U),g=U,!0):!1}const jt={[Qn]:s.FUNC_ADD,[Ih]:s.FUNC_SUBTRACT,[Dh]:s.FUNC_REVERSE_SUBTRACT};jt[kh]=s.MIN,jt[Nh]=s.MAX;const Ft={[zh]:s.ZERO,[Oh]:s.ONE,[Uh]:s.SRC_COLOR,[Wr]:s.SRC_ALPHA,[Wh]:s.SRC_ALPHA_SATURATE,[Hh]:s.DST_COLOR,[Fh]:s.DST_ALPHA,[Bh]:s.ONE_MINUS_SRC_COLOR,[Xr]:s.ONE_MINUS_SRC_ALPHA,[Gh]:s.ONE_MINUS_DST_COLOR,[Vh]:s.ONE_MINUS_DST_ALPHA,[Xh]:s.CONSTANT_COLOR,[$h]:s.ONE_MINUS_CONSTANT_COLOR,[qh]:s.CONSTANT_ALPHA,[jh]:s.ONE_MINUS_CONSTANT_ALPHA};function k(U,xt,Z,rt,bt,yt,Ht,me,Ee,se){if(U===zn){v===!0&&(Mt(s.BLEND),v=!1);return}if(v===!1&&(at(s.BLEND),v=!0),U!==Lh){if(U!==m||se!==S){if((f!==Qn||x!==Qn)&&(s.blendEquation(s.FUNC_ADD),f=Qn,x=Qn),se)switch(U){case ki:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case xl:s.blendFunc(s.ONE,s.ONE);break;case yl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case bl:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case ki:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case xl:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case yl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case bl:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}y=null,b=null,w=null,M=null,T.set(0,0,0),R=0,m=U,S=se}return}bt=bt||xt,yt=yt||Z,Ht=Ht||rt,(xt!==f||bt!==x)&&(s.blendEquationSeparate(jt[xt],jt[bt]),f=xt,x=bt),(Z!==y||rt!==b||yt!==w||Ht!==M)&&(s.blendFuncSeparate(Ft[Z],Ft[rt],Ft[yt],Ft[Ht]),y=Z,b=rt,w=yt,M=Ht),(me.equals(T)===!1||Ee!==R)&&(s.blendColor(me.r,me.g,me.b,Ee),T.copy(me),R=Ee),m=U,S=!1}function ee(U,xt){U.side===sn?Mt(s.CULL_FACE):at(s.CULL_FACE);let Z=U.side===Oe;xt&&(Z=!Z),it(Z),U.blending===ki&&U.transparent===!1?k(zn):k(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),r.setFunc(U.depthFunc),r.setTest(U.depthTest),r.setMask(U.depthWrite),o.setMask(U.colorWrite);const rt=U.stencilWrite;a.setTest(rt),rt&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),mt(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?at(s.SAMPLE_ALPHA_TO_COVERAGE):Mt(s.SAMPLE_ALPHA_TO_COVERAGE)}function it(U){_!==U&&(U?s.frontFace(s.CW):s.frontFace(s.CCW),_=U)}function ot(U){U!==Rh?(at(s.CULL_FACE),U!==C&&(U===vl?s.cullFace(s.BACK):U===Ph?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Mt(s.CULL_FACE),C=U}function tt(U){U!==I&&(G&&s.lineWidth(U),I=U)}function mt(U,xt,Z){U?(at(s.POLYGON_OFFSET_FILL),(D!==xt||z!==Z)&&(s.polygonOffset(xt,Z),D=xt,z=Z)):Mt(s.POLYGON_OFFSET_FILL)}function et(U){U?at(s.SCISSOR_TEST):Mt(s.SCISSOR_TEST)}function L(U){U===void 0&&(U=s.TEXTURE0+V-1),j!==U&&(s.activeTexture(U),j=U)}function A(U,xt,Z){Z===void 0&&(j===null?Z=s.TEXTURE0+V-1:Z=j);let rt=K[Z];rt===void 0&&(rt={type:void 0,texture:void 0},K[Z]=rt),(rt.type!==U||rt.texture!==xt)&&(j!==Z&&(s.activeTexture(Z),j=Z),s.bindTexture(U,xt||dt[U]),rt.type=U,rt.texture=xt)}function F(){const U=K[j];U!==void 0&&U.type!==void 0&&(s.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function Y(){try{s.compressedTexImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function nt(){try{s.compressedTexImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function J(){try{s.texSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Pt(){try{s.texSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function pt(){try{s.compressedTexSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function wt(){try{s.compressedTexSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Kt(){try{s.texStorage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ut(){try{s.texStorage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Tt(){try{s.texImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Nt(){try{s.texImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function zt(U){Lt.equals(U)===!1&&(s.scissor(U.x,U.y,U.z,U.w),Lt.copy(U))}function Et(U){X.equals(U)===!1&&(s.viewport(U.x,U.y,U.z,U.w),X.copy(U))}function Yt(U,xt){let Z=c.get(xt);Z===void 0&&(Z=new WeakMap,c.set(xt,Z));let rt=Z.get(U);rt===void 0&&(rt=s.getUniformBlockIndex(xt,U.name),Z.set(U,rt))}function Xt(U,xt){const rt=c.get(xt).get(U);l.get(xt)!==rt&&(s.uniformBlockBinding(xt,rt,U.__bindingPointIndex),l.set(xt,rt))}function de(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),r.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),d={},j=null,K={},h={},u=new WeakMap,p=[],g=null,v=!1,m=null,f=null,y=null,b=null,x=null,w=null,M=null,T=new Wt(0,0,0),R=0,S=!1,_=null,C=null,I=null,D=null,z=null,Lt.set(0,0,s.canvas.width,s.canvas.height),X.set(0,0,s.canvas.width,s.canvas.height),o.reset(),r.reset(),a.reset()}return{buffers:{color:o,depth:r,stencil:a},enable:at,disable:Mt,bindFramebuffer:Ot,drawBuffers:It,useProgram:Vt,setBlending:k,setMaterial:ee,setFlipSided:it,setCullFace:ot,setLineWidth:tt,setPolygonOffset:mt,setScissorTest:et,activeTexture:L,bindTexture:A,unbindTexture:F,compressedTexImage2D:Y,compressedTexImage3D:nt,texImage2D:Tt,texImage3D:Nt,updateUBOMapping:Yt,uniformBlockBinding:Xt,texStorage2D:Kt,texStorage3D:ut,texSubImage2D:J,texSubImage3D:Pt,compressedTexSubImage2D:pt,compressedTexSubImage3D:wt,scissor:zt,viewport:Et,reset:de}}function pv(s,t,e,n,i,o,r){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ft,d=new WeakMap;let h;const u=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,A){return p?new OffscreenCanvas(L,A):Lo("canvas")}function v(L,A,F){let Y=1;const nt=et(L);if((nt.width>F||nt.height>F)&&(Y=F/Math.max(nt.width,nt.height)),Y<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){const J=Math.floor(Y*nt.width),Pt=Math.floor(Y*nt.height);h===void 0&&(h=g(J,Pt));const pt=A?g(J,Pt):h;return pt.width=J,pt.height=Pt,pt.getContext("2d").drawImage(L,0,0,J,Pt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+J+"x"+Pt+")."),pt}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),L;return L}function m(L){return L.generateMipmaps}function f(L){s.generateMipmap(L)}function y(L){return L.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?s.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function b(L,A,F,Y,nt=!1){if(L!==null){if(s[L]!==void 0)return s[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let J=A;if(A===s.RED&&(F===s.FLOAT&&(J=s.R32F),F===s.HALF_FLOAT&&(J=s.R16F),F===s.UNSIGNED_BYTE&&(J=s.R8)),A===s.RED_INTEGER&&(F===s.UNSIGNED_BYTE&&(J=s.R8UI),F===s.UNSIGNED_SHORT&&(J=s.R16UI),F===s.UNSIGNED_INT&&(J=s.R32UI),F===s.BYTE&&(J=s.R8I),F===s.SHORT&&(J=s.R16I),F===s.INT&&(J=s.R32I)),A===s.RG&&(F===s.FLOAT&&(J=s.RG32F),F===s.HALF_FLOAT&&(J=s.RG16F),F===s.UNSIGNED_BYTE&&(J=s.RG8)),A===s.RG_INTEGER&&(F===s.UNSIGNED_BYTE&&(J=s.RG8UI),F===s.UNSIGNED_SHORT&&(J=s.RG16UI),F===s.UNSIGNED_INT&&(J=s.RG32UI),F===s.BYTE&&(J=s.RG8I),F===s.SHORT&&(J=s.RG16I),F===s.INT&&(J=s.RG32I)),A===s.RGB_INTEGER&&(F===s.UNSIGNED_BYTE&&(J=s.RGB8UI),F===s.UNSIGNED_SHORT&&(J=s.RGB16UI),F===s.UNSIGNED_INT&&(J=s.RGB32UI),F===s.BYTE&&(J=s.RGB8I),F===s.SHORT&&(J=s.RGB16I),F===s.INT&&(J=s.RGB32I)),A===s.RGBA_INTEGER&&(F===s.UNSIGNED_BYTE&&(J=s.RGBA8UI),F===s.UNSIGNED_SHORT&&(J=s.RGBA16UI),F===s.UNSIGNED_INT&&(J=s.RGBA32UI),F===s.BYTE&&(J=s.RGBA8I),F===s.SHORT&&(J=s.RGBA16I),F===s.INT&&(J=s.RGBA32I)),A===s.RGB&&F===s.UNSIGNED_INT_5_9_9_9_REV&&(J=s.RGB9_E5),A===s.RGBA){const Pt=nt?Co:te.getTransfer(Y);F===s.FLOAT&&(J=s.RGBA32F),F===s.HALF_FLOAT&&(J=s.RGBA16F),F===s.UNSIGNED_BYTE&&(J=Pt===oe?s.SRGB8_ALPHA8:s.RGBA8),F===s.UNSIGNED_SHORT_4_4_4_4&&(J=s.RGBA4),F===s.UNSIGNED_SHORT_5_5_5_1&&(J=s.RGB5_A1)}return(J===s.R16F||J===s.R32F||J===s.RG16F||J===s.RG32F||J===s.RGBA16F||J===s.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function x(L,A){let F;return L?A===null||A===oi||A===ys?F=s.DEPTH24_STENCIL8:A===un?F=s.DEPTH32F_STENCIL8:A===xs&&(F=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===oi||A===ys?F=s.DEPTH_COMPONENT24:A===un?F=s.DEPTH_COMPONENT32F:A===xs&&(F=s.DEPTH_COMPONENT16),F}function w(L,A){return m(L)===!0||L.isFramebufferTexture&&L.minFilter!==Xe&&L.minFilter!==hn?Math.log2(Math.max(A.width,A.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?A.mipmaps.length:1}function M(L){const A=L.target;A.removeEventListener("dispose",M),R(A),A.isVideoTexture&&d.delete(A)}function T(L){const A=L.target;A.removeEventListener("dispose",T),_(A)}function R(L){const A=n.get(L);if(A.__webglInit===void 0)return;const F=L.source,Y=u.get(F);if(Y){const nt=Y[A.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&S(L),Object.keys(Y).length===0&&u.delete(F)}n.remove(L)}function S(L){const A=n.get(L);s.deleteTexture(A.__webglTexture);const F=L.source,Y=u.get(F);delete Y[A.__cacheKey],r.memory.textures--}function _(L){const A=n.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),n.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(A.__webglFramebuffer[Y]))for(let nt=0;nt<A.__webglFramebuffer[Y].length;nt++)s.deleteFramebuffer(A.__webglFramebuffer[Y][nt]);else s.deleteFramebuffer(A.__webglFramebuffer[Y]);A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer[Y])}else{if(Array.isArray(A.__webglFramebuffer))for(let Y=0;Y<A.__webglFramebuffer.length;Y++)s.deleteFramebuffer(A.__webglFramebuffer[Y]);else s.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&s.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let Y=0;Y<A.__webglColorRenderbuffer.length;Y++)A.__webglColorRenderbuffer[Y]&&s.deleteRenderbuffer(A.__webglColorRenderbuffer[Y]);A.__webglDepthRenderbuffer&&s.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const F=L.textures;for(let Y=0,nt=F.length;Y<nt;Y++){const J=n.get(F[Y]);J.__webglTexture&&(s.deleteTexture(J.__webglTexture),r.memory.textures--),n.remove(F[Y])}n.remove(L)}let C=0;function I(){C=0}function D(){const L=C;return L>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+i.maxTextures),C+=1,L}function z(L){const A=[];return A.push(L.wrapS),A.push(L.wrapT),A.push(L.wrapR||0),A.push(L.magFilter),A.push(L.minFilter),A.push(L.anisotropy),A.push(L.internalFormat),A.push(L.format),A.push(L.type),A.push(L.generateMipmaps),A.push(L.premultiplyAlpha),A.push(L.flipY),A.push(L.unpackAlignment),A.push(L.colorSpace),A.join()}function V(L,A){const F=n.get(L);if(L.isVideoTexture&&tt(L),L.isRenderTargetTexture===!1&&L.version>0&&F.__version!==L.version){const Y=L.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(F,L,A);return}}e.bindTexture(s.TEXTURE_2D,F.__webglTexture,s.TEXTURE0+A)}function G(L,A){const F=n.get(L);if(L.version>0&&F.__version!==L.version){X(F,L,A);return}e.bindTexture(s.TEXTURE_2D_ARRAY,F.__webglTexture,s.TEXTURE0+A)}function W(L,A){const F=n.get(L);if(L.version>0&&F.__version!==L.version){X(F,L,A);return}e.bindTexture(s.TEXTURE_3D,F.__webglTexture,s.TEXTURE0+A)}function O(L,A){const F=n.get(L);if(L.version>0&&F.__version!==L.version){st(F,L,A);return}e.bindTexture(s.TEXTURE_CUBE_MAP,F.__webglTexture,s.TEXTURE0+A)}const j={[ea]:s.REPEAT,[ei]:s.CLAMP_TO_EDGE,[na]:s.MIRRORED_REPEAT},K={[Xe]:s.NEAREST,[iu]:s.NEAREST_MIPMAP_NEAREST,[Ps]:s.NEAREST_MIPMAP_LINEAR,[hn]:s.LINEAR,[Yo]:s.LINEAR_MIPMAP_NEAREST,[ni]:s.LINEAR_MIPMAP_LINEAR},Q={[au]:s.NEVER,[fu]:s.ALWAYS,[lu]:s.LESS,[Id]:s.LEQUAL,[cu]:s.EQUAL,[uu]:s.GEQUAL,[du]:s.GREATER,[hu]:s.NOTEQUAL};function ct(L,A){if(A.type===un&&t.has("OES_texture_float_linear")===!1&&(A.magFilter===hn||A.magFilter===Yo||A.magFilter===Ps||A.magFilter===ni||A.minFilter===hn||A.minFilter===Yo||A.minFilter===Ps||A.minFilter===ni)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(L,s.TEXTURE_WRAP_S,j[A.wrapS]),s.texParameteri(L,s.TEXTURE_WRAP_T,j[A.wrapT]),(L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY)&&s.texParameteri(L,s.TEXTURE_WRAP_R,j[A.wrapR]),s.texParameteri(L,s.TEXTURE_MAG_FILTER,K[A.magFilter]),s.texParameteri(L,s.TEXTURE_MIN_FILTER,K[A.minFilter]),A.compareFunction&&(s.texParameteri(L,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(L,s.TEXTURE_COMPARE_FUNC,Q[A.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Xe||A.minFilter!==Ps&&A.minFilter!==ni||A.type===un&&t.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){const F=t.get("EXT_texture_filter_anisotropic");s.texParameterf(L,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,i.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function Lt(L,A){let F=!1;L.__webglInit===void 0&&(L.__webglInit=!0,A.addEventListener("dispose",M));const Y=A.source;let nt=u.get(Y);nt===void 0&&(nt={},u.set(Y,nt));const J=z(A);if(J!==L.__cacheKey){nt[J]===void 0&&(nt[J]={texture:s.createTexture(),usedTimes:0},r.memory.textures++,F=!0),nt[J].usedTimes++;const Pt=nt[L.__cacheKey];Pt!==void 0&&(nt[L.__cacheKey].usedTimes--,Pt.usedTimes===0&&S(A)),L.__cacheKey=J,L.__webglTexture=nt[J].texture}return F}function X(L,A,F){let Y=s.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(Y=s.TEXTURE_2D_ARRAY),A.isData3DTexture&&(Y=s.TEXTURE_3D);const nt=Lt(L,A),J=A.source;e.bindTexture(Y,L.__webglTexture,s.TEXTURE0+F);const Pt=n.get(J);if(J.version!==Pt.__version||nt===!0){e.activeTexture(s.TEXTURE0+F);const pt=te.getPrimaries(te.workingColorSpace),wt=A.colorSpace===kn?null:te.getPrimaries(A.colorSpace),Kt=A.colorSpace===kn||pt===wt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Kt);let ut=v(A.image,!1,i.maxTextureSize);ut=mt(A,ut);const Tt=o.convert(A.format,A.colorSpace),Nt=o.convert(A.type);let zt=b(A.internalFormat,Tt,Nt,A.colorSpace,A.isVideoTexture);ct(Y,A);let Et;const Yt=A.mipmaps,Xt=A.isVideoTexture!==!0,de=Pt.__version===void 0||nt===!0,U=J.dataReady,xt=w(A,ut);if(A.isDepthTexture)zt=x(A.format===_s,A.type),de&&(Xt?e.texStorage2D(s.TEXTURE_2D,1,zt,ut.width,ut.height):e.texImage2D(s.TEXTURE_2D,0,zt,ut.width,ut.height,0,Tt,Nt,null));else if(A.isDataTexture)if(Yt.length>0){Xt&&de&&e.texStorage2D(s.TEXTURE_2D,xt,zt,Yt[0].width,Yt[0].height);for(let Z=0,rt=Yt.length;Z<rt;Z++)Et=Yt[Z],Xt?U&&e.texSubImage2D(s.TEXTURE_2D,Z,0,0,Et.width,Et.height,Tt,Nt,Et.data):e.texImage2D(s.TEXTURE_2D,Z,zt,Et.width,Et.height,0,Tt,Nt,Et.data);A.generateMipmaps=!1}else Xt?(de&&e.texStorage2D(s.TEXTURE_2D,xt,zt,ut.width,ut.height),U&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ut.width,ut.height,Tt,Nt,ut.data)):e.texImage2D(s.TEXTURE_2D,0,zt,ut.width,ut.height,0,Tt,Nt,ut.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){Xt&&de&&e.texStorage3D(s.TEXTURE_2D_ARRAY,xt,zt,Yt[0].width,Yt[0].height,ut.depth);for(let Z=0,rt=Yt.length;Z<rt;Z++)if(Et=Yt[Z],A.format!==rn)if(Tt!==null)if(Xt){if(U)if(A.layerUpdates.size>0){const bt=ic(Et.width,Et.height,A.format,A.type);for(const yt of A.layerUpdates){const Ht=Et.data.subarray(yt*bt/Et.data.BYTES_PER_ELEMENT,(yt+1)*bt/Et.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Z,0,0,yt,Et.width,Et.height,1,Tt,Ht)}A.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Z,0,0,0,Et.width,Et.height,ut.depth,Tt,Et.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,Z,zt,Et.width,Et.height,ut.depth,0,Et.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xt?U&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,Z,0,0,0,Et.width,Et.height,ut.depth,Tt,Nt,Et.data):e.texImage3D(s.TEXTURE_2D_ARRAY,Z,zt,Et.width,Et.height,ut.depth,0,Tt,Nt,Et.data)}else{Xt&&de&&e.texStorage2D(s.TEXTURE_2D,xt,zt,Yt[0].width,Yt[0].height);for(let Z=0,rt=Yt.length;Z<rt;Z++)Et=Yt[Z],A.format!==rn?Tt!==null?Xt?U&&e.compressedTexSubImage2D(s.TEXTURE_2D,Z,0,0,Et.width,Et.height,Tt,Et.data):e.compressedTexImage2D(s.TEXTURE_2D,Z,zt,Et.width,Et.height,0,Et.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xt?U&&e.texSubImage2D(s.TEXTURE_2D,Z,0,0,Et.width,Et.height,Tt,Nt,Et.data):e.texImage2D(s.TEXTURE_2D,Z,zt,Et.width,Et.height,0,Tt,Nt,Et.data)}else if(A.isDataArrayTexture)if(Xt){if(de&&e.texStorage3D(s.TEXTURE_2D_ARRAY,xt,zt,ut.width,ut.height,ut.depth),U)if(A.layerUpdates.size>0){const Z=ic(ut.width,ut.height,A.format,A.type);for(const rt of A.layerUpdates){const bt=ut.data.subarray(rt*Z/ut.data.BYTES_PER_ELEMENT,(rt+1)*Z/ut.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,rt,ut.width,ut.height,1,Tt,Nt,bt)}A.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ut.width,ut.height,ut.depth,Tt,Nt,ut.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,zt,ut.width,ut.height,ut.depth,0,Tt,Nt,ut.data);else if(A.isData3DTexture)Xt?(de&&e.texStorage3D(s.TEXTURE_3D,xt,zt,ut.width,ut.height,ut.depth),U&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ut.width,ut.height,ut.depth,Tt,Nt,ut.data)):e.texImage3D(s.TEXTURE_3D,0,zt,ut.width,ut.height,ut.depth,0,Tt,Nt,ut.data);else if(A.isFramebufferTexture){if(de)if(Xt)e.texStorage2D(s.TEXTURE_2D,xt,zt,ut.width,ut.height);else{let Z=ut.width,rt=ut.height;for(let bt=0;bt<xt;bt++)e.texImage2D(s.TEXTURE_2D,bt,zt,Z,rt,0,Tt,Nt,null),Z>>=1,rt>>=1}}else if(Yt.length>0){if(Xt&&de){const Z=et(Yt[0]);e.texStorage2D(s.TEXTURE_2D,xt,zt,Z.width,Z.height)}for(let Z=0,rt=Yt.length;Z<rt;Z++)Et=Yt[Z],Xt?U&&e.texSubImage2D(s.TEXTURE_2D,Z,0,0,Tt,Nt,Et):e.texImage2D(s.TEXTURE_2D,Z,zt,Tt,Nt,Et);A.generateMipmaps=!1}else if(Xt){if(de){const Z=et(ut);e.texStorage2D(s.TEXTURE_2D,xt,zt,Z.width,Z.height)}U&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,Tt,Nt,ut)}else e.texImage2D(s.TEXTURE_2D,0,zt,Tt,Nt,ut);m(A)&&f(Y),Pt.__version=J.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function st(L,A,F){if(A.image.length!==6)return;const Y=Lt(L,A),nt=A.source;e.bindTexture(s.TEXTURE_CUBE_MAP,L.__webglTexture,s.TEXTURE0+F);const J=n.get(nt);if(nt.version!==J.__version||Y===!0){e.activeTexture(s.TEXTURE0+F);const Pt=te.getPrimaries(te.workingColorSpace),pt=A.colorSpace===kn?null:te.getPrimaries(A.colorSpace),wt=A.colorSpace===kn||Pt===pt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,wt);const Kt=A.isCompressedTexture||A.image[0].isCompressedTexture,ut=A.image[0]&&A.image[0].isDataTexture,Tt=[];for(let rt=0;rt<6;rt++)!Kt&&!ut?Tt[rt]=v(A.image[rt],!0,i.maxCubemapSize):Tt[rt]=ut?A.image[rt].image:A.image[rt],Tt[rt]=mt(A,Tt[rt]);const Nt=Tt[0],zt=o.convert(A.format,A.colorSpace),Et=o.convert(A.type),Yt=b(A.internalFormat,zt,Et,A.colorSpace),Xt=A.isVideoTexture!==!0,de=J.__version===void 0||Y===!0,U=nt.dataReady;let xt=w(A,Nt);ct(s.TEXTURE_CUBE_MAP,A);let Z;if(Kt){Xt&&de&&e.texStorage2D(s.TEXTURE_CUBE_MAP,xt,Yt,Nt.width,Nt.height);for(let rt=0;rt<6;rt++){Z=Tt[rt].mipmaps;for(let bt=0;bt<Z.length;bt++){const yt=Z[bt];A.format!==rn?zt!==null?Xt?U&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,bt,0,0,yt.width,yt.height,zt,yt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,bt,Yt,yt.width,yt.height,0,yt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,bt,0,0,yt.width,yt.height,zt,Et,yt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,bt,Yt,yt.width,yt.height,0,zt,Et,yt.data)}}}else{if(Z=A.mipmaps,Xt&&de){Z.length>0&&xt++;const rt=et(Tt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,xt,Yt,rt.width,rt.height)}for(let rt=0;rt<6;rt++)if(ut){Xt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0,0,0,Tt[rt].width,Tt[rt].height,zt,Et,Tt[rt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0,Yt,Tt[rt].width,Tt[rt].height,0,zt,Et,Tt[rt].data);for(let bt=0;bt<Z.length;bt++){const Ht=Z[bt].image[rt].image;Xt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,bt+1,0,0,Ht.width,Ht.height,zt,Et,Ht.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,bt+1,Yt,Ht.width,Ht.height,0,zt,Et,Ht.data)}}else{Xt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0,0,0,zt,Et,Tt[rt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0,Yt,zt,Et,Tt[rt]);for(let bt=0;bt<Z.length;bt++){const yt=Z[bt];Xt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,bt+1,0,0,zt,Et,yt.image[rt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+rt,bt+1,Yt,zt,Et,yt.image[rt])}}}m(A)&&f(s.TEXTURE_CUBE_MAP),J.__version=nt.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function dt(L,A,F,Y,nt,J){const Pt=o.convert(F.format,F.colorSpace),pt=o.convert(F.type),wt=b(F.internalFormat,Pt,pt,F.colorSpace),Kt=n.get(A),ut=n.get(F);if(ut.__renderTarget=A,!Kt.__hasExternalTextures){const Tt=Math.max(1,A.width>>J),Nt=Math.max(1,A.height>>J);nt===s.TEXTURE_3D||nt===s.TEXTURE_2D_ARRAY?e.texImage3D(nt,J,wt,Tt,Nt,A.depth,0,Pt,pt,null):e.texImage2D(nt,J,wt,Tt,Nt,0,Pt,pt,null)}e.bindFramebuffer(s.FRAMEBUFFER,L),ot(A)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Y,nt,ut.__webglTexture,0,it(A)):(nt===s.TEXTURE_2D||nt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,Y,nt,ut.__webglTexture,J),e.bindFramebuffer(s.FRAMEBUFFER,null)}function at(L,A,F){if(s.bindRenderbuffer(s.RENDERBUFFER,L),A.depthBuffer){const Y=A.depthTexture,nt=Y&&Y.isDepthTexture?Y.type:null,J=x(A.stencilBuffer,nt),Pt=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,pt=it(A);ot(A)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,pt,J,A.width,A.height):F?s.renderbufferStorageMultisample(s.RENDERBUFFER,pt,J,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,J,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Pt,s.RENDERBUFFER,L)}else{const Y=A.textures;for(let nt=0;nt<Y.length;nt++){const J=Y[nt],Pt=o.convert(J.format,J.colorSpace),pt=o.convert(J.type),wt=b(J.internalFormat,Pt,pt,J.colorSpace),Kt=it(A);F&&ot(A)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Kt,wt,A.width,A.height):ot(A)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Kt,wt,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,wt,A.width,A.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Mt(L,A){if(A&&A.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,L),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Y=n.get(A.depthTexture);Y.__renderTarget=A,(!Y.__webglTexture||A.depthTexture.image.width!==A.width||A.depthTexture.image.height!==A.height)&&(A.depthTexture.image.width=A.width,A.depthTexture.image.height=A.height,A.depthTexture.needsUpdate=!0),V(A.depthTexture,0);const nt=Y.__webglTexture,J=it(A);if(A.depthTexture.format===bs)ot(A)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,nt,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,nt,0);else if(A.depthTexture.format===_s)ot(A)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,nt,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,nt,0);else throw new Error("Unknown depthTexture format")}function Ot(L){const A=n.get(L),F=L.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==L.depthTexture){const Y=L.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),Y){const nt=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,Y.removeEventListener("dispose",nt)};Y.addEventListener("dispose",nt),A.__depthDisposeCallback=nt}A.__boundDepthTexture=Y}if(L.depthTexture&&!A.__autoAllocateDepthBuffer){if(F)throw new Error("target.depthTexture not supported in Cube render targets");Mt(A.__webglFramebuffer,L)}else if(F){A.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(e.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer[Y]),A.__webglDepthbuffer[Y]===void 0)A.__webglDepthbuffer[Y]=s.createRenderbuffer(),at(A.__webglDepthbuffer[Y],L,!1);else{const nt=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,J=A.__webglDepthbuffer[Y];s.bindRenderbuffer(s.RENDERBUFFER,J),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,J)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=s.createRenderbuffer(),at(A.__webglDepthbuffer,L,!1);else{const Y=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,nt=A.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,nt),s.framebufferRenderbuffer(s.FRAMEBUFFER,Y,s.RENDERBUFFER,nt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function It(L,A,F){const Y=n.get(L);A!==void 0&&dt(Y.__webglFramebuffer,L,L.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),F!==void 0&&Ot(L)}function Vt(L){const A=L.texture,F=n.get(L),Y=n.get(A);L.addEventListener("dispose",T);const nt=L.textures,J=L.isWebGLCubeRenderTarget===!0,Pt=nt.length>1;if(Pt||(Y.__webglTexture===void 0&&(Y.__webglTexture=s.createTexture()),Y.__version=A.version,r.memory.textures++),J){F.__webglFramebuffer=[];for(let pt=0;pt<6;pt++)if(A.mipmaps&&A.mipmaps.length>0){F.__webglFramebuffer[pt]=[];for(let wt=0;wt<A.mipmaps.length;wt++)F.__webglFramebuffer[pt][wt]=s.createFramebuffer()}else F.__webglFramebuffer[pt]=s.createFramebuffer()}else{if(A.mipmaps&&A.mipmaps.length>0){F.__webglFramebuffer=[];for(let pt=0;pt<A.mipmaps.length;pt++)F.__webglFramebuffer[pt]=s.createFramebuffer()}else F.__webglFramebuffer=s.createFramebuffer();if(Pt)for(let pt=0,wt=nt.length;pt<wt;pt++){const Kt=n.get(nt[pt]);Kt.__webglTexture===void 0&&(Kt.__webglTexture=s.createTexture(),r.memory.textures++)}if(L.samples>0&&ot(L)===!1){F.__webglMultisampledFramebuffer=s.createFramebuffer(),F.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let pt=0;pt<nt.length;pt++){const wt=nt[pt];F.__webglColorRenderbuffer[pt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,F.__webglColorRenderbuffer[pt]);const Kt=o.convert(wt.format,wt.colorSpace),ut=o.convert(wt.type),Tt=b(wt.internalFormat,Kt,ut,wt.colorSpace,L.isXRRenderTarget===!0),Nt=it(L);s.renderbufferStorageMultisample(s.RENDERBUFFER,Nt,Tt,L.width,L.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+pt,s.RENDERBUFFER,F.__webglColorRenderbuffer[pt])}s.bindRenderbuffer(s.RENDERBUFFER,null),L.depthBuffer&&(F.__webglDepthRenderbuffer=s.createRenderbuffer(),at(F.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(J){e.bindTexture(s.TEXTURE_CUBE_MAP,Y.__webglTexture),ct(s.TEXTURE_CUBE_MAP,A);for(let pt=0;pt<6;pt++)if(A.mipmaps&&A.mipmaps.length>0)for(let wt=0;wt<A.mipmaps.length;wt++)dt(F.__webglFramebuffer[pt][wt],L,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,wt);else dt(F.__webglFramebuffer[pt],L,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0);m(A)&&f(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Pt){for(let pt=0,wt=nt.length;pt<wt;pt++){const Kt=nt[pt],ut=n.get(Kt);e.bindTexture(s.TEXTURE_2D,ut.__webglTexture),ct(s.TEXTURE_2D,Kt),dt(F.__webglFramebuffer,L,Kt,s.COLOR_ATTACHMENT0+pt,s.TEXTURE_2D,0),m(Kt)&&f(s.TEXTURE_2D)}e.unbindTexture()}else{let pt=s.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(pt=L.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(pt,Y.__webglTexture),ct(pt,A),A.mipmaps&&A.mipmaps.length>0)for(let wt=0;wt<A.mipmaps.length;wt++)dt(F.__webglFramebuffer[wt],L,A,s.COLOR_ATTACHMENT0,pt,wt);else dt(F.__webglFramebuffer,L,A,s.COLOR_ATTACHMENT0,pt,0);m(A)&&f(pt),e.unbindTexture()}L.depthBuffer&&Ot(L)}function jt(L){const A=L.textures;for(let F=0,Y=A.length;F<Y;F++){const nt=A[F];if(m(nt)){const J=y(L),Pt=n.get(nt).__webglTexture;e.bindTexture(J,Pt),f(J),e.unbindTexture()}}}const Ft=[],k=[];function ee(L){if(L.samples>0){if(ot(L)===!1){const A=L.textures,F=L.width,Y=L.height;let nt=s.COLOR_BUFFER_BIT;const J=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Pt=n.get(L),pt=A.length>1;if(pt)for(let wt=0;wt<A.length;wt++)e.bindFramebuffer(s.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Pt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer);for(let wt=0;wt<A.length;wt++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(nt|=s.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(nt|=s.STENCIL_BUFFER_BIT)),pt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Pt.__webglColorRenderbuffer[wt]);const Kt=n.get(A[wt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Kt,0)}s.blitFramebuffer(0,0,F,Y,0,0,F,Y,nt,s.NEAREST),l===!0&&(Ft.length=0,k.length=0,Ft.push(s.COLOR_ATTACHMENT0+wt),L.depthBuffer&&L.resolveDepthBuffer===!1&&(Ft.push(J),k.push(J),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,k)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ft))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),pt)for(let wt=0;wt<A.length;wt++){e.bindFramebuffer(s.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.RENDERBUFFER,Pt.__webglColorRenderbuffer[wt]);const Kt=n.get(A[wt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Pt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.TEXTURE_2D,Kt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&l){const A=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[A])}}}function it(L){return Math.min(i.maxSamples,L.samples)}function ot(L){const A=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function tt(L){const A=r.render.frame;d.get(L)!==A&&(d.set(L,A),L.update())}function mt(L,A){const F=L.colorSpace,Y=L.format,nt=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||F!==Fi&&F!==kn&&(te.getTransfer(F)===oe?(Y!==rn||nt!==wn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",F)),A}function et(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=D,this.resetTextureUnits=I,this.setTexture2D=V,this.setTexture2DArray=G,this.setTexture3D=W,this.setTextureCube=O,this.rebindTextures=It,this.setupRenderTarget=Vt,this.updateRenderTargetMipmap=jt,this.updateMultisampleRenderTarget=ee,this.setupDepthRenderbuffer=Ot,this.setupFrameBufferTexture=dt,this.useMultisampledRTT=ot}function mv(s,t){function e(n,i=kn){let o;const r=te.getTransfer(i);if(n===wn)return s.UNSIGNED_BYTE;if(n===Va)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Ha)return s.UNSIGNED_SHORT_5_5_5_1;if(n===wd)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Sd)return s.BYTE;if(n===Md)return s.SHORT;if(n===xs)return s.UNSIGNED_SHORT;if(n===Fa)return s.INT;if(n===oi)return s.UNSIGNED_INT;if(n===un)return s.FLOAT;if(n===As)return s.HALF_FLOAT;if(n===Ed)return s.ALPHA;if(n===Td)return s.RGB;if(n===rn)return s.RGBA;if(n===Ad)return s.LUMINANCE;if(n===Cd)return s.LUMINANCE_ALPHA;if(n===bs)return s.DEPTH_COMPONENT;if(n===_s)return s.DEPTH_STENCIL;if(n===Ga)return s.RED;if(n===Wa)return s.RED_INTEGER;if(n===Rd)return s.RG;if(n===Xa)return s.RG_INTEGER;if(n===$a)return s.RGBA_INTEGER;if(n===yo||n===bo||n===_o||n===So)if(r===oe)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(n===yo)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===bo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===_o)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===So)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(n===yo)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===bo)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===_o)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===So)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ia||n===sa||n===oa||n===ra)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(n===ia)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===sa)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===oa)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ra)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===aa||n===la||n===ca)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(n===aa||n===la)return r===oe?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(n===ca)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===da||n===ha||n===ua||n===fa||n===pa||n===ma||n===ga||n===va||n===xa||n===ya||n===ba||n===_a||n===Sa||n===Ma)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(n===da)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ha)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ua)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===fa)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===pa)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ma)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ga)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===va)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===xa)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ya)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ba)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===_a)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Sa)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ma)return r===oe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Mo||n===wa||n===Ea)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(n===Mo)return r===oe?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===wa)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ea)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Pd||n===Ta||n===Aa||n===Ca)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(n===Mo)return o.COMPRESSED_RED_RGTC1_EXT;if(n===Ta)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Aa)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ca)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ys?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const gv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,vv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class xv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new Re,o=t.properties.get(i);o.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Hn({vertexShader:gv,fragmentShader:vv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new lt(new ln(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class yv extends ci{constructor(t,e){super();const n=this;let i=null,o=1,r=null,a="local-floor",l=1,c=null,d=null,h=null,u=null,p=null,g=null;const v=new xv,m=e.getContextAttributes();let f=null,y=null;const b=[],x=[],w=new ft;let M=null;const T=new ze;T.viewport=new ae;const R=new ze;R.viewport=new ae;const S=[T,R],_=new Bf;let C=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let st=b[X];return st===void 0&&(st=new vr,b[X]=st),st.getTargetRaySpace()},this.getControllerGrip=function(X){let st=b[X];return st===void 0&&(st=new vr,b[X]=st),st.getGripSpace()},this.getHand=function(X){let st=b[X];return st===void 0&&(st=new vr,b[X]=st),st.getHandSpace()};function D(X){const st=x.indexOf(X.inputSource);if(st===-1)return;const dt=b[st];dt!==void 0&&(dt.update(X.inputSource,X.frame,c||r),dt.dispatchEvent({type:X.type,data:X.inputSource}))}function z(){i.removeEventListener("select",D),i.removeEventListener("selectstart",D),i.removeEventListener("selectend",D),i.removeEventListener("squeeze",D),i.removeEventListener("squeezestart",D),i.removeEventListener("squeezeend",D),i.removeEventListener("end",z),i.removeEventListener("inputsourceschange",V);for(let X=0;X<b.length;X++){const st=x[X];st!==null&&(x[X]=null,b[X].disconnect(st))}C=null,I=null,v.reset(),t.setRenderTarget(f),p=null,u=null,h=null,i=null,y=null,Lt.stop(),n.isPresenting=!1,t.setPixelRatio(M),t.setSize(w.width,w.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){o=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(X){if(i=X,i!==null){if(f=t.getRenderTarget(),i.addEventListener("select",D),i.addEventListener("selectstart",D),i.addEventListener("selectend",D),i.addEventListener("squeeze",D),i.addEventListener("squeezestart",D),i.addEventListener("squeezeend",D),i.addEventListener("end",z),i.addEventListener("inputsourceschange",V),m.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(w),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let dt=null,at=null,Mt=null;m.depth&&(Mt=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,dt=m.stencil?_s:bs,at=m.stencil?ys:oi);const Ot={colorFormat:e.RGBA8,depthFormat:Mt,scaleFactor:o};h=new XRWebGLBinding(i,e),u=h.createProjectionLayer(Ot),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),y=new ri(u.textureWidth,u.textureHeight,{format:rn,type:wn,depthTexture:new Wd(u.textureWidth,u.textureHeight,at,void 0,void 0,void 0,void 0,void 0,void 0,dt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const dt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:o};p=new XRWebGLLayer(i,e,dt),i.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),y=new ri(p.framebufferWidth,p.framebufferHeight,{format:rn,type:wn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await i.requestReferenceSpace(a),Lt.setContext(i),Lt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function V(X){for(let st=0;st<X.removed.length;st++){const dt=X.removed[st],at=x.indexOf(dt);at>=0&&(x[at]=null,b[at].disconnect(dt))}for(let st=0;st<X.added.length;st++){const dt=X.added[st];let at=x.indexOf(dt);if(at===-1){for(let Ot=0;Ot<b.length;Ot++)if(Ot>=x.length){x.push(dt),at=Ot;break}else if(x[Ot]===null){x[Ot]=dt,at=Ot;break}if(at===-1)break}const Mt=b[at];Mt&&Mt.connect(dt)}}const G=new N,W=new N;function O(X,st,dt){G.setFromMatrixPosition(st.matrixWorld),W.setFromMatrixPosition(dt.matrixWorld);const at=G.distanceTo(W),Mt=st.projectionMatrix.elements,Ot=dt.projectionMatrix.elements,It=Mt[14]/(Mt[10]-1),Vt=Mt[14]/(Mt[10]+1),jt=(Mt[9]+1)/Mt[5],Ft=(Mt[9]-1)/Mt[5],k=(Mt[8]-1)/Mt[0],ee=(Ot[8]+1)/Ot[0],it=It*k,ot=It*ee,tt=at/(-k+ee),mt=tt*-k;if(st.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(mt),X.translateZ(tt),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),Mt[10]===-1)X.projectionMatrix.copy(st.projectionMatrix),X.projectionMatrixInverse.copy(st.projectionMatrixInverse);else{const et=It+tt,L=Vt+tt,A=it-mt,F=ot+(at-mt),Y=jt*Vt/L*et,nt=Ft*Vt/L*et;X.projectionMatrix.makePerspective(A,F,Y,nt,et,L),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function j(X,st){st===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(st.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(i===null)return;let st=X.near,dt=X.far;v.texture!==null&&(v.depthNear>0&&(st=v.depthNear),v.depthFar>0&&(dt=v.depthFar)),_.near=R.near=T.near=st,_.far=R.far=T.far=dt,(C!==_.near||I!==_.far)&&(i.updateRenderState({depthNear:_.near,depthFar:_.far}),C=_.near,I=_.far),T.layers.mask=X.layers.mask|2,R.layers.mask=X.layers.mask|4,_.layers.mask=T.layers.mask|R.layers.mask;const at=X.parent,Mt=_.cameras;j(_,at);for(let Ot=0;Ot<Mt.length;Ot++)j(Mt[Ot],at);Mt.length===2?O(_,T,R):_.projectionMatrix.copy(T.projectionMatrix),K(X,_,at)};function K(X,st,dt){dt===null?X.matrix.copy(st.matrixWorld):(X.matrix.copy(dt.matrixWorld),X.matrix.invert(),X.matrix.multiply(st.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(st.projectionMatrix),X.projectionMatrixInverse.copy(st.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=Po*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(X){l=X,u!==null&&(u.fixedFoveation=X),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=X)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(_)};let Q=null;function ct(X,st){if(d=st.getViewerPose(c||r),g=st,d!==null){const dt=d.views;p!==null&&(t.setRenderTargetFramebuffer(y,p.framebuffer),t.setRenderTarget(y));let at=!1;dt.length!==_.cameras.length&&(_.cameras.length=0,at=!0);for(let It=0;It<dt.length;It++){const Vt=dt[It];let jt=null;if(p!==null)jt=p.getViewport(Vt);else{const k=h.getViewSubImage(u,Vt);jt=k.viewport,It===0&&(t.setRenderTargetTextures(y,k.colorTexture,k.depthStencilTexture),t.setRenderTarget(y))}let Ft=S[It];Ft===void 0&&(Ft=new ze,Ft.layers.enable(It),Ft.viewport=new ae,S[It]=Ft),Ft.matrix.fromArray(Vt.transform.matrix),Ft.matrix.decompose(Ft.position,Ft.quaternion,Ft.scale),Ft.projectionMatrix.fromArray(Vt.projectionMatrix),Ft.projectionMatrixInverse.copy(Ft.projectionMatrix).invert(),Ft.viewport.set(jt.x,jt.y,jt.width,jt.height),It===0&&(_.matrix.copy(Ft.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),at===!0&&_.cameras.push(Ft)}const Mt=i.enabledFeatures;if(Mt&&Mt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&h){const It=h.getDepthInformation(dt[0]);It&&It.isValid&&It.texture&&v.init(t,It,i.renderState)}}for(let dt=0;dt<b.length;dt++){const at=x[dt],Mt=b[dt];at!==null&&Mt!==void 0&&Mt.update(at,st,c||r)}Q&&Q(X,st),st.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:st}),g=null}const Lt=new nh;Lt.setAnimationLoop(ct),this.setAnimationLoop=function(X){Q=X},this.dispose=function(){}}}const Yn=new cn,bv=new le;function _v(s,t){function e(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function n(m,f){f.color.getRGB(m.fogColor.value,Bd(s)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function i(m,f,y,b,x){f.isMeshBasicMaterial||f.isMeshLambertMaterial?o(m,f):f.isMeshToonMaterial?(o(m,f),h(m,f)):f.isMeshPhongMaterial?(o(m,f),d(m,f)):f.isMeshStandardMaterial?(o(m,f),u(m,f),f.isMeshPhysicalMaterial&&p(m,f,x)):f.isMeshMatcapMaterial?(o(m,f),g(m,f)):f.isMeshDepthMaterial?o(m,f):f.isMeshDistanceMaterial?(o(m,f),v(m,f)):f.isMeshNormalMaterial?o(m,f):f.isLineBasicMaterial?(r(m,f),f.isLineDashedMaterial&&a(m,f)):f.isPointsMaterial?l(m,f,y,b):f.isSpriteMaterial?c(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function o(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,e(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===Oe&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,e(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===Oe&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,e(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,e(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);const y=t.get(f),b=y.envMap,x=y.envMapRotation;b&&(m.envMap.value=b,Yn.copy(x),Yn.x*=-1,Yn.y*=-1,Yn.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Yn.y*=-1,Yn.z*=-1),m.envMapRotation.value.setFromMatrix4(bv.makeRotationFromEuler(Yn)),m.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,m.aoMapTransform))}function r(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform))}function a(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function l(m,f,y,b){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*y,m.scale.value=b*.5,f.map&&(m.map.value=f.map,e(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function c(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function d(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function h(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function u(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,y){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Oe&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function v(m,f){const y=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Sv(s,t,e,n){let i={},o={},r=[];const a=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,b){const x=b.program;n.uniformBlockBinding(y,x)}function c(y,b){let x=i[y.id];x===void 0&&(g(y),x=d(y),i[y.id]=x,y.addEventListener("dispose",m));const w=b.program;n.updateUBOMapping(y,w);const M=t.render.frame;o[y.id]!==M&&(u(y),o[y.id]=M)}function d(y){const b=h();y.__bindingPointIndex=b;const x=s.createBuffer(),w=y.__size,M=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,w,M),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,b,x),x}function h(){for(let y=0;y<a;y++)if(r.indexOf(y)===-1)return r.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(y){const b=i[y.id],x=y.uniforms,w=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,b);for(let M=0,T=x.length;M<T;M++){const R=Array.isArray(x[M])?x[M]:[x[M]];for(let S=0,_=R.length;S<_;S++){const C=R[S];if(p(C,M,S,w)===!0){const I=C.__offset,D=Array.isArray(C.value)?C.value:[C.value];let z=0;for(let V=0;V<D.length;V++){const G=D[V],W=v(G);typeof G=="number"||typeof G=="boolean"?(C.__data[0]=G,s.bufferSubData(s.UNIFORM_BUFFER,I+z,C.__data)):G.isMatrix3?(C.__data[0]=G.elements[0],C.__data[1]=G.elements[1],C.__data[2]=G.elements[2],C.__data[3]=0,C.__data[4]=G.elements[3],C.__data[5]=G.elements[4],C.__data[6]=G.elements[5],C.__data[7]=0,C.__data[8]=G.elements[6],C.__data[9]=G.elements[7],C.__data[10]=G.elements[8],C.__data[11]=0):(G.toArray(C.__data,z),z+=W.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,I,C.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function p(y,b,x,w){const M=y.value,T=b+"_"+x;if(w[T]===void 0)return typeof M=="number"||typeof M=="boolean"?w[T]=M:w[T]=M.clone(),!0;{const R=w[T];if(typeof M=="number"||typeof M=="boolean"){if(R!==M)return w[T]=M,!0}else if(R.equals(M)===!1)return R.copy(M),!0}return!1}function g(y){const b=y.uniforms;let x=0;const w=16;for(let T=0,R=b.length;T<R;T++){const S=Array.isArray(b[T])?b[T]:[b[T]];for(let _=0,C=S.length;_<C;_++){const I=S[_],D=Array.isArray(I.value)?I.value:[I.value];for(let z=0,V=D.length;z<V;z++){const G=D[z],W=v(G),O=x%w,j=O%W.boundary,K=O+j;x+=j,K!==0&&w-K<W.storage&&(x+=w-K),I.__data=new Float32Array(W.storage/Float32Array.BYTES_PER_ELEMENT),I.__offset=x,x+=W.storage}}}const M=x%w;return M>0&&(x+=w-M),y.__size=x,y.__cache={},this}function v(y){const b={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(b.boundary=4,b.storage=4):y.isVector2?(b.boundary=8,b.storage=8):y.isVector3||y.isColor?(b.boundary=16,b.storage=12):y.isVector4?(b.boundary=16,b.storage=16):y.isMatrix3?(b.boundary=48,b.storage=48):y.isMatrix4?(b.boundary=64,b.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),b}function m(y){const b=y.target;b.removeEventListener("dispose",m);const x=r.indexOf(b.__bindingPointIndex);r.splice(x,1),s.deleteBuffer(i[b.id]),delete i[b.id],delete o[b.id]}function f(){for(const y in i)s.deleteBuffer(i[y]);r=[],i={},o={}}return{bind:l,update:c,dispose:f}}class Mv{constructor(t={}){const{canvas:e=gu(),context:n=null,depth:i=!0,stencil:o=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=r;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,f=null;const y=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=On,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const x=this;let w=!1;this._outputColorSpace=Ce;let M=0,T=0,R=null,S=-1,_=null;const C=new ae,I=new ae;let D=null;const z=new Wt(0);let V=0,G=e.width,W=e.height,O=1,j=null,K=null;const Q=new ae(0,0,G,W),ct=new ae(0,0,G,W);let Lt=!1;const X=new Ka;let st=!1,dt=!1;const at=new le,Mt=new le,Ot=new N,It=new ae,Vt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let jt=!1;function Ft(){return R===null?O:1}let k=n;function ee(P,B){return e.getContext(P,B)}try{const P={alpha:!0,depth:i,stencil:o,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Ba}`),e.addEventListener("webglcontextlost",rt,!1),e.addEventListener("webglcontextrestored",bt,!1),e.addEventListener("webglcontextcreationerror",yt,!1),k===null){const B="webgl2";if(k=ee(B,P),k===null)throw ee(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let it,ot,tt,mt,et,L,A,F,Y,nt,J,Pt,pt,wt,Kt,ut,Tt,Nt,zt,Et,Yt,Xt,de,U;function xt(){it=new Dg(k),it.init(),Xt=new mv(k,it),ot=new Tg(k,it,t,Xt),tt=new fv(k,it),ot.reverseDepthBuffer&&u&&tt.buffers.depth.setReversed(!0),mt=new zg(k),et=new tv,L=new pv(k,it,tt,et,ot,Xt,mt),A=new Cg(x),F=new Ig(x),Y=new Hf(k),de=new wg(k,Y),nt=new kg(k,Y,mt,de),J=new Ug(k,nt,Y,mt),zt=new Og(k,ot,L),ut=new Ag(et),Pt=new Q0(x,A,F,it,ot,de,ut),pt=new _v(x,et),wt=new nv,Kt=new lv(it),Nt=new Mg(x,A,F,tt,J,p,l),Tt=new hv(x,J,ot),U=new Sv(k,mt,ot,tt),Et=new Eg(k,it,mt),Yt=new Ng(k,it,mt),mt.programs=Pt.programs,x.capabilities=ot,x.extensions=it,x.properties=et,x.renderLists=wt,x.shadowMap=Tt,x.state=tt,x.info=mt}xt();const Z=new yv(x,k);this.xr=Z,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){const P=it.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){const P=it.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return O},this.setPixelRatio=function(P){P!==void 0&&(O=P,this.setSize(G,W,!1))},this.getSize=function(P){return P.set(G,W)},this.setSize=function(P,B,$=!0){if(Z.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=P,W=B,e.width=Math.floor(P*O),e.height=Math.floor(B*O),$===!0&&(e.style.width=P+"px",e.style.height=B+"px"),this.setViewport(0,0,P,B)},this.getDrawingBufferSize=function(P){return P.set(G*O,W*O).floor()},this.setDrawingBufferSize=function(P,B,$){G=P,W=B,O=$,e.width=Math.floor(P*$),e.height=Math.floor(B*$),this.setViewport(0,0,P,B)},this.getCurrentViewport=function(P){return P.copy(C)},this.getViewport=function(P){return P.copy(Q)},this.setViewport=function(P,B,$,q){P.isVector4?Q.set(P.x,P.y,P.z,P.w):Q.set(P,B,$,q),tt.viewport(C.copy(Q).multiplyScalar(O).round())},this.getScissor=function(P){return P.copy(ct)},this.setScissor=function(P,B,$,q){P.isVector4?ct.set(P.x,P.y,P.z,P.w):ct.set(P,B,$,q),tt.scissor(I.copy(ct).multiplyScalar(O).round())},this.getScissorTest=function(){return Lt},this.setScissorTest=function(P){tt.setScissorTest(Lt=P)},this.setOpaqueSort=function(P){j=P},this.setTransparentSort=function(P){K=P},this.getClearColor=function(P){return P.copy(Nt.getClearColor())},this.setClearColor=function(){Nt.setClearColor(...arguments)},this.getClearAlpha=function(){return Nt.getClearAlpha()},this.setClearAlpha=function(){Nt.setClearAlpha(...arguments)},this.clear=function(P=!0,B=!0,$=!0){let q=0;if(P){let H=!1;if(R!==null){const ht=R.texture.format;H=ht===$a||ht===Xa||ht===Wa}if(H){const ht=R.texture.type,vt=ht===wn||ht===oi||ht===xs||ht===ys||ht===Va||ht===Ha,At=Nt.getClearColor(),Rt=Nt.getClearAlpha(),Bt=At.r,Ut=At.g,Dt=At.b;vt?(g[0]=Bt,g[1]=Ut,g[2]=Dt,g[3]=Rt,k.clearBufferuiv(k.COLOR,0,g)):(v[0]=Bt,v[1]=Ut,v[2]=Dt,v[3]=Rt,k.clearBufferiv(k.COLOR,0,v))}else q|=k.COLOR_BUFFER_BIT}B&&(q|=k.DEPTH_BUFFER_BIT),$&&(q|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",rt,!1),e.removeEventListener("webglcontextrestored",bt,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),Nt.dispose(),wt.dispose(),Kt.dispose(),et.dispose(),A.dispose(),F.dispose(),J.dispose(),de.dispose(),U.dispose(),Pt.dispose(),Z.dispose(),Z.removeEventListener("sessionstart",dl),Z.removeEventListener("sessionend",hl),Gn.stop()};function rt(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function bt(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;const P=mt.autoReset,B=Tt.enabled,$=Tt.autoUpdate,q=Tt.needsUpdate,H=Tt.type;xt(),mt.autoReset=P,Tt.enabled=B,Tt.autoUpdate=$,Tt.needsUpdate=q,Tt.type=H}function yt(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function Ht(P){const B=P.target;B.removeEventListener("dispose",Ht),me(B)}function me(P){Ee(P),et.remove(P)}function Ee(P){const B=et.get(P).programs;B!==void 0&&(B.forEach(function($){Pt.releaseProgram($)}),P.isShaderMaterial&&Pt.releaseShaderCache(P))}this.renderBufferDirect=function(P,B,$,q,H,ht){B===null&&(B=Vt);const vt=H.isMesh&&H.matrixWorld.determinant()<0,At=_h(P,B,$,q,H);tt.setMaterial(q,vt);let Rt=$.index,Bt=1;if(q.wireframe===!0){if(Rt=nt.getWireframeAttribute($),Rt===void 0)return;Bt=2}const Ut=$.drawRange,Dt=$.attributes.position;let Jt=Ut.start*Bt,ne=(Ut.start+Ut.count)*Bt;ht!==null&&(Jt=Math.max(Jt,ht.start*Bt),ne=Math.min(ne,(ht.start+ht.count)*Bt)),Rt!==null?(Jt=Math.max(Jt,0),ne=Math.min(ne,Rt.count)):Dt!=null&&(Jt=Math.max(Jt,0),ne=Math.min(ne,Dt.count));const ve=ne-Jt;if(ve<0||ve===1/0)return;de.setup(H,q,At,$,Rt);let ge,Qt=Et;if(Rt!==null&&(ge=Y.get(Rt),Qt=Yt,Qt.setIndex(ge)),H.isMesh)q.wireframe===!0?(tt.setLineWidth(q.wireframeLinewidth*Ft()),Qt.setMode(k.LINES)):Qt.setMode(k.TRIANGLES);else if(H.isLine){let kt=q.linewidth;kt===void 0&&(kt=1),tt.setLineWidth(kt*Ft()),H.isLineSegments?Qt.setMode(k.LINES):H.isLineLoop?Qt.setMode(k.LINE_LOOP):Qt.setMode(k.LINE_STRIP)}else H.isPoints?Qt.setMode(k.POINTS):H.isSprite&&Qt.setMode(k.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)wo("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Qt.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(it.get("WEBGL_multi_draw"))Qt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const kt=H._multiDrawStarts,we=H._multiDrawCounts,ie=H._multiDrawCount,Je=Rt?Y.get(Rt).bytesPerElement:1,hi=et.get(q).currentProgram.getUniforms();for(let Ue=0;Ue<ie;Ue++)hi.setValue(k,"_gl_DrawID",Ue),Qt.render(kt[Ue]/Je,we[Ue])}else if(H.isInstancedMesh)Qt.renderInstances(Jt,ve,H.count);else if($.isInstancedBufferGeometry){const kt=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,we=Math.min($.instanceCount,kt);Qt.renderInstances(Jt,ve,we)}else Qt.render(Jt,ve)};function se(P,B,$){P.transparent===!0&&P.side===sn&&P.forceSinglePass===!1?(P.side=Oe,P.needsUpdate=!0,Rs(P,B,$),P.side=Fn,P.needsUpdate=!0,Rs(P,B,$),P.side=sn):Rs(P,B,$)}this.compile=function(P,B,$=null){$===null&&($=P),f=Kt.get($),f.init(B),b.push(f),$.traverseVisible(function(H){H.isLight&&H.layers.test(B.layers)&&(f.pushLight(H),H.castShadow&&f.pushShadow(H))}),P!==$&&P.traverseVisible(function(H){H.isLight&&H.layers.test(B.layers)&&(f.pushLight(H),H.castShadow&&f.pushShadow(H))}),f.setupLights();const q=new Set;return P.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const ht=H.material;if(ht)if(Array.isArray(ht))for(let vt=0;vt<ht.length;vt++){const At=ht[vt];se(At,$,H),q.add(At)}else se(ht,$,H),q.add(ht)}),f=b.pop(),q},this.compileAsync=function(P,B,$=null){const q=this.compile(P,B,$);return new Promise(H=>{function ht(){if(q.forEach(function(vt){et.get(vt).currentProgram.isReady()&&q.delete(vt)}),q.size===0){H(P);return}setTimeout(ht,10)}it.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let Ze=null;function pn(P){Ze&&Ze(P)}function dl(){Gn.stop()}function hl(){Gn.start()}const Gn=new nh;Gn.setAnimationLoop(pn),typeof self<"u"&&Gn.setContext(self),this.setAnimationLoop=function(P){Ze=P,Z.setAnimationLoop(P),P===null?Gn.stop():Gn.start()},Z.addEventListener("sessionstart",dl),Z.addEventListener("sessionend",hl),this.render=function(P,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),Z.enabled===!0&&Z.isPresenting===!0&&(Z.cameraAutoUpdate===!0&&Z.updateCamera(B),B=Z.getCamera()),P.isScene===!0&&P.onBeforeRender(x,P,B,R),f=Kt.get(P,b.length),f.init(B),b.push(f),Mt.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),X.setFromProjectionMatrix(Mt),dt=this.localClippingEnabled,st=ut.init(this.clippingPlanes,dt),m=wt.get(P,y.length),m.init(),y.push(m),Z.enabled===!0&&Z.isPresenting===!0){const ht=x.xr.getDepthSensingMesh();ht!==null&&jo(ht,B,-1/0,x.sortObjects)}jo(P,B,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(j,K),jt=Z.enabled===!1||Z.isPresenting===!1||Z.hasDepthSensing()===!1,jt&&Nt.addToRenderList(m,P),this.info.render.frame++,st===!0&&ut.beginShadows();const $=f.state.shadowsArray;Tt.render($,P,B),st===!0&&ut.endShadows(),this.info.autoReset===!0&&this.info.reset();const q=m.opaque,H=m.transmissive;if(f.setupLights(),B.isArrayCamera){const ht=B.cameras;if(H.length>0)for(let vt=0,At=ht.length;vt<At;vt++){const Rt=ht[vt];fl(q,H,P,Rt)}jt&&Nt.render(P);for(let vt=0,At=ht.length;vt<At;vt++){const Rt=ht[vt];ul(m,P,Rt,Rt.viewport)}}else H.length>0&&fl(q,H,P,B),jt&&Nt.render(P),ul(m,P,B);R!==null&&T===0&&(L.updateMultisampleRenderTarget(R),L.updateRenderTargetMipmap(R)),P.isScene===!0&&P.onAfterRender(x,P,B),de.resetDefaultState(),S=-1,_=null,b.pop(),b.length>0?(f=b[b.length-1],st===!0&&ut.setGlobalState(x.clippingPlanes,f.state.camera)):f=null,y.pop(),y.length>0?m=y[y.length-1]:m=null};function jo(P,B,$,q){if(P.visible===!1)return;if(P.layers.test(B.layers)){if(P.isGroup)$=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(B);else if(P.isLight)f.pushLight(P),P.castShadow&&f.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||X.intersectsSprite(P)){q&&It.setFromMatrixPosition(P.matrixWorld).applyMatrix4(Mt);const vt=J.update(P),At=P.material;At.visible&&m.push(P,vt,At,$,It.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||X.intersectsObject(P))){const vt=J.update(P),At=P.material;if(q&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),It.copy(P.boundingSphere.center)):(vt.boundingSphere===null&&vt.computeBoundingSphere(),It.copy(vt.boundingSphere.center)),It.applyMatrix4(P.matrixWorld).applyMatrix4(Mt)),Array.isArray(At)){const Rt=vt.groups;for(let Bt=0,Ut=Rt.length;Bt<Ut;Bt++){const Dt=Rt[Bt],Jt=At[Dt.materialIndex];Jt&&Jt.visible&&m.push(P,vt,Jt,$,It.z,Dt)}}else At.visible&&m.push(P,vt,At,$,It.z,null)}}const ht=P.children;for(let vt=0,At=ht.length;vt<At;vt++)jo(ht[vt],B,$,q)}function ul(P,B,$,q){const H=P.opaque,ht=P.transmissive,vt=P.transparent;f.setupLightsView($),st===!0&&ut.setGlobalState(x.clippingPlanes,$),q&&tt.viewport(C.copy(q)),H.length>0&&Cs(H,B,$),ht.length>0&&Cs(ht,B,$),vt.length>0&&Cs(vt,B,$),tt.buffers.depth.setTest(!0),tt.buffers.depth.setMask(!0),tt.buffers.color.setMask(!0),tt.setPolygonOffset(!1)}function fl(P,B,$,q){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[q.id]===void 0&&(f.state.transmissionRenderTarget[q.id]=new ri(1,1,{generateMipmaps:!0,type:it.has("EXT_color_buffer_half_float")||it.has("EXT_color_buffer_float")?As:wn,minFilter:ni,samples:4,stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:te.workingColorSpace}));const ht=f.state.transmissionRenderTarget[q.id],vt=q.viewport||C;ht.setSize(vt.z*x.transmissionResolutionScale,vt.w*x.transmissionResolutionScale);const At=x.getRenderTarget();x.setRenderTarget(ht),x.getClearColor(z),V=x.getClearAlpha(),V<1&&x.setClearColor(16777215,.5),x.clear(),jt&&Nt.render($);const Rt=x.toneMapping;x.toneMapping=On;const Bt=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),f.setupLightsView(q),st===!0&&ut.setGlobalState(x.clippingPlanes,q),Cs(P,$,q),L.updateMultisampleRenderTarget(ht),L.updateRenderTargetMipmap(ht),it.has("WEBGL_multisampled_render_to_texture")===!1){let Ut=!1;for(let Dt=0,Jt=B.length;Dt<Jt;Dt++){const ne=B[Dt],ve=ne.object,ge=ne.geometry,Qt=ne.material,kt=ne.group;if(Qt.side===sn&&ve.layers.test(q.layers)){const we=Qt.side;Qt.side=Oe,Qt.needsUpdate=!0,pl(ve,$,q,ge,Qt,kt),Qt.side=we,Qt.needsUpdate=!0,Ut=!0}}Ut===!0&&(L.updateMultisampleRenderTarget(ht),L.updateRenderTargetMipmap(ht))}x.setRenderTarget(At),x.setClearColor(z,V),Bt!==void 0&&(q.viewport=Bt),x.toneMapping=Rt}function Cs(P,B,$){const q=B.isScene===!0?B.overrideMaterial:null;for(let H=0,ht=P.length;H<ht;H++){const vt=P[H],At=vt.object,Rt=vt.geometry,Bt=vt.group;let Ut=vt.material;Ut.allowOverride===!0&&q!==null&&(Ut=q),At.layers.test($.layers)&&pl(At,B,$,Rt,Ut,Bt)}}function pl(P,B,$,q,H,ht){P.onBeforeRender(x,B,$,q,H,ht),P.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),H.onBeforeRender(x,B,$,q,P,ht),H.transparent===!0&&H.side===sn&&H.forceSinglePass===!1?(H.side=Oe,H.needsUpdate=!0,x.renderBufferDirect($,B,q,H,P,ht),H.side=Fn,H.needsUpdate=!0,x.renderBufferDirect($,B,q,H,P,ht),H.side=sn):x.renderBufferDirect($,B,q,H,P,ht),P.onAfterRender(x,B,$,q,H,ht)}function Rs(P,B,$){B.isScene!==!0&&(B=Vt);const q=et.get(P),H=f.state.lights,ht=f.state.shadowsArray,vt=H.state.version,At=Pt.getParameters(P,H.state,ht,B,$),Rt=Pt.getProgramCacheKey(At);let Bt=q.programs;q.environment=P.isMeshStandardMaterial?B.environment:null,q.fog=B.fog,q.envMap=(P.isMeshStandardMaterial?F:A).get(P.envMap||q.environment),q.envMapRotation=q.environment!==null&&P.envMap===null?B.environmentRotation:P.envMapRotation,Bt===void 0&&(P.addEventListener("dispose",Ht),Bt=new Map,q.programs=Bt);let Ut=Bt.get(Rt);if(Ut!==void 0){if(q.currentProgram===Ut&&q.lightsStateVersion===vt)return gl(P,At),Ut}else At.uniforms=Pt.getUniforms(P),P.onBeforeCompile(At,x),Ut=Pt.acquireProgram(At,Rt),Bt.set(Rt,Ut),q.uniforms=At.uniforms;const Dt=q.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Dt.clippingPlanes=ut.uniform),gl(P,At),q.needsLights=Mh(P),q.lightsStateVersion=vt,q.needsLights&&(Dt.ambientLightColor.value=H.state.ambient,Dt.lightProbe.value=H.state.probe,Dt.directionalLights.value=H.state.directional,Dt.directionalLightShadows.value=H.state.directionalShadow,Dt.spotLights.value=H.state.spot,Dt.spotLightShadows.value=H.state.spotShadow,Dt.rectAreaLights.value=H.state.rectArea,Dt.ltc_1.value=H.state.rectAreaLTC1,Dt.ltc_2.value=H.state.rectAreaLTC2,Dt.pointLights.value=H.state.point,Dt.pointLightShadows.value=H.state.pointShadow,Dt.hemisphereLights.value=H.state.hemi,Dt.directionalShadowMap.value=H.state.directionalShadowMap,Dt.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Dt.spotShadowMap.value=H.state.spotShadowMap,Dt.spotLightMatrix.value=H.state.spotLightMatrix,Dt.spotLightMap.value=H.state.spotLightMap,Dt.pointShadowMap.value=H.state.pointShadowMap,Dt.pointShadowMatrix.value=H.state.pointShadowMatrix),q.currentProgram=Ut,q.uniformsList=null,Ut}function ml(P){if(P.uniformsList===null){const B=P.currentProgram.getUniforms();P.uniformsList=Eo.seqWithValue(B.seq,P.uniforms)}return P.uniformsList}function gl(P,B){const $=et.get(P);$.outputColorSpace=B.outputColorSpace,$.batching=B.batching,$.batchingColor=B.batchingColor,$.instancing=B.instancing,$.instancingColor=B.instancingColor,$.instancingMorph=B.instancingMorph,$.skinning=B.skinning,$.morphTargets=B.morphTargets,$.morphNormals=B.morphNormals,$.morphColors=B.morphColors,$.morphTargetsCount=B.morphTargetsCount,$.numClippingPlanes=B.numClippingPlanes,$.numIntersection=B.numClipIntersection,$.vertexAlphas=B.vertexAlphas,$.vertexTangents=B.vertexTangents,$.toneMapping=B.toneMapping}function _h(P,B,$,q,H){B.isScene!==!0&&(B=Vt),L.resetTextureUnits();const ht=B.fog,vt=q.isMeshStandardMaterial?B.environment:null,At=R===null?x.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:Fi,Rt=(q.isMeshStandardMaterial?F:A).get(q.envMap||vt),Bt=q.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ut=!!$.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Dt=!!$.morphAttributes.position,Jt=!!$.morphAttributes.normal,ne=!!$.morphAttributes.color;let ve=On;q.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(ve=x.toneMapping);const ge=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Qt=ge!==void 0?ge.length:0,kt=et.get(q),we=f.state.lights;if(st===!0&&(dt===!0||P!==_)){const Le=P===_&&q.id===S;ut.setState(q,P,Le)}let ie=!1;q.version===kt.__version?(kt.needsLights&&kt.lightsStateVersion!==we.state.version||kt.outputColorSpace!==At||H.isBatchedMesh&&kt.batching===!1||!H.isBatchedMesh&&kt.batching===!0||H.isBatchedMesh&&kt.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&kt.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&kt.instancing===!1||!H.isInstancedMesh&&kt.instancing===!0||H.isSkinnedMesh&&kt.skinning===!1||!H.isSkinnedMesh&&kt.skinning===!0||H.isInstancedMesh&&kt.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&kt.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&kt.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&kt.instancingMorph===!1&&H.morphTexture!==null||kt.envMap!==Rt||q.fog===!0&&kt.fog!==ht||kt.numClippingPlanes!==void 0&&(kt.numClippingPlanes!==ut.numPlanes||kt.numIntersection!==ut.numIntersection)||kt.vertexAlphas!==Bt||kt.vertexTangents!==Ut||kt.morphTargets!==Dt||kt.morphNormals!==Jt||kt.morphColors!==ne||kt.toneMapping!==ve||kt.morphTargetsCount!==Qt)&&(ie=!0):(ie=!0,kt.__version=q.version);let Je=kt.currentProgram;ie===!0&&(Je=Rs(q,B,H));let hi=!1,Ue=!1,ji=!1;const ue=Je.getUniforms(),$e=kt.uniforms;if(tt.useProgram(Je.program)&&(hi=!0,Ue=!0,ji=!0),q.id!==S&&(S=q.id,Ue=!0),hi||_!==P){tt.buffers.depth.getReversed()?(at.copy(P.projectionMatrix),xu(at),yu(at),ue.setValue(k,"projectionMatrix",at)):ue.setValue(k,"projectionMatrix",P.projectionMatrix),ue.setValue(k,"viewMatrix",P.matrixWorldInverse);const De=ue.map.cameraPosition;De!==void 0&&De.setValue(k,Ot.setFromMatrixPosition(P.matrixWorld)),ot.logarithmicDepthBuffer&&ue.setValue(k,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&ue.setValue(k,"isOrthographic",P.isOrthographicCamera===!0),_!==P&&(_=P,Ue=!0,ji=!0)}if(H.isSkinnedMesh){ue.setOptional(k,H,"bindMatrix"),ue.setOptional(k,H,"bindMatrixInverse");const Le=H.skeleton;Le&&(Le.boneTexture===null&&Le.computeBoneTexture(),ue.setValue(k,"boneTexture",Le.boneTexture,L))}H.isBatchedMesh&&(ue.setOptional(k,H,"batchingTexture"),ue.setValue(k,"batchingTexture",H._matricesTexture,L),ue.setOptional(k,H,"batchingIdTexture"),ue.setValue(k,"batchingIdTexture",H._indirectTexture,L),ue.setOptional(k,H,"batchingColorTexture"),H._colorsTexture!==null&&ue.setValue(k,"batchingColorTexture",H._colorsTexture,L));const qe=$.morphAttributes;if((qe.position!==void 0||qe.normal!==void 0||qe.color!==void 0)&&zt.update(H,$,Je),(Ue||kt.receiveShadow!==H.receiveShadow)&&(kt.receiveShadow=H.receiveShadow,ue.setValue(k,"receiveShadow",H.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&($e.envMap.value=Rt,$e.flipEnvMap.value=Rt.isCubeTexture&&Rt.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&B.environment!==null&&($e.envMapIntensity.value=B.environmentIntensity),Ue&&(ue.setValue(k,"toneMappingExposure",x.toneMappingExposure),kt.needsLights&&Sh($e,ji),ht&&q.fog===!0&&pt.refreshFogUniforms($e,ht),pt.refreshMaterialUniforms($e,q,O,W,f.state.transmissionRenderTarget[P.id]),Eo.upload(k,ml(kt),$e,L)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Eo.upload(k,ml(kt),$e,L),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&ue.setValue(k,"center",H.center),ue.setValue(k,"modelViewMatrix",H.modelViewMatrix),ue.setValue(k,"normalMatrix",H.normalMatrix),ue.setValue(k,"modelMatrix",H.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){const Le=q.uniformsGroups;for(let De=0,Ko=Le.length;De<Ko;De++){const Wn=Le[De];U.update(Wn,Je),U.bind(Wn,Je)}}return Je}function Sh(P,B){P.ambientLightColor.needsUpdate=B,P.lightProbe.needsUpdate=B,P.directionalLights.needsUpdate=B,P.directionalLightShadows.needsUpdate=B,P.pointLights.needsUpdate=B,P.pointLightShadows.needsUpdate=B,P.spotLights.needsUpdate=B,P.spotLightShadows.needsUpdate=B,P.rectAreaLights.needsUpdate=B,P.hemisphereLights.needsUpdate=B}function Mh(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(P,B,$){const q=et.get(P);q.__autoAllocateDepthBuffer=P.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),et.get(P.texture).__webglTexture=B,et.get(P.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:$,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(P,B){const $=et.get(P);$.__webglFramebuffer=B,$.__useDefaultFramebuffer=B===void 0};const wh=k.createFramebuffer();this.setRenderTarget=function(P,B=0,$=0){R=P,M=B,T=$;let q=!0,H=null,ht=!1,vt=!1;if(P){const Rt=et.get(P);if(Rt.__useDefaultFramebuffer!==void 0)tt.bindFramebuffer(k.FRAMEBUFFER,null),q=!1;else if(Rt.__webglFramebuffer===void 0)L.setupRenderTarget(P);else if(Rt.__hasExternalTextures)L.rebindTextures(P,et.get(P.texture).__webglTexture,et.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){const Dt=P.depthTexture;if(Rt.__boundDepthTexture!==Dt){if(Dt!==null&&et.has(Dt)&&(P.width!==Dt.image.width||P.height!==Dt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");L.setupDepthRenderbuffer(P)}}const Bt=P.texture;(Bt.isData3DTexture||Bt.isDataArrayTexture||Bt.isCompressedArrayTexture)&&(vt=!0);const Ut=et.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(Ut[B])?H=Ut[B][$]:H=Ut[B],ht=!0):P.samples>0&&L.useMultisampledRTT(P)===!1?H=et.get(P).__webglMultisampledFramebuffer:Array.isArray(Ut)?H=Ut[$]:H=Ut,C.copy(P.viewport),I.copy(P.scissor),D=P.scissorTest}else C.copy(Q).multiplyScalar(O).floor(),I.copy(ct).multiplyScalar(O).floor(),D=Lt;if($!==0&&(H=wh),tt.bindFramebuffer(k.FRAMEBUFFER,H)&&q&&tt.drawBuffers(P,H),tt.viewport(C),tt.scissor(I),tt.setScissorTest(D),ht){const Rt=et.get(P.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+B,Rt.__webglTexture,$)}else if(vt){const Rt=et.get(P.texture),Bt=B;k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,Rt.__webglTexture,$,Bt)}else if(P!==null&&$!==0){const Rt=et.get(P.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Rt.__webglTexture,$)}S=-1},this.readRenderTargetPixels=function(P,B,$,q,H,ht,vt){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let At=et.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&vt!==void 0&&(At=At[vt]),At){tt.bindFramebuffer(k.FRAMEBUFFER,At);try{const Rt=P.texture,Bt=Rt.format,Ut=Rt.type;if(!ot.textureFormatReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ot.textureTypeReadable(Ut)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=P.width-q&&$>=0&&$<=P.height-H&&k.readPixels(B,$,q,H,Xt.convert(Bt),Xt.convert(Ut),ht)}finally{const Rt=R!==null?et.get(R).__webglFramebuffer:null;tt.bindFramebuffer(k.FRAMEBUFFER,Rt)}}},this.readRenderTargetPixelsAsync=async function(P,B,$,q,H,ht,vt){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let At=et.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&vt!==void 0&&(At=At[vt]),At)if(B>=0&&B<=P.width-q&&$>=0&&$<=P.height-H){tt.bindFramebuffer(k.FRAMEBUFFER,At);const Rt=P.texture,Bt=Rt.format,Ut=Rt.type;if(!ot.textureFormatReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ot.textureTypeReadable(Ut))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Dt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,Dt),k.bufferData(k.PIXEL_PACK_BUFFER,ht.byteLength,k.STREAM_READ),k.readPixels(B,$,q,H,Xt.convert(Bt),Xt.convert(Ut),0);const Jt=R!==null?et.get(R).__webglFramebuffer:null;tt.bindFramebuffer(k.FRAMEBUFFER,Jt);const ne=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await vu(k,ne,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,Dt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,ht),k.deleteBuffer(Dt),k.deleteSync(ne),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(P,B=null,$=0){const q=Math.pow(2,-$),H=Math.floor(P.image.width*q),ht=Math.floor(P.image.height*q),vt=B!==null?B.x:0,At=B!==null?B.y:0;L.setTexture2D(P,0),k.copyTexSubImage2D(k.TEXTURE_2D,$,0,0,vt,At,H,ht),tt.unbindTexture()};const Eh=k.createFramebuffer(),Th=k.createFramebuffer();this.copyTextureToTexture=function(P,B,$=null,q=null,H=0,ht=null){ht===null&&(H!==0?(wo("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ht=H,H=0):ht=0);let vt,At,Rt,Bt,Ut,Dt,Jt,ne,ve;const ge=P.isCompressedTexture?P.mipmaps[ht]:P.image;if($!==null)vt=$.max.x-$.min.x,At=$.max.y-$.min.y,Rt=$.isBox3?$.max.z-$.min.z:1,Bt=$.min.x,Ut=$.min.y,Dt=$.isBox3?$.min.z:0;else{const qe=Math.pow(2,-H);vt=Math.floor(ge.width*qe),At=Math.floor(ge.height*qe),P.isDataArrayTexture?Rt=ge.depth:P.isData3DTexture?Rt=Math.floor(ge.depth*qe):Rt=1,Bt=0,Ut=0,Dt=0}q!==null?(Jt=q.x,ne=q.y,ve=q.z):(Jt=0,ne=0,ve=0);const Qt=Xt.convert(B.format),kt=Xt.convert(B.type);let we;B.isData3DTexture?(L.setTexture3D(B,0),we=k.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(L.setTexture2DArray(B,0),we=k.TEXTURE_2D_ARRAY):(L.setTexture2D(B,0),we=k.TEXTURE_2D),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,B.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,B.unpackAlignment);const ie=k.getParameter(k.UNPACK_ROW_LENGTH),Je=k.getParameter(k.UNPACK_IMAGE_HEIGHT),hi=k.getParameter(k.UNPACK_SKIP_PIXELS),Ue=k.getParameter(k.UNPACK_SKIP_ROWS),ji=k.getParameter(k.UNPACK_SKIP_IMAGES);k.pixelStorei(k.UNPACK_ROW_LENGTH,ge.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,ge.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,Bt),k.pixelStorei(k.UNPACK_SKIP_ROWS,Ut),k.pixelStorei(k.UNPACK_SKIP_IMAGES,Dt);const ue=P.isDataArrayTexture||P.isData3DTexture,$e=B.isDataArrayTexture||B.isData3DTexture;if(P.isDepthTexture){const qe=et.get(P),Le=et.get(B),De=et.get(qe.__renderTarget),Ko=et.get(Le.__renderTarget);tt.bindFramebuffer(k.READ_FRAMEBUFFER,De.__webglFramebuffer),tt.bindFramebuffer(k.DRAW_FRAMEBUFFER,Ko.__webglFramebuffer);for(let Wn=0;Wn<Rt;Wn++)ue&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,et.get(P).__webglTexture,H,Dt+Wn),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,et.get(B).__webglTexture,ht,ve+Wn)),k.blitFramebuffer(Bt,Ut,vt,At,Jt,ne,vt,At,k.DEPTH_BUFFER_BIT,k.NEAREST);tt.bindFramebuffer(k.READ_FRAMEBUFFER,null),tt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(H!==0||P.isRenderTargetTexture||et.has(P)){const qe=et.get(P),Le=et.get(B);tt.bindFramebuffer(k.READ_FRAMEBUFFER,Eh),tt.bindFramebuffer(k.DRAW_FRAMEBUFFER,Th);for(let De=0;De<Rt;De++)ue?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,qe.__webglTexture,H,Dt+De):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,qe.__webglTexture,H),$e?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Le.__webglTexture,ht,ve+De):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Le.__webglTexture,ht),H!==0?k.blitFramebuffer(Bt,Ut,vt,At,Jt,ne,vt,At,k.COLOR_BUFFER_BIT,k.NEAREST):$e?k.copyTexSubImage3D(we,ht,Jt,ne,ve+De,Bt,Ut,vt,At):k.copyTexSubImage2D(we,ht,Jt,ne,Bt,Ut,vt,At);tt.bindFramebuffer(k.READ_FRAMEBUFFER,null),tt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else $e?P.isDataTexture||P.isData3DTexture?k.texSubImage3D(we,ht,Jt,ne,ve,vt,At,Rt,Qt,kt,ge.data):B.isCompressedArrayTexture?k.compressedTexSubImage3D(we,ht,Jt,ne,ve,vt,At,Rt,Qt,ge.data):k.texSubImage3D(we,ht,Jt,ne,ve,vt,At,Rt,Qt,kt,ge):P.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,ht,Jt,ne,vt,At,Qt,kt,ge.data):P.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,ht,Jt,ne,ge.width,ge.height,Qt,ge.data):k.texSubImage2D(k.TEXTURE_2D,ht,Jt,ne,vt,At,Qt,kt,ge);k.pixelStorei(k.UNPACK_ROW_LENGTH,ie),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Je),k.pixelStorei(k.UNPACK_SKIP_PIXELS,hi),k.pixelStorei(k.UNPACK_SKIP_ROWS,Ue),k.pixelStorei(k.UNPACK_SKIP_IMAGES,ji),ht===0&&B.generateMipmaps&&k.generateMipmap(we),tt.unbindTexture()},this.copyTextureToTexture3D=function(P,B,$=null,q=null,H=0){return wo('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(P,B,$,q,H)},this.initRenderTarget=function(P){et.get(P).__webglFramebuffer===void 0&&L.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?L.setTextureCube(P,0):P.isData3DTexture?L.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?L.setTexture2DArray(P,0):L.setTexture2D(P,0),tt.unbindTexture()},this.resetState=function(){M=0,T=0,R=null,tt.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return _n}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=te._getDrawingBufferColorSpace(t),e.unpackColorSpace=te._getUnpackColorSpace()}}const Cc="ostrava_tram_volume_v1";class wv{constructor(){E(this,"ctx",null);E(this,"masterGain",null);E(this,"masterVolume",.8);E(this,"tractionOscA",null);E(this,"tractionOscB",null);E(this,"tractionGain",null);E(this,"rumbleGain",null);E(this,"noiseBuffer",null);E(this,"wheelDistAccum",0);E(this,"disposed",!1);var t;if(typeof window<"u")try{const e=(t=window.localStorage)==null?void 0:t.getItem(Cc);if(e!==null){const n=Number(e);Number.isFinite(n)&&(this.masterVolume=Math.max(0,Math.min(1,n)))}}catch{}}getMasterVolume(){return this.masterVolume}setMasterVolume(t){var n;const e=Math.max(0,Math.min(1,t));if(this.masterVolume=e,this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(.35*e,this.ctx.currentTime,.03),typeof window<"u")try{(n=window.localStorage)==null||n.setItem(Cc,String(e))}catch{}}unlock(){if(!(this.disposed||typeof window>"u"))try{if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;const e=new t;this.ctx=e;const n=e.createGain();n.gain.value=.35*this.masterVolume,n.connect(e.destination),this.masterGain=n,this.noiseBuffer=this.createNoiseBuffer(e,1.5),this.setupContinuousGraphs(e,n)}this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}catch{}}isUnlocked(){return this.ctx!==null&&this.ctx.state==="running"}createNoiseBuffer(t,e){const n=t.sampleRate,i=Math.max(1,Math.floor(n*e)),o=t.createBuffer(1,i,n),r=o.getChannelData(0);for(let a=0;a<i;a++)r[a]=Math.random()*2-1;return o}setupContinuousGraphs(t,e){const n=t.createBiquadFilter();n.type="lowpass",n.frequency.value=1600;const i=t.createGain();i.gain.value=0;const o=t.createOscillator();o.type="triangle",o.frequency.value=180;const r=t.createOscillator();r.type="sine",r.frequency.value=360;const a=t.createGain();if(a.gain.value=.45,o.connect(n),r.connect(a),a.connect(n),n.connect(i),i.connect(e),o.start(),r.start(),this.tractionOscA=o,this.tractionOscB=r,this.tractionGain=i,this.noiseBuffer){const l=t.createBufferSource();l.buffer=this.noiseBuffer,l.loop=!0;const c=t.createBiquadFilter();c.type="bandpass",c.frequency.value=140,c.Q.value=.9;const d=t.createGain();d.gain.value=0,l.connect(c),c.connect(d),d.connect(e),l.start(),this.rumbleGain=d}}playBell(){if(this.disposed)return;this.unlock();const t=this.ctx,e=this.masterGain;if(!(!t||!e))try{const n=t.currentTime,i=[0,.16],o=[{freq:1046,amp:.42,decay:.72},{freq:1568,amp:.34,decay:.58},{freq:2793,amp:.22,decay:.36},{freq:3840,amp:.12,decay:.22}];for(const r of i){const a=n+r;for(const l of o){const c=t.createOscillator(),d=t.createGain();c.type="sine",c.frequency.setValueAtTime(l.freq,a),d.gain.setValueAtTime(1e-4,a),d.gain.linearRampToValueAtTime(l.amp,a+.008),d.gain.exponentialRampToValueAtTime(1e-4,a+l.decay),c.connect(d),d.connect(e),c.start(a),c.stop(a+l.decay+.03)}}}catch{}}playDoorWarning(){if(this.disposed)return;this.unlock();const t=this.ctx,e=this.masterGain;if(!(!t||!e))try{const n=t.currentTime,i=[0,.33,.66],o=.2;for(const r of i){const a=n+r,l=t.createBiquadFilter();l.type="bandpass",l.frequency.setValueAtTime(1050,a),l.Q.setValueAtTime(1.8,a);const c=t.createGain();c.gain.setValueAtTime(1e-4,a),c.gain.linearRampToValueAtTime(.24,a+.015),c.gain.setValueAtTime(.24,a+o-.025),c.gain.exponentialRampToValueAtTime(1e-4,a+o);const d=t.createOscillator();d.type="square",d.frequency.setValueAtTime(780,a);const h=t.createOscillator();h.type="sawtooth",h.frequency.setValueAtTime(1170,a),d.connect(l),h.connect(l),l.connect(c),c.connect(e),d.start(a),h.start(a),d.stop(a+o+.02),h.stop(a+o+.02)}}catch{}}triggerWheelClack(t,e){const n=this.ctx,i=this.masterGain;if(!(!n||!i))try{const o=n.currentTime,r=Math.min(1,Math.max(.18,Math.abs(e)/14)),a=t?[0,.09,.22]:[0,.11];for(const l of a){const c=o+l,d=n.createOscillator(),h=n.createGain();d.type=t?"triangle":"sine";const u=t?210:108;if(d.frequency.setValueAtTime(u,c),d.frequency.exponentialRampToValueAtTime(48,c+.06),h.gain.setValueAtTime(1e-4,c),h.gain.linearRampToValueAtTime((t?.3:.2)*r,c+.005),h.gain.exponentialRampToValueAtTime(1e-4,c+.075),d.connect(h),h.connect(i),d.start(c),d.stop(c+.09),t&&this.noiseBuffer){const p=n.createBufferSource();p.buffer=this.noiseBuffer;const g=n.createBiquadFilter();g.type="bandpass",g.frequency.setValueAtTime(1450,c),g.Q.setValueAtTime(2.5,c);const v=n.createGain();v.gain.setValueAtTime(1e-4,c),v.gain.linearRampToValueAtTime(.16*r,c+.004),v.gain.exponentialRampToValueAtTime(1e-4,c+.06),p.connect(g),g.connect(v),v.connect(i),p.start(c),p.stop(c+.07)}}}catch{}}update(t){if(!(this.disposed||!this.ctx||this.ctx.state!=="running"))try{const e=this.ctx.currentTime,n=Math.abs(t.speedMs),i=Math.abs(t.controller);if(this.tractionOscA&&this.tractionOscB&&this.tractionGain){const o=165+n*42+i*55;this.tractionOscA.frequency.setTargetAtTime(o,e,.06),this.tractionOscB.frequency.setTargetAtTime(o*2,e,.06);const a=n>.15||i>.05?Math.min(.16,.02+i*.1+(t.braking?.03:0)):0;this.tractionGain.gain.setTargetAtTime(a,e,.08)}if(this.rumbleGain){const o=n>.2?Math.min(.14,n*.011):0;this.rumbleGain.gain.setTargetAtTime(o,e,.08)}if(n>.35&&t.dt>0){this.wheelDistAccum+=n*Math.min(.1,t.dt);const o=t.inSwitchZone?4.2:12.5;this.wheelDistAccum>=o&&(this.wheelDistAccum%=o,this.triggerWheelClack(t.inSwitchZone,n))}}catch{}}dispose(){var t,e;this.disposed=!0;try{(t=this.tractionOscA)==null||t.stop(),(e=this.tractionOscB)==null||e.stop(),this.ctx&&this.ctx.close().catch(()=>{})}catch{}this.ctx=null}}function Ev(s,t){const e=Math.hypot(s,t);return e<1e-6?{x:0,z:-1}:{x:s/e,z:t/e}}function Tv(s,t,e,n,i){const o=(f,y)=>Math.max(1e-4,Math.sqrt(Math.hypot(y.x-f.x,y.z-f.z))),a=0+o(s,t),l=a+o(t,e),c=l+o(e,n),d=a+(l-a)*i,h=(f,y,b,x)=>{const w=(d-b)/(x-b);return{x:f.x+(y.x-f.x)*w,z:f.z+(y.z-f.z)*w}},u=h(s,t,0,a),p=h(t,e,a,l),g=h(e,n,l,c),v=h(u,p,0,l),m=h(p,g,a,c);return h(v,m,a,l)}function ah(s,t=1.5){if(s.length<=2)return[...s];const e=s.length,n=[s[0]];for(let i=0;i<e-1;i++){const o=s[i],r=s[i+1],a=i>0?s[i-1]:{x:2*o.x-r.x,z:2*o.z-r.z},l=i+2<e?s[i+2]:{x:2*r.x-o.x,z:2*r.z-o.z},c=Math.hypot(r.x-o.x,r.z-o.z),d=Math.max(1,Math.min(20,Math.ceil(c/t)));for(let h=1;h<=d;h++){const u=h/d,p=h===d?r:Tv(a,o,r,l,u),g=p.x,v=p.z,m=n[n.length-1];Math.hypot(g-m.x,v-m.z)>=.1&&n.push({x:g,z:v})}}return n}class Rc{constructor(t,e=1.5){E(this,"points");E(this,"totalLength");E(this,"cumulativeLengths");const n=[];for(const a of t){const l=n[n.length-1];(!l||Math.hypot(a.x-l.x,a.z-l.z)>=.1)&&n.push({x:a.x,z:a.z})}if(n.length<2)throw new Error("TrackPath requires at least 2 distinct points.");const i=e>0?ah(n,e):n;this.points=i;const o=[0];let r=0;for(let a=1;a<i.length;a++)r+=Math.hypot(i[a].x-i[a-1].x,i[a].z-i[a-1].z),o.push(r);this.cumulativeLengths=o,this.totalLength=r}sampleAtDistance(t){const e=Math.max(0,Math.min(this.totalLength,t)),n=this.cumulativeLengths;let i=0,o=n.length-2;for(;i<o;){const p=i+o+1>>1;n[p]<=e?i=p:o=p-1}const r=this.points[i],a=this.points[i+1],l=n[i+1]-n[i],c=l>1e-6?(e-n[i])/l:0,d=r.x+(a.x-r.x)*c,h=r.z+(a.z-r.z)*c,u=Ev(a.x-r.x,a.z-r.z);return{x:d,z:h,tangentX:u.x,tangentZ:u.z,heading:Math.atan2(u.x,u.z),distance:e}}findClosestDistance(t,e){let n=1/0,i=0;for(let o=0;o<this.points.length-1;o++){const r=this.points[o],a=this.points[o+1],l=a.x-r.x,c=a.z-r.z,d=l*l+c*c;let h=0;d>1e-8&&(h=((t-r.x)*l+(e-r.z)*c)/d,h=Math.max(0,Math.min(1,h)));const u=r.x+l*h,p=r.z+c*h,g=(t-u)*(t-u)+(e-p)*(e-p);if(g<n){n=g;const v=this.cumulativeLengths[o+1]-this.cumulativeLengths[o];i=this.cumulativeLengths[o]+v*h}}return i}}function lh(s,t,e){let n="",i=1/0;for(const o of e){const r=o.name.trim();if(!r)continue;const a=o.x-s,l=o.z-t,c=a*a+l*l;c<i&&(i=c,n=r)}return n?{name:n,distanceMeters:Math.round(Math.sqrt(i))}:null}function Av(s,t,e,n,i){const o=[];for(const m of n){const f=m.name.trim();if(!f)continue;const y=s.findClosestDistance(m.x,m.z),b=s.sampleAtDistance(y),x=Math.hypot(m.x-b.x,m.z-b.z);if(x>35)continue;const w=o.findIndex(M=>M.name.toLowerCase()===f.toLowerCase()&&Math.abs(M.arc-y)<50);w>=0?x<o[w].lateralDist&&(o[w]={name:f,arc:y,lateralDist:x}):o.push({name:f,arc:y,lateralDist:x})}o.sort((m,f)=>m.arc-f.arc);const r=e<-.15?-1:1;let a=null,l=1/0;for(const m of o){const f=Math.abs(m.arc-t);f<l&&(l=f,a=m)}const c=a!==null&&l<=22,d=c&&a?a.name:null,h=(m,f)=>{let y=null,b=1/0;for(const x of o){if(f&&x.name.toLowerCase()===f.toLowerCase())continue;const w=(x.arc-t)*m;w>2&&w<b&&(b=w,y=x)}return y};let u=h(r,d);if(!u&&o.length>0&&(u=h(-r,d)),!u&&!c&&o.length===0){const m=s.sampleAtDistance(t),f=lh(m.x,m.z,n);return f?{currentStopName:null,nextStopName:f.name,nextStopDistanceMeters:f.distanceMeters,atStop:!1,announcementText:`Příští zastávka: ${f.name} (${f.distanceMeters} m)`}:{currentStopName:null,nextStopName:null,nextStopDistanceMeters:null,atStop:!1,announcementText:"Trasa DPO Ostrava"}}const p=u?u.name:null,g=u?Math.round(Math.abs(u.arc-t)):null;let v;return c&&d?i?v=`Zastávka ${d} — nástup a výstup`:p?v=`Zastávka ${d} • Příští: ${p}`:v=`Zastávka ${d}`:p&&g!==null?v=`Příští zastávka: ${p} (${g} m)`:v="Trasa DPO Ostrava",{currentStopName:d,nextStopName:p,nextStopDistanceMeters:g,atStop:c,announcementText:v}}const ch=[{index:-4,code:"B4",label:"B4",displayLabel:"B4 • -100 %",value:-1,percent:-100},{index:-3,code:"B3",label:"B3",displayLabel:"B3 • -75 %",value:-.75,percent:-75},{index:-2,code:"B2",label:"B2",displayLabel:"B2 • -50 %",value:-.5,percent:-50},{index:-1,code:"B1",label:"B1",displayLabel:"B1 • -20 %",value:-.2,percent:-20},{index:0,code:"N",label:"Výběh",displayLabel:"Výběh • 0 %",value:0,percent:0},{index:1,code:"J1",label:"J1",displayLabel:"J1 • +20 %",value:.2,percent:20},{index:2,code:"J2",label:"J2",displayLabel:"J2 • +50 %",value:.5,percent:50},{index:3,code:"J3",label:"J3",displayLabel:"J3 • +75 %",value:.75,percent:75},{index:4,code:"J4",label:"J4",displayLabel:"J4 • +100 %",value:1,percent:100}],dh=-4,Cv=4;function To(s){return Math.max(dh,Math.min(Cv,Math.round(s)))}function Ir(s,t){const e=To(s);switch(t){case"step_up":return To(e+1);case"step_down":return To(e-1);case"coast_neutral":default:return 0}}function Da(s){const t=To(s);return ch[t-dh]}const ms={maxForwardSpeed:19.44,maxReverseSpeed:5.56,maxAccel:1.35,serviceBrakeDecel:1.8,emergencyBrakeDecel:3,rollingDrag:.08,aeroDragCoeff:.0022,trackEndMargin:14,emptyMassKg:33e3,passengerMassKg:75,maxTractionForceN:52e3,maxServiceBrakeForceN:68e3,magneticTrackBrakeForceN:62e3,rollingResistanceCoeff:.008,aeroDragFactor:2.57,controllerRampUpRate:2.6,controllerBrakeRampRate:4.5,controllerReleaseRate:3,standardSpeedLimitKmh:50,mediumCurveSpeedLimitKmh:30,switchCurveSpeedLimitKmh:15,mediumCurveRadiusMeters:70,sharpCurveRadiusMeters:30},ka=28;function Rv(s,t,e,n,i=0,o=0,r=100){if(e<=0)return{speed:s,throttle:i,controller:i,acceleration:o,jerk:0,passengerCount:Math.max(0,Math.round(t.passengerCount??ka)),braking:!1,magneticBrakeActive:!1,emergencyBrake:t.emergencyBrake,overspeed:!1,speedLimitKmh:t.speedLimitKmh??(t.inSwitchOrCurveZone?n.switchCurveSpeedLimitKmh:n.standardSpeedLimitKmh),comfort:r};const a=Math.max(0,Math.round(t.passengerCount??ka)),l=Math.max(1e4,n.emptyMassKg+a*n.passengerMassKg),c=t.speedLimitKmh??(t.inSwitchOrCurveZone?n.switchCurveSpeedLimitKmh:n.standardSpeedLimitKmh);let d=s,h=i,u=!1;const p=t.emergencyBrake;let g=!1;const v=t.targetController!==void 0,m=v?Math.max(-1,Math.min(1,t.targetController)):0;if(p)h=-1,g=!0,u=Math.abs(d)>.01;else if(t.doorsOpen)Math.abs(d)>.01?(h=-.8,u=!0):h=0;else if(v){const _=2.2*e,C=m-h;Math.abs(C)<=_?h=m:h+=Math.sign(C)*_,h<-.001&&(u=d>.005||!t.allowReverse&&m<-.001)}else if(t.accelerate&&!t.brakeOrReverse)d<-.05?(u=!0,h=Math.min(1,Math.max(.25,h+n.controllerBrakeRampRate*e))):(h<0&&(h=0),h=Math.min(1,h+n.controllerRampUpRate*e));else if(t.brakeOrReverse&&!t.accelerate)d>.005?(u=!0,h>0&&(h=0),h=Math.max(-1,h-n.controllerBrakeRampRate*e)):(h>0&&(h=0),h=Math.max(-.45,h-n.controllerRampUpRate*.75*e));else{const _=n.controllerReleaseRate*e;Math.abs(h)<=_?h=0:h-=Math.sign(h)*_}const f=l*9.81*n.rollingResistanceCoeff,y=n.aeroDragFactor*d*d,b=f+y;if(p){const C=(n.maxServiceBrakeForceN+n.magneticTrackBrakeForceN+b)/l;Math.abs(d)<=C*e?d=0:d-=Math.sign(d)*C*e}else if(t.doorsOpen)if(Math.abs(d)>.01){const _=(n.maxServiceBrakeForceN*.8+b)/l;Math.abs(d)<=_*e?d=0:d-=Math.sign(d)*_*e}else d=0;else if(v)if(h>.001)if(d<-.05){const _=(n.maxServiceBrakeForceN*Math.max(.3,h)+b)/l;d=Math.min(0,d+_*e)}else{const C=(h*n.maxTractionForceN-b)/l;d=Math.max(0,Math.min(n.maxForwardSpeed,d+C*e))}else if(h<-.001)if(d>.005){const I=(Math.abs(h)*n.maxServiceBrakeForceN+b)/l*e;d=d<=I?0:d-I}else if(t.allowReverse){const _=Math.max(.2,Math.abs(h)),C=-n.maxReverseSpeed*_;if(d>C){const I=_*n.maxTractionForceN*.55-b,D=Math.max(.1,I/l);d=Math.max(C,d-D*e)}else d=C}else if(d<-.005){const I=(Math.max(.25,Math.abs(h))*n.maxServiceBrakeForceN+b)/l*e;d=Math.abs(d)<=I?0:d+I}else d=0;else if(Math.abs(d)>.001){const C=b/l*e;Math.abs(d)<=C?d=0:d-=Math.sign(d)*C}else d=0;else if(t.accelerate&&!t.brakeOrReverse)if(d<-.05){const _=(n.maxServiceBrakeForceN*Math.max(.3,h)+b)/l;d=Math.min(0,d+_*e)}else{const C=(h*n.maxTractionForceN-b)/l;d=Math.max(0,Math.min(n.maxForwardSpeed,d+C*e))}else if(t.brakeOrReverse&&!t.accelerate)if(d>.005){const C=(Math.max(.15,Math.abs(h))*n.maxServiceBrakeForceN+b)/l;d=Math.max(0,d-C*e)}else{const C=Math.max(.15,Math.abs(h))*n.maxTractionForceN*.55-b,I=Math.max(.1,C/l);d=Math.max(-n.maxReverseSpeed,d-I*e)}else if(Math.abs(d)>.001){const C=b/l*e;Math.abs(d)<=C?d=0:d-=Math.sign(d)*C}else d=0;const x=(d-s)/e,w=Math.abs(x-o)/e,M=Math.abs(d)*3.6,T=M>c+1,R=t.suppressOverspeedPenalty?!1:T;let S=r;if(R){const _=M-c,C=c<=15?1.8+_*.45:.8+_*.25;S-=C*e}return g&&Math.abs(s)>1?S-=9*e:w>4.5&&Math.abs(s)>.5?S-=Math.min(4,(w-4.5)*.6)*e:!R&&!g&&w<2&&Math.abs(d)>.5&&(S+=.35*e),S=Math.max(0,Math.min(100,S)),{speed:d,throttle:h,controller:h,acceleration:x,jerk:w,passengerCount:a,comfort:S,speedLimitKmh:c,overspeed:R,magneticBrakeActive:g,braking:u,emergencyBrake:p}}const nl={sectionLength:10.8,bogieHalfSpacing:3.1,jointGap:1.6,cabEyeAheadOfCentre:5.1,maxArticulationRad:35*Math.PI/180,minGuardRadius:8};function Pv(s=nl){return s.sectionLength+s.jointGap}function Lv(s=nl){const t=Pv(s)/2;return[t+s.bogieHalfSpacing,t-s.bogieHalfSpacing,-t+s.bogieHalfSpacing,-t-s.bogieHalfSpacing]}function ls(s){return Math.atan2(Math.sin(s),Math.cos(s))}function Dr(s,t){return s+ls(t-s)}function Pc(s,t,e){const n=t.x-s.x,i=t.z-s.z;return Math.hypot(n,i)>1e-4?Math.atan2(n,i):e}const Lc=6,Ic=.02;function Iv(s,t,e=nl){const n={x:(s.front1.x+s.rear1.x)/2,z:(s.front1.z+s.rear1.z)/2};let i={x:(s.front2.x+s.rear2.x)/2,z:(s.front2.z+s.rear2.z)/2},o=Pc(s.rear1,s.front1,(t==null?void 0:t.frontSection.heading)??0),r=Pc(s.rear2,s.front2,(t==null?void 0:t.rearSection.heading)??o);if(t){o=Dr(t.frontSection.heading,o),r=Dr(t.rearSection.heading,r);const x=Math.hypot(n.x-t.frontSection.x,n.z-t.frontSection.z),w=Math.hypot(i.x-t.rearSection.x,i.z-t.rearSection.z);if(x<Lc&&w<Lc){const M=x/e.minGuardRadius+Ic,T=w/e.minGuardRadius+Ic;o=t.frontSection.heading+Math.max(-M,Math.min(M,o-t.frontSection.heading)),r=t.rearSection.heading+Math.max(-T,Math.min(T,r-t.rearSection.heading))}}else r=Dr(o,r);const a=e.sectionLength/2,l=e.jointGap/2,c={x:Math.sin(o),z:Math.cos(o)},d=ls(o-r);if(Math.abs(d)>e.maxArticulationRad){r=o-Math.sign(d)*e.maxArticulationRad;const x={x:n.x-c.x*(a+l),z:n.z-c.z*(a+l)};i={x:x.x-Math.sin(r)*(a+l),z:x.z-Math.cos(r)*(a+l)}}const h={x:Math.sin(r),z:Math.cos(r)},u={x:n.x-c.x*a,z:n.z-c.z*a},p={x:i.x+h.x*a,z:i.z+h.z*a},g=o-ls(o-r)/2;let v=g;const m=u.x-p.x,f=u.z-p.z;if(Math.hypot(m,f)>.3){const x=Math.atan2(m,f);Math.abs(ls(x-g))<e.maxArticulationRad&&(v=g+ls(x-g))}const y={x:n.x,z:n.z,heading:o},b={x:i.x,z:i.z,heading:r};return{frontSection:y,rearSection:b,joint:{x:(u.x+p.x)/2,z:(u.z+p.z)/2,heading:v},cabEye:{x:n.x+c.x*e.cabEyeAheadOfCentre,z:n.z+c.z*e.cabEyeAheadOfCentre,heading:o}}}const kr=12.5,Dc=150,ro=11.6,Dv=120,kv=12,Nv=120;function kc(s,t=ka){return{position:s,speed:0,throttle:0,controller:0,acceleration:0,jerk:0,passengerCount:t,comfort:100,speedLimitKmh:ms.standardSpeedLimitKmh,pendingSpeedLimitKmh:ms.standardSpeedLimitKmh,pendingSpeedLimitDurationSec:0,speedLimitGraceRemainingSec:0,upcomingSpeedLimit:null,overspeed:!1,inSwitchOrCurveZone:!1,magneticBrakeActive:!1,braking:!1,emergencyBrake:!1}}function ss(s,t){const e=Math.hypot(s,t);return e<1e-6?{x:0,z:-1}:{x:s/e,z:t/e}}function nn(s,t){return`${s}:${t}`}function il(s){switch(s){case"left":return"VLEVO";case"right":return"VPRAVO";default:return"PŘÍMO"}}function Oo(s){switch(s){case"left":return"↖";case"right":return"↗";default:return"↑"}}function cs(s,t,e){const n=t[t.length-1],i=Math.max(0,Math.min(n,e));let o=0,r=t.length-2;for(;o<r;){const h=o+r+1>>1;t[h]<=i?o=h:r=h-1}const a=s[o],l=s[o+1],c=t[o+1]-t[o],d=c>1e-6?(i-t[o])/c:0;return{x:a.x+(l.x-a.x)*d,z:a.z+(l.z-a.z)*d}}function Nr(s,t,e){let n=1/0;for(let i=0;i<e.length-1;i++){const o=e[i],r=e[i+1],a=r.x-o.x,l=r.z-o.z,c=a*a+l*l;let d=0;c>1e-8&&(d=Math.max(0,Math.min(1,((s-o.x)*a+(t-o.z)*l)/c)));const h=o.x+a*d,u=o.z+l*d,p=(s-h)*(s-h)+(t-u)*(t-u);p<n&&(n=p)}return Math.sqrt(n)}class sl{constructor(t,e,n,i){E(this,"edgesById",new Map);E(this,"allEdges",[]);E(this,"incidentByNode",new Map);E(this,"transitions",new Map);E(this,"switchesById",new Map);E(this,"allSwitches",[]);E(this,"switchByStem",new Map);this.allEdges=t;for(const o of t)this.edgesById.set(o.id,o);this.incidentByNode=e,this.transitions=n,this.allSwitches=i;for(const o of i)this.switchesById.set(o.id,o),this.switchByStem.set(nn(o.stemEdgeId,o.stemForward),o)}static fromRawTracks(t){const e=[],n=new Set;let i=-1;const o=[],r=(x,w)=>{for(const T of o)if(Math.hypot(T.x-x,T.z-w)<=.35)return T.id;const M=i--;return o.push({id:M,x,z:w}),M};for(const x of t){if(n.has(x.id)||x.points.length<2)continue;n.add(x.id);const w=[],M=[],T=x.nodeIds.length===x.points.length;for(let R=0;R<x.points.length;R++){const[S,_]=x.points[R],C=w[w.length-1];C&&Math.hypot(S-C.x,_-C.z)<.05&&R<x.points.length-1||(w.push({x:S,z:_}),M.push(T?x.nodeIds[R]:r(S,_)))}w.length>=2&&e.push({id:x.id,oneway:x.oneway==="yes",nodeIds:M,points:w})}const a=new Map,l=new Map,c=new Set;for(const x of e){const w=new Set;c.add(x.nodeIds[0]),c.add(x.nodeIds[x.nodeIds.length-1]);for(const M of x.nodeIds)l.set(M,(l.get(M)??0)+1),w.has(M)?c.add(M):(w.add(M),a.set(M,(a.get(M)??0)+1))}for(const[x,w]of a.entries())w>1&&c.add(x);const d=new Map;for(const x of e)for(let w=0;w<x.nodeIds.length;w++)d.has(x.nodeIds[w])||d.set(x.nodeIds[w],x.points[w]);const h=new Map,u=Array.from(d.keys());for(const x of e)for(const w of[0,x.nodeIds.length-1]){const M=x.nodeIds[w];if((l.get(M)??0)>1||h.has(M))continue;const T=x.points[w];for(const R of u){if(R===M)continue;const S=d.get(R);if(Math.hypot(S.x-T.x,S.z-T.z)<=.35){h.set(M,R),c.add(R);break}}}if(h.size>0)for(const x of e)for(let w=0;w<x.nodeIds.length;w++){const M=h.get(x.nodeIds[w]);M!==void 0&&(x.nodeIds[w]=M)}const p=[];let g=0;for(const x of e){let w=0;for(let M=1;M<x.nodeIds.length;M++){const T=M===x.nodeIds.length-1;if(!c.has(x.nodeIds[M])&&!T)continue;const R=x.points.slice(w,M+1);let S=0;for(let _=1;_<R.length;_++)S+=Math.hypot(R[_].x-R[_-1].x,R[_].z-R[_-1].z);if(S>=.25){const _=ah(R,1.5),C=[0];let I=0;for(let D=1;D<_.length;D++)I+=Math.hypot(_[D].x-_[D-1].x,_[D].z-_[D-1].z),C.push(I);if(I>=.25&&_.length>=2){const D=_[0],z=_[_.length-1],V=Math.min(3.5,I),G=cs(_,C,V),W=cs(_,C,Math.max(0,I-V)),O=Math.min(18,I),j=cs(_,C,O),K=cs(_,C,Math.max(0,I-O));p.push({id:g++,osmWayId:x.id,oneway:x.oneway,startNodeId:x.nodeIds[w],endNodeId:x.nodeIds[M],points:_,cumulativeLengths:C,length:I,dirFromStart:ss(G.x-D.x,G.z-D.z),dirFromEnd:ss(W.x-z.x,W.z-z.z),lookaheadDirFromStart:ss(j.x-D.x,j.z-D.z),lookaheadDirFromEnd:ss(K.x-z.x,K.z-z.z)})}}w=M}}const v=new Map,m=(x,w)=>{const M=v.get(x);M?M.push(w):v.set(x,[w])};for(const x of p)m(x.startNodeId,{edgeId:x.id,forward:1,osmWayId:x.osmWayId,outDir:x.dirFromStart,lookaheadDir:x.lookaheadDirFromStart}),m(x.endNodeId,{edgeId:x.id,forward:-1,osmWayId:x.osmWayId,outDir:x.dirFromEnd,lookaheadDir:x.lookaheadDirFromEnd});const f=new Map,y=[];for(const x of p)for(const w of[1,-1]){const M=w===1?x.endNodeId:x.startNodeId,T=w===1?x.points[x.points.length-1]:x.points[0],R=w===1?x.dirFromEnd:x.dirFromStart,S={x:-R.x,z:-R.z},_=v.get(M)??[],C=nn(x.id,w);if(_.length===4){const Q=_.find(X=>X.edgeId!==x.id&&X.osmWayId===x.osmWayId&&S.x*X.outDir.x+S.z*X.outDir.z>.5);if(Q){f.set(C,{candidates:[{edgeId:Q.edgeId,forward:Q.forward}]});continue}let ct=null,Lt=.7;for(const X of _){if(X.edgeId===x.id)continue;const st=S.x*X.outDir.x+S.z*X.outDir.z;st>Lt&&(Lt=st,ct=X)}if(ct){f.set(C,{candidates:[{edgeId:ct.edgeId,forward:ct.forward}]});continue}}const I=_.filter(Q=>Q.edgeId!==x.id&&S.x*Q.outDir.x+S.z*Q.outDir.z>.55);if(I.length===0){f.set(C,{candidates:[]});continue}if(I.length===1){f.set(C,{candidates:[{edgeId:I[0].edgeId,forward:I[0].forward}]});continue}const D=new Map;for(const Q of p)D.set(Q.id,Q);const z=I.map(Q=>{const ct=S.x*Q.lookaheadDir.z-S.z*Q.lookaheadDir.x,Lt=S.x*Q.lookaheadDir.x+S.z*Q.lookaheadDir.z,X=Math.atan2(ct,Lt),st=D.get(Q.edgeId),dt=zv(st,Q.forward,4.5);return{cand:Q,turnAngleRad:X,bladePoints:dt}});z.sort((Q,ct)=>Math.abs(Q.turnAngleRad)-Math.abs(ct.turnAngleRad));const V=Math.abs(z[0].turnAngleRad*180/Math.PI),G=Math.abs(z[1].turnAngleRad*180/Math.PI),W=V<=12||V<=18&&G-V>=4,O=z.map((Q,ct)=>{let Lt;return ct===0?Lt=W?"straight":Q.turnAngleRad<0?"left":"right":Lt=Q.turnAngleRad-z[0].turnAngleRad<0?"left":"right",{edgeId:Q.cand.edgeId,forward:Q.cand.forward,direction:Lt,turnAngleRad:Q.turnAngleRad,outTangent:Q.cand.outDir,bladePoints:Q.bladePoints}}),j=`sw-${M}-${x.id}`,K={id:j,nodeId:M,x:T.x,z:T.z,stemEdgeId:x.id,stemForward:w,stemTravelDir:S,branches:O,activeBranchIndex:0};y.push(K),f.set(C,{switchId:j,candidates:O.map(Q=>({edgeId:Q.edgeId,forward:Q.forward}))})}const b=new Map;for(const x of p)b.set(x.id,x);for(const x of p)for(const w of[1,-1]){const M=w===1?x.endNodeId:x.startNodeId,T=nn(x.id,w),R=f.get(T);if(!R)continue;let S=null;for(let _=0;_<R.candidates.length;_++){const C=R.candidates[_],I=b.get(C.edgeId);if(!I)continue;(C.forward===1?I.startNodeId:I.endNodeId)!==M&&(C.forward===1?I.endNodeId:I.startNodeId)===M&&(S??(S=[...R.candidates]),S[_]={edgeId:C.edgeId,forward:C.forward===1?-1:1})}S&&f.set(T,{...R,candidates:S})}return new sl(p,v,f,y)}getEdges(){return this.allEdges}getEdge(t){return this.edgesById.get(t)}getSwitches(){return this.allSwitches}getSwitch(t){return this.switchesById.get(t)}getNextDirectedEdge(t,e){const n=nn(t,e),i=this.switchByStem.get(n);if(i){const r=i.branches[i.activeBranchIndex]??i.branches[0];return{edgeId:r.edgeId,forward:r.forward,switchNode:i}}const o=this.transitions.get(n);return!o||o.candidates.length===0?null:o.candidates[0]}sampleEdge(t,e,n){const i=this.edgesById.get(t);if(!i)throw new Error(`Unknown track edge ${t}`);const o=Math.max(0,Math.min(i.length,n)),r=e===1?o:i.length-o,a=i.cumulativeLengths;let l=0,c=a.length-2;for(;l<c;){const y=l+c+1>>1;a[y]<=r?l=y:c=y-1}const d=i.points[l],h=i.points[l+1],u=a[l+1]-a[l],p=u>1e-6?(r-a[l])/u:0,g=d.x+(h.x-d.x)*p,v=d.z+(h.z-d.z)*p,m=ss(h.x-d.x,h.z-d.z),f=e===1?m:{x:-m.x,z:-m.z};return{x:g,z:v,tangentX:f.x,tangentZ:f.z,heading:Math.atan2(f.x,f.z),distance:o}}findBackwardEdge(t,e){const n=this.edgesById.get(t);if(!n)return null;const i=e===1?n.startNodeId:n.endNodeId,o=e===1?n.dirFromStart:n.dirFromEnd,r=this.incidentByNode.get(i)??[];let a=null,l=.5;for(const c of r){if(c.edgeId===t)continue;const d=-c.outDir.x,h=-c.outDir.z,u=o.x*d+o.z*h;u>l&&(l=u,a={edgeId:c.edgeId,forward:c.forward===1?-1:1})}return a}peekNext(t,e,n,i){if(t.aheadEdges&&e<t.aheadEdges.length)return t.aheadEdges[e];const o=this.getNextDirectedEdge(n,i);return o?{edgeId:o.edgeId,forward:o.forward}:null}sampleFromPosition(t,e,n=!1){let i=t.edgeId,o=t.forward,r=this.edgesById.get(i);if(!r)throw new Error(`Unknown track edge ${i}`);if(e>=0){let d=t.offsetOnEdge+e,h=0,u=0;for(;d>r.length&&u++<64;){const p=this.peekNext(t,h++,i,o);if(!p){if(n){const g=d-r.length,v=this.sampleEdge(i,o,r.length);return{...v,x:v.x+v.tangentX*g,z:v.z+v.tangentZ*g,distance:v.distance+g}}d=r.length;break}d-=r.length,i=p.edgeId,o=p.forward,r=this.edgesById.get(i)}return this.sampleEdge(i,o,d)}let a=-e;if(t.offsetOnEdge>=a)return this.sampleEdge(i,o,t.offsetOnEdge-a);a-=t.offsetOnEdge;let l=t.passedEdges.length-1,c=0;for(;a>0&&c++<64;){let d=null;if(l>=0?(d=t.passedEdges[l],l--):d=this.findBackwardEdge(i,o),!d){if(n){const u=this.sampleEdge(i,o,0);return{...u,x:u.x-u.tangentX*a,z:u.z-u.tangentZ*a,distance:-a}}return this.sampleEdge(i,o,0)}const h=this.edgesById.get(d.edgeId);if(i=d.edgeId,o=d.forward,r=h,a<=r.length)return this.sampleEdge(i,o,r.length-a);a-=r.length}if(n&&a>0){const d=this.sampleEdge(i,o,0);return{...d,x:d.x-d.tangentX*a,z:d.z-d.tangentZ*a,distance:-a}}return this.sampleEdge(i,o,0)}computeArticulatedPose(t,e=null){const[n,i,o,r]=Lv(),a=this.sampleFromPosition(t,n,!0),l=this.sampleFromPosition(t,i,!0),c=this.sampleFromPosition(t,o,!0),d=this.sampleFromPosition(t,r,!0);return Iv({front1:{x:a.x,z:a.z},rear1:{x:l.x,z:l.z},front2:{x:c.x,z:c.z},rear2:{x:d.x,z:d.z}},e)}validateDirectedContinuity(){const t=[];for(const e of this.allEdges)for(const n of[1,-1]){const i=n===1?e.endNodeId:e.startNodeId,o=this.getNextDirectedEdge(e.id,n);if(o){const r=this.edgesById.get(o.edgeId);if(!r)t.push(`Edge ${e.id}/${n} -> missing edge ${o.edgeId}`);else{const a=o.forward===1?r.startNodeId:r.endNodeId;a!==i&&t.push(`Edge ${e.id}/${n} exit node ${i} != ${o.edgeId}/${o.forward} entry node ${a}`);const l=this.sampleEdge(e.id,n,e.length),c=this.sampleEdge(o.edgeId,o.forward,0),d=l.tangentX*c.tangentX+l.tangentZ*c.tangentZ;d<=0&&t.push(`Edge ${e.id}/${n} -> ${o.edgeId}/${o.forward} tangent reversal (dot=${d.toFixed(3)})`)}}}for(const e of this.allSwitches){const n=this.edgesById.get(e.stemEdgeId);if(!n){t.push(`Switch ${e.id} references missing stem edge ${e.stemEdgeId}`);continue}const i=this.sampleEdge(e.stemEdgeId,e.stemForward,n.length);for(const o of e.branches){const r=this.edgesById.get(o.edgeId);if(!r){t.push(`Switch ${e.id} branch references missing edge ${o.edgeId}`);continue}const a=o.forward===1?r.startNodeId:r.endNodeId;a!==e.nodeId&&t.push(`Switch ${e.id} node ${e.nodeId} != branch ${o.edgeId}/${o.forward} entry node ${a}`);const l=this.sampleEdge(o.edgeId,o.forward,0),c=i.tangentX*l.tangentX+i.tangentZ*l.tangentZ;c<=0&&t.push(`Switch ${e.id} branch ${o.edgeId}/${o.forward} tangent reversal (dot=${c.toFixed(3)})`)}}return t}getRouteEdgeIdsAhead(t,e=400){const n=new Set,i=this.edgesById.get(t.edgeId);if(!i)return n;n.add(t.edgeId);let o=t.edgeId,r=t.forward,a=Math.max(0,i.length-t.offsetOnEdge),l=0,c=0;for(;a<e&&c++<128;){const d=this.peekNext(t,l++,o,r);if(!d)break;n.add(d.edgeId);const h=this.edgesById.get(d.edgeId);if(!h)break;a+=h.length,o=d.edgeId,r=d.forward}return n}isSwitchOccupied(t,e){const n=this.switchesById.get(e);if(!n)return!1;const i=this.edgesById.get(t.edgeId);if(!i)return!1;let o=t.edgeId,r=t.forward,a=i.length-t.offsetOnEdge,l=0;for(;a<=kr&&l++<16;){if(o===n.stemEdgeId&&r===n.stemForward)return!0;const p=this.getNextDirectedEdge(o,r);if(!p)break;o=p.edgeId,r=p.forward;const g=this.edgesById.get(o);a+=g.length}let c=t.edgeId,d=t.forward,h=t.offsetOnEdge,u=t.passedEdges.length-1;for(l=0;h<=kr&&l++<16;){const p=u>=0?t.passedEdges[u--]:this.findBackwardEdge(c,d);if(!p)break;if(p.edgeId===n.stemEdgeId&&p.forward===n.stemForward)return!0;c=p.edgeId,d=p.forward;const g=this.edgesById.get(c);h+=g.length}return!1}findUpcomingSwitch(t,e=Dc){for(const c of this.allSwitches)if(this.isSwitchOccupied(t,c.id)){const d=c.branches[c.activeBranchIndex]??c.branches[0];return{switchId:c.id,distanceMeters:0,direction:d.direction,activeBranchIndex:c.activeBranchIndex,branchCount:c.branches.length,locked:!0}}const n=this.edgesById.get(t.edgeId);if(!n)return null;let i=t.edgeId,o=t.forward,r=n.length-t.offsetOnEdge,a=0;const l=e+ro;for(;r<=l&&a++<64;){const c=this.switchByStem.get(nn(i,o));if(c){const u=c.branches[c.activeBranchIndex]??c.branches[0],p=Math.max(0,Math.round(r-ro));return{switchId:c.id,distanceMeters:p,direction:u.direction,activeBranchIndex:c.activeBranchIndex,branchCount:c.branches.length,locked:r<=kr}}const d=this.getNextDirectedEdge(i,o);if(!d)break;i=d.edgeId,o=d.forward;const h=this.edgesById.get(i);r+=h.length}return null}setSwitchBranch(t,e,n){const i=this.switchesById.get(t);if(!i)return{switched:!1,switchId:null,reason:"none_ahead"};if(n&&this.isSwitchOccupied(n,t))return{switched:!1,switchId:t,reason:"occupied"};const o=i.branches.length,r=(e%o+o)%o;return i.activeBranchIndex=r,{switched:!0,switchId:t,reason:"switched",newDirection:i.branches[r].direction,activeBranchIndex:r}}toggleNextSwitch(t,e=Dc){const n=this.findUpcomingSwitch(t,e);return n?n.locked?{switched:!1,switchId:n.switchId,reason:"occupied"}:this.setSwitchBranch(n.switchId,n.activeBranchIndex+1,t):{switched:!1,switchId:null,reason:"none_ahead"}}distanceToDeadEndForward(t,e){const n=this.edgesById.get(t.edgeId);if(!n)return 0;let i=n.length-t.offsetOnEdge,o=t.edgeId,r=t.forward,a=0;for(;i<e&&a++<32;){const l=this.getNextDirectedEdge(o,r);if(!l)return i;o=l.edgeId,r=l.forward,i+=this.edgesById.get(o).length}return 1/0}distanceToDeadEndBackward(t,e){let n=t.offsetOnEdge,i=t.edgeId,o=t.forward,r=t.passedEdges.length-1,a=0;for(;n<e&&a++<32;){const l=r>=0?t.passedEdges[r--]:this.findBackwardEdge(i,o);if(!l)return n;i=l.edgeId,o=l.forward,n+=this.edgesById.get(i).length}return 1/0}commitAheadPath(t){const e=this.edgesById.get(t.edgeId);if(!e)return t;let n=Math.max(0,e.length-t.offsetOnEdge),i=t.edgeId,o=t.forward;const r=[];for(const l of t.aheadEdges??[]){if(n>Nv)break;const c=this.edgesById.get(l.edgeId);if(!c)break;r.push({edgeId:l.edgeId,forward:l.forward}),i=l.edgeId,o=l.forward,n+=c.length}let a=0;for(;n<kv&&a++<32;){const l=this.getNextDirectedEdge(i,o);if(!l)break;const c=this.edgesById.get(l.edgeId);if(!c)break;r.push({edgeId:l.edgeId,forward:l.forward}),i=l.edgeId,o=l.forward,n+=c.length}return{edgeId:t.edgeId,forward:t.forward,offsetOnEdge:t.offsetOnEdge,passedEdges:t.passedEdges,aheadEdges:r}}advanceAlongPath(t,e){let n=t.edgeId,i=t.forward,o=t.offsetOnEdge;const r=[...t.passedEdges],a=[...t.aheadEdges??[]],l=()=>{var p;let h=0,u=r.length;for(let g=r.length-1;g>=0;g--){const v=((p=this.edgesById.get(r[g].edgeId))==null?void 0:p.length)??0;if(h+=v,u=g,h>=Dv)break}u>0&&r.splice(0,u)};if(e>=0){let h=o+e,u=this.edgesById.get(n),p=0;for(;h>u.length&&p++<32;){const g=a.length>0?a.shift():this.getNextDirectedEdge(n,i);if(!g){h=u.length;break}r.push({edgeId:n,forward:i}),h-=u.length,n=g.edgeId,i=g.forward,u=this.edgesById.get(n)}return l(),this.commitAheadPath({edgeId:n,forward:i,offsetOnEdge:Math.max(0,Math.min(u.length,h)),passedEdges:r,aheadEdges:a})}let c=-e;if(o>=c)return this.commitAheadPath({edgeId:n,forward:i,offsetOnEdge:o-c,passedEdges:r,aheadEdges:a});c-=o;let d=0;for(;c>0&&d++<32;){const h=r.length>0?r.pop():this.findBackwardEdge(n,i);if(!h)return this.commitAheadPath({edgeId:n,forward:i,offsetOnEdge:0,passedEdges:r,aheadEdges:a});a.unshift({edgeId:n,forward:i});const u=this.edgesById.get(h.edgeId);if(n=h.edgeId,i=h.forward,c<=u.length)return this.commitAheadPath({edgeId:n,forward:i,offsetOnEdge:u.length-c,passedEdges:r,aheadEdges:a});c-=u.length}return this.commitAheadPath({edgeId:n,forward:i,offsetOnEdge:0,passedEdges:r,aheadEdges:a})}advancePosition(t,e){return this.advanceAlongPath(t,e)}computeCurveRadiusMeters(t){const n=[-5,0,5];let i=0,o=0;for(const a of n){const l=this.sampleFromPosition(t,a-14),c=this.sampleFromPosition(t,a),d=this.sampleFromPosition(t,a+14),h=Math.hypot(c.x-l.x,c.z-l.z),u=Math.hypot(d.x-c.x,d.z-c.z),p=Math.hypot(d.x-l.x,d.z-l.z);if(h<6||u<6||p<8)continue;const v=2*Math.abs((c.x-l.x)*(d.z-l.z)-(c.z-l.z)*(d.x-l.x))/(h*u*p);i+=v,o++}if(o===0)return 1/0;const r=i/o;return r>1e-5?1/r:1/0}getSpeedLimitAtPosition(t,e={},n){const i={...ms,...e},o=this.computeCurveRadiusMeters(t),r=this.findUpcomingSwitch(t,28);if(r&&(r.locked||r.distanceMeters<=6))return{limitKmh:i.switchCurveSpeedLimitKmh,reason:"switch",curveRadiusMeters:o,inSwitchZone:!0};const a=i.sharpCurveRadiusMeters,l=a+4,c=i.mediumCurveRadiusMeters,d=c+6;return(n===i.switchCurveSpeedLimitKmh?o<=l:o<a)?{limitKmh:i.switchCurveSpeedLimitKmh,reason:"curve",curveRadiusMeters:o,inSwitchZone:!1}:(n===i.mediumCurveSpeedLimitKmh?o<=d:o<c)?{limitKmh:i.mediumCurveSpeedLimitKmh,reason:"curve",curveRadiusMeters:o,inSwitchZone:!1}:{limitKmh:i.standardSpeedLimitKmh,reason:"normal",curveRadiusMeters:o,inSwitchZone:!1}}findUpcomingSpeedLimitReduction(t,e,n=75,i={}){const o={...ms,...i};let r=null;if(e>o.switchCurveSpeedLimitKmh){const l=this.findUpcomingSwitch(t,n);l&&!l.locked&&l.distanceMeters>6&&(r={limitKmh:o.switchCurveSpeedLimitKmh,distanceMeters:Math.max(1,Math.round(l.distanceMeters-5)),reason:"switch"})}const a=6;for(let l=a;l<=n;l+=a){const c=this.advancePosition(t,l),d=this.getSpeedLimitAtPosition(c,i);if(d.limitKmh<e){const h={limitKmh:d.limitKmh,distanceMeters:Math.round(l),reason:d.reason==="switch"?"switch":"curve"};(!r||h.distanceMeters<r.distanceMeters)&&(r=h);break}}return r}stepTram(t,e,n,i={}){const o={...ms,...i},r=Math.max(0,Math.min(.1,n));if(r===0)return t;const a=this.getSpeedLimitAtPosition(t.position,i,t.speedLimitKmh);let l=t.speedLimitKmh,c=a.limitKmh,d=0,h=Math.max(0,t.speedLimitGraceRemainingSec-r);if(e.speedLimitKmh!==void 0)l=e.speedLimitKmh,c=e.speedLimitKmh,d=0;else if(a.limitKmh!==t.speedLimitKmh){const b=t.pendingSpeedLimitKmh===a.limitKmh?t.pendingSpeedLimitDurationSec+r:r,x=a.inSwitchZone?.15:a.limitKmh<t.speedLimitKmh?1:.6;b>=x?(a.limitKmh<t.speedLimitKmh&&(h=2.5),l=a.limitKmh,c=a.limitKmh,d=0):(c=a.limitKmh,d=b)}const u=e.inSwitchOrCurveZone??(l<o.standardSpeedLimitKmh||a.inSwitchZone),p=e.suppressOverspeedPenalty??h>0,g=Rv(t.speed,{...e,passengerCount:e.passengerCount??t.passengerCount,speedLimitKmh:l,inSwitchOrCurveZone:u,suppressOverspeedPenalty:p},r,o,t.controller,t.acceleration,t.comfort);let v=g.speed,m=v*r;if(m>0){const b=this.distanceToDeadEndForward(t.position,o.trackEndMargin+m+1);if(b<1/0){const x=Math.max(0,b-o.trackEndMargin);m>=x&&(m=x,v=0)}}else if(m<0){const b=this.distanceToDeadEndBackward(t.position,o.trackEndMargin-m+1);if(b<1/0){const x=Math.max(0,b-o.trackEndMargin);-m>=x&&(m=-x,v=0)}}const f=this.advancePosition(t.position,m),y=this.findUpcomingSpeedLimitReduction(f,l,75,i);return{position:f,speed:v,throttle:g.throttle,controller:g.controller,acceleration:g.acceleration,jerk:g.jerk,passengerCount:g.passengerCount,comfort:g.comfort,speedLimitKmh:g.speedLimitKmh,pendingSpeedLimitKmh:c,pendingSpeedLimitDurationSec:d,speedLimitGraceRemainingSec:h,upcomingSpeedLimit:y,overspeed:g.overspeed,inSwitchOrCurveZone:u,magneticBrakeActive:g.magneticBrakeActive,braking:g.braking,emergencyBrake:g.emergencyBrake}}findInitialSpawnPosition(t={x:205,z:-222},e=48){if(this.allEdges.length===0)throw new Error("TrackNetwork has no drivable edges.");let n=null;for(const a of this.allSwitches){if(Math.hypot(a.x-t.x,a.z-t.z)>350)continue;const c=this.edgesById.get(a.stemEdgeId);if(!c||c.oneway&&a.stemForward===-1)continue;const d=e+ro,h={edgeId:a.stemEdgeId,forward:a.stemForward,offsetOnEdge:c.length,passedEdges:[]},u=this.advancePosition(h,-d);if(this.distanceToDeadEndBackward(u,20)<14)continue;const g=this.sampleFromPosition(u,0),v=Math.hypot(g.x-t.x,g.z-t.z);(!n||v<n.score)&&(n={pos:u,score:v})}if(n)return n.pos;let i=this.allEdges[0],o=1/0,r=0;for(const a of this.allEdges){const l=Nr(t.x,t.z,a.points);l<o&&(o=l,i=a,r=a.length*.5)}return{edgeId:i.id,forward:1,offsetOnEdge:r,passedEdges:[]}}getDirectedOutgoingOptions(t,e){const n=nn(t,e),i=this.switchByStem.get(n);if(i)return i.branches.map(r=>({edgeId:r.edgeId,forward:r.forward}));const o=this.transitions.get(n);return o?[...o.candidates]:[]}getReachableStops(t,e,n=35){const i=new Map,o=nn(t.edgeId,t.forward);if(!this.edgesById.get(t.edgeId))return[];const a=[{edgeId:t.edgeId,forward:t.forward,dist:0}];i.set(o,0);let l=0;for(;l<a.length;){const d=a[l++],h=this.edgesById.get(d.edgeId),u=d.dist+(d.edgeId===t.edgeId&&d.forward===t.forward?Math.max(0,h.length-t.offsetOnEdge):h.length);for(const p of this.getDirectedOutgoingOptions(d.edgeId,d.forward)){const g=nn(p.edgeId,p.forward);i.has(g)||(i.set(g,u),a.push({edgeId:p.edgeId,forward:p.forward,dist:u}))}}const c=new Map;for(const d of e){const h=d.name.trim();if(!h)continue;let u=1/0,p=1/0;for(const g of a){const v=this.edgesById.get(g.edgeId),m=Nr(d.x,d.z,v.points);m<=n&&(m<u||g.dist<p)&&(m<u-2||g.dist<p)&&(u=m,p=g.dist)}if(u<=n){const g=h.toLowerCase(),v=c.get(g);(!v||p<v.routeDist)&&c.set(g,{stop:{id:d.id,name:h,x:d.x,z:d.z},routeDist:p,lateral:u})}}return Array.from(c.values()).sort((d,h)=>d.routeDist-h.routeDist).map(d=>d.stop)}computeRouteGuidance(t,e,n=35){const i=this.sampleFromPosition(t,0),o=Math.hypot(e.x-i.x,e.z-i.z);if(o<=28)return{targetStopName:e.name,reachable:!0,arrived:!0,totalDistanceMeters:Math.round(o),nextSwitchId:null,nextSwitchDistanceMeters:null,requiredBranchIndex:null,requiredDirection:null,alreadyAligned:!0,instructionText:`Cíl dosažen: ${e.name}`};const r=new Map,a=new Map,l=new Map,c=new Set,d=nn(t.edgeId,t.forward);r.set(d,0),l.set(d,{edgeId:t.edgeId,forward:t.forward});const h=[{key:d,cost:0}];let u=null,p=1/0;for(;h.length>0;){h.sort((R,S)=>R.cost-S.cost);const{key:f,cost:y}=h.shift();if(c.has(f))continue;c.add(f);const b=l.get(f),x=this.edgesById.get(b.edgeId);if(Nr(e.x,e.z,x.points)<=n){const R=this.findOffsetAlongDirectedEdge(x,b.forward,e.x,e.z);if(f!==d||R>=t.offsetOnEdge-5){const _=f===d?Math.max(0,R-t.offsetOnEdge):y+R;_<p&&(p=_,u=f);break}}const M=f===d?Math.max(0,x.length-t.offsetOnEdge):x.length,T=y+M;for(const R of this.getDirectedOutgoingOptions(b.edgeId,b.forward)){const S=nn(R.edgeId,R.forward);if(c.has(S))continue;const _=r.get(S)??1/0;T<_&&(r.set(S,T),a.set(S,f),l.set(S,R),h.push({key:S,cost:T}))}}if(!u)return{targetStopName:e.name,reachable:!1,arrived:!1,totalDistanceMeters:null,nextSwitchId:null,nextSwitchDistanceMeters:null,requiredBranchIndex:null,requiredDirection:null,alreadyAligned:!1,instructionText:`Cíl ${e.name} není z této větve dostupný`};const g=[];let v=u;for(;v;)g.push(l.get(v)),v=a.get(v);g.reverse();let m=this.edgesById.get(t.edgeId).length-t.offsetOnEdge;for(let f=0;f<g.length-1;f++){const y=g[f],b=g[f+1],x=this.switchByStem.get(nn(y.edgeId,y.forward));if(x){const w=x.branches.findIndex(M=>M.edgeId===b.edgeId&&M.forward===b.forward);if(w>=0){const M=x.branches[w].direction,T=x.activeBranchIndex===w,R=Math.max(0,Math.round(m-ro)),S=Oo(M),_=il(M);return{targetStopName:e.name,reachable:!0,arrived:!1,totalDistanceMeters:Math.round(p),nextSwitchId:x.id,nextSwitchDistanceMeters:R,requiredBranchIndex:w,requiredDirection:M,alreadyAligned:T,instructionText:T?`Cíl ${e.name} (${Math.round(p)} m): výhybka správně (${S} ${_})`:`Cíl ${e.name}: přehoďte výhybku (${R} m) na ${S} ${_} [G]`}}}m+=this.edgesById.get(b.edgeId).length}return{targetStopName:e.name,reachable:!0,arrived:!1,totalDistanceMeters:Math.round(p),nextSwitchId:null,nextSwitchDistanceMeters:null,requiredBranchIndex:null,requiredDirection:null,alreadyAligned:!0,instructionText:`Cíl ${e.name}: pokračujte přímo (${Math.round(p)} m)`}}findOffsetAlongDirectedEdge(t,e,n,i){let o=1/0,r=0;for(let a=0;a<t.points.length-1;a++){const l=t.points[a],c=t.points[a+1],d=c.x-l.x,h=c.z-l.z,u=d*d+h*h;let p=0;u>1e-8&&(p=Math.max(0,Math.min(1,((n-l.x)*d+(i-l.z)*h)/u)));const g=l.x+d*p,v=l.z+h*p,m=(n-g)*(n-g)+(i-v)*(i-v);if(m<o){o=m;const f=t.cumulativeLengths[a+1]-t.cumulativeLengths[a];r=t.cumulativeLengths[a]+f*p}}return e===1?r:t.length-r}computeStopAnnouncement(t,e,n,i){const a=[];for(let h=-80;h<=1500;h+=4){const u=this.sampleFromPosition(t,h),p=a[a.length-1];(!p||Math.hypot(u.x-p.x,u.z-p.z)>=.2)&&a.push({x:u.x,z:u.z})}if(a.length<2)return{currentStopName:null,nextStopName:null,nextStopDistanceMeters:null,atStop:!1,announcementText:"Trasa DPO Ostrava"};const l=new Rc(a,0),c=this.sampleFromPosition(t,0),d=l.findClosestDistance(c.x,c.z);return Av(l,d,e,n,i)}getOrderedActiveRouteStops(t,e,n=3500){const o=[];for(let d=-30;d<=n;d+=5){const h=this.sampleFromPosition(t,d),u=o[o.length-1];(!u||Math.hypot(h.x-u.x,h.z-u.z)>=.25)&&o.push({x:h.x,z:h.z})}if(o.length<2)return[];const r=new Rc(o,0),a=this.sampleFromPosition(t,0),l=r.findClosestDistance(a.x,a.z),c=[];for(const d of e){const h=d.name.trim();if(!h)continue;const u=r.findClosestDistance(d.x,d.z),p=r.sampleAtDistance(u),g=Math.hypot(d.x-p.x,d.z-p.z);if(g>26)continue;const v=u-l;if(v<-22)continue;const m=c.findIndex(y=>y.stop.name.toLowerCase()===h.toLowerCase()&&Math.abs(y.distanceMeters-v)<70),f={stop:{id:d.id,name:h,x:d.x,z:d.z},distanceMeters:v,lateralMeters:g};m>=0?g<c[m].lateralMeters&&(c[m]=f):c.push(f)}return c.sort((d,h)=>d.distanceMeters-h.distanceMeters),c}}function zv(s,t,e){const n=[],i=s.length,o=Math.min(e,i),r=4;for(let a=0;a<=r;a++){const l=o*a/r,c=t===1?l:i-l;n.push(cs(s.points,s.cumulativeLengths,c))}return n}const Ai=24,Nc=6,Ov=1.1,zr=7.5;function hh(s){const t=Math.round(s);if(t===0)return"0:00";const e=t<0?"-":"+",n=Math.abs(t),i=Math.floor(n/60),o=n%60;return`${e}${i}:${o.toString().padStart(2,"0")}`}function Uv(s){const t=Math.round(s),e=hh(t);return t<-5?{kind:"ahead",label:"Předstih",displayText:`Předstih ${e}`,color:"#38bdf8"}:t<=15?{kind:"on_time",label:"Na čas",displayText:t===0?"Na čas":`Na čas ${e}`,color:"#4ade80"}:t<=45?{kind:"minor_delay",label:"Zpoždění",displayText:`Zpoždění ${e}`,color:"#fb923c"}:{kind:"major_delay",label:"Zpoždění",displayText:`Zpoždění ${e}`,color:"#f87171"}}class Bv{constructor(t={}){E(this,"lineLabel");E(this,"boardingDurationSec");E(this,"elapsedShiftSec",0);E(this,"doorPhase","closed");E(this,"boardingRemainingSec",0);E(this,"boardingTotalSec",Nc);E(this,"doorClosingRemainingSec",0);E(this,"passengerCount");E(this,"driverScore",100);E(this,"stopsServiced",0);E(this,"violationsCount",0);E(this,"lastViolationText",null);E(this,"lastViolationTimeSec",-1/0);E(this,"lastScheduleDeviationSec",0);E(this,"scheduledStops",[]);E(this,"servicedStopNames",new Set);E(this,"activeStop",null);E(this,"pendingBoardingStop",null);E(this,"livePassengerAppliedForStop",!1);this.lineLabel=t.lineLabel??"Linka 2 • Centrum",this.boardingDurationSec=t.boardingDurationSec??Nc,this.boardingTotalSec=this.boardingDurationSec,this.passengerCount=t.initialPassengers??28}resetShift(t,e){this.lineLabel=t,this.elapsedShiftSec=0,this.doorPhase="closed",this.boardingRemainingSec=0,this.doorClosingRemainingSec=0,this.driverScore=100,this.stopsServiced=0,this.violationsCount=0,this.lastViolationText=null,this.lastViolationTimeSec=-1/0,this.servicedStopNames.clear(),this.activeStop=null,this.pendingBoardingStop=null,this.livePassengerAppliedForStop=!1,this.lastScheduleDeviationSec=0,this.scheduledStops=this.buildScheduleEntries(e,0)}initializeSchedule(t){this.scheduledStops=this.buildScheduleEntries(t,0)}applyLivePassengerDelta(t){return t===0?this.passengerCount:(this.passengerCount=Math.max(0,Math.min(180,this.passengerCount+t)),this.pendingBoardingStop&&(this.livePassengerAppliedForStop=!0),this.passengerCount)}recordViolation(t,e){this.driverScore=Math.max(0,this.driverScore-Math.max(0,t)),this.violationsCount++,this.lastViolationText=e,this.lastViolationTimeSec=this.elapsedShiftSec}syncRouteStops(t){const e=new Map;for(const r of this.scheduledStops)e.set(r.name.trim().toLowerCase(),r);const n=[];let i=0,o=this.elapsedShiftSec;for(let r=0;r<t.length;r++){const a=t[r],l=a.stop.name.trim().toLowerCase();if(this.servicedStopNames.has(l))continue;const c=Math.max(0,a.distanceMeters),d=e.get(l);let h;if(d)h=d.targetArrivalSec;else if(n.length===0&&c<=Ai)h=o;else{const u=Math.max(0,c-i),p=Math.max(15,u/zr),g=n.length===0?0:10;h=o+g+p}n.push({stopId:a.stop.id,name:a.stop.name,x:a.stop.x,z:a.stop.z,targetArrivalSec:h}),i=c,o=h}this.scheduledStops=n}buildScheduleEntries(t,e){const n=[];let i=0,o=e;for(let r=0;r<t.length;r++){const a=t[r],l=a.stop.name.trim().toLowerCase();if(this.servicedStopNames.has(l))continue;const c=Math.max(0,a.distanceMeters);let d;if(n.length===0&&c<=Ai)d=e;else{const h=Math.max(0,c-i),u=Math.max(15,h/zr),p=n.length===0?0:10;d=o+p+u}n.push({stopId:a.stop.id,name:a.stop.name,x:a.stop.x,z:a.stop.z,targetArrivalSec:d}),i=c,o=d}return n}requestToggleDoors(t){if(this.doorPhase==="closing")return{ok:!1,event:"blocked_already_closing",message:"Dveře se již zavírají…"};if(this.doorPhase==="open")return this.boardingRemainingSec>.05?{ok:!1,event:"blocked_boarding",message:`Probíhá nástup cestujících (zbývá ${Math.ceil(this.boardingRemainingSec)} s)`}:(this.doorPhase="closing",this.doorClosingRemainingSec=Ov,{ok:!0,event:"closing_started",message:"Výstraha dveří — zavírání…"});if(Math.abs(t)>=.35)return{ok:!1,event:"blocked_moving",message:"Zastavte tramvaj před otevřením dveří"};if(this.doorPhase="open",this.activeStop){const e=this.activeStop.name.toLowerCase();if(!this.servicedStopNames.has(e)){const n=this.scheduledStops.find(o=>o.name.toLowerCase()===e),i=n?this.elapsedShiftSec-n.targetArrivalSec:0;return this.boardingRemainingSec=this.boardingDurationSec,this.boardingTotalSec=this.boardingDurationSec,this.pendingBoardingStop={stopId:this.activeStop.stopId,name:this.activeStop.name,arrivalDeviationSec:i},this.livePassengerAppliedForStop=!1,{ok:!0,event:"opened",message:`Zastávka ${this.activeStop.name} — nástup a výstup`}}}return this.boardingRemainingSec=0,{ok:!0,event:"opened",message:"Dveře otevřeny"}}step(t,e,n,i,o,r,a="E"){const l=Math.max(0,Math.min(.25,t));this.elapsedShiftSec+=l,this.scheduledStops.length===0&&i.length>0&&this.initializeSchedule(i);for(const y of Array.from(this.servicedStopNames)){const b=i.find(x=>x.stop.name.toLowerCase()===y);b&&Math.hypot(b.stop.x-e.x,b.stop.z-e.z)>55&&this.servicedStopNames.delete(y)}let c=null,d=Ai;for(const y of i){const b=Math.hypot(y.stop.x-e.x,y.stop.z-e.z);(Math.abs(y.distanceMeters)<=Ai||b<=Ai)&&b<=d&&(d=b,c=y.stop)}if(this.activeStop=c?{stopId:c.id,name:c.name,x:c.x,z:c.z}:null,this.doorPhase==="open"&&this.boardingRemainingSec>0&&(this.boardingRemainingSec=Math.max(0,this.boardingRemainingSec-l),this.boardingRemainingSec===0&&this.pendingBoardingStop)){const y=this.pendingBoardingStop;if(this.pendingBoardingStop=null,this.servicedStopNames.add(y.name.toLowerCase()),this.stopsServiced++,!this.livePassengerAppliedForStop){const M=Math.abs(y.stopId)%15-4;this.passengerCount=Math.max(6,Math.min(145,this.passengerCount+M))}this.livePassengerAppliedForStop=!1;const b=Math.abs(y.arrivalDeviationSec),x=b<=10?5:b<=30?2:-4,w=r>=85?2:r>=65?0:-4;this.driverScore=Math.max(0,Math.min(200,this.driverScore+x+w))}this.doorPhase==="closing"&&(this.doorClosingRemainingSec=Math.max(0,this.doorClosingRemainingSec-l),this.doorClosingRemainingSec===0&&(this.doorPhase="closed")),o&&l>0&&(this.driverScore=Math.max(0,this.driverScore-2*l));const h=i.find(y=>!this.servicedStopNames.has(y.stop.name.trim().toLowerCase())),u=(h&&this.scheduledStops.some(y=>y.name.trim().toLowerCase()===h.stop.name.trim().toLowerCase())?h:i.find(y=>!this.servicedStopNames.has(y.stop.name.trim().toLowerCase())&&this.scheduledStops.some(b=>b.name.trim().toLowerCase()===y.stop.name.trim().toLowerCase())))??void 0,p=u?this.scheduledStops.find(y=>y.name.trim().toLowerCase()===u.stop.name.trim().toLowerCase()):void 0;let g=this.lastScheduleDeviationSec;if(u&&p){const y=Math.max(0,u.distanceMeters),b=y<=Ai?this.elapsedShiftSec:this.elapsedShiftSec+y/zr;g=Math.round(b-p.targetArrivalSec),this.lastScheduleDeviationSec=g}let v="driving",m=h?`Další zastávka: ${h.stop.name} (${Math.max(0,Math.round(h.distanceMeters))} m)`:"Volná trať DPO Ostrava";this.doorPhase==="closing"?(v="closing",m="Výstraha dveří — zavírání…"):this.doorPhase==="open"?this.boardingRemainingSec>0?(v="boarding",m=`Nástup cestujících: ${Math.ceil(this.boardingRemainingSec)} s`):(v="ready_to_close",m=`Nástup dokončen — zavřete dveře (${a})`):this.activeStop&&!this.servicedStopNames.has(this.activeStop.name.toLowerCase())&&Math.abs(n)<.35&&(v="in_zone_ready",m=`Ve stanici ${this.activeStop.name} — otevřete dveře (${a})`);const f=this.lastViolationText&&this.elapsedShiftSec-this.lastViolationTimeSec<=8?this.lastViolationText:null;return{lineLabel:this.lineLabel,elapsedShiftSec:this.elapsedShiftSec,doorPhase:this.doorPhase,doorsOpen:this.doorPhase!=="closed",stopCyclePhase:v,boardingRemainingSec:this.boardingRemainingSec,boardingTotalSec:this.boardingTotalSec,activeStopId:this.activeStop?this.activeStop.stopId:null,activeStopName:this.activeStop?this.activeStop.name:null,nextScheduledStopName:h?h.stop.name:null,nextScheduledStopDistanceMeters:h?Math.max(0,Math.round(h.distanceMeters)):null,scheduleDeviationSec:g,formattedDeviation:hh(g),passengerCount:this.passengerCount,driverScore:Math.round(this.driverScore),stopsServiced:this.stopsServiced,violationsCount:this.violationsCount,lastViolationText:f,stopCycleMessage:m}}}const Fv=new Set(["primary","secondary","tertiary","residential","unclassified"]),Vv={primary:5,secondary:4,tertiary:3,unclassified:2,residential:1},Hv=12.5,Gv=11,Wv=24,Xv=9,zc=2.45,Oc=3.6,$v=15,qv=25,jv=6.5,Kv=5/3.6;function ol(s){switch(s){case"straight":return{topLeft:!1,topCenter:!0,topRight:!1,bottomCenter:!0};case"left":return{topLeft:!0,topCenter:!1,topRight:!1,bottomCenter:!0};case"right":return{topLeft:!1,topCenter:!1,topRight:!0,bottomCenter:!0};case"stop":default:return{topLeft:!0,topCenter:!1,topRight:!0,bottomCenter:!1}}}function Yv(s){switch(s){case"straight":return"Jízda přímo";case"left":return"Jízda vlevo";case"right":return"Jízda vpravo";case"stop":default:return"Stůj"}}function Zv(s,t,e,n,i,o,r,a){const l=e-s,c=n-t,d=r-i,h=a-o,u=l*h-c*d;if(Math.abs(u)<1e-6)return null;const p=i-s,g=o-t,v=(p*h-g*d)/u,m=(p*c-g*l)/u;return v>=0&&v<=1&&m>=0&&m<=1?{x:s+l*v,z:t+c*v,t:v,u:m}:null}function Jv(s,t,e){const n=((s+t.phaseOffsetSec)%t.cycleDurationSec+t.cycleDurationSec)%t.cycleDurationSec,i=t.tramDurationSec,o=i+t.intergreenClearSec,r=o+t.intergreenReadySec,a=r+t.roadDurationSec;return n<i?{tramAspect:e==="stop"?"straight":e,roadAspect:"red"}:n<o?{tramAspect:"stop",roadAspect:"red"}:n<r?{tramAspect:"stop",roadAspect:"red_amber"}:n<a?{tramAspect:"stop",roadAspect:"green"}:{tramAspect:"stop",roadAspect:"amber"}}class Uo{constructor(t,e){E(this,"network");E(this,"intersections");E(this,"tramApproachesByEdge",new Map);E(this,"tramApproachesById",new Map);E(this,"intersectionsById",new Map);E(this,"lastViolationBySignal",new Map);E(this,"legalGreenEntries",new Set);E(this,"simTimeSec",0);this.network=t,this.intersections=e;for(const n of e){this.intersectionsById.set(n.id,n);for(const i of n.tramApproaches){this.tramApproachesById.set(i.signalId,i);const o=`${i.edgeId}:${i.forward}`,r=this.tramApproachesByEdge.get(o);r?r.push(i):this.tramApproachesByEdge.set(o,[i])}}this.step(0)}static fromNetworkAndRoads(t,e,n=[]){const i=t.getEdges(),o=e.filter(u=>Fv.has(u.highway)&&u.points.length>=2),r=[];for(const u of i){let p=1/0,g=-1/0,v=1/0,m=-1/0;for(const f of u.points)f.x<p&&(p=f.x),f.x>g&&(g=f.x),f.z<v&&(v=f.z),f.z>m&&(m=f.z);for(const f of o){let y=1/0,b=-1/0,x=1/0,w=-1/0;for(const[M,T]of f.points)M<y&&(y=M),M>b&&(b=M),T<x&&(x=T),T>w&&(w=T);if(!(g<y||p>b||m<x||v>w))for(let M=0;M<u.points.length-1;M++){const T=u.points[M],R=u.points[M+1],S=u.cumulativeLengths[M],_=u.cumulativeLengths[M+1]-S;for(let C=0;C<f.points.length-1;C++){const[I,D]=f.points[C],[z,V]=f.points[C+1],G=Zv(T.x,T.z,R.x,R.z,I,D,z,V);if(!G)continue;const W=R.x-T.x,O=R.z-T.z,j=z-I,K=V-D,Q=Math.hypot(W,O),ct=Math.hypot(j,K);Q<1e-4||ct<1e-4||Math.abs((W*j+O*K)/(Q*ct))>.92||r.push({x:G.x,z:G.z,edgeId:u.id,edgeArc:S+_*G.t,roadId:f.id,roadName:(f.name??"").trim(),highway:f.highway,priority:Vv[f.highway]??1,roadSegIndex:C})}}}}r.sort((u,p)=>p.priority-u.priority||u.edgeId-p.edgeId);const a=[];for(const u of r){let p=!1;for(const g of a)if(Math.hypot(u.x-g.x,u.z-g.z)<=38){g.items.push(u);const v=g.items.length;g.x=g.items.reduce((m,f)=>m+f.x,0)/v,g.z=g.items.reduce((m,f)=>m+f.z,0)/v,g.priority=Math.max(g.priority,u.priority),p=!0;break}p||a.push({x:u.x,z:u.z,priority:u.priority,items:[u]})}a.sort((u,p)=>p.priority-u.priority||p.items.length-u.items.length);const l=[];for(const u of a){const p=Math.hypot(u.x,u.z)<700;u.priority<2&&u.items.length<2&&!p||l.some(g=>Math.hypot(g.x-u.x,g.z-u.z)<78)||l.push(u)}const c=new Map;for(const u of o)c.set(u.id,u);const d=new Map;if(n.length>0)for(const u of i){const p=[];for(const g of n){let v=196,m=-1;for(let f=0;f<u.points.length-1;f++){const y=u.points[f],b=u.points[f+1],x=b.x-y.x,w=b.z-y.z,M=x*x+w*w;if(M<1e-6)continue;const T=Math.max(0,Math.min(1,((g.x-y.x)*x+(g.z-y.z)*w)/M)),R=y.x+x*T,S=y.z+w*T,_=(g.x-R)*(g.x-R)+(g.z-S)*(g.z-S);if(_<=v){v=_;const C=u.cumulativeLengths[f+1]-u.cumulativeLengths[f];m=u.cumulativeLengths[f]+C*T}}m>=0&&p.push(m)}p.length>0&&d.set(u.id,p)}const h=[];return l.forEach((u,p)=>{var w;const g=`ix-${p+1}`;let m=((w=u.items.find(M=>M.roadName.length>0))==null?void 0:w.roadName)??"";if(!m&&n.length>0){let M=140;for(const T of n){const R=Math.hypot(T.x-u.x,T.z-u.z);R<M&&(M=R,m=`Křižovatka ${T.name}`)}}m||(m=`Křižovatka #${p+1}`);const f=[],y=new Set;for(const M of u.items){const T=t.getEdge(M.edgeId);if(!T)continue;const R=d.get(T.id)??[],S=T.oneway?[1]:[1,-1];for(const _ of S){const C=_===1?M.edgeArc:T.length-M.edgeArc;let I=C-Hv;for(const W of R){const O=_===1?W:T.length-W,j=O+Gv+Xv;I>=O-Wv&&I<j&&(I=j)}if(I<4||I>T.length-4)continue;const D=`${T.id}:${_}`;if(y.has(D))continue;y.add(D);const z=t.sampleEdge(T.id,_,I),V=-z.tangentZ,G=z.tangentX;f.push({signalId:`${g}-tr-${T.id}-${_===1?"f":"r"}`,intersectionId:g,intersectionName:m,edgeId:T.id,forward:_,stopLineOffset:I,crossingOffsetMeters:Math.max(4,C-I),x:z.x,z:z.z,heading:z.heading,forwardX:z.tangentX,forwardZ:z.tangentZ,poleX:z.x+V*zc,poleZ:z.z+G*zc})}}const b=[],x=new Set;for(const M of u.items){if(x.has(M.roadId))continue;const T=c.get(M.roadId);if(!T)continue;x.add(M.roadId);const R=T.points[M.roadSegIndex],S=T.points[M.roadSegIndex+1],_=S[0]-R[0],C=S[1]-R[1],I=Math.hypot(_,C);if(I<1e-4)continue;const D=_/I,z=C/I;for(const V of[1,-1]){const G=D*V,W=z*V,O=M.x-G*13,j=M.z-W*13,K=-W,Q=G;b.push({signalId:`${g}-rd-${T.id}-${V===1?"p":"m"}`,intersectionId:g,roadId:T.id,x:O,z:j,travelDirX:G,travelDirZ:W,heading:Math.atan2(G,W),poleX:O+K*Oc,poleZ:j+Q*Oc})}}if(f.length>0&&b.length>0){const M=38+p%3*2;h.push({id:g,name:m,x:u.x,z:u.z,cycleDurationSec:M,phaseOffsetSec:p*7.5%M,tramDurationSec:17,intergreenClearSec:1.5,intergreenReadySec:1.5,roadDurationSec:M-22,amberDurationSec:2,tramAspect:"straight",roadAspect:"red",tramApproaches:f,roadApproaches:b})}}),new Uo(t,h)}static fromSpecs(t,e){return new Uo(t,e)}getSimTimeSec(){return this.simTimeSec}getIntersections(){return this.intersections}getRoadApproachesNear(t,e,n){const i=n*n,o=[];for(const r of this.intersections){const a=r.x-t,l=r.z-e;if(!(a*a+l*l>(n+45)*(n+45)))for(const c of r.roadApproaches){const d=c.x-t,h=c.z-e;d*d+h*h<=i&&o.push(c)}}return o}getRoadAspectForIntersection(t){var e;return((e=this.intersectionsById.get(t))==null?void 0:e.roadAspect)??"red"}resolvePreferredTramAspect(t,e){if(e.length===0||t.tramApproaches.length===0)return"straight";for(const n of t.tramApproaches)for(const i of e)if(Math.hypot(i.x-n.x,i.z-n.z)<=45){const r=i.branches[i.activeBranchIndex]??i.branches[0];if(r)return r.direction}return"straight"}step(t,e=this.network.getSwitches()){const n=Math.max(0,Math.min(.25,t));this.simTimeSec+=n;for(const i of this.intersections){const o=this.resolvePreferredTramAspect(i,e),r=Jv(this.simTimeSec,i,o);i.tramAspect=r.tramAspect,i.roadAspect=r.roadAspect}}findUpcomingTramSignal(t,e=this.network,n=180){if(!e.getEdge(t.edgeId))return null;let o=t.edgeId,r=t.forward,a=t.offsetOnEdge,l=0,c=0;for(;l<=n+15&&c++<48;){const d=`${o}:${r}`,h=this.tramApproachesByEdge.get(d);if(h){let g=null,v=1/0;for(const m of h){const f=l+(m.stopLineOffset-a);f>=-2&&f<=n&&f<v&&(v=f,g=m)}if(g){const m=this.intersectionsById.get(g.intersectionId),f=(m==null?void 0:m.tramAspect)??"straight";return{signalId:g.signalId,intersectionId:g.intersectionId,intersectionName:g.intersectionName,distanceMeters:Math.max(0,Math.round(v)),aspect:f,dots:ol(f)}}}const u=e.getEdge(o);if(!u)break;l+=u.length-a,a=0;const p=e.getNextDirectedEdge(o,r);if(!p)break;o=p.edgeId,r=p.forward}return null}checkRedLightViolation(t,e,n,i=this.simTimeSec){const o=e.x-t.x,r=e.z-t.z,a=o*o+r*r>=1e-6;for(const l of this.intersections){const c=e.x-l.x,d=e.z-l.z;if(!(c*c+d*d<=2025)){for(const u of l.tramApproaches)this.legalGreenEntries.delete(u.signalId);continue}for(const u of l.tramApproaches){const p=(e.x-u.x)*u.forwardX+(e.z-u.z)*u.forwardZ,g=Math.abs((e.x-u.x)*-u.forwardZ+(e.z-u.z)*u.forwardX);if(p<-1||p>26||g>8){this.legalGreenEntries.delete(u.signalId);continue}if(l.tramAspect!=="stop"){p>=-.5&&p<=24&&g<=4&&this.legalGreenEntries.add(u.signalId);continue}if(this.legalGreenEntries.has(u.signalId)||!a)continue;const v=(t.x-u.x)*u.forwardX+(t.z-u.z)*u.forwardZ;if(p>v+1e-4&&g<=3.8&&p<=24){const m=p>=jv&&n>Kv,f=u.crossingOffsetMeters??12.5,y=(Math.hypot(c,d)<=4.5||p>=Math.max(10.5,f-1.5))&&n>.6;if(m||y){const b=this.lastViolationBySignal.get(u.signalId)??-1/0;if(i-b>=$v)return this.lastViolationBySignal.set(u.signalId,i),{signalId:u.signalId,intersectionName:l.name,pointsPenalty:qv,reason:`Průjezd na „Stůj“ (${l.name})`}}}}}return null}}const Ge={sedan:{width:1.76,height:.72,length:4.25},hatchback:{width:1.74,height:.72,length:4.05},van:{width:1.88,height:1.65,length:4.95},bus:{width:2.42,height:2.55,length:10.6}},Na=1.9,Or=28,Uc=52,Bc=8,Qv=new Set(["primary","secondary","tertiary","residential","unclassified"]),Fc=[14870768,3359061,1920728,12131356,1013358,13273604,4674921],Ur=1.65,tx=.8,In=32;function ex(s){switch(s){case"primary":return 4.2;case"secondary":return 3.5;case"tertiary":return 3;default:return 2.6}}function nx(s){let t=s.maxSpeedMs;if(s.distanceToTramMeters!==null&&s.distanceToTramMeters<=28){if(s.distanceToTramMeters<=13)return 0;t=Math.min(t,Math.max(0,(s.distanceToTramMeters-13)*.55))}if(s.distanceToRedLightMeters!==null&&s.distanceToRedLightMeters<=28){if(s.distanceToRedLightMeters<=3.5)return 0;t=Math.min(t,Math.max(0,(s.distanceToRedLightMeters-3.5)*.45))}if(s.distanceToLeadCarMeters!==null&&s.distanceToLeadCarMeters<=18){if(s.distanceToLeadCarMeters<=Bc)return 0;t=Math.min(t,Math.max(0,(s.distanceToLeadCarMeters-Bc)*1.15))}return Math.max(0,t)}function ix(s){let t=Math.min(s.maxSpeedMs,s.speedLimitMs);if(s.distanceToObstacleTramMeters!==null){if(s.distanceToObstacleTramMeters<=Or)return 0;if(s.distanceToObstacleTramMeters<=Uc){const e=(s.distanceToObstacleTramMeters-Or)/(Uc-Or);t=Math.min(t,e*8.5)}}if(s.distanceToStopSignalMeters!==null){if(s.distanceToStopSignalMeters<=5)return 0;if(s.distanceToStopSignalMeters<=40){const e=(s.distanceToStopSignalMeters-5)/35;t=Math.min(t,e*9)}}return Math.max(0,t)}class sx{constructor(t){E(this,"cells",new Map);let e=0;for(const n of t.getEdges()){const i=n.points;for(let o=0;o<i.length-1;o++){const r=i[o],a=i[o+1],l=a.x-r.x,c=a.z-r.z,d=Math.hypot(l,c);if(d<1e-4)continue;const h={id:e++,ax:r.x,az:r.z,bx:a.x,bz:a.z,tx:l/d,tz:c/d},u=Math.floor(Math.min(r.x,a.x)/In),p=Math.floor(Math.max(r.x,a.x)/In),g=Math.floor(Math.min(r.z,a.z)/In),v=Math.floor(Math.max(r.z,a.z)/In);for(let m=u;m<=p;m++)for(let f=g;f<=v;f++){const y=`${m}:${f}`,b=this.cells.get(y);b?b.push(h):this.cells.set(y,[h])}}}}queryParallelClearance(t,e,n,i,o=9){const r=Math.floor((t-o)/In),a=Math.floor((t+o)/In),l=Math.floor((e-o)/In),c=Math.floor((e+o)/In);let d=1/0,h=t,u=e;const p=new Set;for(let g=r;g<=a;g++)for(let v=l;v<=c;v++){const m=this.cells.get(`${g}:${v}`);if(m)for(const f of m){if(p.has(f.id)||(p.add(f.id),Math.abs(n*f.tx+i*f.tz)<tx))continue;const b=f.bx-f.ax,x=f.bz-f.az,w=b*b+x*x,M=Math.max(0,Math.min(1,((t-f.ax)*b+(e-f.az)*x)/w)),T=f.ax+b*M,R=f.az+x*M,S=Math.hypot(t-T,e-R);S<d&&(d=S,h=T,u=R)}}return{minDist:d,nearestTrackX:h,nearestTrackZ:u}}}function ox(s,t){const e=[],n=new Set,i=Na+Ge.sedan.width*.5,o=Na+Ge.bus.width*.5,r=o+.09;for(const a of s){if(n.has(a.id)||!Qv.has(a.highway)||a.points.length<2)continue;n.add(a.id);const l=[];let c=0;for(let u=0;u<a.points.length;u++){const p={x:a.points[u][0],z:a.points[u][1]};if(u>0){const g=Math.hypot(p.x-l[l.length-1].x,p.z-l[l.length-1].z);if(g<.25)continue;c+=g}l.push(p)}if(l.length<2||c<42)continue;const h=ex(a.highway)+1.8;for(const u of[1,-1]){const p=u===1?l:[...l].reverse(),g=[0];for(let C=1;C<p.length;C++)g.push(g[C-1]+Math.hypot(p[C].x-p[C-1].x,p[C].z-p[C-1].z));const v=g[g.length-1],m=Math.max(2,Math.ceil(v/8)+1),f=[];let y=0;for(let C=0;C<m;C++){const I=C/(m-1)*v;for(;y<g.length-2&&g[y+1]<I;)y++;const D=p[y],z=p[y+1],V=g[y+1]-g[y],G=V>1e-5?(I-g[y])/V:0,W=D.x+(z.x-D.x)*G,O=D.z+(z.z-D.z)*G,j=z.x-D.x,K=z.z-D.z,Q=Math.hypot(j,K)||1,ct=j/Q,Lt=K/Q,X=-Lt,st=ct;let dt=W+X*Ur,at=O+st*Ur,Ot=t.queryParallelClearance(dt,at,ct,Lt).minDist;if(Ot<r){let It=dt,Vt=at,jt=Ot;const Ft=[.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3];for(const k of Ft){const ee=Ur+k;if(Math.abs(ee)>h)continue;const it=W+X*ee,ot=O+st*ee,tt=t.queryParallelClearance(it,ot,ct,Lt);if(tt.minDist>jt+.05&&(jt=tt.minDist,It=it,Vt=ot,jt>=r))break}dt=It,at=Vt,Ot=jt}f.push({x:dt,z:at,trackDist:Ot})}let b=-1,x=-1,w=-1;for(let C=0;C<f.length;C++)f[C].trackDist>=i?(w===-1&&(w=C),C-w>x-b&&(b=w,x=C)):w=-1;if(b===-1||x-b<1)continue;const M=[],T=[0];let R=0,S=1/0;for(let C=b;C<=x;C++){const I=f[C];if(I.trackDist<S&&(S=I.trackDist),M.length>0){const D=Math.hypot(I.x-M[M.length-1].x,I.z-M[M.length-1].z);if(D<.25)continue;R+=D,T.push(R)}M.push({x:I.x,z:I.z})}if(M.length<2||R<42)continue;const _=M[Math.floor(M.length/2)];e.push({laneId:`${a.id}:${u}`,roadId:a.id,highway:a.highway,direction:u,points:M,cumulativeLengths:T,totalLength:R,midX:_.x,midZ:_.z,minParallelTrackCenterDist:S,allowsWideVehicles:S>=o})}}return e}function os(s,t){const e=Math.max(0,Math.min(s.totalLength,t)),n=s.cumulativeLengths;let i=0,o=n.length-2;for(;i<o;){const f=i+o+1>>1;n[f]<=e?i=f:o=f-1}const r=s.points[i],a=s.points[i+1],l=n[i+1]-n[i],c=l>1e-5?(e-n[i])/l:0,d=r.x+(a.x-r.x)*c,h=r.z+(a.z-r.z)*c,u=a.x-r.x,p=a.z-r.z,g=Math.hypot(u,p)||1,v=u/g,m=p/g;return{x:d,z:h,tx:v,tz:m,heading:Math.atan2(v,m)}}class rx{constructor(t,e,n,i={}){E(this,"network");E(this,"trackIndex");E(this,"drivableLanes",[]);E(this,"lanesById",new Map);E(this,"cars",[]);E(this,"trams",[]);E(this,"targetCarCount");this.network=t,this.trackIndex=new sx(t),this.targetCarCount=i.targetCarCount??26;const o=i.targetTramCount??4;this.setActiveRoads(e,n),this.spawnInitialTrams(n,o)}setActiveRoads(t,e){this.drivableLanes=ox(t,this.trackIndex),this.lanesById.clear();for(const n of this.drivableLanes)this.lanesById.set(n.laneId,n);this.cars.length===0&&this.drivableLanes.length>0&&this.spawnInitialCars(e)}getDrivableLanes(){return this.drivableLanes}getCars(){return this.cars}getTrams(){return this.trams}pickKindForLane(t,e){return!e.allowsWideVehicles&&(t==="bus"||t==="van")?"sedan":t}spawnInitialCars(t){const e=[...this.drivableLanes].sort((r,a)=>Math.hypot(r.midX-t.x,r.midZ-t.z)-Math.hypot(a.midX-t.x,a.midZ-t.z)),n=e.filter(r=>Math.hypot(r.midX-t.x,r.midZ-t.z)<620),i=n.length>0?n:e;if(i.length===0)return;const o=["sedan","hatchback","sedan","van","bus","hatchback"];for(let r=0;r<this.targetCarCount;r++){const a=i[r*3%i.length],l=r*29%Math.max(10,Math.floor(a.totalLength-16))+8,c=os(a,l),d=this.pickKindForLane(o[r%o.length],a),h=a.highway==="primary"||a.highway==="secondary"?12.5:9.8;this.cars.push({id:r+1,roadId:a.roadId,laneId:a.laneId,kind:d,colorHex:Fc[r%Fc.length],direction:a.direction,distanceAlongRoad:l,speedMs:h*.65,maxSpeedMs:d==="bus"?Math.min(h,10.5):h,x:c.x,z:c.z,heading:c.heading,braking:!1})}}spawnInitialTrams(t,e){const n=this.network.getEdges().filter(a=>a.length>=65);if(n.length===0)return;const i=[{lineNumber:"1",destination:"Výškovice"},{lineNumber:"2",destination:"Hlavní nádraží"},{lineNumber:"4",destination:"Martinov"},{lineNumber:"8",destination:"Poruba, Vřesinská"},{lineNumber:"12",destination:"Dubina"}],o=[...n].sort((a,l)=>l.length-a.length),r=[t];for(const a of o){if(this.trams.length>=e)break;const l=a.length*.5,c=a.oneway||this.trams.length%2===0?1:-1,d={edgeId:a.id,forward:c,offsetOnEdge:l,passedEdges:[]},h=this.network.sampleEdge(a.id,c,l);if(r.some(g=>Math.hypot(g.x-h.x,g.z-h.z)<85))continue;r.push({x:h.x,z:h.z});const p=i[this.trams.length%i.length];this.trams.push({id:this.trams.length+1,lineNumber:p.lineNumber,destination:p.destination,position:d,speedMs:6.5,maxSpeedMs:11.8,pose:this.network.computeArticulatedPose(d),waitTimerSec:0,braking:!1})}}relocateCarNearPlayer(t,e,n){const i=t.kind==="bus"||t.kind==="van",o=this.drivableLanes.filter(c=>{if(i&&!c.allowsWideVehicles)return!1;const d=Math.hypot(c.midX-e.x,c.midZ-e.z);return d>=110&&d<=480}),r=o.length>0?o:this.drivableLanes.filter(c=>!i||c.allowsWideVehicles);if(r.length===0)return;const a=r[Math.abs(n)%r.length];t.roadId=a.roadId,t.laneId=a.laneId,t.direction=a.direction,t.distanceAlongRoad=6,t.speedMs=6;const l=os(a,t.distanceAlongRoad);t.x=l.x,t.z=l.z,t.heading=l.heading}step(t,e,n){const i=Math.max(0,Math.min(.15,t));if(i<=0)return;const o=l=>{const c=Math.sin(l.frontSection.heading),d=Math.cos(l.frontSection.heading),h=Math.sin(l.rearSection.heading),u=Math.cos(l.rearSection.heading);return[{x:l.frontSection.x+c*5.2,z:l.frontSection.z+d*5.2},{x:l.frontSection.x,z:l.frontSection.z},{x:l.joint.x,z:l.joint.z},{x:l.rearSection.x,z:l.rearSection.z},{x:l.rearSection.x-h*5.2,z:l.rearSection.z-u*5.2}]},r=[...o(e),...this.trams.flatMap(l=>o(l.pose))];for(let l=0;l<this.trams.length;l++){const c=this.trams[l];if(c.waitTimerSec>0){if(c.waitTimerSec=Math.max(0,c.waitTimerSec-i),c.speedMs=0,c.braking=!0,c.waitTimerSec===0){const S=this.network.getEdge(c.position.edgeId);if(S){const _=c.position.forward===1?-1:1;c.position=this.network.commitAheadPath({edgeId:S.id,forward:_,offsetOnEdge:Math.max(1,S.length-c.position.offsetOnEdge),passedEdges:[],aheadEdges:[]}),c.pose=this.network.computeArticulatedPose(c.position,null)}}continue}const d=n.findUpcomingTramSignal(c.position,this.network,48),h=d&&d.aspect==="stop"?d.distanceMeters:null,u=Math.sin(c.pose.frontSection.heading),p=Math.cos(c.pose.frontSection.heading);let g=null;const v=(S,_,C)=>{const I=S-c.pose.joint.x,D=_-c.pose.joint.z,z=I*u+D*p,V=Math.abs(I*-p+D*u);if(C!==void 0){const G=Math.sin(C),W=Math.cos(C);if(u*G+p*W<-.3&&V>1.8)return}z>0&&z<62&&V<4.5&&(g=g===null?z:Math.min(g,z))};v(e.joint.x,e.joint.z,e.frontSection.heading),v(e.frontSection.x,e.frontSection.z,e.frontSection.heading),v(e.rearSection.x,e.rearSection.z,e.rearSection.heading);for(let S=0;S<this.trams.length;S++)l!==S&&v(this.trams[S].pose.joint.x,this.trams[S].pose.joint.z,this.trams[S].pose.frontSection.heading);const f=this.network.getSpeedLimitAtPosition(c.position).limitKmh/3.6,y=this.network.getEdge(c.position.edgeId),b=y?this.network.getNextDirectedEdge(c.position.edgeId,c.position.forward):null,x=y?y.length-c.position.offsetOnEdge:0,w=!b&&x<20;let M=ix({maxSpeedMs:c.maxSpeedMs,speedLimitMs:f,distanceToStopSignalMeters:h,distanceToObstacleTramMeters:g});w&&(M=Math.min(M,Math.max(0,(x-13)*.6)));const T=M>c.speedMs?1.15:-2.6;if(M>c.speedMs?(c.speedMs=Math.min(M,c.speedMs+T*i),c.braking=!1):(c.speedMs=Math.max(M,c.speedMs+T*i),c.braking=c.speedMs>M+.1),w&&x<=14&&c.speedMs<.25){c.speedMs=0,c.waitTimerSec=3.8;continue}const R=this.advanceNetworkTram(c.position,c.speedMs*i);R.hitDeadEnd&&(c.speedMs=0,c.waitTimerSec=3.8),c.position=R.position,c.pose=this.network.computeArticulatedPose(c.position,c.pose)}const a=n.getRoadApproachesNear(e.joint.x,e.joint.z,650);for(let l=0;l<this.cars.length;l++){const c=this.cars[l];let d=this.lanesById.get(c.laneId);if((!d||Math.hypot(c.x-e.joint.x,c.z-e.joint.z)>680)&&(this.relocateCarNearPlayer(c,e.joint,l*17+Math.floor(c.x)),d=this.lanesById.get(c.laneId),!d))continue;const h=os(d,c.distanceAlongRoad),u=h.tx,p=h.tz,g=Ge[c.kind].width*.5;let v=null;for(const w of a){const M=n.getRoadAspectForIntersection(w.intersectionId);if(M!=="red"&&M!=="amber"||u*w.travelDirX+p*w.travelDirZ<.55)continue;const R=w.x-c.x,S=w.z-c.z,_=R*u+S*p,C=Math.abs(R*-p+S*u);_>=0&&_<=30&&C<=5.2&&(v=v===null?_:Math.min(v,_))}let m=null;const f=Na+g+.35;for(const w of r){const M=w.x-c.x,T=w.z-c.z,R=M*u+T*p,S=Math.abs(M*-p+T*u);if(R>=-3&&R<=30&&S<=f){const _=Math.max(0,R);m=m===null?_:Math.min(m,_)}}let y=null;for(let w=0;w<this.cars.length;w++){if(l===w)continue;const M=this.cars[w],T=M.x-c.x,R=M.z-c.z,S=T*u+R*p,_=Math.abs(T*-p+R*u);S>0&&S<=22&&_<=2.3&&(y=y===null?S:Math.min(y,S))}const b=nx({maxSpeedMs:c.maxSpeedMs,distanceToRedLightMeters:v,distanceToTramMeters:m,distanceToLeadCarMeters:y});if(b>c.speedMs?(c.speedMs=Math.min(b,c.speedMs+2.6*i),c.braking=!1):(c.speedMs=Math.max(b,c.speedMs-5.8*i),c.braking=c.speedMs>b+.15||b===0),c.distanceAlongRoad+=c.speedMs*i,c.distanceAlongRoad>=d.totalLength-4){const w=d.direction===1?-1:1,M=this.lanesById.get(`${d.roadId}:${w}`),T=c.kind==="bus"||c.kind==="van";if(M&&(!T||M.allowsWideVehicles)&&m===null)d=M,c.laneId=M.laneId,c.direction=M.direction,c.distanceAlongRoad=4,c.speedMs*=.4;else if(this.lanesById.size>1){const R=Array.from(this.lanesById.values()),S=d.laneId,_=R.find((C,I)=>{if(C.laneId===S||T&&!C.allowsWideVehicles)return!1;const D=os(C,Math.min(8,C.totalLength*.2));return Math.hypot(D.x-e.joint.x,D.z-e.joint.z)>65&&(I+c.id)%3>=0})??R[c.id*7%R.length];_?(d=_,c.laneId=_.laneId,c.direction=_.direction,c.distanceAlongRoad=Math.min(6,_.totalLength*.15),c.speedMs=c.maxSpeedMs*.45):(c.distanceAlongRoad=Math.max(0,d.totalLength-4),c.speedMs=0)}else c.distanceAlongRoad=Math.max(0,d.totalLength-4),c.speedMs=0}const x=os(d,c.distanceAlongRoad);c.x=x.x,c.z=x.z,c.heading=x.heading}}advanceNetworkTram(t,e){if(e<=0)return{position:t,hitDeadEnd:!1};const n=this.network.advanceAlongPath(t,e),i=this.network.getEdge(n.edgeId);return i?!(n.aheadEdges&&n.aheadEdges.length>0||this.network.getNextDirectedEdge(n.edgeId,n.forward)!==null)&&n.offsetOnEdge>=i.length-1e-6?{position:{...n,offsetOnEdge:Math.max(0,i.length-.5),aheadEdges:[]},hitDeadEnd:!0}:{position:n,hitDeadEnd:!1}:{position:n,hitDeadEnd:!0}}}const gs=[{id:"1",number:"1",name:"Linka 1: Hlavní nádraží ↔ Dubina",badgeColor:"#e11d48",forwardDestination:"Dubina",reverseDestination:"Hlavní nádraží",stopNames:["Hlavní nádraží","Křižíkova","Stodolní","Elektra","Karolina","Náměstí Republiky","Důl Jeremenko","Mírové náměstí","Nádraží Vítkovice","Zábřeh","Dubina"]},{id:"2",number:"2",name:"Linka 2: Hlavní nádraží ↔ Výškovice",badgeColor:"#0284c7",forwardDestination:"Výškovice",reverseDestination:"Hlavní nádraží",stopNames:["Hlavní nádraží","Křižíkova","Stodolní","Elektra","Karolina","Výstaviště","Dolní Vítkovice","Mírové náměstí","Zábřeh","Nové Výškovice","Výškovice"]},{id:"4",number:"4",name:"Linka 4: Martinov ↔ Nová huť jižní brána",badgeColor:"#16a34a",forwardDestination:"Nová huť jižní brána",reverseDestination:"Martinov",stopNames:["Martinov","Třebovická","Svinov,mosty","Hulváky","Mariánské náměstí","Krajský úřad","Náměstí Republiky","Karolina","Výstaviště","Dolní Vítkovice","Nová Huť hlavní brána 1"]},{id:"8",number:"8",name:"Linka 8: Hlavní nádraží ↔ Poruba, Vřesinská",badgeColor:"#d97706",forwardDestination:"Poruba, Vřesinská",reverseDestination:"Hlavní nádraží",stopNames:["Hlavní nádraží","Stodolní","Elektra","Náměstí Republiky","Krajský úřad","Mariánské náměstí","Hulváky","Svinov,mosty","Třebovice,OC","Poruba,vozovna","Vřesinská"]}];function za(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}function ax(s,t){const e=za(s);if(!e)return null;let n=null,i=null;for(const o of t){const r=za(o.name);if(r===e){n=o;break}!i&&(r.includes(e)||e.includes(r))&&(i=o)}return n??i}function lx(s){return gs.find(t=>t.id===s)??gs[1]}function cx(s,t,e,n){const i=lx(s),o=t==="forward"?i.stopNames:[...i.stopNames].reverse(),r=[],a=new Set;for(const m of o){const f=ax(m,n);if(f){const y=za(f.name);a.has(y)||(a.add(y),r.push(f))}}const l=r[0]??n[0]??null,c=r[1]??null,d=t==="forward"?i.forwardDestination:i.reverseDestination,h=t==="forward"?i.reverseDestination:i.forwardDestination;let u;if(l){const m=e.getEdges();let f=1/0,y=null;const b=c?c.x-l.x:0,x=c?c.z-l.z:-1,w=Math.hypot(b,x)||1,M=b/w,T=x/w;for(const R of m)if(!(R.length<18)){for(const S of[1,-1])if(!(R.oneway&&S===-1))for(const _ of[.25,.5,.75]){const C=Math.max(12,Math.min(R.length-12,R.length*_)),I=e.sampleEdge(R.id,S,C),D=Math.hypot(I.x-l.x,I.z-l.z);if(D>140)continue;const z=I.tangentX*M+I.tangentZ*T,G=(e.getNextDirectedEdge(R.id,S)!==null?0:120)+(1-z)*25,W=D+G;W<f&&(f=W,y={edgeId:R.id,forward:S,offsetOnEdge:C,passedEdges:[]})}}u=y??e.findInitialSpawnPosition({x:l.x,z:l.z},48)}else u=e.findInitialSpawnPosition();const p=[];let g=0;for(let m=0;m<r.length;m++){const f=r[m];if(m>0){const y=r[m-1];g+=Math.hypot(f.x-y.x,f.z-y.z)}p.push({stop:f,distanceMeters:g,lateralMeters:0})}const v=r[r.length-1]??null;return{lineId:i.id,lineNumber:i.number,direction:t,originName:h,destinationName:d,lineLabel:`Linka ${i.number} • ${d}`,buseDestination:d,badgeColor:i.badgeColor,resolvedStops:r,orderedRouteStops:p,spawnPosition:u,targetStop:v}}function dx(s,t,e,n,i,o,r,a=!0){const l=r*.5,c=l/Math.max(10,o),d=s-e,h=t-n;let u,p;if(a){const f=Math.sin(i),y=Math.cos(i);p=d*f+h*y,u=d*-y+h*f}else u=d,p=-h;const g=l+u*c,v=l-p*c,m=g>=-8&&g<=r+8&&v>=-8&&v<=r+8;return{px:g,py:v,inBounds:m}}const vs={day:{id:"day",label:"Den",skyHex:10208482,fogHex:10208482,fogNear:280,fogFar:1150,sunHex:16775144,sunIntensity:1.55,sunOffset:[140,220,110],hemiSkyHex:15660799,hemiGroundHex:4674921,hemiIntensity:.95,exposure:1.05,nightFactor:0},dusk:{id:"dusk",label:"Soumrak",skyHex:3880278,fogHex:4996956,fogNear:210,fogFar:900,sunHex:16751186,sunIntensity:.85,sunOffset:[-180,52,130],hemiSkyHex:10321328,hemiGroundHex:2500920,hemiIntensity:.55,exposure:.92,nightFactor:.65},night:{id:"night",label:"Noc",skyHex:462107,fogHex:593952,fogNear:140,fogFar:680,sunHex:9417704,sunIntensity:.24,sunOffset:[-110,160,-90],hemiSkyHex:1979224,hemiGroundHex:725280,hemiIntensity:.28,exposure:.88,nightFactor:1}};function hx(s){return s==="day"?"dusk":s==="dusk"?"night":"day"}function ux(s){return s==="low"?"high":s==="high"?"off":"low"}function uh(s){switch(s){case"high":return"Dálková";case"low":return"Potkávací";case"off":default:return"Vypnuto"}}const fh="ostrava_tram_keybinds_v1",Bn=[{id:"controllerUp",label:"Řadič + (vyšší stupeň)",shortLabel:"tah +",description:"Posune stupňový řadič o 1 stupeň nahoru (B4 → 0 → J4)",defaultCode:"KeyW"},{id:"controllerDown",label:"Řadič − (nižší stupeň / brzda)",shortLabel:"brzda −",description:"Posune stupňový řadič o 1 stupeň dolů (J4 → 0 → B4)",defaultCode:"KeyS"},{id:"controllerNeutral",label:"Výběh 0 % (neutrál)",shortLabel:"výběh",description:"Okamžitý skok řadiče na nulový stupeň (0 %)",defaultCode:"KeyQ"},{id:"emergencyBrake",label:"Nouzová brzda",shortLabel:"mag. brzda",description:"Držení aktivuje elektromagnetickou kolejnicovou brzdu",defaultCode:"Space"},{id:"toggleDoors",label:"Dveře",shortLabel:"Dveře",description:"Otevře nebo spustí výstrahu a zavření dveří",defaultCode:"KeyE"},{id:"toggleSwitch",label:"Výhybka",shortLabel:"Výhybka",description:"Přehodí nejbližší neobsazenou výhybku před tramvají",defaultCode:"KeyG"},{id:"ringBell",label:"Zvonek",shortLabel:"Zvonek",description:"Zazvoní výstražným zvonkem tramvaje",defaultCode:"KeyH"},{id:"toggleCamera",label:"Kamera",shortLabel:"Kamera",description:"Přepne mezi volnou kamerou a kabinou řidiče",defaultCode:"KeyC"},{id:"toggleMinimap",label:"Minimapa",shortLabel:"Mapa",description:"Zobrazí nebo skryje minimapu sítě DPO",defaultCode:"KeyM"},{id:"cycleTimeOfDay",label:"Denní doba",shortLabel:"Den/noc",description:"Přepíná Den → Soumrak → Noc",defaultCode:"KeyN"},{id:"cycleHeadlights",label:"Světla tramvaje",shortLabel:"Světla",description:"Přepíná potkávací / dálková / vypnutá světla",defaultCode:"KeyL"}],ph={controllerUp:"KeyW",controllerDown:"KeyS",controllerNeutral:"KeyQ",emergencyBrake:"Space",toggleDoors:"KeyE",toggleSwitch:"KeyG",ringBell:"KeyH",toggleCamera:"KeyC",toggleMinimap:"KeyM",cycleTimeOfDay:"KeyN",cycleHeadlights:"KeyL"};function mh(){return{...ph}}function on(s){return s?s==="Space"?"Mezerník":s==="ArrowUp"?"↑":s==="ArrowDown"?"↓":s==="ArrowLeft"?"←":s==="ArrowRight"?"→":s==="Enter"?"Enter":s==="ShiftLeft"||s==="ShiftRight"?"Shift":s==="ControlLeft"||s==="ControlRight"?"Ctrl":s==="AltLeft"||s==="AltRight"?"Alt":s==="Tab"?"Tab":s==="Backspace"?"Backspace":s.startsWith("Key")&&s.length===4?s.slice(3).toUpperCase():s.startsWith("Digit")&&s.length===6?s.slice(5):s.startsWith("Numpad")?`Num ${s.slice(6)}`:s:"—"}function fx(s){const t=new Set;for(const e of Bn){const n=s[e.id];if(!n||t.has(n))return!0;t.add(n)}return!1}function px(s,t,e){const n=e.trim();if(!n||n==="Escape")return{bindings:{...s},swappedWith:null};const i={...s},o=i[t];if(o===n)return{bindings:i,swappedWith:null};let r=null;for(const a of Bn)if(a.id!==t&&i[a.id]===n){i[a.id]=o,r=a.id;break}return i[t]=n,{bindings:i,swappedWith:r}}function gh(s,t){if(t)try{t.setItem(fh,JSON.stringify(s))}catch{}}function mx(s){const t=mh();if(!s)return t;try{const e=s.getItem(fh);if(!e)return t;const n=JSON.parse(e);if(!n||typeof n!="object")return t;const i={...t},o=new Set;for(const r of Bn){const a=n[r.id];typeof a=="string"&&a.trim().length>0&&a!=="Escape"&&!o.has(a)?(i[r.id]=a,o.add(a)):i[r.id]=""}for(const r of Bn)if(!i[r.id]){if(!o.has(r.defaultCode))i[r.id]=r.defaultCode,o.add(r.defaultCode);else for(const a of Bn)if(!o.has(a.defaultCode)){i[r.id]=a.defaultCode,o.add(a.defaultCode);break}}return fx(i)?t:i}catch{return t}}function gx(s){const t=mh();return gh(t,s),t}const vx=180,xx=215,yx=45,bx=[-2.4,2.2],_x=1.26,ao=[2450411,14427686,366185,14251782,4674921,8141549,561586,12456508],lo=[1976635,3359061,988970,4144966];function Vc(s){let t=s>>>0||1;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Br(s,t,e){const n=Math.cos(s.angle),i=Math.sin(s.angle);return{x:s.x+t*n+e*i,z:s.z-t*i+e*n}}function Sx(s,t,e){const n=t-s.x,i=e-s.z,o=Math.cos(s.angle),r=Math.sin(s.angle);return{lx:n*o-i*r,lz:n*r+i*o}}function Hc(s,t){const e=s.joint.heading,n=Math.cos(e),i=-Math.sin(e),o=t.x-s.joint.x,r=t.z-s.joint.z,a=o*n+r*i>=0?1:-1,l=[s.frontSection,s.rearSection],c=[];for(const d of l){const h=Math.cos(d.heading),u=Math.sin(d.heading),p=a*_x;for(const g of bx)c.push({x:d.x+p*h+g*u,z:d.z-p*u+g*h,normalX:a*h,normalZ:-a*u,side:a})}return{side:a,doors:c}}class Mx{constructor(){E(this,"platforms",new Map);E(this,"activeStops",new Set);E(this,"servicedVisitStops",new Set);E(this,"agents",[]);E(this,"nextAgentId",1);E(this,"alightSchedule",null)}registerPlatforms(t){this.platforms.clear(),this.activeStops.clear(),this.servicedVisitStops.clear(),this.agents=[],this.alightSchedule=null;for(const e of t)this.platforms.set(e.stopId,e)}getActiveAgents(){return this.agents}step(t,e){const n=Math.max(0,Math.min(.25,t));let i=0,o=0;for(const l of this.platforms.values()){const c=Math.hypot(l.x-e.tramPos.x,l.z-e.tramPos.z);c<=vx&&!this.activeStops.has(l.stopId)?(this.activeStops.add(l.stopId),this.spawnWaitingCrowd(l)):c>xx&&this.activeStops.has(l.stopId)&&(this.activeStops.delete(l.stopId),this.agents=this.agents.filter(d=>d.stopId!==l.stopId)),c>45&&this.servicedVisitStops.has(l.stopId)&&this.servicedVisitStops.delete(l.stopId)}const r=e.doorsOpen&&Math.abs(e.tramSpeedMs)<.35&&e.activeStopId!==null&&this.platforms.has(e.activeStopId);if(r&&e.activeStopId!==null){const l=this.platforms.get(e.activeStopId);if(!this.servicedVisitStops.has(l.stopId)){this.servicedVisitStops.add(l.stopId);const c=2+Math.abs(l.stopId)*3%5;this.alightSchedule={stopId:l.stopId,remaining:c,cooldownSec:.25,doorCursor:0},this.assignWaitingToDoors(l,e.pose)}}if(r){if(this.alightSchedule&&this.alightSchedule.remaining>0){const l=this.platforms.get(this.alightSchedule.stopId);if(l&&(this.alightSchedule.cooldownSec-=n,this.alightSchedule.cooldownSec<=0)){const{doors:c}=Hc(e.pose,l),d=c[this.alightSchedule.doorCursor%c.length];this.alightSchedule.doorCursor+=1,this.alightSchedule.remaining-=1,this.alightSchedule.cooldownSec=.35+this.alightSchedule.doorCursor%3*.1,this.spawnAlightingAgent(l,d),o+=1}}}else{this.alightSchedule=null;for(const l of this.agents)if(l.state==="walking_to_door"){l.state="waiting",l.delayRemainingSec=0;const c=this.platforms.get(l.stopId);if(c){const d=Sx(c,l.x,l.z),h=Math.max(-c.width*.5+.36,d.lx),u=Br(c,h,d.lz);l.x=u.x,l.z=u.z,l.yaw=Math.atan2(-Math.cos(c.angle),Math.sin(c.angle))}}}const a=[];for(const l of this.agents){const c=this.platforms.get(l.stopId);if(c){if(l.state==="waiting"){Math.hypot(e.tramNosePos.x-l.x,e.tramNosePos.z-l.z)<=yx&&(l.yaw=Math.atan2(e.tramNosePos.x-l.x,e.tramNosePos.z-l.z)),a.push(l);continue}if(l.state==="walking_to_door"){if(l.delayRemainingSec>0){l.delayRemainingSec=Math.max(0,l.delayRemainingSec-n),a.push(l);continue}const d=l.targetX-l.x,h=l.targetZ-l.z,u=Math.hypot(d,h),p=l.walkSpeedMs*n;if(u<=Math.max(.42,p)){l.state="boarded",i+=1;continue}l.x+=d/u*p,l.z+=h/u*p,l.yaw=Math.atan2(d,h),l.walkPhase+=n*8.5,a.push(l);continue}if(l.state==="alighting"){const d=l.targetX-l.x,h=l.targetZ-l.z,u=Math.hypot(d,h),p=l.walkSpeedMs*n;if(u<=Math.max(.25,p)){l.x=l.targetX,l.z=l.targetZ,l.state="leaving";const g=(l.id%2===0?1:-1)*(c.length*.42),v=Br(c,c.width*.5+1.8,g);l.targetX=v.x,l.targetZ=v.z,l.leaveDistRemaining=Math.hypot(v.x-l.x,v.z-l.z),a.push(l);continue}l.x+=d/u*p,l.z+=h/u*p,l.yaw=Math.atan2(d,h),l.walkPhase+=n*8.5,a.push(l);continue}if(l.state==="leaving"){const d=l.targetX-l.x,h=l.targetZ-l.z,u=Math.hypot(d,h),p=l.walkSpeedMs*n;if(u<=Math.max(.25,p))continue;l.x+=d/u*p,l.z+=h/u*p,l.yaw=Math.atan2(d,h),l.walkPhase+=n*8,l.opacity=Math.max(0,Math.min(1,u/2.4)),a.push(l)}}}return this.agents=a,{boardedDelta:i,alightedDelta:o,activeCount:this.agents.length}}spawnWaitingCrowd(t){const e=Vc(t.stopId*2654435761),n=3+Math.abs(t.stopId)*7%10,i=Math.atan2(-Math.cos(t.angle),Math.sin(t.angle)),o=Math.max(2.5,t.length*.4);for(let r=0;r<n;r++){let l=(n>1?r/(n-1)-.5:0)*o*1.8+(e()-.5)*.9;l=Math.max(-o,Math.min(o,l));const c=Math.abs(l)<2.2?-.35+e()*.45:-.35+e()*.72,d=Br(t,c,l);this.agents.push({id:this.nextAgentId++,stopId:t.stopId,coatColor:ao[Math.floor(e()*ao.length)],pantsColor:lo[Math.floor(e()*lo.length)],heightScale:.93+e()*.14,walkSpeedMs:1.38+e()*.28,state:"waiting",x:d.x,z:d.z,yaw:i+(e()-.5)*.35,walkPhase:e()*Math.PI*2,opacity:1,delayRemainingSec:0,targetX:d.x,targetZ:d.z,leaveDistRemaining:0})}}assignWaitingToDoors(t,e){const{doors:n}=Hc(e,t);let i=0;for(const o of this.agents){if(o.stopId!==t.stopId||o.state!=="waiting")continue;let r=n[0],a=1/0;for(const l of n){const c=(l.x-o.x)**2+(l.z-o.z)**2;c<a&&(a=c,r=l)}o.state="walking_to_door",o.targetX=r.x,o.targetZ=r.z,o.delayRemainingSec=i%6*.18,i+=1}}spawnAlightingAgent(t,e){const n=this.nextAgentId++,i=Vc(n*1103515245),o=e.x+e.normalX*1.15,r=e.z+e.normalZ*1.15;this.agents.push({id:n,stopId:t.stopId,coatColor:ao[Math.floor(i()*ao.length)],pantsColor:lo[Math.floor(i()*lo.length)],heightScale:.94+i()*.13,walkSpeedMs:1.42+i()*.25,state:"alighting",x:e.x,z:e.z,yaw:Math.atan2(e.normalX,e.normalZ),walkPhase:0,opacity:1,delayRemainingSec:0,targetX:o,targetZ:r,leaveDistRemaining:0})}}const Gc=1e7,Wc=4.5,Xc=300,wx=25,He=4e5,Li=5e5,Nn=6e5,$c=35,Ex=1.2,ii=4e6,qc=5,Tx=5,Ke=50,Bo={x:15,y:15},Ax=1.5,zi={t3_solo:{id:"t3_solo",name:"Tatra T3 (Solo)",shortName:"T3",priceCzk:15e5,capacity:110,reliabilityPct:82,dailyCostCzk:1200,speedUnitsPerMin:1.12,requiredDepotLevel:1,liveryNote:"Ostravský DPO modro-bílo-žlutý nátěr"},t3_pair:{id:"t3_pair",name:"Tatra T3 + T3 (Souprava)",shortName:"T3+T3",priceCzk:28e5,capacity:220,reliabilityPct:80,dailyCostCzk:2400,speedUnitsPerMin:1.04,requiredDepotLevel:1,liveryNote:"Dvojice vozů T3 v DPO modro-bílo-žlutém nátěru"},vario_lf:{id:"vario_lf",name:"VarioLF",shortName:"VarioLF",priceCzk:32e5,capacity:160,reliabilityPct:88,dailyCostCzk:1800,speedUnitsPerMin:1.26,requiredDepotLevel:1,liveryNote:"Částečně nízkopodlažní modro-bílý vůz DPO"},stadler_nova:{id:"stadler_nova",name:"Stadler Tango NF2 (nOVA)",shortName:"nOVA",priceCzk:5e6,capacity:210,reliabilityPct:96,dailyCostCzk:2900,speedUnitsPerMin:1.4,requiredDepotLevel:2,liveryNote:"Moderní kloubová tramvaj DPO Ostrava"}},jc=["t3_solo","t3_pair","vario_lf","stadler_nova"],co=[{id:"hockey_arena",title:"Hokej v Ostravar Aréně",description:"Zápas HC Vítkovice Ridera — fanoušci proudí na Arénu.",preferredStopId:"ostravar_arena",fallbackStopId:"karolina",demandMultiplier:3.5,bonusLabel:"+250 % poptávka"},{id:"concert_dolni_vitkovice",title:"Koncert v Dolních Vítkovicích",description:"Velký hudební festival pod vysokými pecemi v DOV.",preferredStopId:"dolni_vitkovice",fallbackStopId:"karolina",demandMultiplier:3.2,bonusLabel:"+220 % poptávka"},{id:"shopping_karolina",title:"Nákupní vlna v Nové Karolině",description:"Mimořádné slevy v Trojhalí a Forum Nová Karolina.",preferredStopId:"karolina",fallbackStopId:"karolina",demandMultiplier:2.8,bonusLabel:"+180 % poptávka"},{id:"trains_hlavni",title:"Příjezd dálkových vlaků (Hl. nádraží)",description:"Souběh rychlíků z Prahy a Brna na Hlavním nádraží.",preferredStopId:"hlavni_nadrazi",fallbackStopId:"hlavni_nadrazi",demandMultiplier:2.7,bonusLabel:"+170 % poptávka"},{id:"campus_poruba",title:"Studentský den VŠB-TUO Poruba",description:"Silná poptávka z kolejí směrem do centra a Poruby.",preferredStopId:"poruba",fallbackStopId:"namesti_republiky",demandMultiplier:2.9,bonusLabel:"+190 % poptávka"}];function Cx(){return[{id:"hlavni_nadrazi",name:"Hlavní nádraží",district:"Přívoz",zoneType:"hub",x:8,y:14.2,landmark:"hlavni_nadrazi",built:!0,upgraded:!1,waiting:10,capacity:Ke,overflowTicks:0},{id:"vozovna_kriva",name:"Vozovna Křivá",district:"Přívoz • Depo",zoneType:"hub",x:11.2,y:9.6,landmark:"vozovna",built:!0,upgraded:!1,waiting:4,capacity:Ke,overflowTicks:0},{id:"stodolni",name:"Centrum / Stodolní",district:"Moravská Ostrava",zoneType:"center",x:13.1,y:13.5,built:!0,upgraded:!1,waiting:12,capacity:Ke,overflowTicks:0},{id:"namesti_republiky",name:"Náměstí Republiky",district:"Centrum • Uzel",zoneType:"hub",x:15.8,y:16.8,built:!0,upgraded:!1,waiting:14,capacity:Ke,overflowTicks:0},{id:"karolina",name:"Nová Karolina",district:"Karolina",zoneType:"center",x:18.6,y:11.8,landmark:"karolina",built:!0,upgraded:!1,waiting:16,capacity:Ke,overflowTicks:0},{id:"vystaviste",name:"Výstaviště",district:"Černá louka",zoneType:"center",x:16.6,y:7.8,built:!1,upgraded:!1,waiting:0,capacity:Ke,overflowTicks:0},{id:"dolni_vitkovice",name:"Dolní Vítkovice",district:"Vítkovice • DOV",zoneType:"industry",x:20.9,y:15.7,landmark:"dolni_vitkovice",built:!1,upgraded:!1,waiting:0,capacity:Ke,overflowTicks:0},{id:"ostravar_arena",name:"Ostravar Aréna",district:"Zábřeh • Aréna",zoneType:"industry",x:17.8,y:20.8,landmark:"ostravar_arena",built:!1,upgraded:!1,waiting:0,capacity:Ke,overflowTicks:0},{id:"dubina",name:"Dubina",district:"Jih • Sídliště",zoneType:"housing",x:23.1,y:18.7,landmark:"dubina",built:!1,upgraded:!1,waiting:0,capacity:Ke,overflowTicks:0},{id:"svinov",name:"Svinov mosty",district:"Svinov • Uzel",zoneType:"hub",x:11.6,y:20.4,built:!1,upgraded:!1,waiting:0,capacity:Ke,overflowTicks:0},{id:"poruba",name:"Poruba • Hlavní třída",district:"Poruba • Sídliště",zoneType:"housing",x:7,y:21.2,landmark:"poruba",built:!1,upgraded:!1,waiting:0,capacity:Ke,overflowTicks:0}]}function Rx(){return[{id:"seg_hlavni_stodolni",fromStopId:"hlavni_nadrazi",toStopId:"stodolni",label:"Hlavní nádraží ↔ Stodolní",buildCostCzk:He,lengthUnits:5.1,built:!0},{id:"seg_vozovna_stodolni",fromStopId:"vozovna_kriva",toStopId:"stodolni",label:"Vozovna Křivá ↔ Stodolní",buildCostCzk:He,lengthUnits:4.3,built:!0},{id:"seg_stodolni_rep",fromStopId:"stodolni",toStopId:"namesti_republiky",label:"Stodolní ↔ Náměstí Republiky",buildCostCzk:He,lengthUnits:4.3,built:!0},{id:"seg_rep_karolina",fromStopId:"namesti_republiky",toStopId:"karolina",label:"Náměstí Republiky ↔ Nová Karolina",buildCostCzk:He,lengthUnits:5.7,built:!0},{id:"seg_karolina_vystaviste",fromStopId:"karolina",toStopId:"vystaviste",label:"Nová Karolina ↔ Výstaviště",buildCostCzk:He,lengthUnits:4.5,built:!1},{id:"seg_karolina_dov",fromStopId:"karolina",toStopId:"dolni_vitkovice",label:"Nová Karolina ↔ Dolní Vítkovice",buildCostCzk:He,lengthUnits:4.5,built:!1},{id:"seg_dov_arena",fromStopId:"dolni_vitkovice",toStopId:"ostravar_arena",label:"Dolní Vítkovice ↔ Ostravar Aréna",buildCostCzk:He,lengthUnits:6,built:!1},{id:"seg_rep_arena",fromStopId:"namesti_republiky",toStopId:"ostravar_arena",label:"Náměstí Republiky ↔ Ostravar Aréna",buildCostCzk:He,lengthUnits:4.5,built:!1},{id:"seg_arena_dubina",fromStopId:"ostravar_arena",toStopId:"dubina",label:"Ostravar Aréna ↔ Dubina",buildCostCzk:He,lengthUnits:5.7,built:!1},{id:"seg_rep_svinov",fromStopId:"namesti_republiky",toStopId:"svinov",label:"Náměstí Republiky ↔ Svinov mosty",buildCostCzk:He,lengthUnits:5.5,built:!1},{id:"seg_svinov_poruba",fromStopId:"svinov",toStopId:"poruba",label:"Svinov mosty ↔ Poruba",buildCostCzk:He,lengthUnits:4.7,built:!1}]}const Ii=[[13,.5],[16.5,4.5],[19.8,7.8],[21.8,11.2],[23.4,14.8],[25,18.6],[27.5,23.5],[30.5,29.5]],Px=[{id:"blk_privoz",name:"HLAVNÍ NÁDRAŽÍ",x:6.4,y:12.2,w:2.8,h:2.4,elevation:18,color:"#e6cf93",roofColor:"#9c5243"},{id:"blk_centrum",name:"CENTRUM",x:13,y:13.4,w:3.4,h:3.6,elevation:24,color:"#e5d4b7",roofColor:"#b85d43"},{id:"blk_karolina",name:"KAROLINA",x:17.6,y:10.6,w:2.8,h:2.6,elevation:22,color:"#cbd5e1",roofColor:"#60a5fa"},{id:"blk_dov",name:"DOLNÍ VÍTKOVICE",x:19.6,y:14.6,w:3,h:2.8,elevation:28,color:"#7a4b38",roofColor:"#5e3628"},{id:"blk_poruba",name:"PORUBA",x:5.5,y:19.6,w:3,h:2.8,elevation:19,color:"#e8dec6",roofColor:"#9f6a54"},{id:"blk_dubina",name:"DUBINA",x:21.8,y:17.4,w:2.8,h:2.8,elevation:20,color:"#ded7c8",roofColor:"#8d5b4c"},{id:"blk_svinov",name:"SVINOV",x:10.4,y:19.2,w:2.2,h:2.2,elevation:16,color:"#e0d6c2",roofColor:"#7c6f64"},{id:"blk_arena",name:"ZÁBŘEH",x:16.5,y:19.4,w:2.6,h:2.5,elevation:20,color:"#dbe2ea",roofColor:"#94a3b8"}],Lx=.6,Ix=90,Kc=15,ho=35;function Dx(s){const t=Math.max(0,Math.min(1,s));return t<.18?.3+.7*(t/.18):t>.82?Math.max(.26,1-.74*((t-.82)/.18)):1}function kx(s){const t=Math.max(0,Math.floor(s))%1440,e=Math.floor(t/60),n=t%60;return`${e.toString().padStart(2,"0")}:${n.toString().padStart(2,"0")}`}function Yc(s){const t=(s%1440+1440)%1440;return t>=360&&t<=510?"morning":t>=930&&t<=1080?"afternoon":"none"}function Nx(s,t){const n={housing:.72,hub:.88,center:.82,industry:.65}[s];return t==="morning"?s==="housing"?n*2.35:s==="hub"?n*1.95:s==="center"?n*1.45:n*1.6:t==="afternoon"?s==="center"?n*2.25:s==="industry"?n*2.15:s==="hub"?n*1.9:n*1.35:n}class zx{constructor(){E(this,"budgetCzk",Gc);E(this,"reputation",Wc);E(this,"day",1);E(this,"timeMinutes",Xc);E(this,"speed",1);E(this,"depot",{name:"Vozovna Křivá",level:1,capacity:qc});E(this,"stops",[]);E(this,"tracks",[]);E(this,"lines",[]);E(this,"vehicles",[]);E(this,"activeEvent",null);E(this,"nextEventCooldownMin",45);E(this,"eventSeq",0);E(this,"vehicleSeq",0);E(this,"lineSeq",1);E(this,"stats",{totalRevenueCzk:0,totalExpensesCzk:0,totalPassengersCarried:0,todayRevenueCzk:0,todayExpensesCzk:0,todayPassengersCarried:0,overflowCount:0});E(this,"gameOver",!1);E(this,"gameOverReason",null);this.reset()}reset(){this.budgetCzk=Gc,this.reputation=Wc,this.day=1,this.timeMinutes=Xc,this.speed=1,this.depot={name:"Vozovna Křivá",level:1,capacity:qc},this.stops=Cx(),this.tracks=Rx(),this.lines=[{id:"line_1",name:"Linka 1 • Hlavní nádraží – Karolina",numberLabel:"1",color:"#2dd4bf",stopIds:["hlavni_nadrazi","stodolni","namesti_republiky","karolina"]}],this.vehicles=[],this.vehicleSeq=0,this.lineSeq=1,this.activeEvent=null,this.nextEventCooldownMin=45,this.eventSeq=0,this.stats={totalRevenueCzk:0,totalExpensesCzk:0,totalPassengersCarried:0,todayRevenueCzk:0,todayExpensesCzk:0,todayPassengersCarried:0,overflowCount:0},this.gameOver=!1,this.gameOverReason=null,this.spawnVehicle("t3_solo","line_1",0,1);const t=this.spawnVehicle("t3_solo","line_1",2,1);t.dwellRemainingMin=.6}spawnVehicle(t,e,n=0,i=1){this.vehicleSeq+=1;const o=zi[t],r=e?this.lines.find(u=>u.id===e):void 0,a=r&&r.stopIds.length>0?Math.max(0,Math.min(n,r.stopIds.length-1)):0,l=r&&r.stopIds[a]?r.stopIds[a]:"vozovna_kriva",c=this.stops.find(u=>u.id===l)??this.stops[0];let d=0;if(r&&r.stopIds.length>=2){let u=a+i;(u>=r.stopIds.length||u<0)&&(u=a-i);const p=this.stops.find(g=>g.id===r.stopIds[u]);p&&(d=Math.atan2(p.y-c.y,p.x-c.x))}const h={id:`veh_${this.vehicleSeq}`,modelId:t,name:`${o.shortName} #${100+this.vehicleSeq}`,lineId:r?r.id:null,routeStopIndex:a,direction:i,progressOnLeg:0,passengersOnBoard:0,dwellRemainingMin:.4,x:c.x,y:c.y,headingRad:d,totalPassengersCarried:0};return this.vehicles.push(h),h}setSpeed(t){this.speed=t}hasBuiltTrackBetween(t,e){return t===e?!0:this.tracks.some(n=>n.built&&(n.fromStopId===t&&n.toStopId===e||n.fromStopId===e&&n.toStopId===t))}areStopsConnected(t,e){if(t===e)return!0;const n=new Set([t]),i=[t];for(;i.length>0;){const o=i.shift();for(const r of this.tracks){if(!r.built)continue;const a=r.fromStopId===o?r.toStopId:r.toStopId===o?r.fromStopId:null;if(!(!a||n.has(a))){if(a===e)return!0;n.add(a),i.push(a)}}}return!1}buildTrack(t){if(this.gameOver)return{ok:!1,message:"Hra skončila."};const e=this.tracks.find(o=>o.id===t);if(!e)return{ok:!1,message:"Traťový úsek nenalezen."};if(e.built)return{ok:!1,message:"Tento úsek kolejí již stojí."};const n=e.buildCostCzk||He;if(this.budgetCzk<n)return{ok:!1,message:"Nedostatek financí pro stavbu tratě."};const i=new Set;for(const o of this.stops)o.built&&i.add(o.id);for(const o of this.tracks)o.built&&(i.add(o.fromStopId),i.add(o.toStopId));return!i.has(e.fromStopId)&&!i.has(e.toStopId)?{ok:!1,message:"Úsek musí navazovat na stávající kolejovou síť."}:(this.budgetCzk-=n,this.stats.totalExpensesCzk+=n,this.stats.todayExpensesCzk+=n,e.built=!0,{ok:!0,message:`Postavena trať ${e.label}`})}buildStop(t){if(this.gameOver)return{ok:!1,message:"Hra skončila."};const e=this.stops.find(i=>i.id===t);return e?e.built?{ok:!1,message:"Zastávka již stojí."}:this.budgetCzk<Li?{ok:!1,message:"Nedostatek financí pro stavbu zastávky."}:this.tracks.some(i=>i.built&&(i.fromStopId===e.id||i.toStopId===e.id))?(this.budgetCzk-=Li,this.stats.totalExpensesCzk+=Li,this.stats.todayExpensesCzk+=Li,e.built=!0,e.capacity=Ke,e.waiting=8,{ok:!0,message:`Postavena zastávka ${e.name}`}):{ok:!1,message:`Nejprve postavte koleje k zastávce ${e.name}.`}:{ok:!1,message:"Zastávka nenalezena."}}upgradeStop(t){if(this.gameOver)return{ok:!1,message:"Hra skončila."};const e=this.stops.find(n=>n.id===t);return e?e.built?e.upgraded?{ok:!1,message:"Zastávka již má moderní přístřešek."}:this.budgetCzk<Nn?{ok:!1,message:"Nedostatek financí pro modernizaci zastávky."}:(this.budgetCzk-=Nn,this.stats.totalExpensesCzk+=Nn,this.stats.todayExpensesCzk+=Nn,e.upgraded=!0,e.capacity+=$c,{ok:!0,message:`Modernizována zastávka ${e.name} (+${$c} kap.)`}):{ok:!1,message:"Nejprve zastávku postavte."}:{ok:!1,message:"Zastávka nenalezena."}}upgradeDepot(){return this.gameOver?{ok:!1,message:"Hra skončila."}:this.depot.level>=2?{ok:!1,message:"Vozovna Křivá již je na maximální Úrovni 2."}:this.budgetCzk<ii?{ok:!1,message:"Nedostatek financí pro vylepšení vozovny."}:(this.budgetCzk-=ii,this.stats.totalExpensesCzk+=ii,this.stats.todayExpensesCzk+=ii,this.depot.level=2,this.depot.capacity+=Tx,{ok:!0,message:`Vozovna Křivá vylepšena na Úroveň 2 (kapacita ${this.depot.capacity} vozů, Stadler odemčen)`})}buyTram(t,e="line_1"){var r;if(this.gameOver)return{ok:!1,message:"Hra skončila."};const n=zi[t];if(!n)return{ok:!1,message:"Neznámý model tramvaje."};if(this.depot.level<n.requiredDepotLevel)return{ok:!1,message:`${n.name} vyžaduje Vozovnu Úroveň ${n.requiredDepotLevel}.`};if(this.vehicles.length>=this.depot.capacity)return{ok:!1,message:`Vozovna je plná (${this.vehicles.length}/${this.depot.capacity}). Vylepšete vozovnu.`};if(this.budgetCzk<n.priceCzk)return{ok:!1,message:"Nedostatek financí na nákup tramvaje."};const i=e&&this.lines.some(a=>a.id===e)?e:((r=this.lines[0])==null?void 0:r.id)??null;this.budgetCzk-=n.priceCzk,this.stats.totalExpensesCzk+=n.priceCzk,this.stats.todayExpensesCzk+=n.priceCzk;const o=this.spawnVehicle(t,i,0,1);return{ok:!0,message:`Zakoupen vůz ${n.name} (${o.name})`}}assignVehicleToLine(t,e){const n=this.vehicles.find(r=>r.id===t);if(!n)return{ok:!1,message:"Vůz nenalezen."};if(e===null)return n.lineId=null,{ok:!0,message:`Vůz ${n.name} stažen do vozovny.`};const i=this.lines.find(r=>r.id===e);if(!i||i.stopIds.length<2)return{ok:!1,message:"Linka musí obsahovat alespoň 2 zastávky."};n.lineId=i.id,n.routeStopIndex=0,n.direction=1,n.progressOnLeg=0;const o=this.stops.find(r=>r.id===i.stopIds[0]);return o&&(n.x=o.x,n.y=o.y),{ok:!0,message:`Vůz ${n.name} vypraven na Linku ${i.numberLabel}.`}}dispatchReinforcement(t){const e=this.lines.find(i=>i.id===t);if(!e)return{ok:!1,message:"Linka nenalezena."};const n=this.vehicles.find(i=>i.lineId===null);return n?this.assignVehicleToLine(n.id,e.id):this.buyTram("t3_solo",e.id)}createLine(t,e,n,i){const o=this.validateLineStops(i);if(!o.ok)return o.result;this.lineSeq+=1;const r={id:`line_${this.lineSeq}`,numberLabel:t.trim()||String(this.lineSeq),name:e.trim()||`Linka ${t||this.lineSeq}`,color:n||"#38bdf8",stopIds:[...i]};return this.lines.push(r),{ok:!0,message:`Vytvořena ${r.name}`}}updateLineStops(t,e){const n=this.lines.find(o=>o.id===t);if(!n)return{ok:!1,message:"Linka nenalezena."};const i=this.validateLineStops(e);if(!i.ok)return i.result;n.stopIds=[...e];for(const o of this.vehicles)o.lineId===n.id&&(o.routeStopIndex=Math.min(o.routeStopIndex,n.stopIds.length-1),o.progressOnLeg=0);return{ok:!0,message:`Trasa Linky ${n.numberLabel} aktualizována.`}}validateLineStops(t){if(t.length<2)return{ok:!1,result:{ok:!1,message:"Linka musí mít alespoň 2 zastávky."}};for(let e=0;e<t.length;e++){const n=this.stops.find(i=>i.id===t[e]);if(!n||!n.built)return{ok:!1,result:{ok:!1,message:`Zastávka ${(n==null?void 0:n.name)??t[e]} není postavena.`}};if(e>0&&!this.areStopsConnected(t[e-1],t[e]))return{ok:!1,result:{ok:!1,message:"Mezi zvolenými zastávkami chybí postavené koleje."}}}return{ok:!0}}triggerEventForTest(t){const e=(t?co.find(i=>i.id===t):void 0)??co[0],n=this.stops.find(i=>i.id===e.preferredStopId&&i.built)??this.stops.find(i=>i.id===e.fallbackStopId&&i.built)??this.stops.find(i=>i.built);return this.eventSeq+=1,this.activeEvent={id:`evt_${this.eventSeq}`,title:e.title,description:e.description,targetStopId:n.id,demandMultiplier:e.demandMultiplier,bonusLabel:e.bonusLabel,phase:"active",remainingMin:ho,totalMin:ho},n.waiting=Math.min(n.capacity+45,n.waiting+24),this.activeEvent}step(t){if(this.gameOver||this.speed===0||t<=0)return this.getSnapshot();const n=Math.min(.25,t)*Lx*this.speed,i=this.timeMinutes;this.timeMinutes+=n,this.timeMinutes>=1440&&(this.timeMinutes-=1440,this.day+=1,this.stats.todayRevenueCzk=0,this.stats.todayExpensesCzk=0,this.stats.todayPassengersCarried=0),this.stepEvents(n);const o=Yc(i);let r=0;for(const c of this.stops){if(!c.built)continue;let d=Nx(c.zoneType,o);this.activeEvent&&this.activeEvent.phase==="active"&&this.activeEvent.targetStopId===c.id&&(d*=this.activeEvent.demandMultiplier),c.waiting+=d*n,c.waiting>c.capacity?(r+=1,c.overflowTicks+=1,c.waiting=Math.min(c.capacity*1.65,c.waiting)):c.overflowTicks=0}r>0?(this.stats.overflowCount+=r,this.reputation=Math.max(0,this.reputation-.022*r*n)):this.reputation=Math.min(5,this.reputation+.004*n);const a=n/1440;let l=0;for(const c of this.vehicles){const d=zi[c.modelId];l+=d.dailyCostCzk*a,this.stepVehicle(c,d.capacity,d.speedUnitsPerMin,n)}return l>0&&(this.budgetCzk-=l,this.stats.totalExpensesCzk+=l,this.stats.todayExpensesCzk+=l),this.reputation<1&&(this.gameOver=!0,this.gameOverReason="Reputace DPO klesla pod 1.0 ★ kvůli dlouhodobě přeplněným zastávkám.",this.speed=0),this.getSnapshot()}stepEvents(t){if(this.activeEvent){this.activeEvent.remainingMin-=t,this.activeEvent.remainingMin<=0&&(this.activeEvent.phase==="warning"?this.activeEvent={...this.activeEvent,phase:"active",remainingMin:ho,totalMin:ho}:(this.activeEvent=null,this.nextEventCooldownMin=Ix));return}if(this.nextEventCooldownMin-=t,this.nextEventCooldownMin<=0){const e=this.eventSeq%co.length,n=co[e],i=this.stops.find(o=>o.id===n.preferredStopId&&o.built)??this.stops.find(o=>o.id===n.fallbackStopId&&o.built)??this.stops.find(o=>o.built);this.eventSeq+=1,this.activeEvent={id:`evt_${this.eventSeq}`,title:n.title,description:n.description,targetStopId:i.id,demandMultiplier:n.demandMultiplier,bonusLabel:n.bonusLabel,phase:"warning",remainingMin:Kc,totalMin:Kc}}}stepVehicle(t,e,n,i){if(!t.lineId)return;const o=this.lines.find(v=>v.id===t.lineId);if(!o||o.stopIds.length<2)return;if(t.dwellRemainingMin>0){t.dwellRemainingMin=Math.max(0,t.dwellRemainingMin-i);return}const r=Math.max(0,Math.min(o.stopIds.length-1,t.routeStopIndex));let a=r+t.direction;(a>=o.stopIds.length||a<0)&&(t.direction=t.direction===1?-1:1,a=r+t.direction);const l=this.stops.find(v=>v.id===o.stopIds[r]),c=this.stops.find(v=>v.id===o.stopIds[a]);if(!l||!c)return;const d=c.x-l.x,h=c.y-l.y,u=Math.max(.5,Math.hypot(d,h));t.headingRad=Math.atan2(h,d);const p=Dx(t.progressOnLeg),g=n*p*i/u;if(t.progressOnLeg+=g,t.progressOnLeg>=1){t.progressOnLeg=0,t.routeStopIndex=a,t.x=c.x,t.y=c.y;const v=Math.round(t.passengersOnBoard*.48);t.passengersOnBoard=Math.max(0,t.passengersOnBoard-v);const m=Math.max(0,e-t.passengersOnBoard),f=c.upgraded?Ex:1,y=Math.floor(c.waiting),b=Math.min(m,y);if(b>0){c.waiting=Math.max(0,c.waiting-b),t.passengersOnBoard+=b,t.totalPassengersCarried+=b;const x=b*wx;this.budgetCzk+=x,this.stats.totalRevenueCzk+=x,this.stats.todayRevenueCzk+=x,this.stats.totalPassengersCarried+=b,this.stats.todayPassengersCarried+=b,this.reputation=Math.min(5,this.reputation+b*5e-4)}t.dwellRemainingMin=Ax/f}else t.x=l.x+d*t.progressOnLeg,t.y=l.y+h*t.progressOnLeg}getSnapshot(){return{budgetCzk:Math.round(this.budgetCzk),reputation:Math.round(this.reputation*100)/100,day:this.day,timeMinutes:this.timeMinutes,formattedTime:kx(this.timeMinutes),speed:this.speed,rushHour:Yc(this.timeMinutes),depot:{...this.depot},stops:this.stops.map(t=>({...t,waiting:Math.round(t.waiting)})),tracks:this.tracks.map(t=>({...t})),vehicles:this.vehicles.map(t=>({...t})),lines:this.lines.map(t=>({...t,stopIds:[...t.stopIds]})),activeEvent:this.activeEvent?{...this.activeEvent}:null,stats:{...this.stats},gameOver:this.gameOver,gameOverReason:this.gameOverReason}}}function Ci(s,t){return`${s}_${t}`}function Ox(s,t,e){return{cx:Math.floor(s/e),cz:Math.floor(t/e)}}function Ux(s,t,e,n,i=2,o=3){const r=[];for(let l=-i;l<=i;l++)for(let c=-i;c<=i;c++){const d=s+l,h=t+c,u=Ci(d,h);e.has(u)&&!n.has(u)&&r.push({key:u,distSq:l*l+c*c})}r.sort((l,c)=>l.distSq-c.distSq);const a=[];for(const l of n){const[c,d]=l.split("_"),h=Number(c),u=Number(d);(Math.abs(h-s)>o||Math.abs(u-t)>o)&&a.push(l)}return{toLoad:r.map(l=>l.key),toUnload:a}}class Bx{constructor(t="./data/osm",e={},n={}){E(this,"baseUrl");E(this,"fetcher");E(this,"callbacks");E(this,"loadRadius");E(this,"unloadRadius");E(this,"manifest",null);E(this,"networkIndex");E(this,"chunkMeta",new Map);E(this,"loadedChunks",new Map);E(this,"inflight",new Map);E(this,"lastCenterKey","");E(this,"unloadedCount",0);this.baseUrl=t.replace(/\/+$/,""),this.fetcher=n.fetcher??(i=>fetch(i)),this.callbacks=e,this.loadRadius=n.loadRadius??2,this.unloadRadius=n.unloadRadius??3}async init(){const t=await this.fetcher(`${this.baseUrl}/manifest.json`);if(!t.ok)throw new Error(`Failed to load OSM manifest: HTTP ${t.status}`);const e=await t.json();this.manifest=e,this.chunkMeta.clear();for(const n of e.chunks)this.chunkMeta.set(Ci(n.cx,n.cz),n.file);return e}getManifest(){if(!this.manifest)throw new Error("WorldChunkManager has not been initialized yet.");return this.manifest}getLoadedChunks(){return Array.from(this.loadedChunks.values())}getLoadedCount(){return this.loadedChunks.size}getUnloadedCount(){return this.unloadedCount}getLoadedRoads(){const t=new Map;for(const e of this.loadedChunks.values())for(const n of e.roads)t.set(n.id,n);return Array.from(t.values())}async loadNetworkIndex(){if(this.networkIndex!==void 0)return this.networkIndex;try{const t=await this.fetcher(`${this.baseUrl}/network.json`);if(!t.ok)return this.networkIndex=null,null;const e=await t.json();return e&&Array.isArray(e.tracks)&&Array.isArray(e.stops)?(this.networkIndex=e,e):(this.networkIndex=null,null)}catch{return this.networkIndex=null,null}}async loadAllTrackSegments(){const t=await this.loadNetworkIndex();if(t&&t.tracks.length>0)return[...t.tracks];const n=this.getManifest().chunks.filter(o=>o.tracks>0),i=[];return await Promise.all(n.map(async o=>{const r=await this.fetcher(`${this.baseUrl}/${o.file}`);if(!r.ok)return;const a=await r.json();i.push(...a.tracks)})),i}async loadRoadsNearTracks(){const t=await this.loadNetworkIndex();if(t&&Array.isArray(t.crossingRoads)&&t.crossingRoads.length>0)return[...t.crossingRoads];const e=this.getManifest(),n=e.chunks.filter(r=>r.tracks>0),i=e.chunks.filter(r=>n.some(a=>Math.abs(r.cx-a.cx)<=1&&Math.abs(r.cz-a.cz)<=1)),o=new Map;return await Promise.all(i.map(async r=>{const a=Ci(r.cx,r.cz),l=this.loadedChunks.get(a);if(l){for(const h of l.roads)o.set(h.id,h);return}const c=await this.fetcher(`${this.baseUrl}/${r.file}`);if(!c.ok)return;const d=await c.json();for(const h of d.roads)o.set(h.id,h)})),Array.from(o.values())}async loadAllStops(){const t=await this.loadNetworkIndex();if(t&&t.stops.length>0)return[...t.stops];const n=this.getManifest().chunks.filter(o=>o.stops>0),i=new Map;return await Promise.all(n.map(async o=>{const r=Ci(o.cx,o.cz),a=this.loadedChunks.get(r);if(a){for(const d of a.stops)d.name.trim()&&i.set(d.id,d);return}const l=await this.fetcher(`${this.baseUrl}/${o.file}`);if(!l.ok)return;const c=await l.json();for(const d of c.stops)d.name.trim()&&i.set(d.id,d)})),Array.from(i.values())}async loadInitialCorridorChunks(t=3){const e=this.getManifest(),n=[];for(const i of e.chunks)Math.abs(i.cx)<=t&&Math.abs(i.cz)<=t&&n.push(Ci(i.cx,i.cz));return await Promise.all(n.map(i=>this.loadChunkByKey(i))),this.getLoadedChunks()}async updatePosition(t,e){var d,h;const n=this.getManifest(),{cx:i,cz:o}=Ox(t,e,n.chunkSizeMeters),r=Ci(i,o);if(r===this.lastCenterKey&&this.loadedChunks.size>0)return;this.lastCenterKey=r;const a=new Set(this.chunkMeta.keys()),l=new Set(this.loadedChunks.keys()),c=Ux(i,o,a,l,this.loadRadius,this.unloadRadius);for(const u of c.toUnload)this.loadedChunks.delete(u),this.unloadedCount++,(h=(d=this.callbacks).onChunkUnloaded)==null||h.call(d,u);await Promise.all(c.toLoad.map(u=>this.loadChunkByKey(u)))}async loadChunkByKey(t){const e=this.loadedChunks.get(t);if(e)return e;const n=this.inflight.get(t);if(n)return n;const i=this.chunkMeta.get(t);if(!i)return null;const o=(async()=>{var r,a;try{const l=await this.fetcher(`${this.baseUrl}/${i}`);if(!l.ok)throw new Error(`HTTP ${l.status} loading ${i}`);const c=await l.json();return this.loadedChunks.set(t,c),(a=(r=this.callbacks).onChunkLoaded)==null||a.call(r,t,c),c}finally{this.inflight.delete(t)}})();return this.inflight.set(t,o),o}}const Zc=1.35,uo=2,Fx=2.45,Vx=1.75,Hx=28,Fr=2.65,Jc=.35,Gx=.55,Qc=9;function $o(s){switch(s){case"primary":return 4.2;case"secondary":return 3.5;case"tertiary":return 3;case"pedestrian":return 2.2;default:return 2.6}}function vh(s){return s.highway!=="pedestrian"}function qo(s,t,e){if(e.length<2)return null;let n=1/0,i=e[0][0],o=e[0][1],r=0,a=-1;for(let l=0;l<e.length-1;l++){const[c,d]=e[l],[h,u]=e[l+1],p=h-c,g=u-d,v=p*p+g*g;let m=0,f=0,y=-1;if(v>1e-10){m=Math.max(0,Math.min(1,((s-c)*p+(t-d)*g)/v));const R=Math.sqrt(v);f=p/R,y=g/R}const b=c+p*m,x=d+g*m,w=s-b,M=t-x,T=w*w+M*M;T<n&&(n=T,i=b,o=x,r=f,a=y)}return{dist:Math.sqrt(n),closestX:i,closestZ:o,tangentX:r,tangentZ:a}}function Wx(s){const t=[];for(const e of s){if(!vh(e)||e.points.length<2)continue;let n=1/0,i=-1/0,o=1/0,r=-1/0;for(const[a,l]of e.points)a<n&&(n=a),a>i&&(i=a),l<o&&(o=l),l>r&&(r=l);t.push({road:e,halfWidth:$o(e.highway),minX:n,maxX:i,minZ:o,maxZ:r})}return t}function Xx(s,t,e){let n=1/0;for(const i of e){const o=i.halfWidth+10;if(s<i.minX-o||s>i.maxX+o||t<i.minZ-o||t>i.maxZ+o)continue;const r=qo(s,t,i.road.points);if(!r)continue;const a=r.dist-i.halfWidth;a<n&&(n=a)}return n}function $x(s,t,e,n=2){const i=[];for(const o of e){const r=o.halfWidth+n;if(s<o.minX-r||s>o.maxX+r||t<o.minZ-r||t>o.maxZ+r)continue;const a=qo(s,t,o.road.points);if(a&&a.dist<=r){for(const l of i)if(Math.abs(l.tx*a.tangentX+l.tz*a.tangentZ)<.82)return!0;i.push({tx:a.tangentX,tz:a.tangentZ})}}return!1}function qx(s,t,e){let n=1/0;for(const i of e){if(!vh(i))continue;const o=qo(s,t,i.points);if(!o)continue;const r=o.dist-$o(i.highway);r<n&&(n=r)}return n}function ds(s,t,e,n,i,o){const r=i-e,a=o-n,l=r*r+a*a;if(l<1e-10)return Math.hypot(s-e,t-n);const c=Math.max(0,Math.min(1,((s-e)*r+(t-n)*a)/l));return Math.hypot(s-(e+r*c),t-(n+a*c))}function td(s,t,e,n){const i=Math.max(Math.abs(s)-e,0),o=Math.max(Math.abs(t)-n,0);return Math.hypot(i,o)}function jx(s,t,e,n,i,o){let r=0,a=1;const l=e-s,c=n-t,d=(h,u)=>{if(Math.abs(h)<1e-12)return u>=0;const p=u/h;if(h<0){if(p>a)return!1;p>r&&(r=p)}else{if(p<r)return!1;p<a&&(a=p)}return!0};return d(-l,s+i)&&d(l,i-s)&&d(-c,t+o)&&d(c,o-t)?r<=a:!1}function Kx(s,t,e,n,i,o){if(jx(s,t,e,n,i,o))return 0;let r=Math.min(td(s,t,i,o),td(e,n,i,o));return r=Math.min(r,ds(-i,-o,s,t,e,n),ds(i,-o,s,t,e,n),ds(-i,o,s,t,e,n),ds(i,o,s,t,e,n)),r}function ed(s,t,e,n,i,o){const r=n*.5,a=i*.5,l=Math.cos(e),c=Math.sin(e),d=Math.hypot(r,a)+15;let h=1/0;for(const u of o){const p=u.points;for(let g=0;g<p.length-1;g++){const[v,m]=p[g],[f,y]=p[g+1],b=Math.min(v,f),x=Math.max(v,f),w=Math.min(m,y),M=Math.max(m,y);if(s+d<b||s-d>x||t+d<w||t-d>M)continue;const T=v-s,R=m-t,S=f-s,_=y-t,C=T*l-R*c,I=T*c+R*l,D=S*l-_*c,z=S*c+_*l,V=Kx(C,I,D,z,r,a);if(V<h&&(h=V,h===0))return 0}}return h}function Ts(s,t,e){let n=1/0;for(const i of e){const o=i.points;for(let r=0;r<o.length-1;r++){const[a,l]=o[r],[c,d]=o[r+1],h=ds(s,t,a,l,c,d);h<n&&(n=h)}}return n}function Yx(s,t,e){let n=1/0,i=s,o=t,r=0,a=1;for(const l of e){const c=l.points;for(let d=0;d<c.length-1;d++){const[h,u]=c[d],[p,g]=c[d+1],v=p-h,m=g-u,f=v*v+m*m;if(f<1e-6)continue;const y=Math.max(0,Math.min(1,((s-h)*v+(t-u)*m)/f)),b=h+v*y,x=u+m*y,w=(s-b)*(s-b)+(t-x)*(t-x);if(w<n){n=w;const M=Math.sqrt(f);i=b,o=x,r=v/M,a=m/M}}}return Number.isFinite(n)?{qx:i,qz:o,tx:r,tz:a,distance:Math.sqrt(n)}:null}function Zx(s,t,e,n,i,o){const r=Math.cos(e),a=Math.sin(e);for(const l of o){const c=l.x-s,d=l.z-t;if(Math.hypot(c,d)<3.5)return!0;const u=c*r-d*a,p=c*a+d*r;if(Math.abs(u)<(n+l.width)*.5+.6&&Math.abs(p)<(i+l.length)*.5+1)return!0}return!1}function xh(s,t){const e=[],n=[22,16,12],i=[Fx,2.55,2.35,2.75,3];for(const o of s){const r=o.name.trim();if(!r)continue;const a=Yx(o.x,o.z,t);if(!a||a.distance>25)continue;const{qx:l,qz:c,tx:d,tz:h,distance:u}=a,p={nx:h,nz:-d,angle:Math.atan2(d,h)},g={nx:-h,nz:d,angle:Math.atan2(-d,-h)};let v=p,m=g;if(u>=.8)(o.x-l)*p.nx+(o.z-c)*p.nz<0&&(v=g,m=p);else{const y=Ts(l+p.nx*3.5,c+p.nz*3.5,t);Ts(l+g.nx*3.5,c+g.nz*3.5,t)>y&&(v=g,m=p)}let f=null;for(const y of n){for(const b of i){const x={x:l+v.nx*b,z:c+v.nz*b,angle:v.angle},w={x:l+m.nx*b,z:c+m.nz*b,angle:m.angle},M=ed(x.x,x.z,x.angle,uo,y,t),T=ed(w.x,w.z,w.angle,uo,y,t),R=M>=Zc&&T<=M+.35?[{...x,clearance:M},{...w,clearance:T}]:M>=T?[{...x,clearance:M},{...w,clearance:T}]:[{...w,clearance:T},{...x,clearance:M}];for(const S of R)if(!(S.clearance<Zc)&&!Zx(S.x,S.z,S.angle,uo,y,e)){f={stopId:o.id,name:r,x:S.x,z:S.z,angle:S.angle,width:uo,length:y,offsetFromTrack:b,minTrackClearance:S.clearance};break}if(f)break}if(f)break}f&&e.push(f)}return e}function Jx(s,t,e=[]){const n=[],i=[Fr,2.95],o=Wx(e);let r=1/0,a=-1/0,l=1/0,c=-1/0;for(const p of s)for(const[g,v]of p.points)g<r&&(r=g),g>a&&(a=g),v<l&&(l=v),v>c&&(c=v);const d=t.filter(p=>p.points.some(([g,v])=>g>=r-25&&g<=a+25&&v>=l-25&&v<=c+25)),h=o.filter(p=>p.maxX>=r-30&&p.minX<=a+30&&p.maxZ>=l-30&&p.minZ<=c+30),u=(p,g,v,m,f)=>{const y=Math.hypot(p-v,g-m);if(y>Qc)return{valid:!1,trackClearance:-1,distFromTrack:y};if(n.some(w=>Math.hypot(w.x-p,w.z-g)<14))return{valid:!1,trackClearance:-1,distFromTrack:y};const x=Ts(p,g,d);if(x<Vx)return{valid:!1,trackClearance:x,distFromTrack:y};if(f.length>0){if(Xx(p,g,f)<Jc)return{valid:!1,trackClearance:x,distFromTrack:y};if($x(p,g,f,1.2))return{valid:!1,trackClearance:x,distFromTrack:y}}return{valid:!0,trackClearance:x,distFromTrack:y}};for(const p of s){const g=p.points;if(g.length<2)continue;const v=[0];for(let b=0;b<g.length-1;b++){const x=Math.hypot(g[b+1][0]-g[b][0],g[b+1][1]-g[b][1]);v.push(v[b]+x)}const m=v[v.length-1];if(m<4)continue;let f=Math.min(10,m*.5),y=0;for(;f<=m-2;){for(;y<v.length-2&&v[y+1]<f;)y++;const b=v[y],w=v[y+1]-b;if(w>1e-4){const M=(f-b)/w,[T,R]=g[y],[S,_]=g[y+1],C=T+(S-T)*M,I=R+(_-R)*M,D=(S-T)/w,z=(_-R)/w,V={nx:z,nz:-D},G={nx:-z,nz:D};let W=null,O=1/0,j=-1;const K=h.filter(ct=>C>=ct.minX-ct.halfWidth-15&&C<=ct.maxX+ct.halfWidth+15&&I>=ct.minZ-ct.halfWidth-15&&I<=ct.maxZ+ct.halfWidth+15),Q=(ct,Lt)=>{const X=u(ct,Lt,C,I,K);if(!X.valid)return!1;if(X.distFromTrack<O-.15||Math.abs(X.distFromTrack-O)<=.15&&X.trackClearance>j){O=X.distFromTrack,j=X.trackClearance;const dt=C-ct,at=I-Lt;return W={x:ct,z:Lt,angle:Math.atan2(-at,dt),armLength:Math.hypot(dt,at)+.35},!0}return!1};for(const ct of[V,G]){let Lt=!1;for(const X of i){const st=C+ct.nx*X,dt=I+ct.nz*X;if(Q(st,dt)&&O<=3.1){Lt=!0;break}}if(!Lt&&K.length>0){const X=C+ct.nx*Fr,st=I+ct.nz*Fr;let dt=null;for(const at of K){const Mt=qo(X,st,at.road.points);if(!Mt)continue;const Ot=Mt.dist-at.halfWidth;(!dt||Ot<dt.clearance)&&(dt={item:at,closest:Mt,clearance:Ot})}if(dt&&dt.clearance<Jc){const at=dt.item.halfWidth,Mt=dt.closest,Ot=X-Mt.closestX,It=st-Mt.closestZ,Vt=Math.hypot(Ot,It),jt=Vt>1e-4?Ot/Vt:-Mt.tangentZ,Ft=Vt>1e-4?It/Vt:Mt.tangentX;for(const k of[Gx,1.05]){const ee=at+k;Q(Mt.closestX+jt*ee,Mt.closestZ+Ft*ee),Q(Mt.closestX-jt*ee,Mt.closestZ-Ft*ee)}}for(let at=3.5;at<=Qc;at+=.75)Q(C+ct.nx*at,I+ct.nz*at)}}W&&n.push(W)}f+=Hx}}return n}function Qx(s){const t=document.createElement("canvas");t.width=192,t.height=48;const e=t.getContext("2d");e.fillStyle="#09090b",e.fillRect(0,0,192,48),e.fillStyle="#fbbf24",e.font="bold 30px system-ui, sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(`DPO ${s}`,96,25);const n=new No(t);return n.colorSpace=Ce,n.needsUpdate=!0,n}class ty{constructor(){E(this,"group",new Zt);E(this,"carEntries",new Map);E(this,"tramEntries",new Map);E(this,"geometries",[]);E(this,"materials",[]);E(this,"textures",[]);E(this,"wheelMat");E(this,"cabinGlassMat");E(this,"headlightMat");E(this,"tailDimMat");E(this,"dpoBlueMat");E(this,"darkMaskMat");E(this,"roofMat");E(this,"sedanBodyGeom");E(this,"sedanCabinGeom");E(this,"vanBodyGeom");E(this,"busBodyGeom");E(this,"wheelGeom");E(this,"lampGeom");E(this,"tramBodyGeom");E(this,"tramWindowGeom");E(this,"tramRoofGeom");E(this,"tramBellowsGeom");E(this,"tramBuseGeom");this.group.name="ai-traffic-visuals",this.wheelMat=new Ct({color:1120295,roughness:.85}),this.cabinGlassMat=new Ct({color:1976635,roughness:.2,metalness:.55}),this.headlightMat=new Ct({color:16708551,emissive:16639626,emissiveIntensity:1.2}),this.tailDimMat=new Ct({color:10033947,emissive:8330525,emissiveIntensity:.5}),this.dpoBlueMat=new Ct({color:39352,roughness:.38,metalness:.22}),this.darkMaskMat=new Ct({color:988970,roughness:.35,metalness:.35}),this.roofMat=new Ct({color:14870768,roughness:.55}),this.sedanBodyGeom=new St(Ge.sedan.width,Ge.sedan.height,Ge.sedan.length),this.sedanCabinGeom=new St(1.52,.58,2.15),this.vanBodyGeom=new St(Ge.van.width,Ge.van.height,Ge.van.length),this.busBodyGeom=new St(Ge.bus.width,Ge.bus.height,Ge.bus.length),this.wheelGeom=new En(.32,.32,.2,10),this.wheelGeom.rotateZ(Math.PI/2),this.lampGeom=new St(.24,.14,.06),this.tramBodyGeom=new St(2.44,2.5,10.7),this.tramWindowGeom=new St(2.47,1.05,10.5),this.tramRoofGeom=new St(2.3,.18,10.5),this.tramBellowsGeom=new St(2.12,2.4,1.8),this.tramBuseGeom=new ln(1.15,.24),this.materials.push(this.wheelMat,this.cabinGlassMat,this.headlightMat,this.tailDimMat,this.dpoBlueMat,this.darkMaskMat,this.roofMat),this.geometries.push(this.sedanBodyGeom,this.sedanCabinGeom,this.vanBodyGeom,this.busBodyGeom,this.wheelGeom,this.lampGeom,this.tramBodyGeom,this.tramWindowGeom,this.tramRoofGeom,this.tramBellowsGeom,this.tramBuseGeom)}createCarEntry(t){const e=new Zt,n=t.kind==="bus",i=t.kind==="van",o=n?165063:t.colorHex,r=new Ct({color:o,roughness:.42,metalness:.22}),a=new Ct({color:14427686,emissive:15680580,emissiveIntensity:.5});this.materials.push(r,a);const l=Ge[t.kind],c=l.length,d=c*.5,h=l.width;if(n){const v=new lt(this.busBodyGeom,r);v.position.set(0,1.58,0),v.castShadow=!0,e.add(v);const m=new lt(new St(h+.02,1,c-.3),this.cabinGlassMat);this.geometries.push(m.geometry),m.position.set(0,2.05,0),e.add(m)}else if(i){const v=new lt(this.vanBodyGeom,r);v.position.set(0,1.12,0),v.castShadow=!0,e.add(v);const m=new lt(new St(h-.16,.72,.12),this.cabinGlassMat);this.geometries.push(m.geometry),m.position.set(0,1.48,d+.01),e.add(m)}else{const v=new lt(this.sedanBodyGeom,r);v.position.set(0,.68,0),v.castShadow=!0,e.add(v);const m=new lt(this.sedanCabinGeom,this.cabinGlassMat);m.position.set(0,1.24,t.kind==="hatchback"?-.35:-.15),m.castShadow=!0,e.add(m)}const u=n?[-3.4,3.4]:[-d*.62,d*.62],p=h*.5-.11;for(const v of u)for(const m of[-p,p]){const f=new lt(this.wheelGeom,this.wheelMat);f.position.set(m,.32,v),e.add(f)}const g=n?.85:.65;for(const v of[-h*.34,h*.34]){const m=new lt(this.lampGeom,this.headlightMat);m.position.set(v,g,d+.02),e.add(m);const f=new lt(this.lampGeom,a);f.position.set(v,g,-d-.02),e.add(f)}return this.group.add(e),{group:e,brakeLightMat:a}}createTramEntry(t){const e=new Zt,n=new Zt,i=new Zt,o=new Zt,r=new Ct({color:15680580,emissive:14427686,emissiveIntensity:.7});this.materials.push(r);const a=Qx(t.lineNumber);this.textures.push(a);const l=new Vn({map:a,toneMapped:!1});this.materials.push(l);const c=(h,u)=>{const p=new lt(this.tramBodyGeom,this.dpoBlueMat);p.position.set(0,1.76,0),p.castShadow=!0,h.add(p);const g=new lt(this.tramWindowGeom,this.darkMaskMat);g.position.set(0,2.22,0),h.add(g);const v=new lt(this.tramRoofGeom,this.roofMat);v.position.set(0,3.08,0),h.add(v);const m=u?1:-1;for(const y of[-.78,.78]){const b=new lt(this.lampGeom,u?this.headlightMat:r);b.position.set(y,.96,m*5.38),h.add(b)}const f=new lt(this.tramBuseGeom,l);f.position.set(0,2.86,m*5.39),u||(f.rotation.y=Math.PI),h.add(f)};c(n,!0),c(i,!1);const d=new lt(this.tramBellowsGeom,this.darkMaskMat);return d.position.set(0,1.8,0),o.add(d),e.add(n,i,o),this.group.add(e),{root:e,frontSection:n,rearSection:i,jointSection:o,brakeMat:r}}sync(t,e){for(const n of t){let i=this.carEntries.get(n.id);i||(i=this.createCarEntry(n),this.carEntries.set(n.id,i)),i.group.position.set(n.x,0,n.z),i.group.rotation.y=n.heading,i.brakeLightMat.emissiveIntensity=n.braking?2.1:.45}for(const n of e){let i=this.tramEntries.get(n.id);i||(i=this.createTramEntry(n),this.tramEntries.set(n.id,i)),i.frontSection.position.set(n.pose.frontSection.x,0,n.pose.frontSection.z),i.frontSection.rotation.y=n.pose.frontSection.heading,i.rearSection.position.set(n.pose.rearSection.x,0,n.pose.rearSection.z),i.rearSection.rotation.y=n.pose.rearSection.heading,i.jointSection.position.set(n.pose.joint.x,0,n.pose.joint.z),i.jointSection.rotation.y=n.pose.joint.heading,i.brakeMat.emissiveIntensity=n.braking?2:.65}}dispose(){for(const t of this.geometries)t.dispose();for(const t of this.materials)t.dispose();for(const t of this.textures)t.dispose();this.carEntries.clear(),this.tramEntries.clear(),this.group.clear()}}const nd={type:"change"},rl={type:"start"},yh={type:"end"},fo=new ja,id=new Dn,ey=Math.cos(70*mu.DEG2RAD),be=new N,Ne=2*Math.PI,re={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Vr=1e-6;class ny extends Ff{constructor(t,e=null){super(t,e),this.state=re.NONE,this.target=new N,this.cursor=new N,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Di.ROTATE,MIDDLE:Di.DOLLY,RIGHT:Di.PAN},this.touches={ONE:Ri.ROTATE,TWO:Ri.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new N,this._lastQuaternion=new ai,this._lastTargetPosition=new N,this._quat=new ai().setFromUnitVectors(t.up,new N(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new nc,this._sphericalDelta=new nc,this._scale=1,this._panOffset=new N,this._rotateStart=new ft,this._rotateEnd=new ft,this._rotateDelta=new ft,this._panStart=new ft,this._panEnd=new ft,this._panDelta=new ft,this._dollyStart=new ft,this._dollyEnd=new ft,this._dollyDelta=new ft,this._dollyDirection=new N,this._mouse=new ft,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=sy.bind(this),this._onPointerDown=iy.bind(this),this._onPointerUp=oy.bind(this),this._onContextMenu=uy.bind(this),this._onMouseWheel=ly.bind(this),this._onKeyDown=cy.bind(this),this._onTouchStart=dy.bind(this),this._onTouchMove=hy.bind(this),this._onMouseDown=ry.bind(this),this._onMouseMove=ay.bind(this),this._interceptControlDown=fy.bind(this),this._interceptControlUp=py.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(nd),this.update(),this.state=re.NONE}update(t=null){const e=this.object.position;be.copy(e).sub(this.target),be.applyQuaternion(this._quat),this._spherical.setFromVector3(be),this.autoRotate&&this.state===re.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,i=this.maxAzimuthAngle;isFinite(n)&&isFinite(i)&&(n<-Math.PI?n+=Ne:n>Math.PI&&(n-=Ne),i<-Math.PI?i+=Ne:i>Math.PI&&(i-=Ne),n<=i?this._spherical.theta=Math.max(n,Math.min(i,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+i)/2?Math.max(n,this._spherical.theta):Math.min(i,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let o=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const r=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),o=r!=this._spherical.radius}if(be.setFromSpherical(this._spherical),be.applyQuaternion(this._quatInverse),e.copy(this.target).add(be),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let r=null;if(this.object.isPerspectiveCamera){const a=be.length();r=this._clampDistance(a*this._scale);const l=a-r;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),o=!!l}else if(this.object.isOrthographicCamera){const a=new N(this._mouse.x,this._mouse.y,0);a.unproject(this.object);const l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),o=l!==this.object.zoom;const c=new N(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),r=be.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;r!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(r).add(this.object.position):(fo.origin.copy(this.object.position),fo.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(fo.direction))<ey?this.object.lookAt(this.target):(id.setFromNormalAndCoplanarPoint(this.object.up,this.target),fo.intersectPlane(id,this.target))))}else if(this.object.isOrthographicCamera){const r=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),r!==this.object.zoom&&(this.object.updateProjectionMatrix(),o=!0)}return this._scale=1,this._performCursorZoom=!1,o||this._lastPosition.distanceToSquared(this.object.position)>Vr||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Vr||this._lastTargetPosition.distanceToSquared(this.target)>Vr?(this.dispatchEvent(nd),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Ne/60*this.autoRotateSpeed*t:Ne/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){be.setFromMatrixColumn(e,0),be.multiplyScalar(-t),this._panOffset.add(be)}_panUp(t,e){this.screenSpacePanning===!0?be.setFromMatrixColumn(e,1):(be.setFromMatrixColumn(e,0),be.crossVectors(this.object.up,be)),be.multiplyScalar(t),this._panOffset.add(be)}_pan(t,e){const n=this.domElement;if(this.object.isPerspectiveCamera){const i=this.object.position;be.copy(i).sub(this.target);let o=be.length();o*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*o/n.clientHeight,this.object.matrix),this._panUp(2*e*o/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const n=this.domElement.getBoundingClientRect(),i=t-n.left,o=e-n.top,r=n.width,a=n.height;this._mouse.x=i/r*2-1,this._mouse.y=-(o/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(Ne*this._rotateDelta.x/e.clientHeight),this._rotateUp(Ne*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Ne*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Ne*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Ne*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Ne*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),i=.5*(t.pageY+e.y);this._rotateStart.set(n,i)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),i=.5*(t.pageY+e.y);this._panStart.set(n,i)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,i=t.pageY-e.y,o=Math.sqrt(n*n+i*i);this._dollyStart.set(0,o)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const n=this._getSecondPointerPosition(t),i=.5*(t.pageX+n.x),o=.5*(t.pageY+n.y);this._rotateEnd.set(i,o)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(Ne*this._rotateDelta.x/e.clientHeight),this._rotateUp(Ne*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),i=.5*(t.pageY+e.y);this._panEnd.set(n,i)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,i=t.pageY-e.y,o=Math.sqrt(n*n+i*i);this._dollyEnd.set(0,o),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const r=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(r,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new ft,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}}function iy(s){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(s.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(s)&&(this._addPointer(s),s.pointerType==="touch"?this._onTouchStart(s):this._onMouseDown(s)))}function sy(s){this.enabled!==!1&&(s.pointerType==="touch"?this._onTouchMove(s):this._onMouseMove(s))}function oy(s){switch(this._removePointer(s),this._pointers.length){case 0:this.domElement.releasePointerCapture(s.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(yh),this.state=re.NONE;break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function ry(s){let t;switch(s.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Di.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(s),this.state=re.DOLLY;break;case Di.ROTATE:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=re.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=re.ROTATE}break;case Di.PAN:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=re.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=re.PAN}break;default:this.state=re.NONE}this.state!==re.NONE&&this.dispatchEvent(rl)}function ay(s){switch(this.state){case re.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(s);break;case re.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(s);break;case re.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(s);break}}function ly(s){this.enabled===!1||this.enableZoom===!1||this.state!==re.NONE||(s.preventDefault(),this.dispatchEvent(rl),this._handleMouseWheel(this._customWheelEvent(s)),this.dispatchEvent(yh))}function cy(s){this.enabled!==!1&&this._handleKeyDown(s)}function dy(s){switch(this._trackPointer(s),this._pointers.length){case 1:switch(this.touches.ONE){case Ri.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(s),this.state=re.TOUCH_ROTATE;break;case Ri.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(s),this.state=re.TOUCH_PAN;break;default:this.state=re.NONE}break;case 2:switch(this.touches.TWO){case Ri.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(s),this.state=re.TOUCH_DOLLY_PAN;break;case Ri.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(s),this.state=re.TOUCH_DOLLY_ROTATE;break;default:this.state=re.NONE}break;default:this.state=re.NONE}this.state!==re.NONE&&this.dispatchEvent(rl)}function hy(s){switch(this._trackPointer(s),this.state){case re.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(s),this.update();break;case re.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(s),this.update();break;case re.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(s),this.update();break;case re.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(s),this.update();break;default:this.state=re.NONE}}function uy(s){this.enabled!==!1&&s.preventDefault()}function fy(s){s.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function py(s){s.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}class my{constructor(t,e){E(this,"camera");E(this,"domElement");E(this,"orbit");E(this,"mode","free");E(this,"lastAnchor",new N);E(this,"initialized",!1);E(this,"cabYawOffset",0);E(this,"cabPitchOffset",0);E(this,"cabDragging",!1);E(this,"dragLastX",0);E(this,"dragLastY",0);E(this,"onPointerDown",t=>{this.mode!=="cab"||t.button!==0||(this.cabDragging=!0,this.dragLastX=t.clientX,this.dragLastY=t.clientY)});E(this,"onPointerMove",t=>{if(!this.cabDragging||this.mode!=="cab")return;const e=t.clientX-this.dragLastX,n=t.clientY-this.dragLastY;this.dragLastX=t.clientX,this.dragLastY=t.clientY,this.cabYawOffset=Math.max(-1.3,Math.min(1.3,this.cabYawOffset-e*.0045)),this.cabPitchOffset=Math.max(-.42,Math.min(.42,this.cabPitchOffset-n*.0038))});E(this,"onPointerUp",()=>{this.cabDragging=!1});E(this,"onDoubleClick",()=>{this.mode==="cab"&&(this.cabYawOffset=0,this.cabPitchOffset=0)});this.domElement=t,this.camera=new ze(62,e,.25,2500),this.orbit=new ny(this.camera,t),this.orbit.enableDamping=!0,this.orbit.dampingFactor=.08,this.orbit.maxPolarAngle=Math.PI*.485,this.orbit.minDistance=6,this.orbit.maxDistance=420,t.addEventListener("pointerdown",this.onPointerDown),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),t.addEventListener("dblclick",this.onDoubleClick)}getMode(){return this.mode}toggleMode(){if(this.mode=this.mode==="free"?"cab":"free",this.orbit.enabled=this.mode==="free",this.cabYawOffset=0,this.cabPitchOffset=0,this.cabDragging=!1,this.mode==="free"){const t=new N;this.camera.getWorldDirection(t),t.y=0,t.lengthSq()<1e-4&&t.set(0,0,1),t.normalize(),this.camera.position.set(this.lastAnchor.x-t.x*24+10,14,this.lastAnchor.z-t.z*24+10),this.orbit.target.copy(this.lastAnchor),this.orbit.update()}return this.mode}setAspect(t){this.camera.aspect=t,this.camera.updateProjectionMatrix()}update(t){const e=t.joint.x,n=1.8,i=t.joint.z;if(!this.initialized){this.initialized=!0,this.lastAnchor.set(e,n,i);const o=Math.sin(t.frontSection.heading),r=Math.cos(t.frontSection.heading);this.camera.position.set(e-o*22+12,13,i-r*22+12),this.orbit.target.copy(this.lastAnchor),this.orbit.update()}if(this.mode==="free"){const o=e-this.lastAnchor.x,r=i-this.lastAnchor.z;this.camera.position.x+=o,this.camera.position.z+=r,this.orbit.target.set(e,n,i),this.orbit.update()}else{const o=t.cabEye.heading+this.cabYawOffset,r=Math.cos(this.cabPitchOffset),a=Math.sin(o)*r,l=Math.sin(this.cabPitchOffset),c=Math.cos(o)*r;this.camera.position.set(t.cabEye.x,2.34,t.cabEye.z),this.camera.lookAt(t.cabEye.x+a*35,2.06+l*35,t.cabEye.z+c*35)}this.lastAnchor.set(e,n,i)}dispose(){this.domElement.removeEventListener("pointerdown",this.onPointerDown),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),this.domElement.removeEventListener("dblclick",this.onDoubleClick),this.orbit.dispose()}}const gy=1.435,sd=gy*.5,vy=.68,he={ballast:new Ct({color:6117199,roughness:.96,metalness:.04}),rail:new Ct({color:13358561,roughness:.34,metalness:.86}),sleeper:new Ct({color:8157296,roughness:.9,metalness:.05}),roadAsphalt:new Ct({color:3357253,roughness:.9,metalness:.04}),roadSidewalk:new Ct({color:8883606,roughness:.94,metalness:.02}),roadPedestrian:new Ct({color:7765125,roughness:.92,metalness:.03}),laneMarking:new Ct({color:14410990,roughness:.85,metalness:.02}),building:new Ct({vertexColors:!0,roughness:.82,metalness:.08,emissive:1973012,emissiveIntensity:0}),buildingEdge:new Hd({color:1976635,transparent:!0,opacity:.28}),platform:new Ct({color:10265519,roughness:.85,metalness:.05}),platformEdge:new Ct({color:16436245,roughness:.72,metalness:.05}),shelterAccent:new Ct({color:39352,roughness:.4,metalness:.35}),shelterGlass:new Ct({color:9684477,roughness:.15,metalness:.2,transparent:!0,opacity:.45,emissive:16708551,emissiveIntensity:0}),catenaryPole:new Ct({color:4674921,roughness:.52,metalness:.55}),catenaryWire:new Ct({color:1976635,roughness:.4,metalness:.7,side:sn}),streetLampBulb:new Ct({color:16708551,emissive:16638023,emissiveIntensity:.1,roughness:.25})};function xy(s){const t=Math.max(0,Math.min(1,s));he.streetLampBulb.emissiveIntensity=.1+t*3,he.shelterGlass.emissiveIntensity=t*.42,he.building.emissiveIntensity=t*.35}function Mn(s,t,e){const{points:n,halfWidth:i,bottomY:o,topY:r,offsetLateral:a=0,includeBottom:l=!1}=e;for(let c=0;c<n.length-1;c++){const[d,h]=n[c],[u,p]=n[c+1],g=u-d,v=p-h,m=Math.hypot(g,v);if(m<.05)continue;const f=-v/m,y=g/m,b=d+f*a,x=h+y*a,w=u+f*a,M=p+y*a,T=b-f*i,R=x-y*i,S=b+f*i,_=x+y*i,C=w-f*i,I=M-y*i,D=w+f*i,z=M+y*i,V=(G,W,O,j,K,Q,ct,Lt,X,st,dt,at)=>{s.push(G,W,O,j,K,Q,ct,Lt,X),t.push(st,dt,at,st,dt,at,st,dt,at)};V(T,r,R,D,r,z,C,r,I,0,1,0),V(T,r,R,S,r,_,D,r,z,0,1,0),l&&(V(T,o,R,C,o,I,D,o,z,0,-1,0),V(T,o,R,D,o,z,S,o,_,0,-1,0)),V(T,o,R,C,r,I,C,o,I,-f,0,-y),V(T,o,R,T,r,R,C,r,I,-f,0,-y),V(S,o,_,D,o,z,D,r,z,f,0,y),V(S,o,_,D,r,z,S,r,_,f,0,y)}}function Hr(s,t,e,n,i,o,r=10){for(let a=0;a<r;a++){const l=a/r*Math.PI*2,c=(a+1)/r*Math.PI*2,d=e+Math.cos(l)*i,h=n+Math.sin(l)*i,u=e+Math.cos(c)*i,p=n+Math.sin(c)*i;s.push(e,o,n,u,o,p,d,o,h),t.push(0,1,0,0,1,0,0,1,0)}}function Fo(s,t){if(s.length===0)return null;const e=new Pe;return e.setAttribute("position",new ce(s,3)),e.setAttribute("normal",new ce(t,3)),e.computeBoundingSphere(),e}function yy(s,t){if(s.length===0)return;const e=[],n=[],i=[],o=[],r=[];for(const c of s){Mn(e,n,{points:c.points,halfWidth:1.3,bottomY:0,topY:.08}),Mn(i,o,{points:c.points,halfWidth:.045,bottomY:.08,topY:.22,offsetLateral:-sd}),Mn(i,o,{points:c.points,halfWidth:.045,bottomY:.08,topY:.22,offsetLateral:sd});for(let d=0;d<c.points.length-1;d++){const[h,u]=c.points[d],[p,g]=c.points[d+1],v=p-h,m=g-u,f=Math.hypot(v,m);if(f<.2)continue;const y=Math.atan2(v,m),b=Math.max(1,Math.floor(f/vy));for(let x=0;x<b;x++){const w=(x+.5)/b;r.push({x:h+v*w,z:u+m*w,angle:y})}}}const a=Fo(e,n);if(a){const c=new lt(a,he.ballast);c.receiveShadow=!0,c.name="chunk-ballast",t.add(c)}const l=Fo(i,o);if(l){const c=new lt(l,he.rail);c.castShadow=!0,c.receiveShadow=!0,c.name="chunk-rails",t.add(c)}if(r.length>0){const c=new St(2.15,.09,.22),d=new Un(c,he.sleeper,r.length);d.receiveShadow=!0,d.name="chunk-sleepers";const h=new fe;for(let u=0;u<r.length;u++){const p=r[u];h.position.set(p.x,.085,p.z),h.rotation.set(0,p.angle,0),h.updateMatrix(),d.setMatrixAt(u,h.matrix)}d.instanceMatrix.needsUpdate=!0,t.add(d)}}function by(s,t,e,n){if(s.length===0)return;const i=[],o=[];for(const m of s)Mn(i,o,{points:m.points,halfWidth:.025,bottomY:4.3,topY:4.35,includeBottom:!0}),Mn(i,o,{points:m.points,halfWidth:.018,bottomY:4.92,topY:4.96,includeBottom:!0});const r=Fo(i,o);if(r){const m=new lt(r,he.catenaryWire);m.name="chunk-catenary-wires",n.add(m)}const a=Jx(s,t,e);if(a.length===0)return;const l=new En(.085,.11,5.7,8),c=new Un(l,he.catenaryPole,a.length);c.castShadow=!0,c.name="chunk-catenary-poles";const d=new St(1,.06,.06),h=new Un(d,he.catenaryPole,a.length);h.name="chunk-catenary-arms";const u=new St(1,.04,.04),p=new Un(u,he.catenaryPole,a.length);p.name="chunk-catenary-struts";const g=new fe,v=new cn;for(let m=0;m<a.length;m++){const f=a[m],y=Math.cos(f.angle),b=-Math.sin(f.angle);g.position.set(f.x,2.65,f.z),g.rotation.set(0,f.angle,0),g.scale.set(1,1,1),g.updateMatrix(),c.setMatrixAt(m,g.matrix),g.position.set(f.x+y*(f.armLength*.5),4.55,f.z+b*(f.armLength*.5)),g.rotation.set(0,f.angle,0),g.scale.set(f.armLength,1,1),g.updateMatrix(),h.setMatrixAt(m,g.matrix);const x=Math.max(.5,f.armLength-.2),w=-.7,M=Math.hypot(x,w),T=Math.atan2(w,x);g.position.set(f.x+y*(x*.5),5.25+w*.5,f.z+b*(x*.5)),v.set(0,f.angle,T,"YXZ"),g.quaternion.setFromEuler(v),g.scale.set(M,1,1),g.updateMatrix(),p.setMatrixAt(m,g.matrix)}c.instanceMatrix.needsUpdate=!0,h.instanceMatrix.needsUpdate=!0,p.instanceMatrix.needsUpdate=!0,n.add(c,h,p)}function _y(s,t,e){let r=0;for(let a=0;a<e.length-1;a++){const[l,c]=e[a],[d,h]=e[a+1],u=Math.hypot(d-l,h-c);if(u<.2)continue;let p=0;for(;p<u;){const g=(r+p)%9;if(g<4){const v=Math.min(u,p+(4-g));if(v-p>=.4){const m=p/u,f=v/u;Mn(s,t,{points:[[l+(d-l)*m,c+(h-c)*m],[l+(d-l)*f,c+(h-c)*f]],halfWidth:.08,bottomY:.045,topY:.052})}p=v+5}else p+=9-g}r+=u}}function Sy(s,t){if(s.length===0)return;const e=[],n=[],i=[],o=[],r=[],a=[],l=[],c=[];for(const h of s){const u=$o(h.highway);if(h.highway==="pedestrian"){Mn(r,a,{points:h.points,halfWidth:u,bottomY:-.02,topY:.032});for(const[p,g]of h.points)Hr(r,a,p,g,u,.032,8)}else{Mn(i,o,{points:h.points,halfWidth:u+1.3,bottomY:-.02,topY:.022}),Mn(e,n,{points:h.points,halfWidth:u,bottomY:-.02,topY:.045});for(const[p,g]of h.points)Hr(i,o,p,g,u+1.3,.022,8),Hr(e,n,p,g,u,.045,10);(h.highway==="primary"||h.highway==="secondary")&&_y(l,c,h.points)}}const d=(h,u,p,g)=>{const v=Fo(h,u);if(v){const m=new lt(v,p);m.receiveShadow=!0,m.name=g,t.add(m)}};d(i,o,he.roadSidewalk,"chunk-sidewalks"),d(r,a,he.roadPedestrian,"chunk-pedestrian"),d(e,n,he.roadAsphalt,"chunk-roads"),d(l,c,he.laneMarking,"chunk-road-markings")}function My(s){const t=s.buildingType,e=s.heightMeters;if(e<6)return new Wt().setHSL(.08,.1,.44+s.id%3*.03);if(t==="industrial"||t==="warehouse"||t==="manufacture")return new Wt().setHSL(.05,.16,.34+s.id%4*.03);if(t==="commercial"||t==="retail"||t==="office"||t==="mall"||e>22)return new Wt().setHSL(.57,.22,.56+s.id%3*.04);if(e>18)return new Wt().setHSL(.08,.14,.62+s.id%4*.03);const n=[14075826,13285538,12102555,13940376,11056061];return new Wt(n[s.id%n.length])}function wy(s){let t=0;for(let e=0;e<s.length;e++){const[n,i]=s[e],[o,r]=s[(e+1)%s.length];t+=n*r-o*i}return t*.5}function Ey(s,t){if(s.length===0)return;const e=[],n=[],i=[],o=[];for(const l of s){if(l.points.length<3)continue;const c=l.points.length>3&&Math.hypot(l.points[0][0]-l.points[l.points.length-1][0],l.points[0][1]-l.points[l.points.length-1][1])<.05?l.points.slice(0,-1):l.points;if(c.length<3||Math.abs(wy(c))<4)continue;const d=new Kd;d.moveTo(c[0][0],-c[0][1]);for(let b=1;b<c.length;b++)d.lineTo(c[b][0],-c[b][1]);d.closePath();const h=Math.max(3,l.heightMeters),u=h+.6,p=new Qa(d,{depth:u,bevelEnabled:!1,steps:1});p.rotateX(-Math.PI/2),p.translate(0,-.6,0);const g=new df(p,24),v=g.getAttribute("position");if(v)for(let b=0;b<v.count;b++)o.push(v.getX(b),v.getY(b),v.getZ(b));g.dispose();const m=p.index?p.toNonIndexed():p,f=m.getAttribute("position"),y=m.getAttribute("normal");if(f&&y){const b=My(l),x=b.clone().multiplyScalar(.68);for(let w=0;w<f.count;w++){const M=f.getY(w),T=y.getX(w),R=y.getY(w),S=y.getZ(w);if(e.push(f.getX(w),M,f.getZ(w)),n.push(T,R,S),R>.7)i.push(x.r,x.g,x.b);else{const C=.84+.2*Math.max(0,Math.min(1,M/h)),I=.96+.05*(T*.6+S*.8),D=C*I;i.push(Math.min(1,b.r*D),Math.min(1,b.g*D),Math.min(1,b.b*D))}}}p.dispose(),m!==p&&m.dispose()}if(e.length===0)return;const r=new Pe;r.setAttribute("position",new ce(e,3)),r.setAttribute("normal",new ce(n,3)),r.setAttribute("color",new ce(i,3)),r.computeBoundingSphere();const a=new lt(r,he.building);if(a.castShadow=!0,a.receiveShadow=!0,a.name="chunk-buildings",t.add(a),o.length>0){const l=new Pe;l.setAttribute("position",new ce(o,3)),l.computeBoundingSphere();const c=new Gd(l,he.buildingEdge);c.name="chunk-building-edges",t.add(c)}}function Ty(s,t,e){const n=xh(s,t);for(const i of n){const o=new Zt;o.name=`stop-${i.stopId}`,o.position.set(i.x,0,i.z),o.rotation.y=i.angle;const r=new lt(new St(i.width,.43,i.length),he.platform);r.position.set(0,.065,0),r.receiveShadow=!0,o.add(r);const a=new lt(new St(.14,.02,i.length-.2),he.platformEdge);a.position.set(-i.width*.5+.16,.285,0),o.add(a);const l=new lt(new St(1.25,.1,4.2),he.shelterAccent);l.position.set(.18,2.55,0),l.castShadow=!0,o.add(l);const c=new lt(new St(.07,2.25,4),he.shelterGlass);c.position.set(.72,1.4,0),o.add(c);for(const p of[-1.9,1.9]){const g=new lt(new St(.08,2.5,.08),he.catenaryPole);g.position.set(.72,1.35,p),o.add(g)}const d=Math.min(8.5,i.length*.42),h=new lt(new St(.14,2.8,.14),he.shelterAccent);h.position.set(.45,1.4,d),o.add(h);const u=new lt(new St(.12,.55,.48),he.platformEdge);u.position.set(.45,2.45,d),o.add(u),e.add(o)}}function Ay(s,t,e,n){const i=[],o=new Set(["primary","secondary","tertiary"]);for(const p of s){if(!o.has(p.highway)||p.points.length<2)continue;const g=$o(p.highway)+.85;let v=22;for(let m=0;m<p.points.length-1;m++){const[f,y]=p.points[m],[b,x]=p.points[m+1],w=b-f,M=x-y,T=Math.hypot(w,M);if(T<1)continue;const R=w/T,S=M/T,_=-S,C=R;let I=0;for(;I<T;){const D=46-v;if(I+D<=T){I+=D,v=0;const z=i.length%2===0?1:-1,V=f+R*I+_*g*z,G=y+S*I+C*g*z;!i.some(W=>Math.hypot(W.x-V,W.z-G)<28)&&Ts(V,G,t)>=2.2&&qx(V,G,e)>=.35&&i.push({x:V,z:G,angle:Math.atan2(-_*z,-C*z)})}else{v+=T-I;break}}}}if(n.userData.lampPositions=i.map(p=>({x:p.x,z:p.z})),i.length===0)return;const r=new En(.055,.085,6.2,6),a=new St(.07,.07,1.35),l=new St(.24,.1,.45),c=new Un(r,he.catenaryPole,i.length),d=new Un(a,he.catenaryPole,i.length),h=new Un(l,he.streetLampBulb,i.length);c.name="chunk-streetlamp-masts",d.name="chunk-streetlamp-arms",h.name="chunk-streetlamp-bulbs";const u=new fe;i.forEach((p,g)=>{u.position.set(p.x,3,p.z),u.rotation.set(0,p.angle,0),u.scale.set(1,1,1),u.updateMatrix(),c.setMatrixAt(g,u.matrix);const v=Math.sin(p.angle),m=Math.cos(p.angle);u.position.set(p.x+v*.55,6.08,p.z+m*.55),u.updateMatrix(),d.setMatrixAt(g,u.matrix),u.position.set(p.x+v*1.1,5.98,p.z+m*1.1),u.updateMatrix(),h.setMatrixAt(g,u.matrix)}),c.instanceMatrix.needsUpdate=!0,d.instanceMatrix.needsUpdate=!0,h.instanceMatrix.needsUpdate=!0,n.add(c,d,h)}function Cy(s,t,e=t.tracks,n=t.roads){const i=new Zt;return i.name=`chunk-${s}`,Sy(t.roads,i),yy(t.tracks,i),by(t.tracks,e,n,i),Ay(t.roads,e,n,i),Ty(t.stops,e,i),Ey(t.buildings,i),i}function od(s){s.traverse(t=>{(t instanceof lt||t instanceof Un||t instanceof Gd)&&t.geometry.dispose()})}const Ry=.28;class Py{constructor(t=48){E(this,"group",new Zt);E(this,"headGeo",new zo(.115,10,8));E(this,"hairGeo",new zo(.122,10,6,0,Math.PI*2,0,Math.PI*.56));E(this,"torsoGeo",new St(.32,.52,.2));E(this,"limbGeo",new St(.095,.44,.1));E(this,"armGeo",new St(.085,.42,.09));E(this,"shadowGeo",new Ss(.24,12));E(this,"pool",[]);this.group.name="pedestrians-layer",this.shadowGeo.rotateX(-Math.PI*.5);for(let e=0;e<t;e++){const n=this.createRig();n.root.visible=!1,this.pool.push(n),this.group.add(n.root)}}createRig(){const t=new Zt,e=new Zt;t.add(e);const n=new Ct({color:2450411,roughness:.78,metalness:.05,transparent:!0,opacity:1}),i=new Ct({color:1976635,roughness:.85,metalness:.02,transparent:!0,opacity:1}),o=new Ct({color:15845286,roughness:.75,metalness:.02,transparent:!0,opacity:1}),r=new Ct({color:3877410,roughness:.85,transparent:!0,opacity:1}),a=new Vn({color:988970,transparent:!0,opacity:.26,depthWrite:!1}),l=new lt(this.shadowGeo,a);l.position.y=.012,t.add(l);const c=new Zt;c.position.set(-.085,.72,0);const d=new lt(this.limbGeo,i);d.position.y=-.22,d.castShadow=!0,c.add(d),e.add(c);const h=new Zt;h.position.set(.085,.72,0);const u=new lt(this.limbGeo,i);u.position.y=-.22,u.castShadow=!0,h.add(u),e.add(h);const p=new lt(this.torsoGeo,n);p.position.y=.98,p.castShadow=!0,e.add(p);const g=new Zt;g.position.set(-.215,1.2,0);const v=new lt(this.armGeo,n);v.position.y=-.2,v.castShadow=!0,g.add(v),e.add(g);const m=new Zt;m.position.set(.215,1.2,0);const f=new lt(this.armGeo,n);f.position.y=-.2,f.castShadow=!0,m.add(f),e.add(m);const y=new lt(this.headGeo,o);y.position.y=1.38,y.castShadow=!0,e.add(y);const b=new lt(this.hairGeo,r);return b.position.y=1.39,e.add(b),{root:t,bodyGroup:e,torsoMat:n,pantsMat:i,skinMat:o,hairMat:r,shadowMat:a,leftArmPivot:g,rightArmPivot:m,leftLegPivot:c,rightLegPivot:h}}acquireRig(t){for(;t>=this.pool.length;){const e=this.createRig();e.root.visible=!1,this.pool.push(e),this.group.add(e.root)}return this.pool[t]}sync(t,e){for(let n=0;n<t.length;n++){const i=t[n],o=this.acquireRig(n);o.root.visible=!0,o.root.position.set(i.x,Ry,i.z),o.root.rotation.y=i.yaw,o.root.scale.setScalar(i.heightScale),o.torsoMat.color.setHex(i.coatColor),o.pantsMat.color.setHex(i.pantsColor);const r=Math.max(0,Math.min(1,i.opacity));if(o.torsoMat.opacity=r,o.pantsMat.opacity=r,o.skinMat.opacity=r,o.hairMat.opacity=r,o.shadowMat.opacity=.26*r,i.state==="walking_to_door"&&i.delayRemainingSec<=0||i.state==="alighting"||i.state==="leaving"){const l=Math.sin(i.walkPhase)*.58;o.leftLegPivot.rotation.x=l,o.rightLegPivot.rotation.x=-l,o.leftArmPivot.rotation.x=-l*.72,o.rightArmPivot.rotation.x=l*.72,o.bodyGroup.position.y=Math.abs(Math.cos(i.walkPhase))*.032}else{const l=Math.sin(e*1.4+i.walkPhase)*.035;o.leftLegPivot.rotation.x=0,o.rightLegPivot.rotation.x=0,o.leftArmPivot.rotation.x=l,o.rightArmPivot.rotation.x=-l,o.bodyGroup.position.y=Math.sin(e*1.8+i.walkPhase)*.008}}for(let n=t.length;n<this.pool.length;n++)this.pool[n].root.visible=!1}dispose(){this.headGeo.dispose(),this.hairGeo.dispose(),this.torsoGeo.dispose(),this.limbGeo.dispose(),this.armGeo.dispose(),this.shadowGeo.dispose();for(const t of this.pool)t.torsoMat.dispose(),t.pantsMat.dispose(),t.skinMat.dispose(),t.hairMat.dispose(),t.shadowMat.dispose();this.group.clear()}}const rd="tsw-hud-styles",Oa=44,Ao=2*Math.PI*Oa,ad=Ao*.75,Ly=80,ld=[...ch].sort((s,t)=>t.index-s.index);function Iy(){if(typeof document>"u"||document.getElementById(rd))return;const s=document.createElement("style");s.id=rd,s.textContent=`
    .tsw-hud-root {
      position: fixed;
      inset: 0;
      z-index: 100;
      pointer-events: none;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #e2e8f0;
      user-select: none;
      box-sizing: border-box;
    }
    .tsw-glass {
      background: rgba(10, 18, 28, 0.74);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(94, 234, 212, 0.2);
      border-radius: 12px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.44);
      box-sizing: border-box;
    }

    /* 1. Top center BUSE strip + context bar */
    .tsw-top-wrap {
      position: fixed;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      max-width: calc(100vw - 450px);
      transform-origin: top center;
    }
    .tsw-buse-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 16px;
      border-top: 3px solid #2dd4bf;
      white-space: nowrap;
      max-width: 100%;
      overflow: hidden;
      box-sizing: border-box;
      font-size: clamp(11px, 0.88vw, 13px);
      font-variant-numeric: tabular-nums;
    }
    .tsw-buse-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tsw-buse-sep {
      width: 1px;
      height: 16px;
      background: rgba(148, 163, 184, 0.25);
      flex-shrink: 0;
    }
    .tsw-line-title {
      font-weight: 800;
      letter-spacing: 0.03em;
      color: #f8fafc;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    [data-role="next-stop"] {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tsw-switch-pill {
      pointer-events: auto;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 7px;
      border: 1px solid rgba(45, 212, 191, 0.35);
      background: rgba(15, 32, 46, 0.72);
      color: #e2e8f0;
      font-size: inherit;
      font-weight: 700;
      font-family: inherit;
      transition: background 120ms ease, border-color 120ms ease;
    }
    .tsw-switch-pill:hover {
      background: rgba(45, 212, 191, 0.18);
      border-color: rgba(45, 212, 191, 0.65);
    }

    .tsw-context-strip {
      display: none;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      justify-content: center;
      padding: 6px 13px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
      max-width: 100%;
    }
    .tsw-ctx-stop {
      display: none;
      align-items: center;
      gap: 8px;
      color: #e2e8f0;
    }
    .tsw-ctx-bar {
      width: 96px;
      height: 5px;
      border-radius: 99px;
      background: rgba(148, 163, 184, 0.25);
      overflow: hidden;
    }
    .tsw-ctx-fill {
      height: 100%;
      width: 0%;
      background: #2dd4bf;
      transition: width 80ms linear;
    }
    .tsw-ctx-pill {
      display: none;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 11.5px;
      font-weight: 700;
    }

    /* 2. Bottom-left driver desk */
    .tsw-driver-card {
      position: fixed;
      left: 16px;
      bottom: 16px;
      padding: 12px 14px 10px;
      display: flex;
      gap: 14px;
      align-items: stretch;
      transform-origin: bottom left;
    }
    .tsw-lever-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding-right: 12px;
      border-right: 1px solid rgba(148, 163, 184, 0.16);
      min-width: 102px;
    }
    .tsw-lever-body {
      display: flex;
      align-items: stretch;
      gap: 8px;
    }
    .tsw-lever-rail {
      position: relative;
      width: 8px;
      border-radius: 99px;
      background: rgba(148, 163, 184, 0.18);
      border: 1px solid rgba(148, 163, 184, 0.2);
      margin: 4px 0;
    }
    .tsw-lever-thumb {
      position: absolute;
      left: 50%;
      width: 14px;
      height: 9px;
      border-radius: 4px;
      transform: translate(-50%, -50%);
      background: #f8fafc;
      box-shadow: 0 0 8px rgba(45, 212, 191, 0.6);
      transition: top 70ms ease-out, background 120ms ease;
    }
    .tsw-notch-list {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2px;
      font-size: 10.5px;
      font-variant-numeric: tabular-nums;
      line-height: 1.25;
    }
    .tsw-notch-row {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 1px 5px;
      border-radius: 4px;
      color: #64748b;
      font-weight: 500;
      white-space: nowrap;
    }
    .tsw-lever-caption {
      font-size: 11px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #cbd5e1;
      text-align: center;
    }

    .tsw-speedo-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      min-width: 162px;
    }
    .tsw-speedo-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .tsw-speedo-box {
      position: relative;
      width: 112px;
      height: 98px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .tsw-speedo-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .tsw-speed-val {
      font-size: 32px;
      font-weight: 800;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      color: #f8fafc;
      margin-top: 6px;
    }
    .tsw-speed-unit {
      font-size: 10.5px;
      font-weight: 600;
      color: #94a3b8;
      margin-top: 2px;
    }
    .tsw-limit-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .tsw-limit-sign {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      background: #f8fafc;
      color: #0f172a;
      border: 3.5px solid #ef4444;
      box-sizing: border-box;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    }
    .tsw-limit-tag {
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
      white-space: nowrap;
    }
    .tsw-next-limit {
      display: none;
      padding: 1px 6px;
      border-radius: 5px;
      background: rgba(245, 158, 11, 0.2);
      border: 1px solid rgba(251, 191, 36, 0.55);
      color: #fde68a;
      font-size: 10px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
    }
    .tsw-doors-btn {
      pointer-events: auto;
      cursor: pointer;
      width: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 5px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      font-family: inherit;
      border: 1px solid rgba(148, 163, 184, 0.35);
      background: rgba(148, 163, 184, 0.16);
      color: #cbd5e1;
      transition: filter 120ms ease;
    }
    .tsw-doors-btn:hover {
      filter: brightness(1.15);
    }
    .tsw-tram-footer {
      font-size: 9.5px;
      letter-spacing: 0.05em;
      color: #64748b;
      font-weight: 600;
      text-align: center;
      white-space: nowrap;
    }

    /* 3. Top-right signal & shift telemetry card */
    .tsw-telemetry-card {
      position: fixed;
      top: 14px;
      right: 16px;
      width: 204px;
      padding: 11px 13px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      transform-origin: top right;
    }
    .tsw-sig-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .tsw-sig-title {
      font-size: 12.5px;
      font-weight: 700;
      color: #e2e8f0;
      line-height: 1.2;
    }
    .tsw-sig-sub {
      font-size: 10.5px;
      color: #94a3b8;
      margin-top: 2px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 132px;
    }
    .tsw-tel-divider {
      height: 1px;
      background: rgba(148, 163, 184, 0.16);
    }
    .tsw-stat-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }
    .tsw-stat-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .tsw-stat-lbl {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #94a3b8;
      font-weight: 600;
    }
    .tsw-stat-val {
      font-weight: 800;
      color: #f8fafc;
    }

    /* 4. Bottom-center utility pills & collapsible controls */
    .tsw-utility-wrap {
      position: fixed;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      z-index: 115;
      transform-origin: bottom center;
    }
    .tsw-help-popover {
      display: none;
      flex-direction: column;
      gap: 8px;
      padding: 11px 14px;
      max-width: min(560px, calc(100vw - 380px));
      max-height: calc(100vh - 180px);
      overflow-y: auto;
      font-size: 11.5px;
    }
    .tsw-shortcuts-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 12px;
      color: #cbd5e1;
      justify-content: center;
    }
    .tsw-shortcuts-grid b {
      color: #5eead4;
      font-weight: 700;
    }
    .tsw-actions-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
      align-items: center;
    }
    .tsw-pill-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .tsw-btn {
      pointer-events: auto;
      cursor: pointer;
      padding: 5px 10px;
      border-radius: 8px;
      border: 1px solid rgba(148, 163, 184, 0.28);
      background: rgba(15, 23, 42, 0.78);
      color: #e2e8f0;
      font-size: 11.5px;
      font-weight: 600;
      font-family: inherit;
      backdrop-filter: blur(8px);
      transition: background 120ms ease, border-color 120ms ease;
    }
    .tsw-btn:hover {
      background: rgba(30, 41, 59, 0.92);
      border-color: rgba(45, 212, 191, 0.55);
    }
    .tsw-select {
      pointer-events: auto;
      padding: 4px 7px;
      border-radius: 6px;
      background: #0f172a;
      color: #f8fafc;
      border: 1px solid rgba(45, 212, 191, 0.4);
      font-size: 11.5px;
      font-family: inherit;
      max-width: 185px;
    }
    .tsw-muted-meta {
      font-size: 10.5px;
      color: #64748b;
      text-align: center;
    }

    .tsw-touch-toggle.is-active {
      background: rgba(13, 148, 136, 0.42);
      border-color: rgba(45, 212, 191, 0.85);
      color: #ffffff;
    }
    .tsw-touch-pad {
      position: fixed;
      z-index: 108;
      display: none;
      flex-direction: column;
      gap: 7px;
      padding: 10px;
      pointer-events: auto;
      touch-action: manipulation;
      user-select: none;
      -webkit-user-select: none;
    }
    .tsw-touch-drive-pad {
      left: 16px;
      bottom: 242px;
      min-width: 158px;
    }
    .tsw-touch-action-pad {
      right: 16px;
      bottom: 242px;
    }
    .tsw-touch-drive-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(44px, 1fr));
      gap: 6px;
    }
    .tsw-touch-action-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(84px, 1fr));
      gap: 7px;
    }
    .tsw-touch-btn {
      pointer-events: auto;
      touch-action: manipulation;
      user-select: none;
      -webkit-user-select: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-height: 48px;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px solid rgba(148, 163, 184, 0.35);
      background: rgba(15, 28, 42, 0.82);
      color: #f8fafc;
      font-family: inherit;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      transition: transform 80ms ease, background 120ms ease, border-color 120ms ease;
    }
    .tsw-touch-btn:active {
      transform: scale(0.96);
    }
    .tsw-touch-btn small {
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
    }
    .tsw-touch-stop {
      grid-column: span 3;
      min-height: 40px;
      background: linear-gradient(180deg, rgba(220, 38, 38, 0.86), rgba(153, 27, 27, 0.92));
      border-color: rgba(252, 165, 165, 0.65);
      color: #ffffff;
      letter-spacing: 0.04em;
    }
    .tsw-touch-stop.is-engaged {
      background: linear-gradient(180deg, #ef4444, #b91c1c);
      box-shadow: 0 0 16px rgba(239, 68, 68, 0.65);
    }
    .tsw-touch-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 10.5px;
      font-weight: 700;
      color: #94a3b8;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    @media (max-width: 1400px) {
      .tsw-top-wrap {
        max-width: calc(100vw - 410px);
      }
      .tsw-buse-bar {
        gap: 8px;
        padding: 7px 12px;
      }
    }
    @media (max-height: 800px) {
      .tsw-top-wrap {
        transform: translateX(-50%) scale(0.88);
      }
      .tsw-driver-card {
        transform: scale(0.86);
      }
      .tsw-telemetry-card {
        transform: scale(0.88);
      }
      .tsw-utility-wrap {
        transform: translateX(-50%) scale(0.88);
      }
    }
  `,document.head.appendChild(s)}class Dy{constructor(t,e){E(this,"root");E(this,"lineLabelEl");E(this,"nextStopEl");E(this,"deviationBadgeEl");E(this,"switchTopBtn");E(this,"contextStripEl");E(this,"ctxStopEl");E(this,"stopCycleMsgEl");E(this,"boardingBarWrapEl");E(this,"boardingBarFillEl");E(this,"ctxUpcomingEl");E(this,"ctxViolationEl");E(this,"ctxNavEl");E(this,"ctxHintEl");E(this,"leverThumbEl");E(this,"notchRowEls",new Map);E(this,"leverCaptionEl");E(this,"speedArcEl");E(this,"speedEl");E(this,"speedLimitEl");E(this,"speedLimitTagEl");E(this,"upcomingLimitEl");E(this,"doorsBtn");E(this,"cockyTlEl");E(this,"cockyTcEl");E(this,"cockyTrEl");E(this,"cockyBcEl");E(this,"signalTextEl");E(this,"signalSubEl");E(this,"comfortEl");E(this,"scoreEl");E(this,"passengersEl");E(this,"helpPopoverEl");E(this,"helpToggleBtn");E(this,"shortcutsEl");E(this,"modeFreeBtn");E(this,"modeNavBtn");E(this,"navPanelEl");E(this,"destSelectEl");E(this,"bellBtn");E(this,"switchBtn");E(this,"doorsHelpBtn");E(this,"camBtn");E(this,"mapBtn");E(this,"timeBtn");E(this,"lightsBtn");E(this,"metaStatusEl");E(this,"menuBtn");E(this,"touchToggleBtn");E(this,"touchDrivePadEl");E(this,"touchActionPadEl");E(this,"touchNotchEl");E(this,"touchStepUpBtn");E(this,"touchNeutralBtn");E(this,"touchStepDownBtn");E(this,"touchStopBtn");E(this,"touchDoorsBtn");E(this,"touchSwitchBtn");E(this,"touchBellBtn");E(this,"touchCamBtn");E(this,"keyBindings",{...ph});E(this,"helpOpen",!1);E(this,"touchMode",!1);Iy(),this.root=document.createElement("div"),this.root.className="tsw-hud-root";const n=ld.map(a=>{const l=a.index===0?"0":a.code,c=a.index===0?"(Výběh)":`(${a.percent>0?`+${a.percent}`:a.percent} %)`;return`<div class="tsw-notch-row" data-notch="${a.index}"><span>${l}</span><span style="opacity:0.78;font-size:9.5px;">${c}</span></div>`}).join("");this.root.innerHTML=`
      <!-- 1. TOP CENTER BUSE STRIP + CONTEXT -->
      <div class="tsw-top-wrap">
        <div class="tsw-glass tsw-buse-bar" data-role="buse-bar">
          <span class="tsw-buse-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="4" y="4" width="16" height="14" rx="3"/>
              <path d="M4 11h16M9 4V2m6 2V2M8 18l-2 3m10-3l2 3"/>
              <circle cx="8.5" cy="14.5" r="1" fill="#2dd4bf"/>
              <circle cx="15.5" cy="14.5" r="1" fill="#2dd4bf"/>
            </svg>
            <span class="tsw-line-title" data-role="line-label">LINKA 2 → CENTRUM</span>
          </span>
          <span class="tsw-buse-sep"></span>
          <span class="tsw-buse-item" style="color:#cbd5e1;">
            Příští: <strong data-role="next-stop" style="color:#f8fafc;">—</strong>
          </span>
          <span class="tsw-buse-sep"></span>
          <span class="tsw-buse-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
            </svg>
            <span style="color:#94a3b8;font-weight:600;">JŘ</span>
            <span data-role="deviation" style="font-weight:800;color:#4ade80;">0:00</span>
          </span>
          <span class="tsw-buse-sep"></span>
          <button type="button" class="tsw-switch-pill" data-role="switch-top-btn" title="Přehodit výhybku">
            Výhybka —
          </button>
          <span class="tsw-buse-sep"></span>
          <button type="button" class="tsw-switch-pill tsw-touch-toggle" data-role="touch-toggle-btn" title="Zapnout/vypnout dotykové ovládání">
            Dotyk
          </button>
        </div>

        <div class="tsw-glass tsw-context-strip" data-role="context-strip">
          <div class="tsw-ctx-stop" data-role="ctx-stop">
            <span data-role="stop-cycle-msg"></span>
            <div class="tsw-ctx-bar" data-role="boarding-wrap" style="display:none;">
              <div class="tsw-ctx-fill" data-role="boarding-fill"></div>
            </div>
          </div>
          <span class="tsw-ctx-pill" data-role="ctx-upcoming" style="background:rgba(245,158,11,0.2);border:1px solid rgba(251,191,36,0.55);color:#fde68a;"></span>
          <span class="tsw-ctx-pill" data-role="ctx-violation" style="background:rgba(153,27,27,0.55);border:1px solid rgba(248,113,113,0.7);color:#fecaca;"></span>
          <span class="tsw-ctx-pill" data-role="ctx-nav" style="background:rgba(13,148,136,0.22);border:1px solid rgba(45,212,191,0.45);color:#99f6e4;"></span>
          <span class="tsw-ctx-pill" data-role="ctx-hint" style="background:rgba(30,41,59,0.75);border:1px solid rgba(148,163,184,0.35);color:#e2e8f0;"></span>
        </div>
      </div>

      <!-- 2. BOTTOM-LEFT DRIVER INSTRUMENT CARD -->
      <div class="tsw-glass tsw-driver-card" data-role="driver-card">
        <div class="tsw-lever-col">
          <div class="tsw-lever-body">
            <div class="tsw-lever-rail">
              <div class="tsw-lever-thumb" data-role="lever-thumb" style="top:50%;"></div>
            </div>
            <div class="tsw-notch-list" data-role="notch-list">
              ${n}
            </div>
          </div>
          <div class="tsw-lever-caption" data-role="lever-caption">0 (Výběh)</div>
        </div>

        <div class="tsw-speedo-col">
          <div class="tsw-speedo-row">
            <div class="tsw-speedo-box">
              <svg class="tsw-speedo-svg" viewBox="0 0 120 104" aria-hidden="true">
                <circle
                  cx="60" cy="54" r="${Oa}"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.2)"
                  stroke-width="8"
                  stroke-linecap="round"
                  stroke-dasharray="${ad.toFixed(2)} ${Ao.toFixed(2)}"
                  transform="rotate(135 60 54)"
                />
                <circle
                  data-role="speed-arc"
                  cx="60" cy="54" r="${Oa}"
                  fill="none"
                  stroke="#2dd4bf"
                  stroke-width="8"
                  stroke-linecap="round"
                  stroke-dasharray="0 ${Ao.toFixed(2)}"
                  transform="rotate(135 60 54)"
                />
              </svg>
              <div class="tsw-speed-val" data-role="speed">0</div>
              <div class="tsw-speed-unit">km/h</div>
            </div>

            <div class="tsw-limit-col">
              <div class="tsw-limit-sign" data-role="speed-limit">50</div>
              <div class="tsw-limit-tag" data-role="speed-limit-tag">Limit</div>
              <div class="tsw-next-limit" data-role="upcoming-limit">↓ 30</div>
            </div>
          </div>

          <button type="button" class="tsw-doors-btn" data-role="doors-btn">
            DVEŘE ZAVŘENY
          </button>
          <div class="tsw-tram-footer">DPO OSTRAVA • Stadler Tango NF2</div>
        </div>
      </div>

      <!-- 3. TOP-RIGHT SIGNAL & SHIFT TELEMETRY -->
      <div class="tsw-glass tsw-telemetry-card" data-role="telemetry-card">
        <div class="tsw-sig-row">
          <svg width="38" height="28" viewBox="0 0 38 28" aria-label="Návěstidlo čočky">
            <rect x="1" y="1" width="36" height="26" rx="6" fill="#060c14" stroke="rgba(148,163,184,0.35)" stroke-width="1.2"/>
            <circle data-role="cocky-tl" cx="9.5" cy="9" r="3.4" fill="#1e293b"/>
            <circle data-role="cocky-tc" cx="19" cy="9" r="3.4" fill="#1e293b"/>
            <circle data-role="cocky-tr" cx="28.5" cy="9" r="3.4" fill="#1e293b"/>
            <circle data-role="cocky-bc" cx="19" cy="19.5" r="3.4" fill="#1e293b"/>
          </svg>
          <div style="min-width:0;">
            <div class="tsw-sig-title" data-role="signal-text">Čočky: volná</div>
            <div class="tsw-sig-sub" data-role="signal-sub">Volná trať</div>
          </div>
        </div>

        <div class="tsw-tel-divider"></div>

        <div class="tsw-stat-list">
          <div class="tsw-stat-row">
            <span class="tsw-stat-lbl">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#94a3b8" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
              Komfort:
            </span>
            <span class="tsw-stat-val" data-role="comfort" style="color:#86efac;">100 %</span>
          </div>
          <div class="tsw-stat-row">
            <span class="tsw-stat-lbl">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#94a3b8" aria-hidden="true">
                <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/>
              </svg>
              Skóre:
            </span>
            <span class="tsw-stat-val" data-role="score" style="color:#2dd4bf;">100 b.</span>
          </div>
          <div class="tsw-stat-row">
            <span class="tsw-stat-lbl">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#94a3b8" aria-hidden="true">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
              </svg>
              Cestující:
            </span>
            <span class="tsw-stat-val" data-role="passengers">28</span>
          </div>
        </div>
      </div>

      <!-- 4. BOTTOM-CENTER UTILITY PILLS & COLLAPSIBLE HELP/CONTROLS -->
      <div class="tsw-utility-wrap">
        <div class="tsw-glass tsw-help-popover" data-role="help-popover">
          <div class="tsw-shortcuts-grid" data-role="hud-shortcuts"></div>
          <div class="tsw-actions-row">
            <button type="button" class="tsw-btn" data-role="mode-free">Volná jízda</button>
            <button type="button" class="tsw-btn" data-role="mode-nav">Navigace na cíl</button>
            <span data-role="nav-panel" style="display:none;align-items:center;gap:5px;">
              <select class="tsw-select" data-role="dest-select"></select>
            </span>
          </div>
          <div class="tsw-actions-row">
            <button type="button" class="tsw-btn" data-role="bell-btn">Zvonek</button>
            <button type="button" class="tsw-btn" data-role="switch-btn">Výhybka</button>
            <button type="button" class="tsw-btn" data-role="doors-help-btn">Dveře</button>
            <button type="button" class="tsw-btn" data-role="cam-btn">Kamera</button>
            <button type="button" class="tsw-btn" data-role="map-btn">Mapa</button>
            <button type="button" class="tsw-btn" data-role="time-btn">Den</button>
            <button type="button" class="tsw-btn" data-role="lights-btn">Světla</button>
          </div>
          <div class="tsw-muted-meta" data-role="meta-status">Volná kamera • Chunky: 0</div>
        </div>

        <div class="tsw-pill-row">
          <button type="button" class="tsw-btn" data-role="help-toggle-btn" title="Klávesové zkratky a rychlé ovládání">? Ovládání</button>
          <button type="button" class="tsw-btn" data-role="menu-btn">Menu (Esc)</button>
        </div>
      </div>

      <!-- 5. TABLET TOUCH CONTROLS (Bottom-left drive pad + Bottom-right thumb actions) -->
      <div class="tsw-glass tsw-touch-pad tsw-touch-drive-pad" data-role="touch-drive-pad">
        <div class="tsw-touch-head">
          <span>Řadič</span>
          <span data-role="touch-notch-badge" style="color:#2dd4bf;font-weight:800;">0 (Výběh)</span>
        </div>
        <div class="tsw-touch-drive-grid">
          <button type="button" class="tsw-touch-btn" data-touch-btn="step-down" title="Brzda / ubírat stupeň">−<small>Brzda</small></button>
          <button type="button" class="tsw-touch-btn" data-touch-btn="neutral" title="Výběh / nula">0<small>Výběh</small></button>
          <button type="button" class="tsw-touch-btn" data-touch-btn="step-up" title="Přidat stupeň">+<small>Jízda</small></button>
          <button type="button" class="tsw-touch-btn tsw-touch-stop" data-touch-btn="stop">STOP • NOUZOVÁ BRZDA</button>
        </div>
      </div>

      <div class="tsw-glass tsw-touch-pad tsw-touch-action-pad" data-role="touch-action-pad">
        <div class="tsw-touch-head">
          <span>Ovládání vozu</span>
        </div>
        <div class="tsw-touch-action-grid">
          <button type="button" class="tsw-touch-btn" data-touch-btn="doors">Dveře<small data-role="touch-doors-sub">Zavřeno</small></button>
          <button type="button" class="tsw-touch-btn" data-touch-btn="switch">Výhybka<small data-role="touch-switch-sub">—</small></button>
          <button type="button" class="tsw-touch-btn" data-touch-btn="bell">Zvonek<small>Cink</small></button>
          <button type="button" class="tsw-touch-btn" data-touch-btn="camera">Kamera<small data-role="touch-cam-sub">Kabina</small></button>
        </div>
      </div>
    `,t.appendChild(this.root),this.lineLabelEl=this.root.querySelector('[data-role="line-label"]'),this.nextStopEl=this.root.querySelector('[data-role="next-stop"]'),this.deviationBadgeEl=this.root.querySelector('[data-role="deviation"]'),this.switchTopBtn=this.root.querySelector('[data-role="switch-top-btn"]'),this.contextStripEl=this.root.querySelector('[data-role="context-strip"]'),this.ctxStopEl=this.root.querySelector('[data-role="ctx-stop"]'),this.stopCycleMsgEl=this.root.querySelector('[data-role="stop-cycle-msg"]'),this.boardingBarWrapEl=this.root.querySelector('[data-role="boarding-wrap"]'),this.boardingBarFillEl=this.root.querySelector('[data-role="boarding-fill"]'),this.ctxUpcomingEl=this.root.querySelector('[data-role="ctx-upcoming"]'),this.ctxViolationEl=this.root.querySelector('[data-role="ctx-violation"]'),this.ctxNavEl=this.root.querySelector('[data-role="ctx-nav"]'),this.ctxHintEl=this.root.querySelector('[data-role="ctx-hint"]'),this.leverThumbEl=this.root.querySelector('[data-role="lever-thumb"]'),this.leverCaptionEl=this.root.querySelector('[data-role="lever-caption"]');for(const a of ld){const l=this.root.querySelector(`[data-notch="${a.index}"]`);l&&this.notchRowEls.set(a.index,l)}this.speedArcEl=this.root.querySelector('[data-role="speed-arc"]'),this.speedEl=this.root.querySelector('[data-role="speed"]'),this.speedLimitEl=this.root.querySelector('[data-role="speed-limit"]'),this.speedLimitTagEl=this.root.querySelector('[data-role="speed-limit-tag"]'),this.upcomingLimitEl=this.root.querySelector('[data-role="upcoming-limit"]'),this.doorsBtn=this.root.querySelector('[data-role="doors-btn"]'),this.cockyTlEl=this.root.querySelector('[data-role="cocky-tl"]'),this.cockyTcEl=this.root.querySelector('[data-role="cocky-tc"]'),this.cockyTrEl=this.root.querySelector('[data-role="cocky-tr"]'),this.cockyBcEl=this.root.querySelector('[data-role="cocky-bc"]'),this.signalTextEl=this.root.querySelector('[data-role="signal-text"]'),this.signalSubEl=this.root.querySelector('[data-role="signal-sub"]'),this.comfortEl=this.root.querySelector('[data-role="comfort"]'),this.scoreEl=this.root.querySelector('[data-role="score"]'),this.passengersEl=this.root.querySelector('[data-role="passengers"]'),this.helpPopoverEl=this.root.querySelector('[data-role="help-popover"]'),this.helpToggleBtn=this.root.querySelector('[data-role="help-toggle-btn"]'),this.shortcutsEl=this.root.querySelector('[data-role="hud-shortcuts"]'),this.modeFreeBtn=this.root.querySelector('[data-role="mode-free"]'),this.modeNavBtn=this.root.querySelector('[data-role="mode-nav"]'),this.navPanelEl=this.root.querySelector('[data-role="nav-panel"]'),this.destSelectEl=this.root.querySelector('[data-role="dest-select"]'),this.bellBtn=this.root.querySelector('[data-role="bell-btn"]'),this.switchBtn=this.root.querySelector('[data-role="switch-btn"]'),this.doorsHelpBtn=this.root.querySelector('[data-role="doors-help-btn"]'),this.camBtn=this.root.querySelector('[data-role="cam-btn"]'),this.mapBtn=this.root.querySelector('[data-role="map-btn"]'),this.timeBtn=this.root.querySelector('[data-role="time-btn"]'),this.lightsBtn=this.root.querySelector('[data-role="lights-btn"]'),this.metaStatusEl=this.root.querySelector('[data-role="meta-status"]'),this.menuBtn=this.root.querySelector('[data-role="menu-btn"]'),this.touchToggleBtn=this.root.querySelector('[data-role="touch-toggle-btn"]'),this.touchDrivePadEl=this.root.querySelector('[data-role="touch-drive-pad"]'),this.touchActionPadEl=this.root.querySelector('[data-role="touch-action-pad"]'),this.touchNotchEl=this.root.querySelector('[data-role="touch-notch-badge"]'),this.touchStepUpBtn=this.root.querySelector('[data-touch-btn="step-up"]'),this.touchNeutralBtn=this.root.querySelector('[data-touch-btn="neutral"]'),this.touchStepDownBtn=this.root.querySelector('[data-touch-btn="step-down"]'),this.touchStopBtn=this.root.querySelector('[data-touch-btn="stop"]'),this.touchDoorsBtn=this.root.querySelector('[data-touch-btn="doors"]'),this.touchSwitchBtn=this.root.querySelector('[data-touch-btn="switch"]'),this.touchBellBtn=this.root.querySelector('[data-touch-btn="bell"]'),this.touchCamBtn=this.root.querySelector('[data-touch-btn="camera"]');const i=typeof window<"u"&&("ontouchstart"in window||typeof navigator<"u"&&navigator.maxTouchPoints>0);this.setTouchMode(i),this.touchToggleBtn.addEventListener("click",()=>{this.setTouchMode(!this.touchMode)}),this.touchStepUpBtn.addEventListener("click",e.onControllerStepUp),this.touchNeutralBtn.addEventListener("click",e.onControllerNeutral),this.touchStepDownBtn.addEventListener("click",e.onControllerStepDown),this.touchDoorsBtn.addEventListener("click",e.onToggleDoors),this.touchSwitchBtn.addEventListener("click",e.onToggleSwitch),this.touchBellBtn.addEventListener("click",e.onRingBell),this.touchCamBtn.addEventListener("click",e.onToggleCamera);const o=a=>{a.preventDefault(),e.onEmergencyBrakeChange(!0)},r=()=>{e.onEmergencyBrakeChange(!1)};this.touchStopBtn.addEventListener("pointerdown",o),this.touchStopBtn.addEventListener("pointerup",r),this.touchStopBtn.addEventListener("pointercancel",r),this.touchStopBtn.addEventListener("pointerleave",r),this.setKeyBindings(this.keyBindings),this.helpToggleBtn.addEventListener("click",()=>{this.helpOpen=!this.helpOpen,this.helpPopoverEl.style.display=this.helpOpen?"flex":"none"}),this.switchTopBtn.addEventListener("click",e.onToggleSwitch),this.doorsBtn.addEventListener("click",e.onToggleDoors),this.camBtn.addEventListener("click",e.onToggleCamera),this.doorsHelpBtn.addEventListener("click",e.onToggleDoors),this.switchBtn.addEventListener("click",e.onToggleSwitch),this.bellBtn.addEventListener("click",e.onRingBell),this.menuBtn.addEventListener("click",e.onOpenMenu),this.mapBtn.addEventListener("click",e.onToggleMinimap),this.timeBtn.addEventListener("click",e.onCycleTimeOfDay),this.lightsBtn.addEventListener("click",e.onCycleHeadlights),this.modeFreeBtn.addEventListener("click",()=>e.onDriveModeChange("free")),this.modeNavBtn.addEventListener("click",()=>e.onDriveModeChange("navigation")),this.destSelectEl.addEventListener("change",()=>{e.onSelectDestination(this.destSelectEl.value),this.destSelectEl.blur()})}setKeyBindings(t){this.keyBindings={...t};const e=n=>on(this.keyBindings[n]);this.shortcutsEl.innerHTML=[`<span><b>${e("controllerUp")}</b> krok +</span>`,`<span><b>${e("controllerDown")}</b> krok −</span>`,`<span><b>${e("controllerNeutral")}</b> výběh 0</span>`,`<span><b>${e("emergencyBrake")}</b> mag. brzda</span>`,`<span><b>${e("toggleDoors")}</b> dveře</span>`,`<span><b>${e("toggleSwitch")}</b> výhybka</span>`,`<span><b>${e("ringBell")}</b> zvonek</span>`,`<span><b>${e("toggleCamera")}</b> kamera</span>`,`<span><b>${e("toggleMinimap")}</b> mapa</span>`,`<span><b>${e("cycleTimeOfDay")}</b> den/noc</span>`,`<span><b>${e("cycleHeadlights")}</b> světla</span>`].join(""),this.bellBtn.textContent=`Zvonek (${e("ringBell")})`,this.switchBtn.textContent=`Výhybka (${e("toggleSwitch")})`,this.doorsHelpBtn.textContent=`Dveře (${e("toggleDoors")})`,this.camBtn.textContent=`Kamera (${e("toggleCamera")})`,this.switchTopBtn.title=`Přehodit výhybku (${e("toggleSwitch")})`,this.doorsBtn.title=`Otevřít/zavřít dveře (${e("toggleDoors")})`}setDestinations(t,e){this.destSelectEl.innerHTML="";for(const n of t){const i=document.createElement("option");i.value=n,i.textContent=n,e&&n===e&&(i.selected=!0),this.destSelectEl.appendChild(i)}}update(t){this.lineLabelEl.textContent=t.driveMode==="free"?"VOLNÁ JÍZDA":t.lineLabel.replace(/\s*•\s*/g," → ").toUpperCase();const e=t.nextScheduledStopName??t.stopName,n=t.nextScheduledStopName?t.nextScheduledStopDistanceMeters:t.stopDistanceMeters;this.nextStopEl.textContent=n!=null?`${e} (${n} m)`:e;const i=Uv(t.scheduleDeviationSec);if(this.deviationBadgeEl.textContent=i.displayText,this.deviationBadgeEl.style.color=i.color,t.upcomingSwitch){const f=t.upcomingSwitch,y=Oo(f.direction),b=il(f.direction).toUpperCase();if(f.locked)this.switchTopBtn.textContent=`Výhybka ${y} ${b} 🔒`,this.switchTopBtn.style.borderColor="rgba(239, 68, 68, 0.7)",this.switchTopBtn.style.color="#fecaca";else{this.switchTopBtn.textContent=`Výhybka ${y} ${b}`;const x=f.direction==="straight";this.switchTopBtn.style.borderColor=x?"rgba(45, 212, 191, 0.45)":"rgba(245, 158, 11, 0.65)",this.switchTopBtn.style.color=x?"#e2e8f0":"#fde68a"}}else this.switchTopBtn.textContent="Výhybka —",this.switchTopBtn.style.borderColor="rgba(148, 163, 184, 0.28)",this.switchTopBtn.style.color="#94a3b8";let o=!1;if(t.stopCyclePhase!=="driving"&&t.stopCycleMessage)if(o=!0,this.ctxStopEl.style.display="inline-flex",this.stopCycleMsgEl.textContent=t.stopCycleMessage,this.stopCycleMsgEl.style.color=t.stopCyclePhase==="ready_to_close"?"#86efac":t.stopCyclePhase==="boarding"||t.stopCyclePhase==="in_zone_ready"?"#fde68a":"#e2e8f0",t.stopCyclePhase==="boarding"&&t.boardingTotalSec>0){const f=Math.max(0,Math.min(100,(1-t.boardingRemainingSec/t.boardingTotalSec)*100));this.boardingBarWrapEl.style.display="block",this.boardingBarFillEl.style.width=`${f.toFixed(1)}%`}else this.boardingBarWrapEl.style.display="none";else this.ctxStopEl.style.display="none";if(t.upcomingSpeedLimit){o=!0;const f=t.upcomingSpeedLimit,y=f.reason==="switch"?"výhybka":"oblouk";this.ctxUpcomingEl.style.display="inline-block",this.ctxUpcomingEl.textContent=`↓ ${f.limitKmh} km/h za ${f.distanceMeters} m (${y})`}else this.ctxUpcomingEl.style.display="none";t.lastViolationText?(o=!0,this.ctxViolationEl.style.display="inline-block",this.ctxViolationEl.textContent=`⚠ ${t.lastViolationText}`):t.overspeed?(o=!0,this.ctxViolationEl.style.display="inline-block",this.ctxViolationEl.textContent=`⚠ Překročení rychlosti (${Math.round(t.speedKmh)} / ${t.speedLimitKmh} km/h)`):this.ctxViolationEl.style.display="none",t.driveMode==="navigation"&&t.navigationInstruction?(o=!0,this.ctxNavEl.style.display="inline-block",this.ctxNavEl.textContent=t.navigationInstruction,this.ctxNavEl.style.color=t.navigationAligned?"#99f6e4":"#fde68a"):this.ctxNavEl.style.display="none",t.hintText?(o=!0,this.ctxHintEl.style.display="inline-block",this.ctxHintEl.textContent=t.hintText):this.ctxHintEl.style.display="none",this.contextStripEl.style.display=o?"flex":"none";const a=Da(t.controllerNotchIndex),l=t.magneticBrakeActive?-4:a.index,c=(4-l)/8*100;this.leverThumbEl.style.top=`${c.toFixed(1)}%`,this.leverThumbEl.style.background=t.magneticBrakeActive?"#ef4444":l>0?"#2dd4bf":l<0?"#fb923c":"#f8fafc";for(const[f,y]of this.notchRowEls.entries())f===l?t.magneticBrakeActive?(y.style.background="rgba(239, 68, 68, 0.25)",y.style.color="#fca5a5",y.style.fontWeight="800"):f>0?(y.style.background="rgba(45, 212, 191, 0.22)",y.style.color="#5eead4",y.style.fontWeight="800"):f<0?(y.style.background="rgba(249, 115, 22, 0.22)",y.style.color="#fdba74",y.style.fontWeight="800"):(y.style.background="rgba(248, 250, 252, 0.16)",y.style.color="#f8fafc",y.style.fontWeight="800"):(y.style.background="transparent",y.style.color="#64748b",y.style.fontWeight="500");t.magneticBrakeActive?(this.leverCaptionEl.textContent="MAG (-100 %)",this.leverCaptionEl.style.color="#fca5a5"):a.index>0?(this.leverCaptionEl.textContent=`${a.code} (+${a.percent} %)`,this.leverCaptionEl.style.color="#5eead4"):a.index<0?(this.leverCaptionEl.textContent=`${a.code} (${a.percent} %)`,this.leverCaptionEl.style.color="#fdba74"):(this.leverCaptionEl.textContent="0 (Výběh)",this.leverCaptionEl.style.color="#f8fafc");const d=Math.round(t.speedKmh);this.speedEl.textContent=String(d),this.speedEl.style.color=t.overspeed?"#fca5a5":"#f8fafc";const h=Math.max(0,Math.min(1,t.speedKmh/Ly));this.speedArcEl.setAttribute("stroke-dasharray",`${(ad*h).toFixed(2)} ${Ao.toFixed(2)}`),this.speedArcEl.setAttribute("stroke",t.overspeed?"#ef4444":"#2dd4bf"),this.speedLimitEl.textContent=String(Math.round(t.speedLimitKmh)),t.overspeed?(this.speedLimitEl.style.background="#dc2626",this.speedLimitEl.style.color="#ffffff",this.speedLimitEl.style.borderColor="#fca5a5",this.speedLimitTagEl.textContent="PŘEKROČENO",this.speedLimitTagEl.style.color="#fca5a5"):t.speedLimitGraceActive?(this.speedLimitEl.style.background="#f8fafc",this.speedLimitEl.style.color="#0f172a",this.speedLimitEl.style.borderColor="#f59e0b",this.speedLimitTagEl.textContent="Lhůta",this.speedLimitTagEl.style.color="#fcd34d"):(this.speedLimitEl.style.background="#f8fafc",this.speedLimitEl.style.color="#0f172a",this.speedLimitEl.style.borderColor="#ef4444",this.speedLimitTagEl.textContent=t.inSwitchOrCurveZone?t.speedLimitKmh<=15?"Výhybka":"Oblouk":"Limit",this.speedLimitTagEl.style.color=t.inSwitchOrCurveZone?"#fbbf24":"#94a3b8"),t.upcomingSpeedLimit?(this.upcomingLimitEl.style.display="inline-block",this.upcomingLimitEl.textContent=`↓ ${t.upcomingSpeedLimit.limitKmh}`):this.upcomingLimitEl.style.display="none",t.doorPhase==="closing"?(this.doorsBtn.textContent="ZAVÍRÁNÍ DVEŘÍ",this.doorsBtn.style.background="rgba(245, 158, 11, 0.28)",this.doorsBtn.style.borderColor="rgba(251, 191, 36, 0.75)",this.doorsBtn.style.color="#fef3c7"):t.doorsOpen?(this.doorsBtn.textContent="DVEŘE OTEVŘENY",this.doorsBtn.style.background="rgba(22, 163, 74, 0.3)",this.doorsBtn.style.borderColor="rgba(74, 222, 128, 0.75)",this.doorsBtn.style.color="#bbf7d0"):(this.doorsBtn.textContent="DVEŘE ZAVŘENY",this.doorsBtn.style.background="rgba(148, 163, 184, 0.16)",this.doorsBtn.style.borderColor="rgba(148, 163, 184, 0.35)",this.doorsBtn.style.color="#cbd5e1");const u=(f,y)=>{f.setAttribute("fill",y?"#fef9c3":"#1e293b"),f.style.filter=y?"drop-shadow(0 0 3px #fde047)":"none"};if(t.upcomingSignal){const f=t.upcomingSignal,y=f.aspect==="stop";this.signalTextEl.textContent=`Čočky (${f.distanceMeters} m)`,this.signalTextEl.style.color=y?"#fecaca":"#e2e8f0",this.signalSubEl.textContent=`${Yv(f.aspect)} • ${f.intersectionName}`,u(this.cockyTlEl,f.dots.topLeft),u(this.cockyTcEl,f.dots.topCenter),u(this.cockyTrEl,f.dots.topRight),u(this.cockyBcEl,f.dots.bottomCenter)}else this.signalTextEl.textContent="Čočky",this.signalTextEl.style.color="#cbd5e1",this.signalSubEl.textContent="Volná trať",u(this.cockyTlEl,!1),u(this.cockyTcEl,!1),u(this.cockyTrEl,!1),u(this.cockyBcEl,!1);const p=Math.round(t.comfort);this.comfortEl.textContent=`${p} %`,this.comfortEl.style.color=p>=80?"#86efac":p>=50?"#fcd34d":"#fca5a5",this.passengersEl.textContent=String(t.passengerCount),this.scoreEl.textContent=t.violationsCount>0?`${t.driverScore} b. (${t.violationsCount}×)`:`${t.driverScore} b.`,this.scoreEl.style.color=t.violationsCount>0?"#fca5a5":"#2dd4bf";const g=t.driveMode==="navigation";this.modeFreeBtn.style.borderColor=g?"rgba(148, 163, 184, 0.28)":"rgba(45, 212, 191, 0.7)",this.modeFreeBtn.style.background=g?"rgba(15, 23, 42, 0.78)":"rgba(13, 148, 136, 0.35)",this.modeNavBtn.style.borderColor=g?"rgba(45, 212, 191, 0.7)":"rgba(148, 163, 184, 0.28)",this.modeNavBtn.style.background=g?"rgba(13, 148, 136, 0.35)":"rgba(15, 23, 42, 0.78)",this.navPanelEl.style.display=g?"inline-flex":"none",g&&t.navigationTarget&&this.destSelectEl.value!==t.navigationTarget&&(this.destSelectEl.value=t.navigationTarget);const v=this.keyBindings;this.mapBtn.textContent=t.minimapVisible?`Mapa ON (${on(v.toggleMinimap)})`:`Mapa OFF (${on(v.toggleMinimap)})`,this.timeBtn.textContent=`${vs[t.timeOfDay].label} (${on(v.cycleTimeOfDay)})`,this.lightsBtn.textContent=`${uh(t.headlightMode)} (${on(v.cycleHeadlights)})`;const m=t.cameraMode==="cab"?"Kabina řidiče":"Volná kamera";if(this.metaStatusEl.textContent=`${m} • Chunky: ${t.loadedChunks}`,this.touchMode){const f=Da(t.controllerNotchIndex);this.touchNotchEl.textContent=f.index===0?"0 (Výběh)":f.code,this.touchNotchEl.style.color=f.index>0?"#4ade80":f.index<0?"#fbbf24":"#2dd4bf",this.touchStopBtn.classList.toggle("is-engaged",t.emergencyBrake);const y=this.touchDoorsBtn.querySelector('[data-role="touch-doors-sub"]');t.doorPhase==="closing"?(this.touchDoorsBtn.style.background="rgba(245, 158, 11, 0.34)",this.touchDoorsBtn.style.borderColor="rgba(251, 191, 36, 0.8)",y&&(y.textContent="Zavírání")):t.doorsOpen?(this.touchDoorsBtn.style.background="rgba(22, 163, 74, 0.38)",this.touchDoorsBtn.style.borderColor="rgba(74, 222, 128, 0.85)",y&&(y.textContent="Otevřeno")):t.stopCyclePhase==="in_zone_ready"?(this.touchDoorsBtn.style.background="rgba(14, 116, 144, 0.45)",this.touchDoorsBtn.style.borderColor="rgba(34, 211, 238, 0.85)",y&&(y.textContent="Otevřít!")):(this.touchDoorsBtn.style.background="rgba(15, 28, 42, 0.82)",this.touchDoorsBtn.style.borderColor="rgba(148, 163, 184, 0.35)",y&&(y.textContent="Zavřeno"));const b=this.touchSwitchBtn.querySelector('[data-role="touch-switch-sub"]');if(t.upcomingSwitch){const w=Oo(t.upcomingSwitch.direction);b&&(b.textContent=`${w} ${Math.round(t.upcomingSwitch.distanceMeters)}m`),this.touchSwitchBtn.style.borderColor=t.upcomingSwitch.locked?"rgba(245, 158, 11, 0.7)":"rgba(45, 212, 191, 0.7)"}else b&&(b.textContent="Žádná"),this.touchSwitchBtn.style.borderColor="rgba(148, 163, 184, 0.35)";const x=this.touchCamBtn.querySelector('[data-role="touch-cam-sub"]');x&&(x.textContent=t.cameraMode==="cab"?"Kabina":"Vnější")}}setTouchMode(t){this.touchMode=t,this.touchToggleBtn.classList.toggle("is-active",t),this.touchDrivePadEl.style.display=t?"flex":"none",this.touchActionPadEl.style.display=t?"flex":"none"}isTouchModeEnabled(){return this.touchMode}setVisible(t){this.root.style.display=t?"block":"none"}dispose(){this.root.remove()}}const al=80,ll=42;function _t(s,t,e){const n=s-Bo.x,i=t-Bo.y;return{x:(n-i)*(al*.5)*e.zoom+e.width*.5+e.panX,y:(n+i)*(ll*.5)*e.zoom+e.height*.5+e.panY}}function Zn(s,t,e){const n=(s-e.width*.5-e.panX)/(al*.5*e.zoom),i=(t-e.height*.5-e.panY)/(ll*.5*e.zoom),o=(n+i)*.5,r=(i-n)*.5;return{wx:o+Bo.x,wy:r+Bo.y}}function bh(s,t){const e=(s-t)*(al*.5),n=(s+t)*(ll*.5);return Math.atan2(n,e)}function ye(s,t,e,n,i=1){if(!(t.length<3)){s.beginPath(),s.moveTo(t[0].x,t[0].y);for(let o=1;o<t.length;o++)s.lineTo(t[o].x,t[o].y);s.closePath(),s.fillStyle=e,s.fill(),n&&(s.strokeStyle=n,s.lineWidth=i,s.lineJoin="round",s.stroke())}}function qi(s,t,e,n,i,o,r,a,l=1){const c=i*.5,d=o*.5,h=_t(e-c,n-d,t),u=_t(e+c,n-d,t),p=_t(e+c,n+d,t),g=_t(e-c,n+d,t);ye(s,[h,u,p,g],r,a,l)}function si(s,t,e,n,i,o,r,a){const l=i*.5,c=o*.5,d=r*t.zoom,h=a.outline??"rgba(30, 41, 59, 0.42)",u=_t(e-l,n-c,t),p=_t(e+l,n-c,t),g=_t(e+l,n+c,t),v=_t(e-l,n+c,t),m=Math.max(4,d*.34),f=Math.max(2,d*.14);ye(s,[p,{x:p.x+m,y:p.y+f},{x:g.x+m,y:g.y+f},{x:v.x+m*.5,y:v.y+f*.8},v,g],"rgba(22, 36, 20, 0.16)");const y={x:u.x,y:u.y-d},b={x:p.x,y:p.y-d},x={x:g.x,y:g.y-d},w={x:v.x,y:v.y-d};ye(s,[v,g,x,w],a.left,h,1),ye(s,[g,p,b,x],a.right,h,1),ye(s,[y,b,x,w],a.top,h,1),a.windowRows&&a.windowCols&&d>10&&(Ho(s,w,x,v,g,a.windowRows,a.windowCols,a.windowColor??"#5f7b94",a.windowLitColor),Ho(s,x,b,g,p,a.windowRows,a.windowCols,a.windowColor??"#4d667d",a.windowLitColor))}function Vo(s,t,e,n,i,o,r,a,l){const c=i*.5,d=o*.5,h=r*t.zoom,u=a*t.zoom,p=l.outline??"rgba(30, 41, 59, 0.45)",g=_t(e-c,n-d,t),v=_t(e+c,n-d,t),m=_t(e+c,n+d,t),f=_t(e-c,n+d,t),y=Math.max(5,(h+u*.6)*.32),b=Math.max(2,(h+u*.6)*.14);ye(s,[v,{x:v.x+y,y:v.y+b},{x:m.x+y,y:m.y+b},{x:f.x+y*.45,y:f.y+b*.75},f,m],"rgba(22, 36, 20, 0.17)");const x={x:g.x,y:g.y-h},w={x:v.x,y:v.y-h},M={x:m.x,y:m.y-h},T={x:f.x,y:f.y-h};if(ye(s,[f,m,M,T],l.left,p,1),ye(s,[m,v,w,M],l.right,p,1),l.windowRows&&l.windowCols&&h>10&&(Ho(s,T,M,f,m,l.windowRows,l.windowCols,l.windowColor??"#4d657c"),Ho(s,M,w,m,v,l.windowRows,l.windowCols,l.windowColor??"#3e5368")),i>=o){const R=_t(e-c*.68,n,t),S=_t(e+c*.68,n,t),_={x:R.x,y:R.y-h-u},C={x:S.x,y:S.y-h-u};ye(s,[x,w,C,_],l.roofDark,p,1),ye(s,[x,_,T],l.roofLight,p,1),ye(s,[T,_,C,M],l.roofLight,p,1),ye(s,[M,C,w],l.roofDark,p,1)}else{const R=_t(e,n-d*.68,t),S=_t(e,n+d*.68,t),_={x:R.x,y:R.y-h-u},C={x:S.x,y:S.y-h-u};ye(s,[x,w,C,_],l.roofDark,p,1),ye(s,[x,_,T],l.roofLight,p,1),ye(s,[T,_,C,M],l.roofLight,p,1),ye(s,[M,C,w],l.roofDark,p,1)}}function Ho(s,t,e,n,i,o,r,a,l){const h=.72/r,u=(1-.18*2)/o,p=h*.56,g=u*.58;for(let v=0;v<o;v++){const m=.18+v*u+u*.18,f=m+g;for(let y=0;y<r;y++){const b=.14+y*h+h*.2,x=b+p,w=po(t,e,n,i,b,m),M=po(t,e,n,i,x,m),T=po(t,e,n,i,x,f),R=po(t,e,n,i,b,f),S=l&&(v+y)%4===1;ye(s,[w,M,T,R],S?l:a)}}}function po(s,t,e,n,i,o){const r=s.x+(t.x-s.x)*i,a=s.y+(t.y-s.y)*i,l=e.x+(n.x-e.x)*i,c=e.y+(n.y-e.y)*i;return{x:r+(l-r)*o,y:a+(c-a)*o}}function ky(s,t,e,n,i=0){const o=Math.max(3.5,n);s.fillStyle="rgba(25, 44, 22, 0.2)",s.beginPath(),s.ellipse(t+o*.38,e+o*.16,o*.95,o*.45,0,0,Math.PI*2),s.fill(),s.fillStyle="#6b4c35",s.fillRect(t-o*.16,e-o*.65,o*.32,o*.72);const r=i%2===0?"#4d823b":"#558b42",a=i%2===0?"#659e4d":"#6ca653",l="#82ba64";s.fillStyle=r,s.beginPath(),s.arc(t-o*.25,e-o*.95,o*.72,0,Math.PI*2),s.arc(t+o*.3,e-o*.9,o*.65,0,Math.PI*2),s.fill(),s.fillStyle=a,s.beginPath(),s.arc(t,e-o*1.18,o*.78,0,Math.PI*2),s.fill(),s.fillStyle=l,s.beginPath(),s.arc(t-o*.14,e-o*1.38,o*.46,0,Math.PI*2),s.fill(),s.strokeStyle="rgba(26, 48, 22, 0.38)",s.lineWidth=.85,s.beginPath(),s.arc(t,e-o*1.12,o*.88,0,Math.PI*2),s.stroke()}function Ny(s){let t=s>>>0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Ua(s,t,e,n,i,o){const r=i-e,a=o-n,l=r*r+a*a;if(l<1e-6)return Math.hypot(s-e,t-n);const c=Math.max(0,Math.min(1,((s-e)*r+(t-n)*a)/l));return Math.hypot(s-(e+c*r),t-(n+c*a))}function zy(s,t,e){let n=1/0;for(let i=0;i<e.length-1;i++){const o=Ua(s,t,e[i][0],e[i][1],e[i+1][0],e[i+1][1]);o<n&&(n=o)}return n}const cd=[{left:"#ead7b7",right:"#d4be98",roofLight:"#c86446",roofDark:"#9e4730",win:"#4a6278"},{left:"#efd4c2",right:"#d8b7a2",roofLight:"#b94f3a",roofDark:"#8f3928",win:"#4a6278"},{left:"#e8dfb8",right:"#cfc496",roofLight:"#d1784f",roofDark:"#a65734",win:"#4c6175"},{left:"#e2dcd3",right:"#c7bfb4",roofLight:"#6e7b8a",roofDark:"#4f5a68",win:"#42596e"}],dd=[{left:"#e5e7eb",right:"#cbd5e1",top:"#94a3b8",win:"#52708c"},{left:"#ebe3d5",right:"#d5cbb9",top:"#b0a695",win:"#586c7e"},{left:"#dbe4ec",right:"#bccad6",top:"#8da1b5",win:"#4b6b88"}];function Oy(s,t){const e=Ny(2026105),n=new Map(s.map(v=>[v.id,v])),i=[];for(const v of t){const m=n.get(v.fromStopId),f=n.get(v.toStopId);m&&f&&i.push({x1:m.x,y1:m.y,x2:f.x,y2:f.y,major:!0})}const o=[[16.6,7.8,24.5,4.5,!0],[18.6,11.8,27.5,11,!0],[23.1,18.7,29.8,17.5,!0],[8,14.2,4,15.2,!0],[11.2,9.6,7.5,7.5,!1],[11.2,9.6,16.6,7.8,!1],[13.1,13.5,18.6,11.8,!1],[15.8,16.8,20.9,15.7,!1],[11.6,20.4,17.8,20.8,!0],[7,21.2,2.5,22.8,!1],[7,21.2,6.2,17,!1],[17.8,20.8,18.6,26.8,!1],[23.1,18.7,25.4,24.8,!1],[16.6,7.8,15.2,2.5,!1],[11.6,20.4,10.2,26.5,!1],[13.1,13.5,9.8,16.8,!1],[20.9,15.7,24.8,13.2,!1]];for(const[v,m,f,y,b]of o)i.push({x1:v,y1:m,x2:f,y2:y,major:b});const r=[{x1:18.4,y1:7,x2:21.5,y2:5.7},{x1:20.6,y1:11.6,x2:24,y2:11.2},{x1:23.6,y1:18.6,x2:27.2,y2:17.9}],a=[{wx:15.6,wy:13.6,w:2,d:1.7,hasFountain:!0},{wx:15.5,wy:19.3,w:1.7,d:1.4,hasFountain:!1},{wx:9.2,wy:18.2,w:1.8,d:1.5,hasFountain:!0},{wx:21.2,wy:20.8,w:1.8,d:1.5,hasFountain:!1},{wx:13.6,wy:10.4,w:1.7,d:1.3,hasFountain:!1},{wx:25.6,wy:14.5,w:2,d:1.8,hasFountain:!1}],l=[],c=[],d=(v,m,f=2.05)=>{if(v>4&&v<12&&m<13&&Math.abs((v-8)*.45+(m-12.6))<1.35)return!1;for(const y of s){const b=y.landmark?f+.55:f;if(Math.hypot(v-y.x,m-y.y)<b)return!1}for(const y of i){const b=y.major?1.18:1.05;if(Ua(v,m,y.x1,y.y1,y.x2,y.y2)<b)return!1}if(zy(v,m,Ii)<1.85)return!1;for(const y of a)if(Math.abs(v-y.wx)<y.w*.58&&Math.abs(m-y.wy)<y.d*.58)return!1;for(const y of l)if(Math.hypot(v-y.wx,m-y.wy)<1.25)return!1;return!0};for(let v=1;v<=30;v+=1.65)for(let m=2.5;m<=27.5;m+=1.65){const f=v+(e()-.5)*.48,y=m+(e()-.5)*.48;if(!d(f,y))continue;const b=Math.hypot(f-14.4,y-14.8),x=Math.hypot(f-7.5,y-20.6),w=Math.hypot(f-22.8,y-18.6),M=Math.hypot(f-20.9,y-15.7);if(e()<.24){c.push({wx:f,wy:y,radius:5.5+e()*2.5,variant:Math.floor(e()*4)});continue}if(M<4)l.push({wx:f,wy:y,w:.85+e()*.35,d:.72+e()*.3,wallH:13+e()*9,roofH:5,pitched:e()>.45,leftColor:"#9c6651",rightColor:"#7c4c3a",topOrRoofLight:"#6b473b",roofDark:"#4f332a",windowColor:"#3b2e2a",windowRows:1,windowCols:3});else if(b<5.5||x>4.5&&w>4.5&&e()<.65){const R=cd[Math.floor(e()*cd.length)],S=.78+e()*.42,_=.72+e()*.38;l.push({wx:f,wy:y,w:S,d:_,wallH:b<4.5?16+e()*10:12+e()*7,roofH:6+e()*4,pitched:!0,leftColor:R.left,rightColor:R.right,topOrRoofLight:R.roofLight,roofDark:R.roofDark,windowColor:R.win,windowRows:b<4.5?2:1,windowCols:3})}else{const R=dd[Math.floor(e()*dd.length)],S=.85+e()*.48,_=.68+e()*.34;l.push({wx:f,wy:y,w:S,d:_,wallH:x<5||w<5?18+e()*11:12+e()*8,roofH:0,pitched:!1,leftColor:R.left,rightColor:R.right,topOrRoofLight:R.top,roofDark:R.top,windowColor:R.win,windowRows:2,windowCols:4})}}for(const v of a){const m=v.hasFountain?8:7;for(let f=0;f<m;f++){const y=v.wx+(e()-.5)*(v.w*.78),b=v.wy+(e()-.5)*(v.d*.78);v.hasFountain&&Math.hypot(y-v.wx,b-v.wy)<.38||c.push({wx:y,wy:b,radius:5.5+e()*2.5,variant:f})}}for(let v=0;v<Ii.length-1;v++){const[m,f]=Ii[v],[y,b]=Ii[v+1];for(let x=.15;x<.95;x+=.32){const w=m+(y-m)*x,M=f+(b-f)*x;for(const T of[-1,1]){const R=w+T*(1.25+e()*.35),S=M-T*(.45+e()*.25);i.every(_=>Ua(R,S,_.x1,_.y1,_.x2,_.y2)>.8)&&c.push({wx:R,wy:S,radius:5.2+e()*2.4,variant:v})}}}const u=[[[8,14.2],[13.1,13.5],[18.6,11.8],[20.9,15.7],[15.8,16.8],[13.1,13.5]],[[7,21.2],[11.6,20.4],[17.8,20.8],[23.1,18.7],[29.5,17.5],[23.1,18.7],[17.8,20.8],[11.6,20.4]],[[11.2,9.6],[16.6,7.8],[18.6,11.8],[13.1,13.5]]].map(v=>{let m=0;for(let f=0;f<v.length;f++){const y=v[f],b=v[(f+1)%v.length];m+=Math.hypot(b[0]-y[0],b[1]-y[1])}return{points:v,totalLen:m}}),p=["#eab308","#ef4444","#f8fafc","#94a3b8","#3b82f6"],g=[];for(let v=0;v<16;v++)g.push({loopIndex:v%u.length,offsetFraction:v*.19%1,speedUnitsPerSec:.68+v%3*.12,isBus:!1,color:p[v%p.length],direction:v%2===0?1:-1});for(let v=0;v<4;v++)g.push({loopIndex:v%u.length,offsetFraction:(.12+v*.27)%1,speedUnitsPerSec:.52,isBus:!0,color:"#2563eb",direction:v%2===0?1:-1});return{roads:i,parks:a,buildings:l,trees:c,loops:u,ambientVehicles:g,bridges:r}}function Uy(s,t,e){const n=t.zoom;qi(s,t,e.wx,e.wy,e.w,e.d,"#79a85d","rgba(58, 92, 42, 0.35)",1);const i=_t(e.wx,e.wy-e.d*.46,t),o=_t(e.wx,e.wy+e.d*.46,t),r=_t(e.wx-e.w*.46,e.wy,t),a=_t(e.wx+e.w*.46,e.wy,t);if(s.save(),s.strokeStyle="#d5c9af",s.lineWidth=Math.max(2,5.5*n),s.lineCap="round",s.beginPath(),s.moveTo(i.x,i.y),s.lineTo(o.x,o.y),s.moveTo(r.x,r.y),s.lineTo(a.x,a.y),s.stroke(),e.hasFountain){const l=_t(e.wx,e.wy,t);s.fillStyle="#cbd5e1",s.beginPath(),s.ellipse(l.x,l.y,11*n,6*n,0,0,Math.PI*2),s.fill(),s.fillStyle="#60a5fa",s.beginPath(),s.ellipse(l.x,l.y,8*n,4.2*n,0,0,Math.PI*2),s.fill(),s.fillStyle="#e0f2fe",s.beginPath(),s.arc(l.x,l.y-2*n,2.2*n,0,Math.PI*2),s.fill()}s.restore()}function By(s,t,e){e.pitched?Vo(s,t,e.wx,e.wy,e.w,e.d,e.wallH,e.roofH,{left:e.leftColor,right:e.rightColor,roofLight:e.topOrRoofLight,roofDark:e.roofDark,windowColor:e.windowColor,windowRows:e.windowRows,windowCols:e.windowCols}):si(s,t,e.wx,e.wy,e.w,e.d,e.wallH,{top:e.topOrRoofLight,left:e.leftColor,right:e.rightColor,windowColor:e.windowColor,windowLitColor:"#bae6fd",windowRows:e.windowRows,windowCols:e.windowCols})}function Fy(s,t,e){const n=s[t.loopIndex],i=e*.001*t.speedUnitsPerSec%n.totalLen;let o=t.direction===1?(t.offsetFraction*n.totalLen+i)%n.totalLen:(t.offsetFraction*n.totalLen-i+n.totalLen*10)%n.totalLen;const r=n.points;for(let a=0;a<r.length;a++){const l=r[a],c=r[(a+1)%r.length],d=c[0]-l[0],h=c[1]-l[1],u=Math.hypot(d,h);if(o<=u||a===r.length-1){const p=u>1e-5?o/u:0,g=t.direction,v=.14,m=u>1e-5?-h/u*v*g:0,f=u>1e-5?d/u*v*g:0;return{wx:l[0]+d*p+m,wy:l[1]+h*p+f,screenAngle:bh(d*g,h*g)}}o-=u}return{wx:r[0][0],wy:r[0][1],screenAngle:0}}function Vy(s,t,e,n,i,o,r){const a=_t(e,n,t),l=t.zoom,c=(o?14:7.5)*l,d=(o?5.6:4.2)*l;s.save(),s.translate(a.x,a.y),s.rotate(i),s.fillStyle="rgba(15, 23, 42, 0.28)",s.fillRect(-c*.5+1.5*l,-d*.5+2*l,c,d),o?(s.fillStyle="#f8fafc",s.fillRect(-c*.5,-d*.5-2*l,c,d),s.fillStyle="#2563eb",s.fillRect(-c*.5,-d*.5-2*l,c,d*.42),s.fillStyle="#bae6fd",s.fillRect(c*.24,-d*.36-2*l,c*.18,d*.72),s.strokeStyle="rgba(15, 23, 42, 0.6)",s.lineWidth=.8,s.strokeRect(-c*.5,-d*.5-2*l,c,d)):(s.fillStyle=r,s.fillRect(-c*.5,-d*.5-1.5*l,c,d),s.fillStyle="#334155",s.fillRect(-c*.18,-d*.34-1.5*l,c*.42,d*.68),s.strokeStyle="rgba(15, 23, 42, 0.55)",s.lineWidth=.7,s.strokeRect(-c*.5,-d*.5-1.5*l,c,d)),s.restore()}function Hy(s,t,e,n,i){const o=t.zoom;qi(s,t,e,n,2.9,2.5,"#9d8f82","rgba(65,48,38,0.45)",1.2),Vo(s,t,e-.72,n+.45,1.05,.95,16,8,{left:"#8c533e",right:"#6f402e",roofLight:"#5a3a31",roofDark:"#442b24",outline:"rgba(38, 22, 18, 0.65)",windowColor:"#3a2b27",windowRows:1,windowCols:3});const r=[[-.15,-.55,28],[.22,-.62,28],[.58,-.52,26]];for(const[d,h,u]of r)hd(s,t,e+d,n+h,8.5*o,u*o,"#804d3a","#63392a");const a=_t(e-.12,n+.02,t),l=_t(e+.56,n-.05,t);ud(s,a.x,a.y,13*o,48*o),ud(s,l.x,l.y,12*o,44*o),s.save(),s.strokeStyle="#5c392c",s.lineWidth=Math.max(2,4.2*o),s.lineCap="round",s.beginPath(),s.moveTo(a.x,a.y-38*o),s.lineTo(l.x,l.y-34*o),s.lineTo(l.x+20*o,l.y-16*o),s.stroke(),s.strokeStyle="#9a634e",s.lineWidth=Math.max(1,1.6*o),s.beginPath(),s.moveTo(a.x,a.y-39*o),s.lineTo(l.x,l.y-35*o),s.stroke();const c=_t(e+.92,n+.42,t);hd(s,t,e+.92,n+.42,4.5*o,42*o,"#734434","#553024");for(let d=0;d<3;d++){const h=(i*45e-5+d*.33)%1,u=c.x+h*14*o,p=c.y-44*o-h*18*o;s.fillStyle=`rgba(226, 232, 240, ${(.38*(1-h)).toFixed(2)})`,s.beginPath(),s.arc(u,p,(4+h*6)*o,0,Math.PI*2),s.fill()}s.restore()}function hd(s,t,e,n,i,o,r,a){const l=_t(e,n,t),c=i,d=o;s.fillStyle="rgba(22, 24, 20, 0.22)",s.beginPath(),s.ellipse(l.x+c*.45,l.y+c*.2,c*1.15,c*.55,0,0,Math.PI*2),s.fill();const h=s.createLinearGradient(l.x-c,0,l.x+c,0);h.addColorStop(0,r),h.addColorStop(.65,a),h.addColorStop(1,"#4a291e"),s.fillStyle=h,s.beginPath(),s.moveTo(l.x-c,l.y),s.lineTo(l.x-c,l.y-d),s.ellipse(l.x,l.y-d,c,c*.48,0,Math.PI,0,!1),s.lineTo(l.x+c,l.y),s.ellipse(l.x,l.y,c,c*.48,0,0,Math.PI,!1),s.closePath(),s.fill(),s.strokeStyle="rgba(38, 22, 18, 0.65)",s.lineWidth=1,s.stroke(),s.fillStyle="#9a614b",s.beginPath(),s.ellipse(l.x,l.y-d,c,c*.48,0,0,Math.PI*2),s.fill(),s.stroke()}function ud(s,t,e,n,i){s.strokeStyle="#3b241d",s.lineWidth=Math.max(1.2,n*.14),s.beginPath(),s.moveTo(t-n*1.25,e),s.lineTo(t-n*1.05,e-i*.95),s.moveTo(t+n*1.25,e),s.lineTo(t+n*1.05,e-i*.95),s.moveTo(t-n*1.18,e-i*.35),s.lineTo(t+n*1.18,e-i*.35),s.moveTo(t-n*1.1,e-i*.7),s.lineTo(t+n*1.1,e-i*.7),s.stroke();const o=s.createLinearGradient(t-n,0,t+n,0);o.addColorStop(0,"#965c47"),o.addColorStop(.55,"#734231"),o.addColorStop(1,"#4a281d"),s.fillStyle=o,s.beginPath(),s.moveTo(t-n,e),s.lineTo(t-n*.78,e-i*.85),s.lineTo(t+n*.78,e-i*.85),s.lineTo(t+n,e),s.ellipse(t,e,n,n*.45,0,0,Math.PI,!1),s.closePath(),s.fill(),s.strokeStyle="rgba(35, 18, 14, 0.7)",s.lineWidth=1,s.stroke(),s.fillStyle="#5c3428",s.fillRect(t-n*.95,e-i*.92,n*1.9,n*.35),s.fillStyle="#8b5440",s.fillRect(t-n*.25,e-i*1.12,n*.5,i*.22)}function Gy(s,t,e,n){const i=t.zoom;qi(s,t,e,n,3,2.6,"#d6d3cb","rgba(100,116,139,0.45)",1.2),si(s,t,e+.12,n-.12,2.05,1.45,24,{top:"#dbe3eb",left:"#9db4c8",right:"#7597b8",outline:"rgba(30, 41, 59, 0.45)",windowColor:"#60a5fa",windowLitColor:"#bae6fd",windowRows:2,windowCols:5}),si(s,t,e-.28,n+.38,1.25,.85,18,{top:"#bae6fd",left:"#7dd3fc",right:"#38bdf8",outline:"rgba(15, 23, 42, 0.45)"});const o=_t(e+.32,n+.62,t);s.fillStyle="#ef4444",s.fillRect(o.x-14*i,o.y-16*i,9*i,11*i),s.fillStyle="#facc15",s.fillRect(o.x-3*i,o.y-15*i,9*i,10*i);const r=[[-.95,.55,"#ef4444"],[-.75,.82,"#2563eb"],[-.55,.72,"#f59e0b"],[-.35,.95,"#0f172a"],[.15,.92,"#10b981"]];for(const[a,l,c]of r){const d=_t(e+a,n+l,t);s.fillStyle=c,s.beginPath(),s.arc(d.x,d.y-2.5*i,2.1*i,0,Math.PI*2),s.fill()}}function Wy(s,t,e,n){const i=t.zoom;qi(s,t,e,n,2.8,2.2,"#d5d0c5","rgba(90,95,105,0.4)",1),Vo(s,t,e+.45,n-.15,1.5,.75,16,8,{left:"#ead49a",right:"#d1b775",roofLight:"#64748b",roofDark:"#475569",windowColor:"#475569",windowRows:2,windowCols:4}),Vo(s,t,e-.25,n+.1,1.05,.95,22,11,{left:"#f0dc9e",right:"#d8be78",roofLight:"#475569",roofDark:"#334155",windowColor:"#334155",windowRows:2,windowCols:3});const o=_t(e-.25,n+.58,t);s.fillStyle="#f8fafc",s.beginPath(),s.arc(o.x,o.y-21*i,3.6*i,0,Math.PI*2),s.fill(),s.strokeStyle="#334155",s.lineWidth=1,s.stroke(),si(s,t,e-.35,n-1.25,1.75,.28,7.5,{top:"#cbd5e1",left:"#2563eb",right:"#1d4ed8",outline:"rgba(15, 23, 42, 0.55)",windowColor:"#bae6fd",windowRows:1,windowCols:6})}function Xy(s,t,e,n){const i=t.zoom;qi(s,t,e,n,2.9,2.5,"#cbd5e1","rgba(71,85,105,0.35)",1);const o=_t(e,n,t),r=56*i,a=29*i,l=16*i;s.fillStyle="rgba(22, 34, 24, 0.2)",s.beginPath(),s.ellipse(o.x+8*i,o.y+4*i,r*1.04,a*1.04,0,0,Math.PI*2),s.fill();const c=10,d=[],h=[];for(let p=0;p<c;p++){const g=p/c*Math.PI*2,v=o.x+Math.cos(g)*r,m=o.y+Math.sin(g)*a;d.push({x:v,y:m}),h.push({x:v*.94+o.x*.06,y:m-l})}for(let p=0;p<c;p++){const g=(p+1)%c;if(d[p].y>=o.y-2*i||d[g].y>=o.y-2*i){const v=p<c/4?"#94a3b8":"#cbd5e1";ye(s,[d[p],d[g],h[g],h[p]],v,"rgba(51,65,85,0.45)",1)}}ye(s,h,"#e2e8f0","rgba(51,65,85,0.5)",1.1);const u=h.map(p=>({x:o.x+(p.x-o.x)*.62,y:o.y-l-7*i+(p.y-(o.y-l))*.62}));ye(s,u,"#f8fafc","rgba(71,85,105,0.45)",1),s.strokeStyle="rgba(100, 116, 139, 0.45)",s.lineWidth=Math.max(.8,1.1*i);for(let p=0;p<c;p+=2)s.beginPath(),s.moveTo(h[p].x,h[p].y),s.lineTo(u[p].x,u[p].y),s.stroke()}function $y(s,t,e,n){qi(s,t,e,n,2.4,2,"#b9bec4","rgba(71,85,105,0.45)",1),si(s,t,e-.15,n-.18,1.65,1.1,17,{top:"#cbd5e1",left:"#94a3b8",right:"#64748b",outline:"rgba(30, 41, 59, 0.55)"}),si(s,t,e-.15,n-.18,1.25,.4,5,{top:"#93c5fd",left:"#60a5fa",right:"#3b82f6",outline:"rgba(30, 41, 59, 0.4)"}),si(s,t,e+.62,n+.35,.72,.65,13,{top:"#94a3b8",left:"#e2e8f0",right:"#cbd5e1",windowColor:"#38bdf8",windowRows:2,windowCols:2})}const mo=4,fd=26,go=5,pd=25;function qy(s,t,e,n,i,o){const r=i-e,a=o-n,l=r*r+a*a;if(l<1e-6)return(s-e)**2+(t-n)**2;const c=Math.max(0,Math.min(1,((s-e)*r+(t-n)*a)/l)),d=e+c*r,h=n+c*a;return(s-d)**2+(t-h)**2}function md(s,t,e=6){return!(s.x+s.w+e<t.x||t.x+t.w+e<s.x||s.y+s.h+e<t.y||t.y+t.h+e<s.y)}function Ve(s,t,e,n,i,o){s.beginPath(),s.roundRect(t,e,n,i,o)}class jy{constructor(t,e){E(this,"canvas");E(this,"ctx");E(this,"cam",{panX:85,panY:12,zoom:1,width:1280,height:720});E(this,"cameraInitialized",!1);E(this,"hoverHit",null);E(this,"latestSnapshot",null);E(this,"activeTool","inspect");E(this,"cityLayout",null);E(this,"activePointers",new Map);E(this,"dragging",!1);E(this,"dragMoved",!1);E(this,"wasPinching",!1);E(this,"activePointerType","mouse");E(this,"dragStartX",0);E(this,"dragStartY",0);E(this,"dragOriginPanX",0);E(this,"dragOriginPanY",0);E(this,"pinchStartDist",0);E(this,"pinchStartZoom",1);E(this,"pinchStartWorld",{wx:15,wy:15});E(this,"onClickHit");E(this,"handlePointerDown",t=>{var e,n;this.activePointers.set(t.pointerId,{x:t.clientX,y:t.clientY}),this.activePointerType=t.pointerType;try{(n=(e=this.canvas).setPointerCapture)==null||n.call(e,t.pointerId)}catch{}if(this.activePointers.size===1)this.dragging=!0,this.dragMoved=!1,this.wasPinching=!1,this.dragStartX=t.clientX,this.dragStartY=t.clientY,this.dragOriginPanX=this.cam.panX,this.dragOriginPanY=this.cam.panY,this.activeTool==="inspect"&&(this.canvas.style.cursor="grabbing");else if(this.activePointers.size>=2){this.dragging=!1,this.dragMoved=!0,this.wasPinching=!0;const i=Array.from(this.activePointers.values()),o=this.canvas.getBoundingClientRect(),r=(i[0].x+i[1].x)*.5-o.left,a=(i[0].y+i[1].y)*.5-o.top;this.pinchStartDist=Math.max(10,Math.hypot(i[1].x-i[0].x,i[1].y-i[0].y)),this.pinchStartZoom=this.cam.zoom,this.pinchStartWorld=Zn(r,a,this.cam)}});E(this,"handlePointerMove",t=>{this.activePointers.has(t.pointerId)&&this.activePointers.set(t.pointerId,{x:t.clientX,y:t.clientY});const e=this.canvas.getBoundingClientRect();if(this.activePointers.size>=2){const o=Array.from(this.activePointers.values()),r=(o[0].x+o[1].x)*.5-e.left,a=(o[0].y+o[1].y)*.5-e.top,c=Math.hypot(o[1].x-o[0].x,o[1].y-o[0].y)/Math.max(10,this.pinchStartDist);this.cam.zoom=Math.max(.55,Math.min(2,this.pinchStartZoom*c));const d=_t(this.pinchStartWorld.wx,this.pinchStartWorld.wy,this.cam);this.cam.panX=Math.max(-1100,Math.min(1100,this.cam.panX+(r-d.x))),this.cam.panY=Math.max(-800,Math.min(800,this.cam.panY+(a-d.y)));return}if(this.dragging){const o=t.clientX-this.dragStartX,r=t.clientY-this.dragStartY,a=this.activePointerType==="touch"?10:5;Math.hypot(o,r)>a&&(this.dragMoved=!0),this.cam.panX=Math.max(-1100,Math.min(1100,this.dragOriginPanX+o)),this.cam.panY=Math.max(-800,Math.min(800,this.dragOriginPanY+r));return}const n=t.clientX-e.left,i=t.clientY-e.top;this.hoverHit=this.pickHit(n,i),this.hoverHit?this.canvas.style.cursor="pointer":this.canvas.style.cursor=this.activeTool==="inspect"?"grab":"crosshair"});E(this,"handlePointerUp",t=>{if(!(!this.activePointers.delete(t.pointerId)&&!this.dragging)){if(this.activePointers.size===1){const n=Array.from(this.activePointers.values())[0];this.dragging=!0,this.dragMoved=!0,this.dragStartX=n.x,this.dragStartY=n.y,this.dragOriginPanX=this.cam.panX,this.dragOriginPanY=this.cam.panY;return}if(this.dragging=!1,this.canvas.style.cursor=this.activeTool==="inspect"?"grab":"crosshair",t.type==="pointerup"&&!this.dragMoved&&!this.wasPinching){const n=this.canvas.getBoundingClientRect();if(t.clientX>=n.left&&t.clientX<=n.right&&t.clientY>=n.top&&t.clientY<=n.bottom){const i=this.pickHit(t.clientX-n.left,t.clientY-n.top);i&&this.onClickHit(i)}}this.wasPinching=!1}});E(this,"handleWheel",t=>{t.preventDefault();const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,i=t.clientY-e.top,o=Zn(n,i,this.cam),r=t.deltaY<0?1.1:.91;this.cam.zoom=Math.max(.55,Math.min(2,this.cam.zoom*r));const a=_t(o.wx,o.wy,this.cam);this.cam.panX=Math.max(-1100,Math.min(1100,this.cam.panX+(n-a.x))),this.cam.panY=Math.max(-800,Math.min(800,this.cam.panY+(i-a.y)))});this.canvas=t;const n=t.getContext("2d");if(!n)throw new Error("2D canvas context unavailable for Dispečer map.");this.ctx=n,this.onClickHit=e,this.canvas.style.touchAction="none",this.canvas.addEventListener("pointerdown",this.handlePointerDown),this.canvas.addEventListener("pointermove",this.handlePointerMove),window.addEventListener("pointerup",this.handlePointerUp),window.addEventListener("pointercancel",this.handlePointerUp),this.canvas.addEventListener("wheel",this.handleWheel,{passive:!1})}setTool(t){this.activeTool=t,this.canvas.style.cursor=t==="inspect"?"grab":"crosshair"}resize(t,e){const n=Math.max(1,t),i=Math.max(1,e),o=Math.min(window.devicePixelRatio||1,2);this.canvas.width=Math.floor(n*o),this.canvas.height=Math.floor(i*o),this.ctx.setTransform(o,0,0,o,0,0),this.cam.width=n,this.cam.height=i,!this.cameraInitialized&&n>100&&i>100&&(this.autoFitCamera(),this.cameraInitialized=!0)}autoFitCamera(){const t=Math.min((this.cam.width-180)/980,(this.cam.height-200)/500);this.cam.zoom=Math.max(.72,Math.min(1.16,t)),this.cam.panX=76*this.cam.zoom,this.cam.panY=-34*this.cam.zoom}centerOnWorld(t,e){const n=_t(t,e,{...this.cam,panX:0,panY:0}),i=this.cam.width*.5-n.x,o=this.cam.height*.5-n.y;this.cam.panX=Math.max(-1100,Math.min(1100,i)),this.cam.panY=Math.max(-800,Math.min(800,o))}zoomBy(t){const e=this.cam.width*.5,n=this.cam.height*.5,i=Zn(e,n,this.cam);this.cam.zoom=Math.max(.55,Math.min(2,this.cam.zoom*t));const o=_t(i.wx,i.wy,this.cam);this.cam.panX=Math.max(-1100,Math.min(1100,this.cam.panX+(e-o.x))),this.cam.panY=Math.max(-800,Math.min(800,this.cam.panY+(n-o.y)))}pickHit(t,e){const n=this.latestSnapshot;if(!n)return null;if(this.activeTool==="build_track"){const r=this.findNearestTrack(n,t,e,!0);if(r)return r}let i=null;const o=26*Math.max(.85,this.cam.zoom*.95);for(const r of n.stops){const a=_t(r.x,r.y,this.cam),l=(t-a.x)**2+(e-a.y)**2;l<=o*o&&(!i||l<i.distSq)&&(i={id:r.id,distSq:l})}return i?{kind:"stop",id:i.id}:this.findNearestTrack(n,t,e,!1)}findNearestTrack(t,e,n,i){const o=new Map(t.stops.map(l=>[l.id,l]));let r=null;const a=324;for(const l of t.tracks){if(i&&l.built)continue;const c=o.get(l.fromStopId),d=o.get(l.toStopId);if(!c||!d)continue;const h=_t(c.x,c.y,this.cam),u=_t(d.x,d.y,this.cam),p=qy(e,n,h.x,h.y,u.x,u.y);p<=a&&(!r||p<r.distSq)&&(r={id:l.id,distSq:p})}return r?{kind:"track",id:r.id}:null}render(t,e){this.latestSnapshot=t,this.cityLayout||(this.cityLayout=Oy(t.stops,t.tracks));const n=this.ctx,{width:i,height:o}=this.cam;n.clearRect(0,0,i,o),this.drawDaytimeGround(n);for(const c of this.cityLayout.parks)Uy(n,this.cam,c);this.drawRiver(n,e),this.drawRoadsAndBridges(n);const r=t.stops.find(c=>c.id==="hlavni_nadrazi");r&&this.drawRailwayCorridor(n,r.x,r.y);const a=new Map(t.stops.map(c=>[c.id,c]));for(const c of t.tracks)c.built||this.drawUnbuiltTrack(n,c,a,e);this.drawBuiltTracksAndJunctions(n,t.tracks,a);const l=[];for(const c of this.cityLayout.buildings)l.push({sortKey:c.wx+c.wy,draw:()=>By(n,this.cam,c)});for(const c of this.cityLayout.trees)l.push({sortKey:c.wx+c.wy,draw:()=>{const d=_t(c.wx,c.wy,this.cam);ky(n,d.x,d.y,c.radius*this.cam.zoom,c.variant)}});for(const c of t.stops)l.push({sortKey:c.x+c.y-.15,draw:()=>this.drawStopPlatformAndLandmark(n,c,t,e)});for(const c of this.cityLayout.ambientVehicles){const d=Fy(this.cityLayout.loops,c,e);l.push({sortKey:d.wx+d.wy+.05,draw:()=>Vy(n,this.cam,d.wx,d.wy,d.screenAngle,c.isBus,c.color)})}for(const c of t.vehicles)l.push({sortKey:c.x+c.y+.25,draw:()=>this.drawIsoTram(n,c,t,e)});l.sort((c,d)=>c.sortKey-d.sortKey);for(const c of l)c.draw();this.drawCollisionFreeLabels(n,t,e)}drawDaytimeGround(t){const{width:e,height:n}=this.cam,i=t.createLinearGradient(0,0,e,n);i.addColorStop(0,"#8cb76e"),i.addColorStop(.55,"#84b066"),i.addColorStop(1,"#7ea862"),t.fillStyle=i,t.fillRect(0,0,e,n),t.save(),t.strokeStyle="rgba(255, 255, 255, 0.045)",t.lineWidth=1;for(let o=-6;o<=36;o+=2){const r=_t(o,-6,this.cam),a=_t(o,36,this.cam);t.beginPath(),t.moveTo(r.x,r.y),t.lineTo(a.x,a.y),t.stroke();const l=_t(-6,o,this.cam),c=_t(36,o,this.cam);t.beginPath(),t.moveTo(l.x,l.y),t.lineTo(c.x,c.y),t.stroke()}t.restore()}drawRiver(t,e){const n=Ii.map(([r,a])=>_t(r,a,this.cam)),i=this.cam.zoom;t.save(),t.lineCap="round",t.lineJoin="round";const o=()=>{t.beginPath(),t.moveTo(n[0].x,n[0].y);for(let r=1;r<n.length-1;r++){const a=(n[r].x+n[r+1].x)*.5,l=(n[r].y+n[r+1].y)*.5;t.quadraticCurveTo(n[r].x,n[r].y,a,l)}t.lineTo(n[n.length-1].x,n[n.length-1].y)};o(),t.strokeStyle="#9ea7ad",t.lineWidth=48*i,t.stroke(),o(),t.strokeStyle="#4283a1",t.lineWidth=40*i,t.stroke(),o(),t.strokeStyle="#5aa8c9",t.lineWidth=35*i,t.stroke(),o(),t.strokeStyle="rgba(186, 230, 253, 0.35)",t.lineWidth=8*i,t.setLineDash([18*i,22*i]),t.lineDashOffset=-(e*.015)%40,t.stroke(),t.setLineDash([]),t.restore()}drawRoadsAndBridges(t){if(!this.cityLayout)return;const e=this.cam.zoom;t.save(),t.lineCap="round",t.lineJoin="round";for(const n of this.cityLayout.roads){const i=_t(n.x1,n.y1,this.cam),o=_t(n.x2,n.y2,this.cam);t.strokeStyle="#c4c9ce",t.lineWidth=(n.major?26:18)*e,t.beginPath(),t.moveTo(i.x,i.y),t.lineTo(o.x,o.y),t.stroke()}for(const n of this.cityLayout.roads){const i=_t(n.x1,n.y1,this.cam),o=_t(n.x2,n.y2,this.cam);t.strokeStyle="#6e7780",t.lineWidth=(n.major?20:13)*e,t.beginPath(),t.moveTo(i.x,i.y),t.lineTo(o.x,o.y),t.stroke()}t.strokeStyle="rgba(248, 250, 252, 0.68)",t.lineWidth=Math.max(1,1.4*e),t.setLineDash([7*e,8*e]);for(const n of this.cityLayout.roads){const i=_t(n.x1,n.y1,this.cam),o=_t(n.x2,n.y2,this.cam);t.beginPath(),t.moveTo(i.x,i.y),t.lineTo(o.x,o.y),t.stroke()}t.setLineDash([]);for(const n of this.cityLayout.bridges){const i=_t(n.x1,n.y1,this.cam),o=_t(n.x2,n.y2,this.cam),r=o.x-i.x,a=o.y-i.y,l=Math.max(1,Math.hypot(r,a)),c=-a/l*13*e,d=r/l*13*e;t.strokeStyle="#e2e8f0",t.lineWidth=Math.max(2,3.2*e),t.beginPath(),t.moveTo(i.x+c,i.y+d),t.lineTo(o.x+c,o.y+d),t.moveTo(i.x-c,i.y-d),t.lineTo(o.x-c,o.y-d),t.stroke()}t.restore()}drawRailwayCorridor(t,e,n){const i=this.cam.zoom,o=[-1.05,-1.35,-1.65];t.save();const r=_t(e-4.2,n-1.35,this.cam),a=_t(e+3.8,n-1.35,this.cam);t.strokeStyle="#9c9488",t.lineWidth=28*i,t.lineCap="butt",t.beginPath(),t.moveTo(r.x,r.y),t.lineTo(a.x,a.y),t.stroke();for(const l of o){const c=_t(e-4.2,n+l,this.cam),d=_t(e+3.8,n+l,this.cam);t.strokeStyle="#6b5344",t.lineWidth=4.5*i,t.setLineDash([2*i,4.5*i]),t.beginPath(),t.moveTo(c.x,c.y),t.lineTo(d.x,d.y),t.stroke(),t.setLineDash([]),t.strokeStyle="#cbd5e1",t.lineWidth=Math.max(1,1.4*i),t.beginPath(),t.moveTo(c.x,c.y-1.4*i),t.lineTo(d.x,d.y-1.4*i),t.moveTo(c.x,c.y+1.4*i),t.lineTo(d.x,d.y+1.4*i),t.stroke()}t.restore()}drawUnbuiltTrack(t,e,n,i){var u;const o=n.get(e.fromStopId),r=n.get(e.toStopId);if(!o||!r)return;const a=_t(o.x,o.y,this.cam),l=_t(r.x,r.y,this.cam),c=this.cam.zoom,d=((u=this.hoverHit)==null?void 0:u.kind)==="track"&&this.hoverHit.id===e.id,h=this.activeTool==="build_track";t.save(),t.lineCap="round",t.strokeStyle=d?"#facc15":h?"rgba(56, 189, 248, 0.85)":"rgba(15, 118, 110, 0.32)",t.lineWidth=(d?6:h?4.5:3)*c,t.setLineDash([8*c,7*c]),t.lineDashOffset=-(i*.025)%30,t.beginPath(),t.moveTo(a.x,a.y),t.lineTo(l.x,l.y),t.stroke(),t.setLineDash([]),t.restore()}drawBuiltTracksAndJunctions(t,e,n){const i=this.cam.zoom,o=e.filter(a=>a.built);t.save(),t.lineCap="round",t.lineJoin="round";const r=(a,l,c)=>{if(c==="bed")t.strokeStyle="rgba(20, 184, 166, 0.36)",t.lineWidth=14*i,t.beginPath(),t.moveTo(a.x,a.y),t.lineTo(l.x,l.y),t.stroke();else if(c==="groove")t.strokeStyle="#0f766e",t.lineWidth=8.5*i,t.beginPath(),t.moveTo(a.x,a.y),t.lineTo(l.x,l.y),t.stroke();else{const d=l.x-a.x,h=l.y-a.y,u=Math.max(1,Math.hypot(d,h)),p=-h/u*2.1*i,g=d/u*2.1*i;t.strokeStyle="#67e8f9",t.lineWidth=Math.max(1.2,1.8*i),t.beginPath(),t.moveTo(a.x+p,a.y+g),t.lineTo(l.x+p,l.y+g),t.moveTo(a.x-p,a.y-g),t.lineTo(l.x-p,l.y-g),t.stroke()}};for(const a of["bed","groove","rails"])for(const l of o){const c=n.get(l.fromStopId),d=n.get(l.toStopId);!c||!d||r(_t(c.x,c.y,this.cam),_t(d.x,d.y,this.cam),a)}for(const a of n.values()){const l=[];for(const h of o)if(h.fromStopId===a.id){const u=n.get(h.toStopId);u&&l.push(_t(u.x,u.y,this.cam))}else if(h.toStopId===a.id){const u=n.get(h.fromStopId);u&&l.push(_t(u.x,u.y,this.cam))}if(l.length<2)continue;const c=_t(a.x,a.y,this.cam),d=26*i;for(let h=0;h<l.length;h++)for(let u=h+1;u<l.length;u++){const p=l[h],g=l[u],v=Math.max(1,Math.hypot(p.x-c.x,p.y-c.y)),m=Math.max(1,Math.hypot(g.x-c.x,g.y-c.y)),f={x:c.x+(p.x-c.x)/v*d,y:c.y+(p.y-c.y)/v*d},y={x:c.x+(g.x-c.x)/m*d,y:c.y+(g.y-c.y)/m*d};t.strokeStyle="#22d3ee",t.lineWidth=Math.max(1.5,2.2*i),t.beginPath(),t.moveTo(f.x,f.y),t.quadraticCurveTo(c.x,c.y,y.x,y.y),t.stroke()}}t.restore()}drawStopPlatformAndLandmark(t,e,n,i){var u;e.landmark==="dolni_vitkovice"?Hy(t,this.cam,e.x+.55,e.y-.65,i):e.landmark==="karolina"?Gy(t,this.cam,e.x+.75,e.y-.75):e.landmark==="hlavni_nadrazi"?Wy(t,this.cam,e.x-.35,e.y-.95):e.landmark==="ostravar_arena"?Xy(t,this.cam,e.x-.55,e.y+.55):e.landmark==="vozovna"&&$y(t,this.cam,e.x-.45,e.y-.85);const o=_t(e.x,e.y,this.cam),r=this.cam.zoom,a=((u=this.hoverHit)==null?void 0:u.kind)==="stop"&&this.hoverHit.id===e.id,l=e.built&&e.waiting>e.capacity,c=n.activeEvent&&n.activeEvent.targetStopId===e.id;if(t.save(),c){const p=.5+.5*Math.sin(i*.007);t.strokeStyle=n.activeEvent.phase==="warning"?`rgba(250, 204, 21, ${(.45+p*.45).toFixed(2)})`:`rgba(249, 115, 22, ${(.55+p*.45).toFixed(2)})`,t.lineWidth=3*r,t.beginPath(),t.ellipse(o.x,o.y,(19+p*7)*r,(11+p*4)*r,0,0,Math.PI*2),t.stroke()}const d=(a?13:10)*r,h=(a?7.5:5.8)*r;if(t.fillStyle=e.built?l?"#ef4444":e.upgraded?"#2563eb":"#0f766e":"rgba(15, 23, 42, 0.65)",t.beginPath(),t.ellipse(o.x,o.y,d,h,0,0,Math.PI*2),t.fill(),t.strokeStyle=a?"#fde047":e.built?"#f8fafc":"#94a3b8",t.lineWidth=(a?2.4:1.7)*r,e.built||t.setLineDash([3*r,3*r]),t.stroke(),t.setLineDash([]),e.built&&e.upgraded&&(t.fillStyle="rgba(186, 230, 253, 0.85)",t.strokeStyle="#1e3a8a",t.lineWidth=1,t.fillRect(o.x-8*r,o.y-13*r,16*r,4.5*r),t.strokeRect(o.x-8*r,o.y-13*r,16*r,4.5*r)),e.built&&e.waiting>=.5){const p=Math.min(28,Math.max(2,Math.round(e.waiting*.45))),g=["#ef4444","#2563eb","#f59e0b","#10b981","#8b5cf6","#ec4899","#334155"],v=Math.min(8,Math.max(3,Math.ceil(p/3)));for(let m=0;m<p;m++){const f=Math.floor(m/v),y=m%v,b=o.x+(-18+y*5.2+f%2*2.2)*r,x=o.y+(9+f*4.1)*r+Math.sin(i*.004+m*1.3)*.6*r,w=g[(m+e.id.length)%g.length];this.drawIsoMiniPedestrian(t,b,x,r,w,.96)}}t.restore()}drawIsoMiniPedestrian(t,e,n,i,o,r){const a=Math.max(.75,i);t.save(),t.globalAlpha=r,t.fillStyle="rgba(15, 23, 42, 0.28)",t.beginPath(),t.ellipse(e+.8*a,n+.5*a,2.2*a,1.1*a,0,0,Math.PI*2),t.fill(),t.fillStyle=o,t.fillRect(e-1.3*a,n-4.2*a,2.6*a,3.8*a),t.fillStyle="#fde68a",t.beginPath(),t.arc(e,n-5.3*a,1.35*a,0,Math.PI*2),t.fill(),t.strokeStyle="rgba(15, 23, 42, 0.65)",t.lineWidth=.6,t.stroke(),t.restore()}drawIsoTram(t,e,n,i){const o=_t(e.x,e.y,this.cam),r=this.cam.zoom,a=n.lines.find(g=>g.id===e.lineId),l=bh(Math.cos(e.headingRad),Math.sin(e.headingRad));if(t.save(),e.dwellRemainingMin>.01){const g=.5+.5*Math.sin(i*.01);t.strokeStyle=`rgba(34, 211, 238, ${(.35+g*.45).toFixed(2)})`,t.lineWidth=2*r,t.beginPath(),t.ellipse(o.x,o.y,16*r,9*r,0,0,Math.PI*2),t.stroke();const v=["#f59e0b","#ef4444","#10b981","#3b82f6"],m=-Math.sin(l),f=Math.cos(l),y=Math.cos(l),b=Math.sin(l);for(let x=0;x<4;x++){const w=(i*85e-5+x*.25)%1,M=(1-w)*18*r+5*r,T=(x-1.5)*6*r,R=o.x+m*M+y*T,S=o.y+f*M+b*T,_=w<.15?w/.15:w>.82?(1-w)/.18:1;this.drawIsoMiniPedestrian(t,R,S,r*1.05,v[x],_)}for(let x=0;x<3;x++){const w=(i*75e-5+x*.33+.12)%1,M=w*20*r+5*r,T=(x-1)*7.5*r,R=o.x-m*M+y*T,S=o.y-f*M+b*T,_=w<.12?w/.12:w>.72?(1-w)/.28:1;this.drawIsoMiniPedestrian(t,R,S,r*1.05,v[(x+2)%4],_)}}t.translate(o.x,o.y-2*r),t.rotate(l),e.modelId==="t3_pair"?(this.drawSingleTramCar(t,-13*r,0,21*r,8.2*r,"t3",r),this.drawSingleTramCar(t,11*r,0,21*r,8.2*r,"t3",r)):e.modelId==="stadler_nova"?(this.drawSingleTramCar(t,-11.5*r,0,21*r,8.6*r,"nova",r),t.fillStyle="#0f172a",t.fillRect(-2.5*r,-3.5*r,5*r,7*r),this.drawSingleTramCar(t,11.5*r,0,21*r,8.6*r,"nova",r)):e.modelId==="vario_lf"?this.drawSingleTramCar(t,0,0,27*r,8.5*r,"vario",r):this.drawSingleTramCar(t,0,0,23*r,8.2*r,"t3",r),t.restore();const c=(a==null?void 0:a.numberLabel)??"D",d=(a==null?void 0:a.color)??"#475569",h=o.x,u=o.y-19*r,p=Math.max(15,16*r);t.save(),t.fillStyle="rgba(15, 23, 42, 0.35)",Ve(t,h-p*.5+1,u-p*.5+2,p,p,4),t.fill(),t.fillStyle=d,Ve(t,h-p*.5,u-p*.5,p,p,4),t.fill(),t.strokeStyle="#ffffff",t.lineWidth=1.4,t.stroke(),t.fillStyle="#ffffff",t.font=`800 ${Math.round(Math.max(10,11*r))}px "Inter","Segoe UI",sans-serif`,t.textAlign="center",t.textBaseline="middle",t.fillText(c,h,u+.5),t.restore()}drawSingleTramCar(t,e,n,i,o,r,a){const l=e-i*.5,c=n-o*.5;t.fillStyle="rgba(15, 23, 42, 0.32)",Ve(t,l+1.5*a,c+2.8*a,i,o,2.5*a),t.fill();const d=r==="nova"?"#06b6d4":"#f8fafc",h=r==="nova"?"#0f172a":r==="vario"?"#0284c7":"#2563eb",u=r==="nova"?"#1e293b":r==="vario"?"#bae6fd":"#e2e8f0";t.fillStyle=d,Ve(t,l,c,i,o,2.5*a),t.fill(),t.fillStyle=h,t.fillRect(l+1*a,c+o*.55,i-2*a,o*.42),r==="t3"&&(t.fillStyle="#facc15",t.fillRect(l+1.5*a,c+o*.46,i-3*a,o*.14)),t.fillStyle=u,Ve(t,l+2*a,c+1.1*a,i-4*a,o*.46,1.5*a),t.fill(),t.fillStyle="#0f172a";const p=4,g=(i-7*a)/p;for(let f=0;f<p;f++)t.fillRect(l+3.2*a+f*g,c+o*.2,g*.7,o*.25);t.fillStyle="#38bdf8",t.fillRect(l+i-2.6*a,c+o*.18,1.8*a,o*.64),t.strokeStyle="rgba(15, 23, 42, 0.78)",t.lineWidth=Math.max(1,1.1*a),Ve(t,l,c,i,o,2.5*a),t.stroke();const v=e,m=n-o*.1;t.strokeStyle="#f59e0b",t.lineWidth=Math.max(.9,1.1*a),t.beginPath(),t.moveTo(v-3*a,m),t.lineTo(v,m-2.3*a),t.lineTo(v+3*a,m),t.lineTo(v,m+2.3*a),t.closePath(),t.stroke()}drawCollisionFreeLabels(t,e,n){var u,p,g;const{width:i,height:o}=this.cam,r=[{x:0,y:0,w:330,h:175},{x:Math.max(0,i-375),y:0,w:375,h:145},{x:i*.5-325,y:Math.max(0,o-102),w:650,h:102},{x:Math.max(0,i-255),y:Math.max(0,o-214),w:255,h:214}],a=(v,m,f,y,b)=>{for(const[M,T]of b){const R=Math.max(12,Math.min(i-f-12,v-f*.5+M)),S=Math.max(12,Math.min(o-y-12,m-y+T)),_={x:R,y:S,w:f,h:y};if(r.every(C=>!md(_,C,8)))return r.push(_),{x:R,y:S}}for(let M=34;M<=180;M+=26)for(let T=0;T<12;T++){const R=T/12*Math.PI*2-Math.PI*.5,S=Math.max(12,Math.min(i-f-12,v-f*.5+Math.cos(R)*M)),_=Math.max(12,Math.min(o-y-12,m-y*.5+Math.sin(R)*M)),C={x:S,y:_,w:f,h:y};if(r.every(I=>!md(C,I,6)))return r.push(C),{x:S,y:_}}const x=Math.max(12,Math.min(i-f-12,v-f*.5)),w=Math.max(12,Math.min(o-y-12,m-y-36));return r.push({x,y:w,w:f,h:y}),{x,y:w}},l=[[0,-36],[0,-64],[-64,-34],[64,-34],[0,44],[88,10],[-88,10],[0,-92],[96,-58],[-96,-58]],c=[...e.stops].filter(v=>v.built).sort((v,m)=>{const f=v.waiting>v.capacity?1:0;return(m.waiting>m.capacity?1:0)-f});for(const v of c){const m=_t(v.x,v.y,this.cam);if(m.x<-80||m.x>i+80||m.y<-60||m.y>o+60)continue;const f=v.waiting>v.capacity,y=((u=this.hoverHit)==null?void 0:u.kind)==="stop"&&this.hoverHit.id===v.id;t.font=f?'800 10.5px "Inter","Segoe UI",sans-serif':'700 10.5px "Inter","Segoe UI",sans-serif';const b=f?`${v.name}: ${Math.round(v.waiting)}/${v.capacity}`:v.name,x=Math.max(f?160:144,Math.ceil(t.measureText(b).width+22)),w=f?44:34,M=a(m.x,m.y,x,w,l);this.drawStopOccupancyBubble(t,v,m,M,x,w,f,y,n)}const d=Px.filter(v=>["blk_privoz","blk_centrum","blk_karolina","blk_dov","blk_poruba","blk_dubina"].includes(v.id));t.font='800 11px "Inter","Segoe UI",sans-serif';for(const v of d){const m=_t(v.x,v.y,this.cam);if(m.x<-100||m.x>i+100||m.y<-60||m.y>o+60)continue;const f=Math.ceil(t.measureText(v.name).width+20),y=22,b=a(m.x,m.y,f,y,[[0,32],[0,-24],[58,22],[-58,22],[0,58],[0,-52]]);t.save(),t.fillStyle="rgba(15, 23, 42, 0.32)",Ve(t,b.x+1,b.y+2,f,y,5),t.fill(),t.fillStyle="rgba(20, 46, 78, 0.94)",Ve(t,b.x,b.y,f,y,5),t.fill(),t.strokeStyle="rgba(125, 211, 252, 0.72)",t.lineWidth=1.2,t.stroke(),t.fillStyle="#f8fafc",t.font='800 11px "Inter","Segoe UI",sans-serif',t.textAlign="center",t.textBaseline="middle",t.fillText(v.name,b.x+f*.5,b.y+y*.5+.5),t.restore()}for(const v of e.stops){if(v.built)continue;const m=_t(v.x,v.y,this.cam);if(m.x<-80||m.x>i+80||m.y<-60||m.y>o+60)continue;const f=((p=this.hoverHit)==null?void 0:p.kind)==="stop"&&this.hoverHit.id===v.id,y=f||this.activeTool==="build_stop",b=y?`+ ${v.name} (${Math.round(Li/1e3)} tis.)`:v.name;t.font='700 10.5px "Inter","Segoe UI",sans-serif';const x=Math.ceil(t.measureText(b).width+16),w=21,M=a(m.x,m.y,x,w,[[0,-24],[-38,-28],[0,30],[48,-22],[-48,-22]]);t.save(),t.fillStyle=y?"rgba(15, 23, 42, 0.88)":"rgba(248, 250, 252, 0.88)",Ve(t,M.x,M.y,x,w,6),t.fill(),t.strokeStyle=f?"#fde047":y?"#38bdf8":"rgba(100, 116, 139, 0.55)",t.lineWidth=1.1,t.stroke(),t.fillStyle=y?"#f8fafc":"#334155",t.textAlign="center",t.textBaseline="middle",t.fillText(b,M.x+x*.5,M.y+w*.5),t.restore()}const h=new Map(e.stops.map(v=>[v.id,v]));for(const v of e.tracks){if(v.built)continue;const m=((g=this.hoverHit)==null?void 0:g.kind)==="track"&&this.hoverHit.id===v.id;if(!m&&this.activeTool!=="build_track")continue;const f=h.get(v.fromStopId),y=h.get(v.toStopId);if(!f||!y)continue;const b=_t(f.x,f.y,this.cam),x=_t(y.x,y.y,this.cam),w=(b.x+x.x)*.5,M=(b.y+x.y)*.5,T=`+ Trať (${Math.round(He/1e3)} tis. Kč)`;t.font='700 10.5px "Inter","Segoe UI",sans-serif';const R=Math.ceil(t.measureText(T).width+16),S=21,_=a(w,M,R,S,[[0,10],[0,-18],[45,0],[-45,0],[0,32]]);t.save(),t.fillStyle=m?"rgba(146, 64, 14, 0.95)":"rgba(15, 23, 42, 0.88)",Ve(t,_.x,_.y,R,S,6),t.fill(),t.strokeStyle=m?"#fde047":"#38bdf8",t.lineWidth=1.2,t.stroke(),t.fillStyle="#f8fafc",t.textAlign="center",t.textBaseline="middle",t.fillText(T,_.x+R*.5,_.y+S*.5),t.restore()}}drawStopOccupancyBubble(t,e,n,i,o,r,a,l,c){const d=Math.round(e.waiting),h=Math.min(1,e.waiting/Math.max(1,e.capacity));t.save();const u=i.x+o*.5,p=i.y+r*.5;if(t.strokeStyle=a?"rgba(220, 38, 38, 0.75)":"rgba(30, 41, 59, 0.45)",t.lineWidth=1.3,t.beginPath(),t.moveTo(u,p),t.lineTo(n.x,n.y),t.stroke(),t.fillStyle="rgba(15, 23, 42, 0.25)",Ve(t,i.x+1.5,i.y+2.5,o,r,8),t.fill(),t.fillStyle=a?"#fff1f2":"#f8fafc",Ve(t,i.x,i.y,o,r,8),t.fill(),t.strokeStyle=l?"#eab308":a?"#ef4444":"rgba(100, 116, 139, 0.55)",t.lineWidth=a||l?1.8:1.1,t.stroke(),a){const g=.75+.25*Math.sin(c*.01);t.fillStyle=`rgba(220, 38, 38, ${g.toFixed(2)})`,t.font='800 10.5px "Inter","Segoe UI",sans-serif',t.textAlign="left",t.textBaseline="top",t.fillText(`${e.name}: ${d}/${e.capacity}`,i.x+8,i.y+5),t.fillStyle="#dc2626",t.font='900 10.5px "Inter","Segoe UI",sans-serif',t.fillText("⚠ [PŘEPLNĚNO!]",i.x+8,i.y+18),this.drawSegmentedBar(t,i.x+8,i.y+33,o-16,5,1)}else{t.fillStyle="#0f172a",t.font='700 10.5px "Inter","Segoe UI",sans-serif',t.textAlign="left",t.textBaseline="top",t.fillText(e.name,i.x+8,i.y+4);const g=i.x+10,v=i.y+20;t.fillStyle="#334155";for(let f=0;f<3;f++){const y=g+f*5;t.beginPath(),t.arc(y,v,1.7,0,Math.PI*2),t.fill(),t.fillRect(y-1.5,v+2,3,4.5)}const m=Math.max(66,o-82);this.drawSegmentedBar(t,i.x+28,i.y+20,m,7,h),t.fillStyle="#475569",t.font='700 9.5px "Inter","Segoe UI",sans-serif',t.textAlign="right",t.fillText(`${d}/${e.capacity}`,i.x+o-7,i.y+18.5)}if(l&&this.activeTool==="build_stop"&&!e.upgraded){const g=`+ Přístřešek (${Math.round(Nn/1e3)} tis.)`;t.fillStyle="#1e3a8a",Ve(t,i.x+4,i.y-18,o-8,16,4),t.fill(),t.fillStyle="#e0f2fe",t.font='700 9.5px "Inter","Segoe UI",sans-serif',t.textAlign="center",t.textBaseline="middle",t.fillText(g,i.x+o*.5,i.y-10)}t.restore()}drawSegmentedBar(t,e,n,i,o,r){const c=(i-10.5)/8,d=Math.ceil(r*8);for(let h=0;h<8;h++){let u="#cbd5e1";h<d&&(h<3?u="#22c55e":h<5?u="#eab308":h<7?u="#f97316":u="#ef4444"),t.fillStyle=u,t.fillRect(e+h*(c+1.5),n,c,o)}}renderMinimap(t,e,n){const i=t.getContext("2d");if(!i)return;const o=t.clientWidth||176,r=t.clientHeight||126,a=Math.min(window.devicePixelRatio||1,2),l=Math.floor(o*a),c=Math.floor(r*a);(t.width!==l||t.height!==c)&&(t.width=l,t.height=c),i.setTransform(a,0,0,a,0,0),i.fillStyle="#0c1c2b",i.fillRect(0,0,o,r);const d=o*.5,h=r*.5;i.strokeStyle="rgba(45, 212, 191, 0.16)",i.lineWidth=1;for(const x of[20,40,62,86])i.beginPath(),i.arc(d,h,x,0,Math.PI*2),i.stroke();i.beginPath(),i.moveTo(0,h),i.lineTo(o,h),i.moveTo(d,0),i.lineTo(d,r),i.stroke();const u=(x,w)=>({x:(x-mo)/(fd-mo)*o,y:(w-go)/(pd-go)*r});i.strokeStyle="rgba(56, 189, 248, 0.38)",i.lineWidth=4,i.beginPath(),Ii.forEach(([x,w],M)=>{const T=u(x,w);M===0?i.moveTo(T.x,T.y):i.lineTo(T.x,T.y)}),i.stroke();const p=new Map(e.stops.map(x=>[x.id,x]));for(const x of e.tracks){const w=p.get(x.fromStopId),M=p.get(x.toStopId);if(!w||!M)continue;const T=u(w.x,w.y),R=u(M.x,M.y);i.strokeStyle=x.built?"#22d3ee":"rgba(148, 163, 184, 0.25)",i.lineWidth=x.built?2.1:1,i.beginPath(),i.moveTo(T.x,T.y),i.lineTo(R.x,R.y),i.stroke()}const g=.5+.5*Math.sin(n*.01);for(const x of e.stops){const w=u(x.x,x.y),M=x.built&&x.waiting>x.capacity;i.fillStyle=M?"#ef4444":x.built?"#5eead4":"rgba(148, 163, 184, 0.5)",i.beginPath(),i.arc(w.x,w.y,M?3.2+g:x.built?2.6:1.7,0,Math.PI*2),i.fill()}for(const x of e.vehicles){const w=u(x.x,x.y);i.fillStyle="#fde047",i.beginPath(),i.arc(w.x,w.y,2.5,0,Math.PI*2),i.fill()}const v=Zn(0,0,this.cam),m=Zn(this.cam.width,0,this.cam),f=Zn(this.cam.width,this.cam.height,this.cam),y=Zn(0,this.cam.height,this.cam),b=[v,m,f,y].map(x=>u(x.wx,x.wy));i.strokeStyle="rgba(248, 250, 252, 0.52)",i.lineWidth=1,i.beginPath(),i.moveTo(b[0].x,b[0].y);for(let x=1;x<b.length;x++)i.lineTo(b[x].x,b[x].y);i.closePath(),i.stroke()}minimapPointToWorld(t,e,n,i){const o=Math.max(0,Math.min(1,t/Math.max(1,n))),r=Math.max(0,Math.min(1,e/Math.max(1,i)));return{wx:mo+o*(fd-mo),wy:go+r*(pd-go)}}dispose(){this.canvas.removeEventListener("pointerdown",this.handlePointerDown),this.canvas.removeEventListener("pointermove",this.handlePointerMove),window.removeEventListener("pointerup",this.handlePointerUp),window.removeEventListener("pointercancel",this.handlePointerUp),this.canvas.removeEventListener("wheel",this.handleWheel)}}const Ky={t3_solo:"./assets/shop/t3-solo.png",t3_pair:"./assets/shop/t3-souprava.png",vario_lf:"./assets/shop/variolf.png",stadler_nova:"./assets/shop/stadler-nova.png",depot_lv2:"./assets/shop/vozovna-lv2.png",modern_stop:"./assets/shop/zastavka-modern.png"};function Gr(s,t){return`
    <div class="dpo-shop-visual">
      <img src="${Ky[s]}" alt="${t}" loading="eager" decoding="async" />
    </div>
  `}function We(s){return`${Math.round(s).toLocaleString("cs-CZ").replace(/\u00a0/g," ")} Kč`}function Yy(){if(typeof document>"u"||document.getElementById("dpo-shop-aaa-styles"))return;const s=document.createElement("style");s.id="dpo-shop-aaa-styles",s.textContent=`
    .dpo-shop-panel * { box-sizing: border-box; }
    .dpo-shop-nav {
      display: flex;
      gap: 6px;
      padding: 0 22px;
      background: rgba(16, 28, 40, 0.88);
      border-bottom: 1px solid rgba(140, 175, 205, 0.2);
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .dpo-shop-tab {
      position: relative;
      padding: 11px 16px;
      background: transparent;
      border: none;
      border-bottom: 3px solid transparent;
      color: #94a3b8;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      cursor: pointer;
      transition: color 0.16s ease, border-color 0.16s ease, background 0.16s ease;
    }
    .dpo-shop-tab:hover {
      color: #e2e8f0;
      background: rgba(56, 189, 248, 0.08);
    }
    .dpo-shop-tab.is-active {
      color: #ffffff;
      border-bottom-color: #22d3ee;
      background: linear-gradient(180deg, rgba(14, 165, 233, 0.16), rgba(34, 211, 238, 0.06));
    }
    .dpo-shop-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }
    @media (max-width: 980px) {
      .dpo-shop-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      .dpo-shop-grid { grid-template-columns: minmax(0, 1fr); }
    }
    .dpo-shop-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 13px 15px 12px;
      border-radius: 12px;
      background: linear-gradient(175deg, rgba(34, 51, 66, 0.94) 0%, rgba(25, 38, 50, 0.96) 100%);
      border: 1px solid rgba(140, 175, 205, 0.25);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 10px 24px rgba(2, 6, 23, 0.35);
      gap: 8px;
      min-width: 0;
      transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
    }
    .dpo-shop-card:hover {
      transform: translateY(-2px);
      border-color: rgba(56, 189, 248, 0.5);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 14px 30px rgba(2, 6, 23, 0.5);
    }
    .dpo-shop-card.is-locked {
      border-color: rgba(245, 158, 11, 0.34);
    }
    .dpo-shop-visual {
      width: 100%;
      height: 118px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #1f2c38;
      border-radius: 9px;
      overflow: hidden;
      padding: 4px;
    }
    .dpo-shop-visual img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
      mask-image: radial-gradient(ellipse 92% 88% at 50% 50%, #000 72%, transparent 100%);
      -webkit-mask-image: radial-gradient(ellipse 92% 88% at 50% 50%, #000 72%, transparent 100%);
    }
    .dpo-btn-buy {
      padding: 7px 14px;
      border-radius: 7px;
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0.02em;
      border: 1px solid rgba(134, 239, 172, 0.45);
      background: linear-gradient(180deg, #22c55e 0%, #15803d 100%);
      color: #ffffff;
      text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35);
      box-shadow: 0 3px 10px rgba(21, 128, 61, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25);
      cursor: pointer;
      white-space: nowrap;
      transition: filter 0.14s ease, transform 0.1s ease;
    }
    .dpo-btn-buy:hover:not(:disabled) { filter: brightness(1.1); }
    .dpo-btn-buy:active:not(:disabled) { transform: translateY(1px); }
    .dpo-btn-upgrade {
      padding: 7px 14px;
      border-radius: 7px;
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0.02em;
      border: 1px solid rgba(253, 186, 116, 0.45);
      background: linear-gradient(180deg, #f59e0b 0%, #c2410c 100%);
      color: #ffffff;
      text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35);
      box-shadow: 0 3px 10px rgba(194, 65, 12, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25);
      cursor: pointer;
      white-space: nowrap;
      transition: filter 0.14s ease, transform 0.1s ease;
    }
    .dpo-btn-upgrade:hover:not(:disabled) { filter: brightness(1.1); }
    .dpo-btn-buy:disabled, .dpo-btn-upgrade:disabled {
      cursor: not-allowed;
      background: linear-gradient(180deg, rgba(51, 65, 85, 0.85), rgba(30, 41, 59, 0.9));
      border-color: rgba(148, 163, 184, 0.25);
      color: #94a3b8;
      box-shadow: none;
      text-shadow: none;
    }
  `,document.head.appendChild(s)}class Zy{constructor(t,e){E(this,"backdrop");E(this,"budgetEl");E(this,"depotMetaEl");E(this,"bodyEl");E(this,"fleetFooterEl");E(this,"tabButtons",new Map);E(this,"callbacks");E(this,"visible",!1);E(this,"activeTab","trams");E(this,"targetLineForPurchase","line_1");E(this,"editingLineId","line_1");E(this,"latestSnapshot",null);E(this,"lastBodySignature","");this.callbacks=e,Yy(),this.backdrop=document.createElement("div"),this.backdrop.dataset.role="dispecer-shop-modal",this.backdrop.style.cssText=["position:fixed","inset:0","z-index:260","display:none","align-items:center","justify-content:center","padding:16px","box-sizing:border-box","background:rgba(4,10,18,0.72)","backdrop-filter:blur(12px)",'font-family:"Inter","Segoe UI",system-ui,sans-serif',"color:#f8fafc"].join(";"),this.backdrop.innerHTML=`
      <div class="dpo-shop-panel" style="width:min(94vw,1220px);max-width:1220px;max-height:90vh;box-sizing:border-box;display:flex;flex-direction:column;border-radius:16px;background:linear-gradient(175deg,rgba(24,38,52,0.97),rgba(15,24,35,0.98));border:1px solid rgba(140,175,205,0.34);box-shadow:0 28px 72px rgba(0,0,0,0.75);overflow:hidden;">
        <header style="flex-shrink:0;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 22px;background:linear-gradient(180deg,rgba(32,50,68,0.95),rgba(20,34,48,0.92));border-bottom:1px solid rgba(140,175,205,0.22);flex-wrap:wrap;">
          <div style="min-width:0;">
            <div style="font-size:1.22rem;font-weight:800;letter-spacing:0.03em;color:#f8fafc;">DPO OSTRAVA • OBCHOD &amp; VOZOVNA</div>
            <div style="font-size:0.72rem;color:#94a3b8;letter-spacing:0.06em;font-weight:700;">VOZOVÝ PARK &amp; UPGRADY</div>
          </div>
          <div style="text-align:right;min-width:0;">
            <div style="font-size:1.1rem;font-weight:800;color:#4ade80;font-variant-numeric:tabular-nums;" data-role="shop-budget">ROZPOČET: 10 000 000 Kč</div>
            <div style="font-size:0.74rem;color:#cbd5e1;" data-role="shop-depot-meta">VOZOVNA KŘIVÁ (Úroveň 1 • Kapacita: 2/5 vozů)</div>
          </div>
        </header>

        <nav class="dpo-shop-nav">
          <button type="button" class="dpo-shop-tab" data-shop-tab="trams">TRAMVAJE</button>
          <button type="button" class="dpo-shop-tab" data-shop-tab="depot">VOZOVNY &amp; BUDOVY</button>
          <button type="button" class="dpo-shop-tab" data-shop-tab="stops">ZASTÁVKY</button>
          <button type="button" class="dpo-shop-tab" data-shop-tab="lines">SPRÁVA LINEK</button>
        </nav>

        <div data-role="shop-body" style="flex:1;min-height:0;overflow-y:auto;padding:16px 22px;"></div>

        <footer style="flex-shrink:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 22px;background:rgba(12,20,30,0.94);border-top:1px solid rgba(140,175,205,0.2);flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;min-width:0;">
            <button type="button" data-role="shop-close" style="padding:7px 14px;border-radius:8px;border:1px solid rgba(140,175,205,0.35);background:rgba(36,52,69,0.92);color:#f8fafc;font-size:0.8rem;font-weight:700;cursor:pointer;">Zpět na mapu [Esc]</button>
            <span data-role="shop-fleet-footer" style="font-size:0.8rem;color:#cbd5e1;font-weight:600;"></span>
          </div>
          <span style="font-size:0.73rem;color:#94a3b8;">Kliknutím na zastávku/kolej na mapě lze také stavět přímo.</span>
        </footer>
      </div>
    `,t.appendChild(this.backdrop),this.budgetEl=this.backdrop.querySelector('[data-role="shop-budget"]'),this.depotMetaEl=this.backdrop.querySelector('[data-role="shop-depot-meta"]'),this.bodyEl=this.backdrop.querySelector('[data-role="shop-body"]'),this.fleetFooterEl=this.backdrop.querySelector('[data-role="shop-fleet-footer"]');const n=["trams","depot","stops","lines"];for(const i of n){const o=this.backdrop.querySelector(`[data-shop-tab="${i}"]`);this.tabButtons.set(i,o),o.addEventListener("click",()=>{this.activeTab=i,this.render()})}this.backdrop.querySelector('[data-role="shop-close"]').addEventListener("click",()=>{this.callbacks.onClose()})}isVisible(){return this.visible}open(t,e){this.activeTab=t,this.latestSnapshot=e,this.visible=!0,this.backdrop.style.display="flex",this.render()}close(){this.visible=!1,this.backdrop.style.display="none"}computeBodySignature(t){const e=[t.budgetCzk>=4e5?1:0,t.budgetCzk>=5e5?1:0,t.budgetCzk>=6e5?1:0,t.budgetCzk>=15e5?1:0,t.budgetCzk>=28e5?1:0,t.budgetCzk>=32e5?1:0,t.budgetCzk>=4e6?1:0,t.budgetCzk>=5e6?1:0].join(""),n=t.tracks.filter(r=>r.built).length,i=t.stops.filter(r=>r.built).length,o=t.stops.filter(r=>r.upgraded).length;return`${this.activeTab}|${t.depot.level}|${t.vehicles.length}|${n}|${i}|${o}|${t.lines.length}|${e}`}updateSnapshot(t){if(this.latestSnapshot=t,this.visible&&(this.renderHeaderAndFooter(t),this.activeTab!=="lines")){const e=this.computeBodySignature(t);e!==this.lastBodySignature&&(this.lastBodySignature=e,this.renderBody(t))}}render(){if(this.latestSnapshot){for(const[t,e]of this.tabButtons.entries()){const n=t===this.activeTab;e.classList.toggle("is-active",n)}this.renderHeaderAndFooter(this.latestSnapshot),this.lastBodySignature=this.computeBodySignature(this.latestSnapshot),this.renderBody(this.latestSnapshot)}}renderHeaderAndFooter(t){this.budgetEl.textContent=`ROZPOČET: ${We(t.budgetCzk)}`,this.budgetEl.style.color=t.budgetCzk>=1e6?"#4ade80":"#facc15",this.depotMetaEl.textContent=`${t.depot.name.toUpperCase()} (Úroveň ${t.depot.level} • Kapacita: ${t.vehicles.length}/${t.depot.capacity} vozů)`;const e=new Map;for(const i of t.vehicles)e.set(i.modelId,(e.get(i.modelId)??0)+1);const n=[];for(const i of jc){const o=e.get(i)??0;o>0&&n.push(`${o}× ${zi[i].shortName}`)}this.fleetFooterEl.textContent=`${n.join(", ")||"Žádné vozy"} • Celkem ${t.vehicles.length}/${t.depot.capacity} vozů`}renderBody(t){this.activeTab==="trams"?this.renderTramsTab(t):this.activeTab==="depot"?this.renderDepotTab(t):this.activeTab==="stops"?this.renderStopsTab(t):this.renderLinesTab(t)}renderTramsTab(t){var l,c;const e=t.lines.map(d=>`<option value="${d.id}" ${d.id===this.targetLineForPurchase?"selected":""}>Linka ${d.numberLabel} (${d.stopIds.length} zast.)</option>`).join(""),n=jc.map(d=>{const h=zi[d],u=t.depot.level<h.requiredDepotLevel,p=t.vehicles.length>=t.depot.capacity,g=t.budgetCzk>=h.priceCzk,v=u||p||!g,m=u?`KOUPIT (Vyžaduje Vozovnu úr. ${h.requiredDepotLevel})`:p?"Vozovna plná":"KOUPIT";return`
        <div class="dpo-shop-card ${u?"is-locked":""}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="font-size:0.98rem;font-weight:800;color:#f8fafc;">${h.name}</div>
            ${u?'<span style="font-size:0.66rem;padding:2px 8px;border-radius:999px;background:rgba(245,158,11,0.2);border:1px solid rgba(245,158,11,0.45);color:#fde68a;font-weight:700;white-space:nowrap;">Zamčeno</span>':""}
          </div>
          ${Gr(d,h.name)}
          <div style="font-size:0.74rem;color:#cbd5e1;line-height:1.35;">
            Kapacita: <b>${h.capacity}</b> cestujících • Spolehlivost: <b>${h.reliabilityPct}%</b> • Provoz: <b>${We(h.dailyCostCzk)}/den</b>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid rgba(140,175,205,0.16);">
            <div style="font-size:1rem;font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">${We(h.priceCzk)}</div>
            <button type="button" class="dpo-btn-buy" data-buy-tram="${d}" ${v?"disabled":""}>${m}</button>
          </div>
        </div>
      `}).join(""),i=t.depot.level>=2,o=t.budgetCzk>=ii,r=t.stops.find(d=>d.built&&!d.upgraded);this.bodyEl.innerHTML=`
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
        <div style="font-size:0.78rem;color:#cbd5e1;">Vypravit nově zakoupený vůz na linku:</div>
        <select data-role="shop-target-line" style="padding:5px 10px;border-radius:7px;background:#162433;color:#f8fafc;border:1px solid rgba(56,189,248,0.45);font-size:0.78rem;font-weight:600;">
          ${e}
        </select>
      </div>
      <div class="dpo-shop-grid">
        ${n}
        <div class="dpo-shop-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="font-size:0.98rem;font-weight:800;color:#f8fafc;">Vozovna Křivá • Úroveň 2</div>
          </div>
          ${Gr("depot_lv2","Vozovna Křivá Úroveň 2")}
          <div style="font-size:0.74rem;color:#cbd5e1;line-height:1.35;">+5 slotů pro vozy • Odemyká Stadler • Rychlejší údržba</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid rgba(140,175,205,0.16);">
            <div style="font-size:1rem;font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">${We(ii)}</div>
            <button type="button" class="dpo-btn-upgrade" data-role="shop-upgrade-depot" ${i||!o?"disabled":""}>${i?"VYLEPŠENO (Úr. 2)":"VYLEPŠIT"}</button>
          </div>
        </div>
        <div class="dpo-shop-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="font-size:0.98rem;font-weight:800;color:#f8fafc;">Moderní zastávka s přístřeškem</div>
          </div>
          ${Gr("modern_stop","Moderní zastávka s přístřeškem")}
          <div style="font-size:0.74rem;color:#cbd5e1;line-height:1.35;">Kapacita: +35 cestujících • Nástup +20% (${r?`cíl: ${r.name}`:"všechny modernizovány"})</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid rgba(140,175,205,0.16);">
            <div style="font-size:1rem;font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">${We(Nn)}</div>
            <button type="button" class="dpo-btn-buy" data-role="shop-quick-stop-upgrade" ${!r||t.budgetCzk<Nn?"disabled":""}>${r?"KOUPIT":"HOTOVO"}</button>
          </div>
        </div>
      </div>
    `;const a=this.bodyEl.querySelector('[data-role="shop-target-line"]');a==null||a.addEventListener("change",()=>{this.targetLineForPurchase=a.value}),this.bodyEl.querySelectorAll("[data-buy-tram]").forEach(d=>{d.addEventListener("click",()=>{const h=d.dataset.buyTram,u=this.callbacks.onBuyTram(h,this.targetLineForPurchase);this.callbacks.onNotify(u),this.render()})}),(l=this.bodyEl.querySelector('[data-role="shop-upgrade-depot"]'))==null||l.addEventListener("click",()=>{const d=this.callbacks.onUpgradeDepot();this.callbacks.onNotify(d),this.render()}),(c=this.bodyEl.querySelector('[data-role="shop-quick-stop-upgrade"]'))==null||c.addEventListener("click",()=>{if(!r)return;const d=this.callbacks.onUpgradeStop(r.id);this.callbacks.onNotify(d),this.render()})}renderDepotTab(t){var i;const e=t.depot.level>=2,n=t.tracks.map(o=>{const r=o.built?'<span style="color:#4ade80;font-weight:700;">Postaveno</span>':`<button type="button" data-build-track="${o.id}" style="padding:5px 11px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-size:0.75rem;font-weight:700;cursor:pointer;">Postavit (${We(o.buildCostCzk)})</button>`;return`
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;border-radius:8px;background:rgba(15,23,42,0.8);border:1px solid rgba(148,163,184,0.16);">
            <div>
              <div style="font-size:0.84rem;font-weight:700;color:#f8fafc;">${o.label}</div>
              <div style="font-size:0.72rem;color:#94a3b8;">Délka koridoru: ${o.lengthUnits.toFixed(1)} km</div>
            </div>
            ${r}
          </div>
        `}).join("");this.bodyEl.innerHTML=`
      <div style="padding:14px;border-radius:10px;background:rgba(15,23,42,0.9);border:1px solid rgba(245,158,11,0.35);margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
        <div style="max-width:560px;">
          <div style="font-size:1rem;font-weight:800;color:#f8fafc;">${t.depot.name} — Úroveň ${t.depot.level}</div>
          <div style="font-size:0.78rem;color:#cbd5e1;margin-top:4px;">Aktuální kapacita: <b>${t.vehicles.length}/${t.depot.capacity} vozů</b>. Rozšíření na Úroveň 2 přidá +5 parkovacích slotů, zrychlí údržbu a odemkne moderní kloubové vozy <b>Stadler Tango NF2 (nOVA)</b>.</div>
        </div>
        <button type="button" data-role="depot-upgrade-btn" ${e?"disabled":""} style="padding:9px 16px;border-radius:8px;border:none;font-size:0.82rem;font-weight:800;cursor:${e?"not-allowed":"pointer"};background:${e?"rgba(51,65,85,0.75)":"#d97706"};color:${e?"#94a3b8":"#ffffff"};">
          ${e?"Vozovna Úroveň 2 aktivní":`Vylepšit (${We(ii)})`}
        </button>
      </div>
      <div style="font-size:0.85rem;font-weight:800;color:#e2e8f0;margin-bottom:8px;">Stavitelné tramvajové koridory Ostrava</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:9px;">
        ${n}
      </div>
    `,(i=this.bodyEl.querySelector('[data-role="depot-upgrade-btn"]'))==null||i.addEventListener("click",()=>{this.callbacks.onNotify(this.callbacks.onUpgradeDepot()),this.render()}),this.bodyEl.querySelectorAll("[data-build-track]").forEach(o=>{o.addEventListener("click",()=>{const r=this.callbacks.onBuildTrack(o.dataset.buildTrack);this.callbacks.onNotify(r),this.render()})})}renderStopsTab(t){const e=t.stops.map(n=>{let i="";return n.built?n.upgraded?i='<span style="font-size:0.76rem;color:#38bdf8;font-weight:700;">★ Modernizováno</span>':i=`<button type="button" data-upgrade-stop="${n.id}" style="padding:6px 12px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-size:0.76rem;font-weight:700;cursor:pointer;">Přístřešek (${We(Nn)})</button>`:i=`<button type="button" data-build-stop="${n.id}" style="padding:6px 12px;border-radius:7px;border:none;background:#0284c7;color:#fff;font-size:0.76rem;font-weight:700;cursor:pointer;">Postavit (${We(Li)})</button>`,`
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:9px;background:rgba(15,23,42,0.85);border:1px solid ${n.waiting>n.capacity?"rgba(248,113,113,0.65)":"rgba(148,163,184,0.2)"};">
            <div>
              <div style="font-size:0.86rem;font-weight:800;color:#f8fafc;">${n.name}</div>
              <div style="font-size:0.72rem;color:#94a3b8;">${n.district} • ${n.built?`Čeká ${n.waiting}/${n.capacity} cestujících`:"Zatím nepostaveno"}</div>
            </div>
            ${i}
          </div>
        `}).join("");this.bodyEl.innerHTML=`
      <div style="font-size:0.8rem;color:#cbd5e1;margin-bottom:10px;">Moderní zastávka s přístřeškem zvýší kapacitu nástupiště o <b>+35 cestujících</b> a zrychlí nástup o <b>+20 %</b>.</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:9px;">
        ${e}
      </div>
    `,this.bodyEl.querySelectorAll("[data-build-stop]").forEach(n=>{n.addEventListener("click",()=>{this.callbacks.onNotify(this.callbacks.onBuildStop(n.dataset.buildStop)),this.render()})}),this.bodyEl.querySelectorAll("[data-upgrade-stop]").forEach(n=>{n.addEventListener("click",()=>{this.callbacks.onNotify(this.callbacks.onUpgradeStop(n.dataset.upgradeStop)),this.render()})})}renderLinesTab(t){var a,l;const e=t.lines.find(c=>c.id===this.editingLineId)??t.lines[0];e&&(this.editingLineId=e.id);const n=t.lines.map(c=>{const d=t.vehicles.filter(u=>u.lineId===c.id).length,h=c.stopIds.map(u=>{var p;return((p=t.stops.find(g=>g.id===u))==null?void 0:p.name)??u}).join(" ↔ ");return`
          <div style="padding:10px 12px;border-radius:9px;background:rgba(15,23,42,0.88);border:1px solid ${c.id===this.editingLineId?"rgba(45,212,191,0.75)":"rgba(148,163,184,0.2)"};display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:${c.color};color:#0f172a;font-weight:900;font-size:0.78rem;">Linka ${c.numberLabel}</span>
                <span style="font-size:0.86rem;font-weight:700;color:#f8fafc;">${c.name}</span>
                <span style="font-size:0.74rem;color:#94a3b8;">(${d} vozů)</span>
              </div>
              <div style="font-size:0.73rem;color:#cbd5e1;margin-top:4px;">${h}</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" data-edit-line="${c.id}" style="padding:5px 10px;border-radius:6px;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.8);color:#e2e8f0;font-size:0.74rem;font-weight:700;cursor:pointer;">Upravit trasu</button>
              <button type="button" data-reinforce-line="${c.id}" style="padding:5px 10px;border-radius:6px;border:none;background:#0284c7;color:#ffffff;font-size:0.74rem;font-weight:700;cursor:pointer;">+ Vypravit posilu</button>
            </div>
          </div>
        `}).join(""),i=t.stops.filter(c=>c.built),o=e?i.map(c=>{const d=e.stopIds.includes(c.id);return`
              <label style="display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:7px;background:rgba(2,6,23,0.65);border:1px solid ${d?"rgba(45,212,191,0.6)":"rgba(148,163,184,0.2)"};font-size:0.75rem;cursor:pointer;">
                <input type="checkbox" data-line-stop="${c.id}" ${d?"checked":""} />
                <span>${c.name}</span>
              </label>
            `}).join(""):"",r=t.vehicles.map(c=>{const d=zi[c.modelId],h=['<option value="">Vozovna (odstaveno)</option>',...t.lines.map(u=>`<option value="${u.id}" ${c.lineId===u.id?"selected":""}>Linka ${u.numberLabel}</option>`)].join("");return`
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:7px;background:rgba(15,23,42,0.8);border:1px solid rgba(148,163,184,0.16);">
            <div style="font-size:0.78rem;"><b>${c.name}</b> <span style="color:#94a3b8;">(${d.name} • ${c.passengersOnBoard}/${d.capacity} cest.)</span></div>
            <select data-assign-veh="${c.id}" style="padding:4px 8px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid rgba(56,189,248,0.4);font-size:0.75rem;">${h}</select>
          </div>
        `}).join("");this.bodyEl.innerHTML=`
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="font-size:0.86rem;font-weight:800;color:#e2e8f0;">Aktivní linky DPO Ostrava</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="text" data-role="new-line-num" placeholder="Číslo (např. 4)" style="width:110px;padding:5px 8px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);font-size:0.76rem;" />
            <button type="button" data-role="create-line-btn" style="padding:6px 11px;border-radius:6px;border:none;background:#16a34a;color:#fff;font-size:0.75rem;font-weight:700;cursor:pointer;">+ Nová linka</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">${n}</div>

        ${e?`<div style="padding:12px;border-radius:9px;background:rgba(15,23,42,0.88);border:1px solid rgba(45,212,191,0.35);">
                <div style="font-size:0.82rem;font-weight:800;color:#5eead4;margin-bottom:8px;">Zastávky pro Linku ${e.numberLabel} (vyberte alespoň 2 propojené koleji):</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">${o}</div>
                <button type="button" data-role="save-line-stops" style="padding:6px 13px;border-radius:6px;border:none;background:#0d9488;color:#fff;font-size:0.76rem;font-weight:700;cursor:pointer;">Uložit trasu linky</button>
              </div>`:""}

        <div>
          <div style="font-size:0.84rem;font-weight:800;color:#e2e8f0;margin-bottom:6px;">Přiřazení vozového parku</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:7px;">${r}</div>
        </div>
      </div>
    `,this.bodyEl.querySelectorAll("[data-edit-line]").forEach(c=>{c.addEventListener("click",()=>{this.editingLineId=c.dataset.editLine,this.render()})}),this.bodyEl.querySelectorAll("[data-reinforce-line]").forEach(c=>{c.addEventListener("click",()=>{const d=this.callbacks.onDispatchReinforcement(c.dataset.reinforceLine);this.callbacks.onNotify(d),this.render()})}),(a=this.bodyEl.querySelector('[data-role="save-line-stops"]'))==null||a.addEventListener("click",()=>{if(!e)return;const c=Array.from(this.bodyEl.querySelectorAll("[data-line-stop]:checked")).map(h=>h.dataset.lineStop),d=this.callbacks.onUpdateLineStops(e.id,c);this.callbacks.onNotify(d),this.render()}),(l=this.bodyEl.querySelector('[data-role="create-line-btn"]'))==null||l.addEventListener("click",()=>{const c=this.bodyEl.querySelector('[data-role="new-line-num"]'),d=(c==null?void 0:c.value.trim())||String(t.lines.length+1),h=["#38bdf8","#f59e0b","#a855f7","#ec4899","#2dd4bf"],u=h[t.lines.length%h.length],p=i.slice(0,2).map(v=>v.id),g=this.callbacks.onCreateLine(d,`Linka ${d} • DPO Ostrava`,u,p);this.callbacks.onNotify(g),this.render()}),this.bodyEl.querySelectorAll("[data-assign-veh]").forEach(c=>{c.addEventListener("change",()=>{const d=c.dataset.assignVeh,h=c.value||null,u=this.callbacks.onAssignVehicle(d,h);this.callbacks.onNotify(u),this.render()})})}dispose(){this.backdrop.remove()}}class Jy{constructor(t,e){E(this,"root");E(this,"canvas");E(this,"minimapCanvas");E(this,"renderer");E(this,"engine",new zx);E(this,"shopModal");E(this,"callbacks");E(this,"minimapDragging",!1);E(this,"budgetEl");E(this,"reputationEl");E(this,"timeEl");E(this,"rushEl");E(this,"eventBannerEl");E(this,"toastEl");E(this,"statsModalEl");E(this,"gameOverEl");E(this,"toolButtons",new Map);E(this,"speedButtons",new Map);E(this,"activeTool","inspect");E(this,"toastUntilMs",0);E(this,"visible",!1);E(this,"statsOpen",!1);this.callbacks=e,this.root=document.createElement("div"),this.root.dataset.role="dispecer-screen",this.root.style.cssText=["position:fixed","inset:0","z-index:210","display:none","background:#85b066",'font-family:"Inter","Segoe UI",system-ui,sans-serif',"color:#f8fafc","user-select:none"].join(";"),this.root.innerHTML=`
      <canvas data-role="dispecer-canvas" style="width:100%;height:100%;display:block;touch-action:none;"></canvas>

      <!-- Top-left status card (Style 1B dark navy translucent panel) -->
      <div style="position:fixed;top:14px;left:16px;display:flex;flex-direction:column;gap:0;pointer-events:none;z-index:220;min-width:255px;">
        <div style="padding:10px 14px;border-radius:12px;background:rgba(17,33,54,0.9);border:1px solid rgba(125,211,252,0.34);backdrop-filter:blur(10px);box-shadow:0 12px 30px rgba(15,23,42,0.38);pointer-events:auto;">
          <div style="display:flex;align-items:center;gap:9px;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid rgba(148,163,184,0.22);">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16"/><path d="M8 18l-2 3"/><path d="M16 18l2 3"/><circle cx="8" cy="14.5" r="1"/><circle cx="16" cy="14.5" r="1"/></svg>
            <div>
              <div style="font-size:0.78rem;font-weight:800;letter-spacing:0.03em;color:#f8fafc;">DPO OSTRAVA • REŽIM DISPEČER</div>
              <div style="font-size:0.62rem;letter-spacing:0.07em;color:#94a3b8;font-weight:700;">CZECH REPUBLIC</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;font-size:0.79rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
              <span style="color:#cbd5e1;font-weight:700;">ROZPOČET:</span>
              <span data-role="disp-budget" style="font-weight:800;color:#4ade80;font-variant-numeric:tabular-nums;">10 000 000 Kč</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
              <span style="color:#cbd5e1;font-weight:700;">Reputace:</span>
              <span data-role="disp-reputation" style="font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">4.5 / 5.0 ★</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
              <span style="color:#cbd5e1;font-weight:700;">Čas:</span>
              <span data-role="disp-time" style="font-weight:800;color:#f8fafc;font-variant-numeric:tabular-nums;">Den 1 • 05:00</span>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <span data-role="disp-rush" style="font-size:0.68rem;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(30,41,59,0.85);color:#94a3b8;">Běžný provoz</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Top-right mode buttons & event banner -->
      <div style="position:fixed;top:14px;right:16px;display:flex;flex-direction:column;align-items:flex-end;gap:8px;z-index:220;max-width:min(360px,42vw);">
        <div style="display:flex;gap:8px;align-items:center;">
          <button type="button" data-role="disp-to-3d" style="padding:7px 12px;border-radius:9px;border:1px solid rgba(45,212,191,0.55);background:rgba(17,33,54,0.9);color:#5eead4;font-size:0.78rem;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(15,23,42,0.28);">3D Simulátor</button>
          <button type="button" data-role="disp-menu" style="padding:7px 12px;border-radius:9px;border:1px solid rgba(148,163,184,0.4);background:rgba(17,33,54,0.9);color:#e2e8f0;font-size:0.78rem;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(15,23,42,0.28);">Menu [Esc]</button>
        </div>
        <div data-role="disp-event-banner" style="display:none;padding:10px 14px;border-radius:11px;background:rgba(17,33,54,0.92);border:1px solid rgba(251,146,60,0.75);backdrop-filter:blur(10px);box-shadow:0 10px 26px rgba(15,23,42,0.38);font-size:0.78rem;"></div>
      </div>

      <!-- Toast message -->
      <div data-role="disp-toast" style="position:fixed;bottom:98px;left:50%;transform:translateX(-50%);display:none;padding:8px 16px;border-radius:9px;background:rgba(17,33,54,0.95);border:1px solid rgba(45,212,191,0.65);color:#f8fafc;font-size:0.8rem;font-weight:700;z-index:235;box-shadow:0 8px 24px rgba(0,0,0,0.45);"></div>

      <!-- Bottom-center square icon toolbar (Style 1B) -->
      <div style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);display:flex;align-items:stretch;gap:7px;padding:8px 10px;border-radius:13px;background:rgba(17,33,54,0.9);border:1px solid rgba(125,211,252,0.3);backdrop-filter:blur(10px);z-index:220;box-shadow:0 12px 32px rgba(15,23,42,0.42);">
        <button type="button" data-tool-btn="build_track">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3v18M17 3v18M5 7h14M5 12h14M5 17h14"/></svg>
          <span>STAVĚT KOLEJE</span>
          <small style="opacity:0.75;font-size:0.62rem;">(0.4M)</small>
        </button>
        <button type="button" data-tool-btn="build_stop">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 19V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12"/><path d="M4 19h16"/><path d="M9 12h6"/></svg>
          <span>ZASTÁVKA</span>
          <small style="opacity:0.75;font-size:0.62rem;">(0.5M)</small>
        </button>
        <button type="button" data-action-btn="depot">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 10l9-6 9 6v10H3z"/><path d="M8 20v-6h8v6"/></svg>
          <span>VOZOVNA</span>
          <small style="opacity:0.75;font-size:0.62rem;">(Upgrade)</small>
        </button>
        <button type="button" data-action-btn="shop">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/></svg>
          <span>VOZOVÝ PARK</span>
          <small style="opacity:0.75;font-size:0.62rem;">(Obchod)</small>
        </button>
        <button type="button" data-action-btn="lines">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a3 3 0 0 1 3 3v1a3 3 0 0 1-3 3H10a3 3 0 0 0-3 3v0a2 2 0 0 0 2 2h6.5"/></svg>
          <span>LINKY</span>
          <small style="opacity:0.75;font-size:0.62rem;">(Trasy)</small>
        </button>
        <button type="button" data-action-btn="stats">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/></svg>
          <span>STATISTIKY</span>
          <small style="opacity:0.75;font-size:0.62rem;">(Přehled)</small>
        </button>
      </div>

      <!-- Bottom-right zoom + speed controls + compact radar minimap -->
      <div style="position:fixed;bottom:14px;right:16px;display:flex;flex-direction:column;align-items:flex-end;gap:6px;z-index:220;touch-action:manipulation;">
        <div style="display:flex;align-items:center;gap:4px;padding:5px 7px;border-radius:10px;background:rgba(17,33,54,0.9);border:1px solid rgba(125,211,252,0.3);backdrop-filter:blur(10px);box-shadow:0 8px 22px rgba(15,23,42,0.35);">
          <button type="button" data-zoom-btn="out" title="Oddálit mapu" style="padding:5px 9px;border-radius:7px;font-size:0.78rem;font-weight:900;cursor:pointer;border:1px solid rgba(148,163,184,0.28);background:rgba(30,48,74,0.85);color:#e2e8f0;touch-action:manipulation;">−</button>
          <button type="button" data-zoom-btn="in" title="Přiblížit mapu" style="padding:5px 9px;border-radius:7px;font-size:0.78rem;font-weight:900;cursor:pointer;border:1px solid rgba(148,163,184,0.28);background:rgba(30,48,74,0.85);color:#e2e8f0;touch-action:manipulation;">+</button>
          <div style="width:1px;height:18px;background:rgba(148,163,184,0.22);margin:0 2px;"></div>
          <button type="button" data-speed-btn="1">1x</button>
          <button type="button" data-speed-btn="2">2x</button>
          <button type="button" data-speed-btn="5">5x</button>
          <button type="button" data-speed-btn="0">||</button>
        </div>
        <div style="padding:5px;border-radius:12px;background:rgba(12,28,43,0.92);border:1px solid rgba(56,189,248,0.42);backdrop-filter:blur(10px);box-shadow:0 12px 30px rgba(15,23,42,0.45);">
          <canvas data-role="disp-minimap" width="176" height="126" style="width:176px;height:126px;display:block;border-radius:8px;cursor:crosshair;touch-action:none;"></canvas>
        </div>
      </div>

      <!-- Stats popover -->
      <div data-role="disp-stats-modal" style="position:fixed;inset:0;z-index:255;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);backdrop-filter:blur(8px);padding:16px;"></div>

      <!-- Game Over modal -->
      <div data-role="disp-gameover" style="position:fixed;inset:0;z-index:270;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.86);backdrop-filter:blur(10px);padding:16px;"></div>
    `,t.appendChild(this.root),this.canvas=this.root.querySelector('[data-role="dispecer-canvas"]'),this.minimapCanvas=this.root.querySelector('[data-role="disp-minimap"]'),this.budgetEl=this.root.querySelector('[data-role="disp-budget"]'),this.reputationEl=this.root.querySelector('[data-role="disp-reputation"]'),this.timeEl=this.root.querySelector('[data-role="disp-time"]'),this.rushEl=this.root.querySelector('[data-role="disp-rush"]'),this.eventBannerEl=this.root.querySelector('[data-role="disp-event-banner"]'),this.toastEl=this.root.querySelector('[data-role="disp-toast"]'),this.statsModalEl=this.root.querySelector('[data-role="disp-stats-modal"]'),this.gameOverEl=this.root.querySelector('[data-role="disp-gameover"]'),this.renderer=new jy(this.canvas,n=>this.handleMapHit(n)),this.shopModal=new Zy(this.root,{onBuyTram:(n,i)=>this.engine.buyTram(n,i),onUpgradeDepot:()=>this.engine.upgradeDepot(),onBuildTrack:n=>this.engine.buildTrack(n),onBuildStop:n=>this.engine.buildStop(n),onUpgradeStop:n=>this.engine.upgradeStop(n),onCreateLine:(n,i,o,r)=>this.engine.createLine(n,i,o,r),onUpdateLineStops:(n,i)=>this.engine.updateLineStops(n,i),onAssignVehicle:(n,i)=>this.engine.assignVehicleToLine(n,i),onDispatchReinforcement:n=>this.engine.dispatchReinforcement(n),onNotify:n=>this.showToast(n),onClose:()=>this.shopModal.close()}),this.wireControls()}wireControls(){const t=this.root.querySelector('[data-tool-btn="build_track"]'),e=this.root.querySelector('[data-tool-btn="build_stop"]');this.toolButtons.set("build_track",t),this.toolButtons.set("build_stop",e),t.addEventListener("click",()=>{this.setTool(this.activeTool==="build_track"?"inspect":"build_track")}),e.addEventListener("click",()=>{this.setTool(this.activeTool==="build_stop"?"inspect":"build_stop")}),this.root.querySelector('[data-action-btn="depot"]').addEventListener("click",()=>this.openShop("depot")),this.root.querySelector('[data-action-btn="shop"]').addEventListener("click",()=>this.openShop("trams")),this.root.querySelector('[data-action-btn="lines"]').addEventListener("click",()=>this.openShop("lines")),this.root.querySelector('[data-action-btn="stats"]').addEventListener("click",()=>this.toggleStats(!0));const n=o=>{const r=this.minimapCanvas.getBoundingClientRect(),a=this.renderer.minimapPointToWorld(o.clientX-r.left,o.clientY-r.top,r.width,r.height);this.renderer.centerOnWorld(a.wx,a.wy)};this.minimapCanvas.addEventListener("pointerdown",o=>{this.minimapDragging=!0,n(o)}),this.minimapCanvas.addEventListener("pointermove",o=>{this.minimapDragging&&n(o)}),window.addEventListener("pointerup",()=>{this.minimapDragging=!1}),this.root.querySelector('[data-role="disp-menu"]').addEventListener("click",()=>this.callbacks.onOpenMenu()),this.root.querySelector('[data-role="disp-to-3d"]').addEventListener("click",()=>this.callbacks.onSwitchTo3D()),this.root.querySelector('[data-zoom-btn="in"]').addEventListener("click",()=>this.renderer.zoomBy(1.2)),this.root.querySelector('[data-zoom-btn="out"]').addEventListener("click",()=>this.renderer.zoomBy(.84));const i=[0,1,2,5];for(const o of i){const r=this.root.querySelector(`[data-speed-btn="${o}"]`);this.speedButtons.set(o,r),r.addEventListener("click",()=>{this.engine.setSpeed(o),this.refreshButtonStyles()})}this.styleActionButtons(),this.setTool("inspect"),this.refreshButtonStyles()}styleActionButtons(){const t=["display:flex","flex-direction:column","align-items:center","justify-content:center","gap:2px","min-width:86px","padding:7px 9px","border-radius:9px","font-size:0.68rem","font-weight:800","letter-spacing:0.02em","cursor:pointer","border:1px solid rgba(148,163,184,0.32)","background:rgba(30,48,74,0.88)","color:#e2e8f0"].join(";");this.root.querySelectorAll("[data-action-btn]").forEach(e=>{e.style.cssText=t})}setTool(t){this.activeTool=t,this.renderer.setTool(t),this.refreshButtonStyles()}refreshButtonStyles(){const t=this.engine.getSnapshot();for(const[e,n]of this.toolButtons.entries()){const i=e===this.activeTool;n.style.cssText=["display:flex","flex-direction:column","align-items:center","justify-content:center","gap:2px","min-width:86px","padding:7px 9px","border-radius:9px","font-size:0.68rem","font-weight:800","letter-spacing:0.02em","cursor:pointer",i?"border:1px solid rgba(250,204,21,0.9);background:rgba(202,138,4,0.52);color:#fef08a":"border:1px solid rgba(148,163,184,0.32);background:rgba(30,48,74,0.88);color:#e2e8f0"].join(";")}for(const[e,n]of this.speedButtons.entries()){const i=t.speed===e;n.style.cssText=["padding:5px 9px","border-radius:7px","font-size:0.75rem","font-weight:800","cursor:pointer",i?"border:1px solid rgba(56,189,248,0.9);background:rgba(14,116,144,0.75);color:#ffffff":"border:1px solid rgba(148,163,184,0.25);background:rgba(30,48,74,0.75);color:#cbd5e1"].join(";")}}handleMapHit(t){const e=this.engine.getSnapshot();if(t.kind==="track"){const n=e.tracks.find(i=>i.id===t.id);if(n&&!n.built){const i=this.engine.buildTrack(n.id);this.showToast(i)}return}if(t.kind==="stop"){const n=e.stops.find(i=>i.id===t.id);if(!n)return;n.built?this.activeTool==="build_stop"&&!n.upgraded?this.showToast(this.engine.upgradeStop(n.id)):this.openShop("stops"):this.showToast(this.engine.buildStop(n.id))}}showToast(t){this.toastEl.textContent=t.message,this.toastEl.style.borderColor=t.ok?"rgba(45,212,191,0.7)":"rgba(248,113,113,0.75)",this.toastEl.style.color=t.ok?"#f8fafc":"#fecaca",this.toastEl.style.display="block",this.toastUntilMs=performance.now()+2800}openShop(t){this.shopModal.open(t,this.engine.getSnapshot())}isShopOpen(){return this.shopModal.isVisible()}closeModalsOnEscape(){return this.shopModal.isVisible()?(this.shopModal.close(),!0):this.statsOpen?(this.toggleStats(!1),!0):!1}toggleStats(t){var i;if(this.statsOpen=t,!t){this.statsModalEl.style.display="none";return}const e=this.engine.getSnapshot(),n=e.stats.todayRevenueCzk-e.stats.todayExpensesCzk;this.statsModalEl.innerHTML=`
      <div style="width:min(520px,94vw);padding:18px 20px;border-radius:14px;background:#0f172a;border:1px solid rgba(56,189,248,0.4);box-shadow:0 20px 50px rgba(0,0,0,0.65);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <h3 style="margin:0;font-size:1rem;font-weight:800;">Statistiky provozu DPO • Den ${e.day}</h3>
          <button type="button" data-role="stats-close" style="padding:5px 10px;border-radius:7px;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.85);color:#f8fafc;cursor:pointer;">Zavřít</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;font-size:0.82rem;">
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Dnešní jízdné:<br/><b style="color:#4ade80;">${We(e.stats.todayRevenueCzk)}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Dnešní výdaje:<br/><b style="color:#f87171;">${We(e.stats.todayExpensesCzk)}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Dnešní bilance:<br/><b style="color:${n>=0?"#4ade80":"#f87171"};">${We(n)}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Přepravení cestující:<br/><b style="color:#38bdf8;">${e.stats.totalPassengersCarried}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Postavené zastávky:<br/><b>${e.stops.filter(o=>o.built).length} / ${e.stops.length}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Vozový park:<br/><b>${e.vehicles.length} / ${e.depot.capacity} vozů</b></div>
        </div>
      </div>
    `,this.statsModalEl.style.display="flex",(i=this.statsModalEl.querySelector('[data-role="stats-close"]'))==null||i.addEventListener("click",()=>this.toggleStats(!1))}setVisible(t){this.visible=t,this.root.style.display=t?"block":"none",t&&(this.resize(),this.refreshButtonStyles())}isVisible(){return this.visible}resize(){if(!this.visible)return;const t=this.root.getBoundingClientRect();this.renderer.resize(t.width||window.innerWidth,t.height||window.innerHeight)}stepAndRender(t,e,n){var o;if(!this.visible)return;const i=n?this.engine.getSnapshot():this.engine.step(t);if(e>this.toastUntilMs&&(this.toastEl.style.display="none"),this.budgetEl.textContent=We(i.budgetCzk),this.budgetEl.style.color=i.budgetCzk>=1e6?"#4ade80":"#facc15",this.reputationEl.textContent=`${i.reputation.toFixed(1)} / 5.0 ★`,this.reputationEl.style.color=i.reputation>=3.5?"#4ade80":i.reputation>=2?"#facc15":"#f87171",this.timeEl.textContent=`Den ${i.day} • ${i.formattedTime}`,i.rushHour==="morning"?(this.rushEl.textContent="Ranní špička (06:00–08:30)",this.rushEl.style.background="rgba(234,88,12,0.35)",this.rushEl.style.color="#fed7aa"):i.rushHour==="afternoon"?(this.rushEl.textContent="Odpolední špička (15:30–18:00)",this.rushEl.style.background="rgba(234,88,12,0.35)",this.rushEl.style.color="#fed7aa"):(this.rushEl.textContent="Běžný provoz",this.rushEl.style.background="rgba(30,41,59,0.85)",this.rushEl.style.color="#94a3b8"),i.activeEvent){const r=((o=i.stops.find(l=>l.id===i.activeEvent.targetStopId))==null?void 0:o.name)??i.activeEvent.targetStopId,a=i.activeEvent.phase==="warning";this.eventBannerEl.style.display="block",this.eventBannerEl.style.background=a?"rgba(113,63,18,0.9)":"rgba(124,45,18,0.92)",this.eventBannerEl.innerHTML=`
        <div style="font-weight:800;color:${a?"#fde68a":"#fed7aa"};">${a?"BLÍŽÍCÍ SE AKCE":"AKTIVNÍ EVENT"} • ${i.activeEvent.title}</div>
        <div style="color:#f8fafc;margin-top:2px;">${r} (${i.activeEvent.bonusLabel}) • Zbývá ${Math.ceil(i.activeEvent.remainingMin)} min</div>
      `}else this.eventBannerEl.style.display="none";i.gameOver?this.renderGameOver(i):this.gameOverEl.style.display="none",this.shopModal.updateSnapshot(i),this.renderer.render(i,e),this.renderer.renderMinimap(this.minimapCanvas,i,e)}renderGameOver(t){var e;this.gameOverEl.style.display!=="flex"&&(this.gameOverEl.innerHTML=`
      <div style="width:min(460px,92vw);padding:22px;border-radius:14px;background:#0f172a;border:1px solid rgba(248,113,113,0.6);text-align:center;">
        <h2 style="margin:0 0 8px;color:#f87171;">KONEC SMĚNY DISPEČERA</h2>
        <p style="margin:0 0 14px;font-size:0.84rem;color:#cbd5e1;">${t.gameOverReason??"Reputace klesla pod limit."}</p>
        <div style="font-size:0.8rem;color:#94a3b8;margin-bottom:16px;">
          Přepraveno celkem: <b style="color:#f8fafc;">${t.stats.totalPassengersCarried} cestujících</b> • Den ${t.day}
        </div>
        <button type="button" data-role="disp-restart" style="padding:9px 18px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:800;cursor:pointer;">Začít novou hru</button>
      </div>
    `,this.gameOverEl.style.display="flex",(e=this.gameOverEl.querySelector('[data-role="disp-restart"]'))==null||e.addEventListener("click",()=>{this.engine.reset(),this.gameOverEl.style.display="none",this.refreshButtonStyles()}))}getSnapshot(){return this.engine.getSnapshot()}dispose(){this.shopModal.dispose(),this.renderer.dispose(),this.root.remove()}}function vo(s,t,e){const n=(i,o,r)=>`<circle cx="${i}" cy="${o}" r="5.5" fill="${r?"#fef08a":"#1e293b"}" ${r?'stroke="#fde047" stroke-width="1"':""}/>`;return`
    <div style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:7px 6px;border-radius:8px;background:rgba(2,6,23,0.72);border:1px solid rgba(148,163,184,0.22);">
      <svg width="56" height="44" viewBox="0 0 56 44" aria-hidden="true">
        <rect x="3" y="2" width="50" height="40" rx="7" fill="#090d16" stroke="${e}" stroke-width="1.8"/>
        ${n(15,14,s.tl)}
        ${n(28,14,s.tc)}
        ${n(41,14,s.tr)}
        ${n(28,30,s.bc)}
      </svg>
      <span style="font-size:0.71rem;font-weight:700;color:#e2e8f0;text-align:center;">${t}</span>
    </div>
  `}function xo(s,t){return`
    <div style="display:flex;flex-direction:column;align-items:center;gap:3px;">
      <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
        <circle cx="23" cy="23" r="19" fill="#f8fafc" stroke="#ef4444" stroke-width="4.5"/>
        <text x="23" y="24.5" text-anchor="middle" dominant-baseline="middle" font-family="system-ui,sans-serif" font-size="15" font-weight="900" fill="#0f172a">${s}</text>
      </svg>
      <span style="font-size:0.68rem;color:#cbd5e1;text-align:center;">${t}</span>
    </div>
  `}class Qy{constructor(t,e,n){E(this,"backdrop");E(this,"tabButtons",new Map);E(this,"tabPanels",new Map);E(this,"lineCardsEl");E(this,"stopsListEl");E(this,"dirForwardBtn");E(this,"dirReverseBtn");E(this,"modeNavBtn");E(this,"modeFreeBtn");E(this,"timeButtons",new Map);E(this,"startBtn");E(this,"startDispecerBtn");E(this,"resumeBtn");E(this,"keybindRowsEl");E(this,"keybindNoticeEl");E(this,"resetKeybindsBtn");E(this,"volumeSliderEl");E(this,"volumePctEl");E(this,"testBellBtn");E(this,"callbacks");E(this,"activeTab","modes");E(this,"selectedLineId","2");E(this,"selectedDirection","forward");E(this,"selectedDriveMode","navigation");E(this,"selectedTime");E(this,"keyBindings");E(this,"listeningAction",null);E(this,"visible",!0);E(this,"hasStartedOnce",!1);E(this,"handleCaptureKeyDown",t=>{if(!this.visible||!this.listeningAction)return;t.preventDefault(),t.stopPropagation();const e=this.listeningAction;if(this.listeningAction=null,t.code==="Escape"){this.showKeybindNotice("Změna klávesy zrušena."),this.renderControlsTab();return}const n=px(this.keyBindings,e,t.code);this.keyBindings=n.bindings,gh(this.keyBindings,this.getStorage());const i=Bn.find(o=>o.id===e);if(n.swappedWith){const o=Bn.find(r=>r.id===n.swappedWith);this.showKeybindNotice(`Klávesa ${on(t.code)} přiřazena akci „${(i==null?void 0:i.label)??e}“ (prohozena s „${(o==null?void 0:o.label)??n.swappedWith}“).`)}else this.showKeybindNotice(`Klávesa ${on(t.code)} uložena pro „${(i==null?void 0:i.label)??e}“.`);this.renderControlsTab(),this.callbacks.onKeyBindingsChange({...this.keyBindings})});this.callbacks=n,this.keyBindings={...e.keyBindings},this.selectedTime=e.timeOfDay??"day",this.backdrop=document.createElement("div"),this.backdrop.setAttribute("data-role","main-menu"),this.backdrop.style.cssText=["position:fixed","inset:0","z-index:260","display:flex","align-items:center","justify-content:center","padding:16px","background:rgba(2,6,23,0.78)","backdrop-filter:blur(10px)","font-family:system-ui,-apple-system,sans-serif","color:#f8fafc","box-sizing:border-box"].join(";"),this.backdrop.innerHTML=`
      <div style="width:900px;max-width:100%;max-height:92vh;display:flex;flex-direction:column;border-radius:16px;background:rgba(15,23,42,0.97);border:1px solid rgba(56,189,248,0.45);box-shadow:0 24px 70px rgba(0,0,0,0.72);overflow:hidden;box-sizing:border-box;">
        <div style="padding:16px 22px;border-bottom:1px solid rgba(148,163,184,0.2);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:rgba(2,6,23,0.45);">
          <div>
            <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.09em;color:#38bdf8;font-weight:700;">Dopravní podnik Ostrava a.s. • Simulátor tramvaje</div>
            <h1 style="margin:2px 0 0;font-size:1.3rem;font-weight:800;color:#f8fafc;">Hlavní menu • Stadler Tango NF2 „nOVA“</h1>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" data-role="menu-resume" style="display:none;cursor:pointer;padding:7px 14px;border-radius:9px;font-size:0.82rem;font-weight:700;border:1px solid rgba(74,222,128,0.6);background:rgba(22,163,74,0.28);color:#dcfce7;">Pokračovat v jízdě (Esc)</button>
            <span style="padding:4px 10px;border-radius:999px;font-size:0.72rem;font-weight:700;background:rgba(0,153,184,0.22);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;">DPO Ostrava</span>
          </div>
        </div>

        <div style="display:flex;gap:6px;padding:10px 22px;border-bottom:1px solid rgba(148,163,184,0.16);background:rgba(15,23,42,0.9);flex-wrap:wrap;">
          <button type="button" data-menu-tab="modes" style="cursor:pointer;padding:7px 13px;border-radius:8px;font-size:0.8rem;font-weight:700;">Herní režimy</button>
          <button type="button" data-menu-tab="controls" style="cursor:pointer;padding:7px 13px;border-radius:8px;font-size:0.8rem;font-weight:700;">Ovládání (Keybinds)</button>
          <button type="button" data-menu-tab="tutorial" style="cursor:pointer;padding:7px 13px;border-radius:8px;font-size:0.8rem;font-weight:700;">Tutoriál — Značky a signály</button>
          <button type="button" data-menu-tab="settings" style="cursor:pointer;padding:7px 13px;border-radius:8px;font-size:0.8rem;font-weight:700;">Obraz a zvuk</button>
        </div>

        <div style="padding:18px 22px;overflow-y:auto;flex:1;box-sizing:border-box;">
          <!-- TAB 1: MODES -->
          <section data-menu-panel="modes">
            <div style="display:grid;grid-template-columns:minmax(0,1.55fr) minmax(240px,1fr);gap:14px;align-items:start;">
              <div style="padding:14px 16px;border-radius:12px;background:rgba(2,6,23,0.62);border:1px solid rgba(56,189,248,0.45);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                  <div>
                    <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;font-weight:700;">Režim 1 • Aktivní</div>
                    <h2 style="margin:2px 0 0;font-size:1.05rem;font-weight:800;color:#f8fafc;">Směna DPO &amp; Volná jízda</h2>
                  </div>
                  <span style="padding:3px 9px;border-radius:999px;font-size:0.7rem;font-weight:700;background:rgba(34,197,94,0.2);border:1px solid rgba(74,222,128,0.5);color:#86efac;">Hratelné</span>
                </div>

                <div data-role="line-cards" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:10px;"></div>

                <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:9px 11px;border-radius:9px;background:rgba(15,23,42,0.85);border:1px solid rgba(148,163,184,0.2);margin-bottom:10px;">
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                    <span style="font-size:0.74rem;color:#94a3b8;font-weight:600;">Režim:</span>
                    <button type="button" data-role="mode-nav" style="cursor:pointer;padding:4px 9px;border-radius:6px;font-size:0.74rem;font-weight:700;">Směna (navigace)</button>
                    <button type="button" data-role="mode-free" style="cursor:pointer;padding:4px 9px;border-radius:6px;font-size:0.74rem;font-weight:700;">Volná jízda</button>
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                    <span style="font-size:0.74rem;color:#94a3b8;font-weight:600;">Směr:</span>
                    <button type="button" data-role="dir-forward" style="cursor:pointer;padding:4px 9px;border-radius:6px;font-size:0.74rem;font-weight:700;">Tam</button>
                    <button type="button" data-role="dir-reverse" style="cursor:pointer;padding:4px 9px;border-radius:6px;font-size:0.74rem;font-weight:700;">Zpět</button>
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                    <span style="font-size:0.74rem;color:#94a3b8;font-weight:600;">Doba:</span>
                    <button type="button" data-time="day" style="cursor:pointer;padding:4px 8px;border-radius:6px;font-size:0.73rem;font-weight:700;">Den</button>
                    <button type="button" data-time="dusk" style="cursor:pointer;padding:4px 8px;border-radius:6px;font-size:0.73rem;font-weight:700;">Soumrak</button>
                    <button type="button" data-time="night" style="cursor:pointer;padding:4px 8px;border-radius:6px;font-size:0.73rem;font-weight:700;">Noc</button>
                  </div>
                </div>

                <div style="padding:8px 10px;border-radius:9px;background:rgba(15,23,42,0.75);border:1px solid rgba(148,163,184,0.18);margin-bottom:12px;">
                  <div style="font-size:0.71rem;color:#94a3b8;margin-bottom:5px;font-weight:600;">Trasa a zastávky linky:</div>
                  <div data-role="stops-list" style="display:flex;flex-wrap:wrap;gap:4px;font-size:0.72rem;line-height:1.4;"></div>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                  <span style="font-size:0.73rem;color:#94a3b8;">Ovládání: stupňový řadič <b>B4..0..J4</b> • <b>Esc</b> pauza &amp; menu</span>
                  <button type="button" data-role="menu-start" style="cursor:pointer;padding:9px 20px;border-radius:9px;font-size:0.88rem;font-weight:800;border:1px solid rgba(56,189,248,0.85);background:#0284c7;color:#ffffff;">Zahájit jízdu</button>
                </div>
              </div>

              <!-- MODE 2: DISPECER DPO (OSTRAVA TYCOON) -->
              <div data-role="mode-dispecer" style="padding:14px 16px;border-radius:12px;background:linear-gradient(155deg,rgba(14,116,144,0.22),rgba(2,6,23,0.65));border:1px solid rgba(56,189,248,0.5);display:flex;flex-direction:column;gap:10px;">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                  <div>
                    <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;font-weight:700;">Režim 2 • Tycoon</div>
                    <h2 style="margin:2px 0 0;font-size:1.05rem;font-weight:800;color:#f8fafc;">Dispečer DPO (Ostrava Tycoon)</h2>
                  </div>
                  <span style="padding:3px 8px;border-radius:999px;font-size:0.68rem;font-weight:700;background:rgba(16,185,129,0.2);border:1px solid rgba(52,211,153,0.5);color:#6ee7b7;white-space:nowrap;">Nový režim</span>
                </div>
                <p style="margin:0;font-size:0.78rem;line-height:1.45;color:#cbd5e1;">
                  Řiďte celý tramvajový provoz Ostravy z dispečinku na 2.5D izometrické mapě. Stavějte nové tratě a zastávky, nakupujte tramvaje T3, VarioLF a Stadler nOVA a zvládejte špičky i velké ostravské akce.
                </p>
                <div style="display:flex;flex-direction:column;gap:6px;font-size:0.74rem;color:#cbd5e1;">
                  <div style="padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid rgba(56,189,248,0.22);">
                    <b style="color:#f8fafc;">Rozpočet 10 000 000 Kč • Vozovna Křivá</b><br/>2× Tatra T3 v DPO nátěru + základní koridor v provozu
                  </div>
                  <div style="padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid rgba(56,189,248,0.22);">
                    <b style="color:#f8fafc;">Špičky &amp; Ostravské eventy</b><br/>Hokej v Ostravar Aréně, koncerty v DOV a ranní nápor
                  </div>
                  <div style="padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid rgba(56,189,248,0.22);">
                    <b style="color:#f8fafc;">Obchod, vozovna a správa linek</b><br/>Rozšiřování vozového parku a vypravování posil
                  </div>
                </div>
                <button type="button" data-role="menu-start-dispecer" style="margin-top:auto;padding:10px 14px;border-radius:9px;border:none;font-size:0.84rem;font-weight:800;background:linear-gradient(135deg,#0284c7,#2563eb);color:#ffffff;cursor:pointer;box-shadow:0 6px 18px rgba(2,132,199,0.35);">
                  Spustit Dispečer DPO
                </button>
              </div>
            </div>
          </section>

          <!-- TAB 2: CONTROLS / KEYBINDS -->
          <section data-menu-panel="controls" style="display:none;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
              <div>
                <h2 style="margin:0;font-size:1rem;font-weight:800;color:#f8fafc;">Nastavení ovládání — přebindování kláves</h2>
                <div style="font-size:0.76rem;color:#94a3b8;">Klikněte na klávesu a stiskněte novou. Duplicitní klávesa se automaticky bezpečně prohodí.</div>
              </div>
              <button type="button" data-role="reset-keybinds" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-size:0.78rem;font-weight:700;border:1px solid rgba(248,113,113,0.45);background:rgba(127,29,29,0.35);color:#fecaca;">Obnovit výchozí</button>
            </div>
            <div data-role="keybind-notice" style="display:none;margin-bottom:10px;padding:7px 10px;border-radius:8px;background:rgba(14,116,144,0.32);border:1px solid rgba(56,189,248,0.45);font-size:0.76rem;color:#bae6fd;"></div>
            <div data-role="keybind-rows" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;"></div>
          </section>

          <!-- TAB 3: TUTORIAL -->
          <section data-menu-panel="tutorial" style="display:none;">
            <h2 style="margin:0 0 10px;font-size:1rem;font-weight:800;color:#f8fafc;">Tutoriál — Dopravní značky, čočky a ovládání tramvaje</h2>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:12px;">
              <!-- Card 1: Czech tram signals -->
              <div style="padding:12px 14px;border-radius:11px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.22);">
                <div style="font-size:0.84rem;font-weight:800;color:#7dd3fc;margin-bottom:8px;">1. České tramvajové čočky</div>
                <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px;">
                  ${vo({tl:!0,tc:!1,tr:!0,bc:!1},"Stůj (čekejte)","#ef4444")}
                  ${vo({tl:!1,tc:!0,tr:!1,bc:!0},"Jízda přímo","#22c55e")}
                  ${vo({tl:!0,tc:!1,tr:!1,bc:!0},"Jízda vlevo","#22c55e")}
                  ${vo({tl:!1,tc:!1,tr:!0,bc:!0},"Jízda vpravo","#22c55e")}
                </div>
                <p style="margin:0;font-size:0.74rem;line-height:1.45;color:#cbd5e1;">
                  Dvě horní krajní tečky znamenají <b>Stůj</b> — zastavte před bílou stop čárou. Pokuta se uděluje až při projetí více než <b>6,5 m</b> za stop čáru rychlostí nad 5 km/h nebo při vjetí do křižovatky.
                </p>
              </div>

              <!-- Card 2: Switch signals -->
              <div style="padding:12px 14px;border-radius:11px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.22);">
                <div style="font-size:0.84rem;font-weight:800;color:#fde68a;margin-bottom:8px;">2. Výhybkové návěstidlo (15 km/h)</div>
                <div style="display:flex;align-items:center;justify-content:center;gap:14px;padding:10px;border-radius:8px;background:rgba(15,23,42,0.8);border:1px solid rgba(148,163,184,0.18);margin-bottom:8px;">
                  <svg width="86" height="54" viewBox="0 0 86 54" aria-hidden="true">
                    <rect x="4" y="4" width="78" height="46" rx="7" fill="#090d16" stroke="#f59e0b" stroke-width="2"/>
                    <path d="M22 36 L22 18 M22 18 L15 25 M22 18 L29 25" stroke="#64748b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                    <path d="M43 38 L43 16 M43 16 L37 22 M43 16 L49 22" stroke="#fef08a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                    <path d="M64 36 L64 24 Q64 18 72 18 M72 18 L66 13 M72 18 L66 23" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                  </svg>
                  ${xo("15","Výhybka")}
                </div>
                <p style="margin:0;font-size:0.74rem;line-height:1.45;color:#cbd5e1;">
                  Výhybku před tramvají přehazujete klávesou <b>G</b> (lze přebindovat). Jakmile na výhybku najede podvozek, automaticky se <b>uzamkne (🔒)</b>. Přes výhybku jezděte max. <b>15 km/h</b>.
                </p>
              </div>

              <!-- Card 3: Speed limits, stepped controller, stop cycle -->
              <div style="padding:12px 14px;border-radius:11px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.22);">
                <div style="font-size:0.84rem;font-weight:800;color:#86efac;margin-bottom:8px;">3. Limity, stupňový řadič a zastávky</div>
                <div style="display:flex;align-items:center;justify-content:space-around;gap:8px;padding:8px;border-radius:8px;background:rgba(15,23,42,0.8);border:1px solid rgba(148,163,184,0.18);margin-bottom:8px;">
                  ${xo("50","Rovinka")}
                  ${xo("30","Oblouk <70 m")}
                  ${xo("15","Smyčka <30 m")}
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:2px;padding:5px 7px;border-radius:6px;background:#090d16;border:1px solid rgba(56,189,248,0.28);font-size:0.68rem;font-weight:700;margin-bottom:8px;">
                  <span style="color:#f59e0b;">B4..B1</span>
                  <span style="color:#94a3b8;">← S | Q →</span>
                  <span style="color:#f8fafc;">0 % Výběh</span>
                  <span style="color:#94a3b8;">← | W →</span>
                  <span style="color:#38bdf8;">J1..J4</span>
                </div>
                <p style="margin:0;font-size:0.74rem;line-height:1.45;color:#cbd5e1;">
                  Každý stisk <b>W/S</b> posune řadič o 1 stupeň a drží ho. <b>Q</b> skočí na 0 % Výběh, <b>Mezerník</b> je kolejnicová brzda. V zastávce zastavte u označníku a otevřete dveře (<b>E</b>).
                </p>
              </div>
            </div>
          </section>

          <!-- TAB 4: SETTINGS -->
          <section data-menu-panel="settings" style="display:none;">
            <h2 style="margin:0 0 12px;font-size:1rem;font-weight:800;color:#f8fafc;">Nastavení obrazu a zvuku</h2>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">
              <div style="padding:14px 16px;border-radius:12px;background:rgba(2,6,23,0.62);border:1px solid rgba(56,189,248,0.35);">
                <div style="font-size:0.86rem;font-weight:800;color:#7dd3fc;margin-bottom:8px;">Zvukový engine (Web Audio API)</div>
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.78rem;color:#cbd5e1;margin-bottom:6px;">
                  <span>Celková hlasitost simulátoru</span>
                  <span data-role="volume-pct" style="font-weight:800;color:#38bdf8;font-variant-numeric:tabular-nums;">${Math.round(e.volume01*100)} %</span>
                </div>
                <input data-role="volume-slider" type="range" min="0" max="100" step="1" value="${Math.round(e.volume01*100)}" style="width:100%;accent-color:#0284c7;cursor:pointer;margin-bottom:10px;" />
                <button type="button" data-role="test-bell-btn" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-size:0.78rem;font-weight:700;border:1px solid rgba(56,189,248,0.5);background:rgba(14,116,144,0.32);color:#e0f2fe;">
                  Vyzkoušet zvonek
                </button>
              </div>

              <div style="padding:14px 16px;border-radius:12px;background:rgba(2,6,23,0.48);border:1px dashed rgba(148,163,184,0.35);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                  <div style="font-size:0.86rem;font-weight:800;color:#e2e8f0;">Nastavení grafiky a rozlišení</div>
                  <span style="padding:2px 8px;border-radius:999px;font-size:0.68rem;font-weight:700;background:rgba(148,163,184,0.18);color:#cbd5e1;">Připravujeme</span>
                </div>
                <p style="margin:0 0 10px;font-size:0.76rem;line-height:1.45;color:#cbd5e1;">
                  <b>Nastavení grafiky a rozlišení — doplníme v dalším kroku.</b>
                </p>
                <div style="display:flex;flex-direction:column;gap:6px;font-size:0.74rem;color:#94a3b8;">
                  <div style="display:flex;justify-content:space-between;padding:6px 9px;border-radius:7px;background:rgba(15,23,42,0.7);">
                    <span>Rozlišení / Pixel Ratio</span><span>Auto (max 2×)</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;padding:6px 9px;border-radius:7px;background:rgba(15,23,42,0.7);">
                    <span>Dynamické stíny</span><span>PCF Soft (2048 px)</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;padding:6px 9px;border-radius:7px;background:rgba(15,23,42,0.7);">
                    <span>Streamování mapy</span><span>3×3 chunky (512 m)</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    `,t.appendChild(this.backdrop);for(const i of["modes","controls","tutorial","settings"]){const o=this.backdrop.querySelector(`[data-menu-tab="${i}"]`),r=this.backdrop.querySelector(`[data-menu-panel="${i}"]`);this.tabButtons.set(i,o),this.tabPanels.set(i,r),o.addEventListener("click",()=>this.setActiveTab(i))}this.lineCardsEl=this.backdrop.querySelector('[data-role="line-cards"]'),this.stopsListEl=this.backdrop.querySelector('[data-role="stops-list"]'),this.dirForwardBtn=this.backdrop.querySelector('[data-role="dir-forward"]'),this.dirReverseBtn=this.backdrop.querySelector('[data-role="dir-reverse"]'),this.modeNavBtn=this.backdrop.querySelector('[data-role="mode-nav"]'),this.modeFreeBtn=this.backdrop.querySelector('[data-role="mode-free"]'),this.startBtn=this.backdrop.querySelector('[data-role="menu-start"]'),this.startDispecerBtn=this.backdrop.querySelector('[data-role="menu-start-dispecer"]'),this.resumeBtn=this.backdrop.querySelector('[data-role="menu-resume"]'),this.keybindRowsEl=this.backdrop.querySelector('[data-role="keybind-rows"]'),this.keybindNoticeEl=this.backdrop.querySelector('[data-role="keybind-notice"]'),this.resetKeybindsBtn=this.backdrop.querySelector('[data-role="reset-keybinds"]'),this.volumeSliderEl=this.backdrop.querySelector('[data-role="volume-slider"]'),this.volumePctEl=this.backdrop.querySelector('[data-role="volume-pct"]'),this.testBellBtn=this.backdrop.querySelector('[data-role="test-bell-btn"]');for(const i of["day","dusk","night"]){const o=this.backdrop.querySelector(`[data-time="${i}"]`);this.timeButtons.set(i,o),o.addEventListener("click",()=>{this.selectedTime=i,this.renderModesTab(),this.callbacks.onSelectTimeOfDay(i)})}this.dirForwardBtn.addEventListener("click",()=>{this.selectedDirection="forward",this.renderModesTab()}),this.dirReverseBtn.addEventListener("click",()=>{this.selectedDirection="reverse",this.renderModesTab()}),this.modeNavBtn.addEventListener("click",()=>{this.selectedDriveMode="navigation",this.renderModesTab()}),this.modeFreeBtn.addEventListener("click",()=>{this.selectedDriveMode="free",this.renderModesTab()}),this.startBtn.addEventListener("click",()=>{this.hasStartedOnce=!0,this.setVisible(!1),this.callbacks.onStartShift({lineId:this.selectedLineId,direction:this.selectedDirection,timeOfDay:this.selectedTime,driveMode:this.selectedDriveMode})}),this.startDispecerBtn.addEventListener("click",()=>{this.hasStartedOnce=!0,this.setVisible(!1),this.callbacks.onStartDispecer()}),this.resumeBtn.addEventListener("click",()=>{this.setVisible(!1),this.callbacks.onResume()}),this.resetKeybindsBtn.addEventListener("click",()=>{this.listeningAction=null,this.keyBindings=gx(this.getStorage()),this.showKeybindNotice("Výchozí rozložení kláves bylo obnoveno."),this.renderControlsTab(),this.callbacks.onKeyBindingsChange({...this.keyBindings})}),this.volumeSliderEl.addEventListener("input",()=>{const i=Math.max(0,Math.min(100,Number(this.volumeSliderEl.value)||0));this.volumePctEl.textContent=`${i} %`,this.callbacks.onVolumeChange(i/100)}),this.testBellBtn.addEventListener("click",()=>{this.callbacks.onTestBell()}),window.addEventListener("keydown",this.handleCaptureKeyDown,!0),this.setActiveTab("modes"),this.renderModesTab(),this.renderControlsTab()}getStorage(){try{return typeof window<"u"?window.localStorage:null}catch{return null}}showKeybindNotice(t){this.keybindNoticeEl.style.display="block",this.keybindNoticeEl.textContent=t}isVisible(){return this.visible}isListeningForKey(){return this.visible&&this.listeningAction!==null}setVisible(t){this.visible=t,t||(this.listeningAction=null,this.renderControlsTab()),this.backdrop.style.display=t?"flex":"none",this.resumeBtn.style.display=this.hasStartedOnce?"inline-block":"none"}setActiveTab(t){this.activeTab=t,t!=="controls"&&(this.listeningAction=null,this.renderControlsTab());for(const[e,n]of this.tabButtons.entries()){const i=e===this.activeTab;n.style.border=i?"1px solid rgba(56,189,248,0.8)":"1px solid rgba(148,163,184,0.28)",n.style.background=i?"rgba(14,116,144,0.45)":"rgba(30,41,59,0.65)",n.style.color=i?"#ffffff":"#cbd5e1"}for(const[e,n]of this.tabPanels.entries())n.style.display=e===this.activeTab?"block":"none"}setTimeOfDay(t){this.selectedTime=t,this.renderModesTab()}markStarted(){this.hasStartedOnce=!0,this.resumeBtn.style.display="inline-block"}renderModesTab(){this.lineCardsEl.innerHTML="";for(const i of gs){const o=i.id===this.selectedLineId,r=document.createElement("button");r.type="button",r.setAttribute("data-line-id",i.id),r.style.cssText=["cursor:pointer","text-align:left","padding:9px 11px","border-radius:9px",`border:1px solid ${o?"rgba(56,189,248,0.85)":"rgba(148,163,184,0.24)"}`,`background:${o?"rgba(14,116,144,0.34)":"rgba(15,23,42,0.75)"}`,"color:#f8fafc","display:flex","align-items:center","gap:9px"].join(";"),r.innerHTML=`
        <span style="width:30px;height:30px;border-radius:8px;background:${i.badgeColor};display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:0.95rem;color:#ffffff;flex-shrink:0;">${i.number}</span>
        <span style="min-width:0;">
          <div style="font-size:0.8rem;font-weight:700;color:#f8fafc;">Linka ${i.number}</div>
          <div style="font-size:0.7rem;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${i.reverseDestination} ↔ ${i.forwardDestination}</div>
        </span>
      `,r.addEventListener("click",()=>{this.selectedLineId=i.id,this.renderModesTab()}),this.lineCardsEl.appendChild(r)}const t=gs.find(i=>i.id===this.selectedLineId)??gs[1];this.dirForwardBtn.textContent=`→ ${t.forwardDestination}`,this.dirReverseBtn.textContent=`← ${t.reverseDestination}`;const e=(i,o,r="rgba(56,189,248,0.78)",a="rgba(14,116,144,0.45)",l="#ffffff")=>{i.style.border=`1px solid ${o?r:"rgba(148,163,184,0.3)"}`,i.style.background=o?a:"rgba(30,41,59,0.7)",i.style.color=o?l:"#cbd5e1"};e(this.dirForwardBtn,this.selectedDirection==="forward"),e(this.dirReverseBtn,this.selectedDirection==="reverse"),e(this.modeNavBtn,this.selectedDriveMode==="navigation","rgba(52,211,153,0.75)","rgba(16,185,129,0.32)","#ecfdf5"),e(this.modeFreeBtn,this.selectedDriveMode==="free");for(const[i,o]of this.timeButtons.entries()){const r=i===this.selectedTime;o.textContent=vs[i].label,e(o,r,"rgba(250,204,21,0.85)","rgba(202,138,4,0.34)","#fef08a")}const n=this.selectedDirection==="forward"?t.stopNames:[...t.stopNames].reverse();this.stopsListEl.innerHTML=n.map((i,o)=>{const a=o===0||o===n.length-1?"background:rgba(56,189,248,0.22);border:1px solid rgba(56,189,248,0.45);color:#e0f2fe;font-weight:700;":"background:rgba(30,41,59,0.75);border:1px solid rgba(148,163,184,0.22);color:#cbd5e1;",l=o<n.length-1?'<span style="color:#64748b;">›</span>':"";return`<span style="padding:2px 6px;border-radius:6px;${a}">${i}</span>${l}`}).join(" ")}renderControlsTab(){this.keybindRowsEl.innerHTML="";for(const t of Bn){const e=this.listeningAction===t.id,n=document.createElement("div");n.style.cssText=["display:flex","align-items:center","justify-content:space-between","gap:10px","padding:8px 11px","border-radius:9px","background:rgba(2,6,23,0.62)",`border:1px solid ${e?"rgba(250,204,21,0.8)":"rgba(148,163,184,0.22)"}`].join(";");const i=document.createElement("div");i.style.cssText="min-width:0;",i.innerHTML=`
        <div style="font-size:0.8rem;font-weight:700;color:#f8fafc;">${t.label}</div>
        <div style="font-size:0.69rem;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t.description}</div>
      `;const o=document.createElement("button");o.type="button",o.setAttribute("data-keybind-action",t.id),o.style.cssText=["cursor:pointer","padding:5px 11px","border-radius:7px","font-size:0.76rem","font-weight:800","white-space:nowrap","flex-shrink:0",`border:1px solid ${e?"rgba(250,204,21,0.9)":"rgba(56,189,248,0.5)"}`,`background:${e?"rgba(202,138,4,0.35)":"rgba(14,116,144,0.32)"}`,`color:${e?"#fef08a":"#e0f2fe"}`].join(";"),o.textContent=e?"Stiskni novou klávesu…":on(this.keyBindings[t.id]),o.addEventListener("click",()=>{this.listeningAction=this.listeningAction===t.id?null:t.id,this.renderControlsTab()}),n.appendChild(i),n.appendChild(o),this.keybindRowsEl.appendChild(n)}}dispose(){window.removeEventListener("keydown",this.handleCaptureKeyDown,!0),this.backdrop.remove()}}const gd="tsw-minimap-styles";function tb(){if(typeof document>"u"||document.getElementById(gd))return;const s=document.createElement("style");s.id=gd,s.textContent=`
    .tsw-radar-wrap {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 110;
      width: clamp(176px, 14.5vw, 218px);
      height: clamp(176px, 14.5vw, 218px);
      border-radius: 50%;
      background: radial-gradient(circle at 50% 42%, rgba(12, 23, 36, 0.88), rgba(6, 12, 22, 0.94));
      backdrop-filter: blur(10px);
      border: 2px solid rgba(45, 212, 191, 0.45);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 0 24px rgba(45, 212, 191, 0.08);
      pointer-events: none;
      overflow: hidden;
      font-family: system-ui, -apple-system, sans-serif;
      transform-origin: bottom right;
    }
    .tsw-radar-canvas {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 50%;
    }
    .tsw-radar-badge {
      position: absolute;
      top: 7px;
      left: 50%;
      transform: translateX(-50%);
      padding: 1px 8px;
      border-radius: 999px;
      background: rgba(6, 13, 24, 0.82);
      border: 1px solid rgba(45, 212, 191, 0.28);
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.09em;
      color: #5eead4;
      white-space: nowrap;
      text-transform: uppercase;
    }
    @media (max-height: 800px) {
      .tsw-radar-wrap {
        transform: scale(0.86);
      }
    }
  `,document.head.appendChild(s)}class eb{constructor(t){E(this,"wrapper");E(this,"canvas");E(this,"ctx");E(this,"cssSizePx",212);E(this,"rangeMeters",185);E(this,"visible",!0);tb(),this.wrapper=document.createElement("div"),this.wrapper.setAttribute("data-role","minimap-box"),this.wrapper.className="tsw-radar-wrap",this.canvas=document.createElement("canvas"),this.canvas.className="tsw-radar-canvas";const e=typeof window<"u"?Math.min(2,window.devicePixelRatio||1):1;this.canvas.width=Math.round(this.cssSizePx*e),this.canvas.height=Math.round(this.cssSizePx*e),this.ctx=this.canvas.getContext("2d"),this.ctx.setTransform(e,0,0,e,0,0);const n=document.createElement("div");n.className="tsw-radar-badge",n.textContent="DPO OSTRAVA",this.wrapper.appendChild(this.canvas),this.wrapper.appendChild(n),t.appendChild(this.wrapper)}isVisible(){return this.visible}toggle(){return this.visible=!this.visible,this.wrapper.style.display=this.visible?"block":"none",this.visible}setVisible(t){this.visible=t,this.wrapper.style.display=t?"block":"none"}update(t){if(!this.visible)return;const e=this.ctx,n=this.cssSizePx,i=n*.5,{playerX:o,playerZ:r,playerHeading:a,network:l,routeEdgeIds:c}=t;e.clearRect(0,0,n,n),e.save(),e.beginPath(),e.arc(i,i,i-1,0,Math.PI*2),e.clip(),e.fillStyle="#07101c",e.fillRect(0,0,n,n),e.strokeStyle="rgba(148, 163, 184, 0.08)",e.lineWidth=1,e.beginPath(),e.moveTo(i,6),e.lineTo(i,n-6),e.moveTo(6,i),e.lineTo(n-6,i),e.stroke();const d=i/this.rangeMeters,h=75*d,u=150*d;e.strokeStyle="rgba(45, 212, 191, 0.16)",e.lineWidth=1;for(const m of[h,u])e.beginPath(),e.arc(i,i,m,0,Math.PI*2),e.stroke();e.fillStyle="rgba(148, 163, 184, 0.72)",e.font="600 9px system-ui, sans-serif",e.textAlign="center",e.fillText("150 m",i,i-u+11),e.textAlign="left";const p=(m,f)=>dx(m,f,o,r,a,this.rangeMeters,n,!0),g=m=>{const f=this.rangeMeters+90;e.beginPath();const y=l.getEdges();for(const b of y){const x=c?c.has(b.id):!1;if(m!==x)continue;const w=b.points[0],M=b.points[b.points.length-1],T=(w.x+M.x)*.5,R=(w.z+M.z)*.5;if(Math.abs(T-o)>f+b.length*.5||Math.abs(R-r)>f+b.length*.5)continue;for(let _=0;_<b.points.length;_+=2){const C=b.points[_],I=p(C.x,C.z);_===0?e.moveTo(I.px,I.py):e.lineTo(I.px,I.py)}const S=p(M.x,M.z);e.lineTo(S.px,S.py)}e.stroke()};e.strokeStyle="rgba(100, 116, 139, 0.55)",e.lineWidth=1.8,g(!1),c&&c.size>0&&(e.strokeStyle="#2dd4bf",e.lineWidth=3,g(!0));for(const m of l.getSwitches()){if(Math.hypot(m.x-o,m.z-r)>this.rangeMeters)continue;const f=p(m.x,m.z);if(!f.inBounds)continue;const y=m.branches[m.activeBranchIndex]??m.branches[0],b=m.id===t.lockedSwitchId;e.fillStyle=b?"#ef4444":y.direction==="straight"?"#38bdf8":"#f59e0b",e.beginPath(),e.arc(f.px,f.py,3.2,0,Math.PI*2),e.fill();const x={x:m.x+y.outTangent.x*13,z:m.z+y.outTangent.z*13},w=p(x.x,x.z);e.strokeStyle=b?"#fca5a5":"#fde047",e.lineWidth=1.6,e.beginPath(),e.moveTo(f.px,f.py),e.lineTo(w.px,w.py),e.stroke()}for(const m of t.intersections){if(Math.hypot(m.x-o,m.z-r)>this.rangeMeters)continue;const f=p(m.x,m.z);f.inBounds&&(e.fillStyle=m.tramAspect==="stop"?"#f87171":"#4ade80",e.fillRect(f.px-2,f.py-2,4,4))}const v=new Set;e.font="600 9.5px system-ui, sans-serif";for(const m of t.stops){const f=Math.hypot(m.x-o,m.z-r);if(f>this.rangeMeters-10||v.has(m.name))continue;v.add(m.name);const y=p(m.x,m.z);Math.hypot(y.px-i,y.py-i)>i-14||(e.fillStyle="#f8fafc",e.strokeStyle="#0f172a",e.lineWidth=1.5,e.beginPath(),e.arc(y.px,y.py,3.2,0,Math.PI*2),e.fill(),e.stroke(),f<165&&(e.fillStyle="rgba(241, 245, 249, 0.92)",e.fillText(m.name.slice(0,14),y.px+5,y.py+3)))}for(const m of t.aiTrams){if(Math.hypot(m.pose.joint.x-o,m.pose.joint.z-r)>this.rangeMeters-8)continue;const f=p(m.pose.joint.x,m.pose.joint.z);Math.hypot(f.px-i,f.py-i)>i-8||(e.fillStyle="#38bdf8",e.strokeStyle="#ffffff",e.lineWidth=1.2,e.beginPath(),e.arc(f.px,f.py,4.6,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#ffffff",e.font="bold 7.5px system-ui, sans-serif",e.textAlign="center",e.fillText(m.lineNumber,f.px,f.py+2.6),e.textAlign="left")}e.save(),e.translate(i,i),e.fillStyle="#2dd4bf",e.strokeStyle="#042f2e",e.lineWidth=1.6,e.beginPath(),e.moveTo(0,-9),e.lineTo(6,7),e.lineTo(0,4),e.lineTo(-6,7),e.closePath(),e.fill(),e.stroke(),e.restore(),e.restore()}dispose(){this.wrapper.remove()}}function nb(s,t){const e=document.createElement("canvas");e.width=256,e.height=256;const n=e.getContext("2d");n.fillStyle="#090d16",n.fillRect(0,0,256,256),n.strokeStyle=t?"#ef4444":s==="straight"?"#38bdf8":"#f59e0b",n.lineWidth=t?16:10,n.strokeRect(10,10,236,236),n.save(),n.translate(128,132),s==="left"?n.rotate(-Math.PI/4):s==="right"&&n.rotate(Math.PI/4);const i=s==="straight"?"#fef9c3":"#fbbf24";n.shadowColor=s==="straight"?"#fde047":"#f59e0b",n.shadowBlur=22,n.fillStyle=i,n.strokeStyle=i,n.lineCap="round",n.lineJoin="round",n.lineWidth=26,n.beginPath(),n.moveTo(0,74),n.lineTo(0,-44),n.stroke(),n.beginPath(),n.moveTo(0,-82),n.lineTo(-50,-24),n.lineTo(50,-24),n.closePath(),n.fill(),n.restore(),t&&(n.fillStyle="#ef4444",n.beginPath(),n.arc(216,40,16,0,Math.PI*2),n.fill());const o=new No(e);return o.colorSpace=Ce,o.needsUpdate=!0,o}class ib{constructor(t,e){E(this,"group",new Zt);E(this,"entries",[]);E(this,"textures",new Map);E(this,"sharedMaterials",[]);E(this,"sharedGeometries",[]);E(this,"perSwitchMaterials",[]);this.group.name="switch-visuals";for(const y of["straight","left","right"])for(const b of[!1,!0])this.textures.set(`${y}:${b}`,nb(y,b));const n=new St(1.9,.035,4.4),i=new St(.08,.165,4.3),o=new St(1.4,.055,.14),r=new St(.46,.22,.68),a=new En(.055,.072,3.85,8),l=new St(1.02,1.02,.28),c=new St(1.06,.07,.36),d=new ln(.88,.88),h=new ln(.56,.56);this.sharedGeometries.push(n,i,o,r,a,l,c,d,h);const u=new Ct({color:3359061,roughness:.72,metalness:.45}),p=new Ct({color:14870768,roughness:.25,metalness:.88}),g=new Ct({color:16436245,roughness:.45,metalness:.3}),v=new Ct({color:16096779,roughness:.5,metalness:.25}),m=new Ct({color:1976635,roughness:.65,metalness:.35}),f=new Ct({color:4674921,roughness:.55,metalness:.6});this.sharedMaterials.push(u,p,g,v,m,f);for(const y of t.getSwitches()){const b=new Zt;b.name=y.id;const x=Math.atan2(y.stemTravelDir.x,y.stemTravelDir.z),w={x:-y.stemTravelDir.z,z:y.stemTravelDir.x},M=new lt(n,u);M.position.set(y.x+y.stemTravelDir.x*2.1,.085,y.z+y.stemTravelDir.z*2.1),M.rotation.y=x,M.receiveShadow=!0,b.add(M);const T=new lt(r,v);T.position.set(y.x+y.stemTravelDir.x*.65+w.x*1.55,.13,y.z+y.stemTravelDir.z*.65+w.z*1.55),T.rotation.y=x,T.castShadow=!0,b.add(T);const R=new Zt;R.position.set(y.x,0,y.z);const S=new lt(i,p);S.position.set(-.675,.175,2.15);const _=new lt(i,p);_.position.set(.675,.175,2.15);const C=new lt(o,g);C.position.set(0,.125,.45),R.add(S,_,C),b.add(R);const I=this.findSignalPosition(y,w,e),D=new lt(a,f);D.position.set(I.x,1.85,I.z),D.castShadow=!0,b.add(D);const z=new Zt;z.position.set(I.x,3.6,I.z),z.rotation.y=Math.atan2(-y.stemTravelDir.x,-y.stemTravelDir.z);const V=new lt(l,m);V.castShadow=!0,z.add(V);const G=new lt(c,m);G.position.set(0,.51,.12),z.add(G);const W=y.branches[y.activeBranchIndex]??y.branches[0],O=this.getTexture(W.direction,!1),j=new Vn({map:O,toneMapped:!1}),K=new Vn({map:O,toneMapped:!1});this.perSwitchMaterials.push(j,K);const Q=new lt(d,j);Q.position.set(0,0,.146),z.add(Q);const ct=new lt(h,K);ct.position.set(0,0,-.146),ct.rotation.y=Math.PI,z.add(ct),b.add(z),this.group.add(b);const Lt={sw:y,bladePivot:R,frontScreenMat:j,backScreenMat:K,lastBranchIndex:-1,lastLocked:!1};this.applySwitchVisual(Lt,!1),this.entries.push(Lt)}}findSignalPosition(t,e,n){const i=[{back:3.5,side:2.75},{back:3.5,side:3.4},{back:3.5,side:-2.75},{back:3.5,side:-3.4},{back:5,side:4.2}];let o={x:t.x-t.stemTravelDir.x*3.5+e.x*2.75,z:t.z-t.stemTravelDir.z*3.5+e.z*2.75},r=-1;for(const a of i){const l=t.x-t.stemTravelDir.x*a.back+e.x*a.side,c=t.z-t.stemTravelDir.z*a.back+e.z*a.side,d=Ts(l,c,n);if(d>=1.7)return{x:l,z:c};d>r&&(r=d,o={x:l,z:c})}return o}getTexture(t,e){return this.textures.get(`${t}:${e}`)}applySwitchVisual(t,e){const n=t.sw,i=n.branches[n.activeBranchIndex]??n.branches[0],o=i.bladePoints,r=o[o.length-1]??{x:n.x+i.outTangent.x*4,z:n.z+i.outTangent.z*4},a=r.x-n.x,l=r.z-n.z,c=Math.hypot(a,l)>.1?Math.atan2(a,l):Math.atan2(i.outTangent.x,i.outTangent.z);t.bladePivot.rotation.y=c;const d=this.getTexture(i.direction,e);t.frontScreenMat.map=d,t.frontScreenMat.needsUpdate=!0,t.backScreenMat.map=d,t.backScreenMat.needsUpdate=!0,t.lastBranchIndex=n.activeBranchIndex,t.lastLocked=e}sync(t){for(const e of this.entries){const n=e.sw.id===t;(e.lastBranchIndex!==e.sw.activeBranchIndex||e.lastLocked!==n)&&this.applySwitchVisual(e,n)}}dispose(){for(const t of this.sharedGeometries)t.dispose();for(const t of this.sharedMaterials)t.dispose();for(const t of this.perSwitchMaterials)t.dispose();for(const t of this.textures.values())t.dispose();this.textures.clear()}}class sb{constructor(t){E(this,"group",new Zt);E(this,"entries",[]);E(this,"geometries",[]);E(this,"materials",[]);E(this,"dotOnMat");E(this,"dotOffMat");E(this,"redOnMat");E(this,"redOffMat");E(this,"amberOnMat");E(this,"amberOffMat");E(this,"greenOnMat");E(this,"greenOffMat");this.group.name="traffic-signal-visuals";const e=new Ct({color:3359061,roughness:.55,metalness:.45}),n=new Ct({color:14870768,roughness:.55,metalness:.1}),i=new Ct({color:988970,roughness:.65,metalness:.25}),o=new Ct({color:16317180,roughness:.85,metalness:.02});this.dotOnMat=new Ct({color:16777215,emissive:16710888,emissiveIntensity:2.2,roughness:.2}),this.dotOffMat=new Ct({color:1976635,roughness:.6}),this.redOnMat=new Ct({color:15680580,emissive:14427686,emissiveIntensity:2}),this.redOffMat=new Ct({color:3870483,roughness:.6}),this.amberOnMat=new Ct({color:16096779,emissive:14251782,emissiveIntensity:2}),this.amberOffMat=new Ct({color:3876360,roughness:.6}),this.greenOnMat=new Ct({color:2278750,emissive:1483594,emissiveIntensity:2}),this.greenOffMat=new Ct({color:667160,roughness:.6}),this.materials.push(e,n,i,o,this.dotOnMat,this.dotOffMat,this.redOnMat,this.redOffMat,this.amberOnMat,this.amberOffMat,this.greenOnMat,this.greenOffMat);const r=new En(.055,.07,4.1,8),a=new En(.062,.062,.45,8),l=new St(.76,.64,.22),c=new St(.8,.05,.28),d=new Ss(.082,14),h=new St(2.2,.02,.26),u=new St(.38,.98,.24),p=new Ss(.11,14);this.geometries.push(r,a,l,c,d,h,u,p);for(const g of t.getIntersections()){const v=new Zt;v.name=g.id;const m=[],f=[],y=[],b=[],x=[],w=[],M=[];for(const T of g.tramApproaches){const R=new lt(h,o);R.position.set(T.x,.03,T.z),R.rotation.y=T.heading,v.add(R);const S=new lt(r,e);S.position.set(T.poleX,2.05,T.poleZ),S.castShadow=!0,v.add(S);const _=new lt(a,n);_.position.set(T.poleX,1.5,T.poleZ),v.add(_);const C=new Zt;C.position.set(T.poleX,3.85,T.poleZ),C.rotation.y=Math.atan2(-T.forwardX,-T.forwardZ);const I=new lt(l,i);I.castShadow=!0,C.add(I);const D=new lt(c,i);D.position.set(0,.34,.08),C.add(D);const z=(V,G)=>{const W=new lt(d,this.dotOffMat);return W.position.set(V,G,.115),C.add(W),W};m.push(z(-.21,.13)),f.push(z(0,.13)),y.push(z(.21,.13)),b.push(z(0,-.14)),v.add(C)}for(const T of g.roadApproaches.slice(0,4)){const R=new lt(r,e);R.position.set(T.poleX,2.05,T.poleZ),R.castShadow=!0,v.add(R);const S=new Zt;S.position.set(T.poleX,3.75,T.poleZ),S.rotation.y=Math.atan2(-T.travelDirX,-T.travelDirZ);const _=new lt(u,i);_.castShadow=!0,S.add(_);const C=(I,D)=>{const z=new lt(p,D);return z.position.set(0,I,.125),S.add(z),z};x.push(C(.29,this.redOffMat)),w.push(C(0,this.amberOffMat)),M.push(C(-.29,this.greenOffMat)),v.add(S)}this.group.add(v),this.entries.push({intersection:g,group:v,tlMeshes:m,tcMeshes:f,trMeshes:y,bcMeshes:b,redMeshes:x,amberMeshes:w,greenMeshes:M,lastTramAspect:null,lastRoadAspect:null})}}sync(t,e){for(const i of this.entries){const o=i.intersection,r=o.x-e.x,a=o.z-e.z,l=r*r+a*a<=313600;if(i.group.visible=l,!!l){if(i.lastTramAspect!==o.tramAspect){i.lastTramAspect=o.tramAspect;const c=ol(o.tramAspect);for(const d of i.tlMeshes)d.material=c.topLeft?this.dotOnMat:this.dotOffMat;for(const d of i.tcMeshes)d.material=c.topCenter?this.dotOnMat:this.dotOffMat;for(const d of i.trMeshes)d.material=c.topRight?this.dotOnMat:this.dotOffMat;for(const d of i.bcMeshes)d.material=c.bottomCenter?this.dotOnMat:this.dotOffMat}if(i.lastRoadAspect!==o.roadAspect){i.lastRoadAspect=o.roadAspect;const c=o.roadAspect==="red"||o.roadAspect==="red_amber",d=o.roadAspect==="amber"||o.roadAspect==="red_amber",h=o.roadAspect==="green";for(const u of i.redMeshes)u.material=c?this.redOnMat:this.redOffMat;for(const u of i.amberMeshes)u.material=d?this.amberOnMat:this.amberOffMat;for(const u of i.greenMeshes)u.material=h?this.greenOnMat:this.greenOffMat}}}}dispose(){for(const t of this.geometries)t.dispose();for(const t of this.materials)t.dispose();this.group.clear()}}class ob{constructor(){E(this,"root",new Zt);E(this,"frontSection",new Zt);E(this,"rearSection",new Zt);E(this,"jointSection",new Zt);E(this,"frontWindshield");E(this,"doorLeaves",[]);E(this,"doorSignalLedMat");E(this,"doorOpenProgress",0);E(this,"doorBlinkTimer",0);E(this,"buseCanvas");E(this,"buseCtx");E(this,"buseTexture");E(this,"buseMat");E(this,"cabDashCanvas");E(this,"cabDashCtx");E(this,"cabDashTexture");E(this,"cabDashMesh",null);E(this,"lastDashDrawMs",0);E(this,"headlightMat");E(this,"spotLight");E(this,"spotTarget",new fe);E(this,"beamCones",[]);E(this,"beamMat");E(this,"interiorLights",[]);E(this,"interiorGlowMat");E(this,"headlightMode","low");E(this,"nightFactor",0);this.root.name="stadler-tango-nf2";const t=new Ct({color:39352,roughness:.35,metalness:.25}),e=new Ct({color:1120295,roughness:.28,metalness:.45}),n=new Ct({color:14870768,roughness:.55,metalness:.15}),i=new Ct({color:988970,roughness:.12,metalness:.6,transparent:!0,opacity:.62});this.interiorGlowMat=new Ct({color:988970,emissive:16708551,emissiveIntensity:0,roughness:.22,metalness:.35});const o=new Ct({color:2042167,roughness:.75,metalness:.5});this.headlightMat=new Ct({color:16708551,emissive:16707722,emissiveIntensity:1.6});const r=new Ct({color:15680580,emissive:14427686,emissiveIntensity:1.1}),a=new Ct({color:3359061,roughness:.34,metalness:.58}),l=new Ct({color:1976635,roughness:.32,metalness:.45}),c=new Ct({color:725794,roughness:.08,metalness:.72,transparent:!0,opacity:.78}),d=new Ct({color:725280,roughness:.86,metalness:.1}),h=new Ct({color:6583435,roughness:.55,metalness:.45}),u=new Ct({color:16436245,roughness:.42,metalness:.15});this.doorSignalLedMat=new Ct({color:1976635,emissive:0,emissiveIntensity:0,roughness:.3}),this.buseCanvas=document.createElement("canvas"),this.buseCanvas.width=512,this.buseCanvas.height=96,this.buseCtx=this.buseCanvas.getContext("2d"),this.buseTexture=new No(this.buseCanvas),this.buseTexture.colorSpace=Ce,this.buseMat=new Ct({map:this.buseTexture,emissive:16777215,emissiveMap:this.buseTexture,emissiveIntensity:1.25,roughness:.3}),this.cabDashCanvas=document.createElement("canvas"),this.cabDashCanvas.width=384,this.cabDashCanvas.height=160,this.cabDashCtx=this.cabDashCanvas.getContext("2d"),this.cabDashTexture=new No(this.cabDashCanvas),this.cabDashTexture.colorSpace=Ce,this.beamMat=new Vn({color:16710083,transparent:!0,opacity:0,depthWrite:!1,side:sn}),this.spotLight=new Nf(16776171,0,95,Math.PI*.2,.48,1.3),this.spotLight.position.set(0,1.15,6.2),this.spotTarget.position.set(0,.2,36);const p=f=>{const y=new Zt,b=10.8,x=2.46,w=new lt(new St(1.78,2.02,b-.04),d);w.position.set(0,1.56,0),y.add(w);const M=new lt(new St(x,.08,b),t);M.position.set(0,.545,0),M.castShadow=!0,M.receiveShadow=!0,y.add(M);const T=new lt(new St(x,.51,b),t);T.position.set(0,2.8,0),T.castShadow=!0,y.add(T);const R=new lt(new St(x+.03,.24,b-.15),this.interiorGlowMat);R.position.set(0,2.67,0),y.add(R);const S=[{zCenter:-4.225,len:2.35},{zCenter:-.1,len:3.3},{zCenter:4.125,len:2.55}];for(const O of S){const j=new lt(new St(x,1.98,O.len),t);j.position.set(0,1.56,O.zCenter),j.castShadow=!0,j.receiveShadow=!0,y.add(j);const K=new lt(new St(x+.03,.86,Math.max(.2,O.len-.08)),this.interiorGlowMat);K.position.set(0,2.13,O.zCenter),y.add(K)}const _=new lt(new St(x-.12,.18,b-.1),n);_.position.set(0,3.12,0),_.castShadow=!0,y.add(_);const C=new lt(new St(1.5,.28,2.6),n);C.position.set(0,3.32,f?-1.2:1.2),y.add(C);const I=new th(16708551,0,14,1.6);I.position.set(0,2.65,0),y.add(I),this.interiorLights.push(I);for(const O of[-3.1,3.1]){const j=new lt(new St(1.9,.42,2.1),o);j.position.set(0,.43,O),y.add(j)}const D=f?1:-1,z=new lt(new St(x-.08,1.18,1.1),t);z.position.set(0,1.12,D*(b*.5+.45)),z.castShadow=!0,y.add(z);const V=new lt(new St(x-.14,1.32,.9),i);if(V.position.set(0,2.42,D*(b*.5+.25)),V.rotation.x=D*-.18,y.add(V),f){for(const Q of[-1.08,1.08]){const ct=new lt(new St(.11,1.35,.14),e);ct.position.set(Q,2.38,b*.5+.42),ct.rotation.x=-.18,y.add(ct)}const O=new lt(new St(1.72,.22,.36),e);O.position.set(0,1.88,b*.5+.42),y.add(O);const j=new Vn({map:this.cabDashTexture,toneMapped:!1}),K=new lt(new ln(.66,.25),j);K.position.set(0,2.02,b*.5+.36),K.rotation.order="YXZ",K.rotation.y=Math.PI,K.rotation.x=-.52,y.add(K),this.cabDashMesh=K;for(const Q of[-1,1]){const ct=new lt(new ln(1.45,.24),this.buseMat);ct.position.set(Q*(x*.5+.024),2.75,.35),ct.rotation.y=Q*(Math.PI*.5),y.add(ct)}}const G=new lt(new ln(1.42,.26),this.buseMat);G.position.set(0,2.95,D*(b*.5+.61)),f||(G.rotation.y=Math.PI),y.add(G);const W=f?this.headlightMat:r;for(const O of[-.82,.82]){const j=new lt(new St(.28,.14,.08),W);if(j.position.set(O,.96,D*(b*.5+1)),y.add(j),f){const K=new Ja(2.4,24,14,1,!0);K.translate(0,-12,0),K.rotateX(Math.PI/2);const Q=new lt(K,this.beamMat);Q.position.set(O,.96,b*.5+1.05),y.add(Q),this.beamCones.push(Q)}}for(const O of[-1,1]){const j=O*(x*.5-.012);for(const K of[-2.4,2.2]){const Q=new lt(new St(.36,.04,1.26),h);Q.position.set(O*1.05,.59,K),y.add(Q);const ct=new lt(new St(.045,.032,1.26),u);ct.position.set(O*1.21,.602,K),y.add(ct);const Lt=new lt(new St(.22,.11,1.24),l);Lt.position.set(O*.96,.66,K),y.add(Lt);const X=new lt(new St(.035,1.84,.035),u);X.position.set(O*.94,1.54,K),y.add(X);const st=new lt(new St(.03,.045,.34),this.doorSignalLedMat);st.position.set(O*(x*.5+.015),2.58,K),y.add(st);for(const dt of[-1,1]){const at=new Zt,Mt=K+dt*.325;at.position.set(j,1.55,Mt);const Ot=new lt(new St(.034,.52,.63),l);Ot.position.set(0,-.71,0),at.add(Ot);const It=new lt(new St(.034,.12,.63),a);It.position.set(0,.91,0),at.add(It);for(const jt of[-.282,.282]){const Ft=new lt(new St(.034,1.32,.065),a);Ft.position.set(0,.19,jt),at.add(Ft)}const Vt=new lt(new St(.02,1.32,.5),c);Vt.position.set(0,.19,0),at.add(Vt),y.add(at),this.doorLeaves.push({group:at,baseX:j,baseZ:Mt,side:O,leafDir:dt})}}}if(f){const O=new lt(new St(1.1,.12,1.2),o);O.position.set(0,3.28,2.4),y.add(O);const j=new lt(new St(.1,.95,1.4),o);j.position.set(0,3.78,2.4),j.rotation.x=.22,y.add(j);const K=new lt(new St(1.45,.06,.18),o);K.position.set(0,4.25,2.4),y.add(K)}return{section:y,windshield:V}},g=p(!0),v=p(!1);this.frontSection=g.section,this.rearSection=v.section,this.frontWindshield=g.windshield,this.frontSection.add(this.spotLight),this.frontSection.add(this.spotTarget),this.spotLight.target=this.spotTarget;const m=new lt(new St(2.15,2.45,1.8),e);m.position.set(0,1.82,0),m.castShadow=!0,this.jointSection.add(m),this.root.add(this.frontSection,this.rearSection,this.jointSection),this.setBuseDisplay("2","Výškovice"),this.updateCabInstruments({speedKmh:0,speedLimitKmh:50,overspeed:!1,doorPhase:"closed",controller:0,magneticBrakeActive:!1,upcomingSignal:null},!0),this.applyLighting()}setBuseDisplay(t,e){const n=this.buseCtx;n.fillStyle="#09090b",n.fillRect(0,0,512,96),n.fillStyle="#18181b",n.fillRect(6,6,98,84),n.strokeStyle="#d97706",n.lineWidth=3,n.strokeRect(6,6,98,84),n.fillStyle="#fbbf24",n.font="900 54px system-ui, sans-serif",n.textAlign="center",n.textBaseline="middle",n.fillText(t,55,50),n.fillStyle="#fde047";const i=e.toUpperCase();n.font=i.length>16?"bold 30px system-ui, sans-serif":"bold 36px system-ui, sans-serif",n.textAlign="left",n.fillText(i.slice(0,22),120,50,380),this.buseTexture.needsUpdate=!0}updateCabInstruments(t,e=!1){var c;const n=performance.now();if(!e&&n-this.lastDashDrawMs<65)return;this.lastDashDrawMs=n;const i=this.cabDashCtx;i.fillStyle="#070b14",i.fillRect(0,0,384,160),i.strokeStyle="#1e293b",i.lineWidth=4,i.strokeRect(2,2,380,156),i.fillStyle=t.overspeed?"#f87171":"#38bdf8",i.font="bold 54px system-ui, sans-serif",i.textAlign="left",i.textBaseline="alphabetic",i.fillText(String(Math.round(t.speedKmh)).padStart(2,"0"),18,66),i.fillStyle="#94a3b8",i.font="bold 16px system-ui, sans-serif",i.fillText("km/h",92,66),i.beginPath(),i.arc(178,46,22,0,Math.PI*2),i.fillStyle=t.overspeed?"#dc2626":"#f8fafc",i.fill(),i.lineWidth=4,i.strokeStyle="#ef4444",i.stroke(),i.fillStyle=t.overspeed?"#ffffff":"#0f172a",i.font="bold 18px system-ui, sans-serif",i.textAlign="center",i.textBaseline="middle",i.fillText(String(Math.round(t.speedLimitKmh)),178,47);const o=t.doorPhase==="closed";i.fillStyle=o?"#16a34a":t.doorPhase==="closing"?"#f59e0b":"#ef4444",i.fillRect(18,90,118,30),i.fillStyle="#ffffff",i.font="bold 14px system-ui, sans-serif",i.fillText(o?"DVEŘE OK":t.doorPhase==="closing"?"ZAVÍRÁNÍ":"OTEVŘENO",77,105);const r=Math.round(t.controller*100);i.fillStyle=t.magneticBrakeActive?"#ef4444":r>0?"#38bdf8":r<0?"#fbbf24":"#94a3b8",i.font="bold 15px system-ui, sans-serif",i.textAlign="left",i.fillText(t.magneticBrakeActive?"MAG BRZDA":`ŘADIČ ${r>=0?"+":""}${r}%`,18,142),i.fillStyle="#0f172a",i.fillRect(250,18,114,124),i.strokeStyle=((c=t.upcomingSignal)==null?void 0:c.aspect)==="stop"?"#ef4444":"#334155",i.lineWidth=3,i.strokeRect(250,18,114,124);const a=t.upcomingSignal?ol(t.upcomingSignal.aspect):null,l=(d,h,u)=>{i.beginPath(),i.arc(d,h,10,0,Math.PI*2),i.fillStyle=u?"#fef08a":"#1e293b",i.fill()};l(275,52,!!(a!=null&&a.topLeft)),l(307,52,!!(a!=null&&a.topCenter)),l(339,52,!!(a!=null&&a.topRight)),l(307,94,!!(a!=null&&a.bottomCenter)),i.fillStyle="#94a3b8",i.font="bold 12px system-ui, sans-serif",i.textAlign="center",i.fillText(t.upcomingSignal?`${t.upcomingSignal.distanceMeters} m`:"TRAŤ",307,128),this.cabDashTexture.needsUpdate=!0}setHeadlightMode(t){this.headlightMode=t,this.applyLighting()}setNightLightingFactor(t){this.nightFactor=Math.max(0,Math.min(1,t)),this.applyLighting()}applyLighting(){const t=this.headlightMode,e=this.nightFactor;t==="off"?(this.headlightMat.emissiveIntensity=.15,this.spotLight.intensity=0,this.beamMat.opacity=0):t==="low"?(this.headlightMat.emissiveIntensity=1.6+e*1,this.spotLight.intensity=45*(.2+e*.9),this.spotLight.distance=75,this.spotLight.angle=Math.PI*.2,this.spotTarget.position.set(0,.1,28),this.beamMat.opacity=.04+e*.11):(this.headlightMat.emissiveIntensity=2.6+e*1.2,this.spotLight.intensity=110*(.35+e*1),this.spotLight.distance=140,this.spotLight.angle=Math.PI*.26,this.spotTarget.position.set(0,.35,58),this.beamMat.opacity=.07+e*.18);for(const n of this.beamCones)n.visible=t!=="off"&&e>.1;this.buseMat.emissiveIntensity=1.15+e*1.1,this.interiorGlowMat.emissiveIntensity=e*.55;for(const n of this.interiorLights)n.intensity=e*4.5}updateFromPose(t){this.frontSection.position.set(t.frontSection.x,0,t.frontSection.z),this.frontSection.rotation.y=t.frontSection.heading,this.rearSection.position.set(t.rearSection.x,0,t.rearSection.z),this.rearSection.rotation.y=t.rearSection.heading,this.jointSection.position.set(t.joint.x,0,t.joint.z),this.jointSection.rotation.y=t.joint.heading}setCabViewVisibility(t){this.frontWindshield.visible=!t,this.cabDashMesh&&(this.cabDashMesh.visible=!0)}updateDoors(t,e,n=!1){const i=e==="open"?1:0,o=.6;if(n)this.doorOpenProgress=i;else{const d=Math.max(0,t)/o,h=i-this.doorOpenProgress;Math.abs(h)<=d?this.doorOpenProgress=i:this.doorOpenProgress+=Math.sign(h)*d}if(this.doorBlinkTimer+=Math.max(0,t),e==="closing"){const d=Math.floor(this.doorBlinkTimer*6)%2===0;this.doorSignalLedMat.color.setHex(16096779),this.doorSignalLedMat.emissive.setHex(16096779),this.doorSignalLedMat.emissiveIntensity=d?1.5:.15}else e==="open"||this.doorOpenProgress>.02?(this.doorSignalLedMat.color.setHex(16710083),this.doorSignalLedMat.emissive.setHex(16708551),this.doorSignalLedMat.emissiveIntensity=.85):(this.doorSignalLedMat.color.setHex(1976635),this.doorSignalLedMat.emissive.setHex(0),this.doorSignalLedMat.emissiveIntensity=0);const r=this.doorOpenProgress,a=r*r*(3-2*r),l=Math.min(1,a*3)*.055,c=a*.58;for(const d of this.doorLeaves)d.group.position.x=d.baseX+d.side*l,d.group.position.z=d.baseZ+d.leafDir*c}setDoorsOpen(t){this.updateDoors(0,t?"open":"closed",!0)}}class rb{constructor(t){E(this,"renderer");E(this,"scene");E(this,"worldGroup",new Zt);E(this,"chunkGroups",new Map);E(this,"groundMesh");E(this,"hemiLight");E(this,"sunLight");E(this,"streetPointLights",[]);E(this,"tram");E(this,"cameraController");E(this,"hud");E(this,"mainMenu");E(this,"dispecerScreen");E(this,"minimap");E(this,"chunkManager");E(this,"audio",new wv);E(this,"timetable",new Bv);E(this,"trackNetwork");E(this,"switchVisuals",null);E(this,"signalManager",null);E(this,"signalVisuals",null);E(this,"aiTraffic",null);E(this,"aiTrafficVisuals",null);E(this,"pedestrianSim",new Mx);E(this,"pedestrianVisuals",null);E(this,"prevNosePos",null);E(this,"allTracks",[]);E(this,"allRoads",[]);E(this,"stops",[]);E(this,"reachableStops",[]);E(this,"driveMode","free");E(this,"selectedDestinationName",null);E(this,"activeLineNumber","2");E(this,"activeBuseDestination","Výškovice");E(this,"timeOfDay","day");E(this,"headlightMode","low");E(this,"tramState");E(this,"lastPose",null);E(this,"lastDoorPhase","closed");E(this,"controllerNotchIndex",0);E(this,"reverseArmed",!1);E(this,"keyBindings");E(this,"hasStartedShift",!1);E(this,"activeGameMode","3d");E(this,"minimapBeforeDispecer",!0);E(this,"statusHint","");E(this,"statusHintUntilMs",0);E(this,"controls",{emergencyBrake:!1});E(this,"rafId",0);E(this,"lastTimeMs",0);E(this,"disposed",!1);E(this,"onWindowBlur",()=>{this.controls.emergencyBrake=!1});E(this,"onFirstGesture",()=>{this.audio.unlock()});E(this,"onResize",()=>{const t=window.innerWidth,e=Math.max(1,window.innerHeight);this.renderer.setSize(t,e),this.cameraController.setAspect(t/e),this.dispecerScreen.resize()});E(this,"onKeyDown",t=>{if(this.audio.unlock(),this.mainMenu.isListeningForKey())return;if(t.code==="Escape"){if(!t.repeat){if(this.activeGameMode==="dispecer"&&this.dispecerScreen.closeModalsOnEscape())return;this.toggleMenu()}return}if(this.mainMenu.isVisible()||this.activeGameMode==="dispecer")return;const e=t.target instanceof HTMLElement?t.target:null;if(e&&(e.tagName==="INPUT"||e.tagName==="TEXTAREA"||e.tagName==="SELECT"))return;const n=this.keyBindings,i=t.code===n.controllerUp||t.code==="ArrowUp"&&this.isFallbackCodeUnbound("ArrowUp"),o=t.code===n.controllerDown||t.code==="ArrowDown"&&this.isFallbackCodeUnbound("ArrowDown"),r=t.code===n.controllerNeutral||t.code==="KeyX"&&this.isFallbackCodeUnbound("KeyX");if(i){t.preventDefault(),t.repeat||this.stepControllerUp();return}if(o){t.preventDefault(),t.repeat||this.stepControllerDown();return}if(r){t.repeat||this.setControllerNeutral();return}if(t.code===n.emergencyBrake){t.preventDefault(),this.setEmergencyBrake(!0);return}t.repeat||(t.code===n.toggleCamera?(t.preventDefault(),this.toggleCamera()):t.code===n.toggleDoors?(t.preventDefault(),this.toggleDoors()):t.code===n.toggleSwitch?(t.preventDefault(),this.toggleNextSwitch()):t.code===n.ringBell?(t.preventDefault(),this.ringBell()):t.code===n.toggleMinimap?(t.preventDefault(),this.toggleMinimap()):t.code===n.cycleTimeOfDay?(t.preventDefault(),this.cycleTimeOfDay()):t.code===n.cycleHeadlights&&(t.preventDefault(),this.cycleHeadlights()))});E(this,"onKeyUp",t=>{t.code===this.keyBindings.emergencyBrake&&(this.controls.emergencyBrake=!1)});E(this,"loop",t=>{var _,C,I,D,z,V,G,W,O;if(this.disposed)return;this.rafId=requestAnimationFrame(this.loop);const e=(t-this.lastTimeMs)/1e3;this.lastTimeMs=t;const n=this.mainMenu.isVisible();if(this.activeGameMode==="dispecer"){this.audio.update({dt:.016,speedMs:0,controller:0,braking:!1,magneticBrake:!1,inSwitchZone:!1}),this.dispecerScreen.stepAndRender(e,t,n);return}const i=n?0:e,o=this.lastDoorPhase!=="closed";o&&(this.controllerNotchIndex>0&&(this.controllerNotchIndex=0),this.reverseArmed=!1),this.tramState.speed>.15&&this.controllerNotchIndex<0&&(this.reverseArmed=!1);const r=Da(this.controllerNotchIndex),a={accelerate:!1,brakeOrReverse:!1,emergencyBrake:this.controls.emergencyBrake,targetController:r.value,allowReverse:this.reverseArmed,doorsOpen:o,passengerCount:this.tramState.passengerCount};t>this.statusHintUntilMs&&(this.statusHint=""),this.tramState=this.trackNetwork.stepTram(this.tramState,a,i);const l=this.trackNetwork.computeArticulatedPose(this.tramState.position,this.lastPose);if(this.lastPose=l,this.tram.updateFromPose(l),this.cameraController.update(l),this.signalManager){this.signalManager.step(i,this.trackNetwork.getSwitches());const j={x:l.cabEye.x,z:l.cabEye.z};if(this.prevNosePos){const K=this.signalManager.checkRedLightViolation(this.prevNosePos,j,this.tramState.speed);K&&(this.timetable.recordViolation(K.pointsPenalty,K.reason),this.audio.playDoorWarning(),this.setTemporaryHint(`Přestupek: ${K.reason} (-${K.pointsPenalty} b.)`,3800))}this.prevNosePos=j,(_=this.signalVisuals)==null||_.sync(this.signalManager,l.joint)}this.aiTraffic&&this.signalManager&&(this.aiTraffic.step(i,l,this.signalManager),(C=this.aiTrafficVisuals)==null||C.sync(this.aiTraffic.getCars(),this.aiTraffic.getTrams()));const c=this.trackNetwork.getOrderedActiveRouteStops(this.tramState.position,this.stops),d=this.timetable.step(i,l.joint,this.tramState.speed,c,this.tramState.overspeed,this.tramState.comfort,on(this.keyBindings.toggleDoors));d.doorPhase!==this.lastDoorPhase&&(this.lastDoorPhase=d.doorPhase),this.tram.updateDoors(i,d.doorPhase);const h=this.pedestrianSim.step(i,{tramPos:l.joint,tramNosePos:l.cabEye,tramSpeedMs:this.tramState.speed,doorsOpen:d.doorPhase==="open",activeStopId:d.activeStopId,pose:l}),u=h.boardedDelta-h.alightedDelta,p=u!==0?this.timetable.applyLivePassengerDelta(u):d.passengerCount;(I=this.pedestrianVisuals)==null||I.sync(this.pedestrianSim.getActiveAgents(),t*.001),this.tramState={...this.tramState,passengerCount:p};const g=this.trackNetwork.findUpcomingSwitch(this.tramState.position);(D=this.switchVisuals)==null||D.sync(g!=null&&g.locked?g.switchId:null),n?this.audio.update({dt:.016,speedMs:0,controller:0,braking:!1,magneticBrake:!1,inSwitchZone:!1}):this.audio.update({dt:i,speedMs:this.tramState.speed,controller:this.tramState.controller,braking:this.tramState.braking,magneticBrake:this.tramState.magneticBrakeActive,inSwitchZone:this.tramState.inSwitchOrCurveZone});const v=vs[this.timeOfDay];this.groundMesh.position.set(l.joint.x,-.02,l.joint.z),this.sunLight.position.set(l.joint.x+v.sunOffset[0],v.sunOffset[1],l.joint.z+v.sunOffset[2]),this.sunLight.target.position.set(l.joint.x,0,l.joint.z),this.sunLight.target.updateMatrixWorld(),this.updateStreetPointLights(l.joint.x,l.joint.z,v.nightFactor),this.chunkManager.updatePosition(l.joint.x,l.joint.z);const m=Math.abs(this.tramState.speed)*3.6,f=lh(l.joint.x,l.joint.z,this.stops),y=(f==null?void 0:f.name)??"Náměstí Republiky",b=this.trackNetwork.computeStopAnnouncement(this.tramState.position,this.tramState.speed,this.stops,d.doorsOpen);let x="",w=!0;if(this.driveMode==="navigation"&&this.selectedDestinationName){const j=this.reachableStops.find(K=>K.name===this.selectedDestinationName);if(j){const K=this.trackNetwork.computeRouteGuidance(this.tramState.position,j);x=K.instructionText,w=K.alreadyAligned}}const M=this.cameraController.getMode(),T=this.chunkManager.getLoadedCount(),R=this.signalManager?this.signalManager.findUpcomingTramSignal(this.tramState.position,this.trackNetwork):null;this.tram.updateCabInstruments({speedKmh:m,speedLimitKmh:this.tramState.speedLimitKmh,overspeed:this.tramState.overspeed,doorPhase:d.doorPhase,controller:this.tramState.controller,magneticBrakeActive:this.tramState.magneticBrakeActive,upcomingSignal:R}),this.minimap.update({playerX:l.joint.x,playerZ:l.joint.z,playerHeading:l.frontSection.heading,network:this.trackNetwork,stops:this.stops,intersections:((z=this.signalManager)==null?void 0:z.getIntersections())??[],aiTrams:((V=this.aiTraffic)==null?void 0:V.getTrams())??[],lockedSwitchId:g!=null&&g.locked?g.switchId:null,routeEdgeIds:this.trackNetwork.getRouteEdgeIdsAhead(this.tramState.position,400)}),this.hud.update({speedKmh:m,speedLimitKmh:this.tramState.speedLimitKmh,overspeed:this.tramState.overspeed,inSwitchOrCurveZone:this.tramState.inSwitchOrCurveZone,upcomingSpeedLimit:this.tramState.upcomingSpeedLimit,speedLimitGraceActive:this.tramState.speedLimitGraceRemainingSec>0,controller:this.tramState.controller,controllerNotchIndex:this.controllerNotchIndex,reversing:this.tramState.speed<-.05||this.reverseArmed,magneticBrakeActive:this.tramState.magneticBrakeActive,comfort:this.tramState.comfort,passengerCount:p,driverScore:d.driverScore,lineLabel:d.lineLabel,doorPhase:d.doorPhase,doorsOpen:d.doorsOpen,stopCyclePhase:d.stopCyclePhase,boardingRemainingSec:d.boardingRemainingSec,boardingTotalSec:d.boardingTotalSec,scheduleDeviationSec:d.scheduleDeviationSec,formattedDeviation:d.formattedDeviation,nextScheduledStopName:d.nextScheduledStopName,nextScheduledStopDistanceMeters:d.nextScheduledStopDistanceMeters,stopCycleMessage:d.stopCycleMessage,stopName:y,stopDistanceMeters:(f==null?void 0:f.distanceMeters)??null,cameraMode:M,throttle:this.tramState.throttle,emergencyBrake:this.tramState.emergencyBrake,loadedChunks:T,announcementText:b.announcementText,atStop:b.atStop,hintText:this.statusHint,upcomingSwitch:g,upcomingSignal:R,violationsCount:d.violationsCount,lastViolationText:d.lastViolationText,driveMode:this.driveMode,navigationTarget:this.selectedDestinationName,navigationInstruction:x,navigationAligned:w,timeOfDay:this.timeOfDay,headlightMode:this.headlightMode,minimapVisible:this.minimap.isVisible()});const S=this.trackNetwork.getEdges().reduce((j,K)=>j+K.length,0);window.__TRAM_SIM__={speedKmh:Math.round(m*10)/10,speedLimitKmh:this.tramState.speedLimitKmh,overspeed:this.tramState.overspeed,controller:Math.round(this.tramState.controller*100)/100,controllerNotchIndex:this.controllerNotchIndex,controllerNotchCode:r.code,comfort:Math.round(this.tramState.comfort),passengerCount:p,driverScore:d.driverScore,stopCyclePhase:d.stopCyclePhase,formattedDeviation:d.formattedDeviation,nextScheduledStopName:d.nextScheduledStopName,nextScheduledStopDistanceMeters:d.nextScheduledStopDistanceMeters,stopName:y,cameraMode:M,loadedChunks:T,trackLengthMeters:Math.round(S),doorsOpen:d.doorsOpen,announcementText:b.announcementText,switchCount:this.trackNetwork.getSwitches().length,nearestSwitch:g?{id:g.switchId,distanceMeters:g.distanceMeters,direction:g.direction,branchIndex:g.activeBranchIndex,locked:g.locked}:null,upcomingSignal:R,violationsCount:d.violationsCount,intersectionCount:((G=this.signalManager)==null?void 0:G.getIntersections().length)??0,aiCarCount:((W=this.aiTraffic)==null?void 0:W.getCars().length)??0,aiTramCount:((O=this.aiTraffic)==null?void 0:O.getTrams().length)??0,pedestriansCount:this.pedestrianSim.getActiveAgents().length,driveMode:this.driveMode,navigationTarget:this.selectedDestinationName,navigationInstruction:x,activeLine:this.activeLineNumber,buseText:`${this.activeLineNumber} ${this.activeBuseDestination}`,timeOfDay:this.timeOfDay,headlightMode:this.headlightMode,minimapVisible:this.minimap.isVisible(),menuOpen:n},this.renderer.render(this.scene,this.cameraController.camera)});this.renderer=new Mv({antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=xd,this.renderer.toneMapping=bd,this.renderer.toneMappingExposure=1.05,t.appendChild(this.renderer.domElement),this.scene=new Wu,this.scene.background=new Wt(10208482),this.scene.fog=new Io(10208482,280,1150),this.hemiLight=new Df(15660799,4674921,.95),this.scene.add(this.hemiLight),this.sunLight=new Uf(16775144,1.55),this.sunLight.position.set(160,240,120),this.sunLight.castShadow=!0,this.sunLight.shadow.mapSize.set(2048,2048),this.sunLight.shadow.camera.near=20,this.sunLight.shadow.camera.far=700;const e=180;this.sunLight.shadow.camera.left=-e,this.sunLight.shadow.camera.right=e,this.sunLight.shadow.camera.top=e,this.sunLight.shadow.camera.bottom=-e,this.scene.add(this.sunLight),this.scene.add(this.sunLight.target);for(let n=0;n<4;n++){const i=new th(16767370,0,34,1.7);this.scene.add(i),this.streetPointLights.push(i)}this.groundMesh=new lt(new ln(5e3,5e3),new Ct({color:5398603,roughness:.98,metalness:0})),this.groundMesh.rotation.x=-Math.PI/2,this.groundMesh.position.y=-.02,this.groundMesh.receiveShadow=!0,this.scene.add(this.groundMesh),this.scene.add(this.worldGroup),this.tram=new ob,this.scene.add(this.tram.root),this.cameraController=new my(this.renderer.domElement,window.innerWidth/Math.max(1,window.innerHeight)),this.keyBindings=mx(this.getSafeLocalStorage()),this.hud=new Dy(t,{onToggleCamera:()=>this.toggleCamera(),onToggleDoors:()=>this.toggleDoors(),onToggleSwitch:()=>this.toggleNextSwitch(),onRingBell:()=>this.ringBell(),onDriveModeChange:n=>this.setDriveMode(n),onSelectDestination:n=>this.selectDestination(n),onOpenMenu:()=>this.toggleMenu(),onToggleMinimap:()=>this.toggleMinimap(),onCycleTimeOfDay:()=>this.cycleTimeOfDay(),onCycleHeadlights:()=>this.cycleHeadlights(),onControllerStepUp:()=>{this.audio.unlock(),this.stepControllerUp()},onControllerStepDown:()=>{this.audio.unlock(),this.stepControllerDown()},onControllerNeutral:()=>{this.audio.unlock(),this.setControllerNeutral()},onEmergencyBrakeChange:n=>{this.audio.unlock(),this.setEmergencyBrake(n)}}),this.hud.setKeyBindings(this.keyBindings),this.minimap=new eb(t),this.dispecerScreen=new Jy(t,{onOpenMenu:()=>this.toggleMenu(),onSwitchTo3D:()=>this.exitDispecerMode()}),this.mainMenu=new Qy(t,{keyBindings:this.keyBindings,volume01:this.audio.getMasterVolume(),timeOfDay:this.timeOfDay},{onStartShift:n=>{this.exitDispecerMode(),this.startLineShift(n)},onStartDispecer:()=>this.enterDispecerMode(),onResume:()=>this.setTemporaryHint("Směna pokračuje",1e3),onSelectTimeOfDay:n=>this.applyTimeOfDay(n),onKeyBindingsChange:n=>{this.keyBindings={...n},this.hud.setKeyBindings(this.keyBindings)},onVolumeChange:n=>this.audio.setMasterVolume(n),onTestBell:()=>{this.audio.unlock(),this.audio.playBell()}}),this.chunkManager=new Bx("./data/osm",{onChunkLoaded:(n,i)=>this.handleChunkLoaded(n,i),onChunkUnloaded:n=>this.handleChunkUnloaded(n)},{loadRadius:1,unloadRadius:2}),window.addEventListener("resize",this.onResize),window.addEventListener("keydown",this.onKeyDown),window.addEventListener("keyup",this.onKeyUp),window.addEventListener("blur",this.onWindowBlur),window.addEventListener("pointerdown",this.onFirstGesture)}async start(){const t=await this.chunkManager.init(),[e,n,i]=await Promise.all([this.chunkManager.loadAllTrackSegments(),this.chunkManager.loadRoadsNearTracks(),this.chunkManager.loadAllStops()]);this.stops=i.length>0?i:t.stopsSummary,this.allTracks=e,this.allRoads=n;const o=e.length>0?e:[{id:-1,nodeIds:[-1,-2],points:[[0,-200],[0,200]]}];this.trackNetwork=sl.fromRawTracks(o);const r=this.trackNetwork.findInitialSpawnPosition({x:205,z:-222},48);this.tramState=kc(r,28);const a=this.trackNetwork.getOrderedActiveRouteStops(r,this.stops);this.timetable.initializeSchedule(a),this.switchVisuals=new ib(this.trackNetwork,this.allTracks),this.scene.add(this.switchVisuals.group),this.signalManager=Uo.fromNetworkAndRoads(this.trackNetwork,this.allRoads,this.stops),this.signalVisuals=new sb(this.signalManager),this.scene.add(this.signalVisuals.group),this.lastPose=null;const l=this.trackNetwork.computeArticulatedPose(this.tramState.position,null);this.lastPose=l,this.prevNosePos={x:l.cabEye.x,z:l.cabEye.z},this.aiTraffic=new rx(this.trackNetwork,this.allRoads,l.joint,{targetCarCount:28,targetTramCount:4}),this.aiTrafficVisuals=new ty,this.scene.add(this.aiTrafficVisuals.group),this.aiTrafficVisuals.sync(this.aiTraffic.getCars(),this.aiTraffic.getTrams());const c=xh(this.stops,this.allTracks);this.pedestrianSim.registerPlatforms(c),this.pedestrianVisuals=new Py,this.scene.add(this.pedestrianVisuals.group),this.pedestrianSim.step(.016,{tramPos:l.joint,tramNosePos:l.cabEye,tramSpeedMs:0,doorsOpen:!1,activeStopId:null,pose:l}).activeCount>=0&&this.pedestrianVisuals.sync(this.pedestrianSim.getActiveAgents(),0),this.reachableStops=this.trackNetwork.getReachableStops(r,this.stops);const h=this.reachableStops.find(u=>u.name==="Hlavní nádraží")??this.reachableStops[0]??null;this.selectedDestinationName=h?h.name:null,this.hud.setDestinations(this.reachableStops.map(u=>u.name),this.selectedDestinationName),this.tram.setBuseDisplay(this.activeLineNumber,this.activeBuseDestination),this.tram.setHeadlightMode(this.headlightMode),this.applyTimeOfDay(this.timeOfDay),this.tram.updateFromPose(l),this.cameraController.update(l),await this.chunkManager.updatePosition(l.joint.x,l.joint.z),this.lastTimeMs=performance.now(),this.loop(this.lastTimeMs)}getSafeLocalStorage(){try{return typeof window<"u"?window.localStorage:null}catch{return null}}async startLineShift(t){if(this.audio.unlock(),!this.trackNetwork)return;const e=cx(t.lineId,t.direction,this.trackNetwork,this.stops);this.activeLineNumber=e.lineNumber,this.activeBuseDestination=e.buseDestination,this.tramState=kc(e.spawnPosition,24),this.controllerNotchIndex=0,this.reverseArmed=!1,this.controls.emergencyBrake=!1,this.lastDoorPhase="closed",this.tram.setDoorsOpen(!1),this.tram.setBuseDisplay(e.lineNumber,e.buseDestination);const n=this.trackNetwork.getOrderedActiveRouteStops(e.spawnPosition,this.stops,4500),i=n.length>0?n:e.orderedRouteStops;if(this.timetable.resetShift(e.lineLabel,i),this.driveMode=t.driveMode,this.reachableStops=this.trackNetwork.getReachableStops(e.spawnPosition,this.stops),e.targetStop){const r=this.reachableStops.find(a=>a.name===e.targetStop.name);this.selectedDestinationName=(r==null?void 0:r.name)??e.targetStop.name}this.hud.setDestinations(this.reachableStops.map(r=>r.name),this.selectedDestinationName),this.lastPose=null;const o=this.trackNetwork.computeArticulatedPose(this.tramState.position,null);this.lastPose=o,this.prevNosePos={x:o.cabEye.x,z:o.cabEye.z},this.tram.updateFromPose(o),this.cameraController.update(o),this.applyTimeOfDay(t.timeOfDay),this.hasStartedShift=!0,this.mainMenu.markStarted(),await this.chunkManager.updatePosition(o.joint.x,o.joint.z),this.syncAiRoads(),this.setTemporaryHint(`Zahájena směna: Linka ${e.lineNumber} → ${e.destinationName}`,3e3)}enterDispecerMode(){this.audio.unlock(),this.activeGameMode!=="dispecer"&&(this.minimapBeforeDispecer=this.minimap.isVisible()),this.activeGameMode="dispecer",this.hasStartedShift=!0,this.mainMenu.markStarted(),this.controls.emergencyBrake=!1,this.hud.setVisible(!1),this.minimap.setVisible(!1),this.dispecerScreen.setVisible(!0)}exitDispecerMode(){this.activeGameMode!=="3d"&&(this.activeGameMode="3d",this.dispecerScreen.setVisible(!1),this.hud.setVisible(!0),this.minimap.setVisible(this.minimapBeforeDispecer))}toggleMenu(){this.audio.unlock(),!(this.mainMenu.isVisible()&&!this.hasStartedShift)&&(this.mainMenu.setVisible(!this.mainMenu.isVisible()),this.controls.emergencyBrake=!1)}toggleMinimap(){this.audio.unlock();const t=this.minimap.toggle();this.setTemporaryHint(t?"Minimapa zapnuta (M)":"Minimapa skryta (M)",1200)}cycleTimeOfDay(){this.audio.unlock();const t=hx(this.timeOfDay);this.applyTimeOfDay(t),this.setTemporaryHint(`Denní doba: ${vs[t].label}`,1500)}applyTimeOfDay(t){this.timeOfDay=t,this.mainMenu.setTimeOfDay(t);const e=vs[t];this.scene.background=new Wt(e.skyHex),this.scene.fog=new Io(e.fogHex,e.fogNear,e.fogFar),this.hemiLight.color.setHex(e.hemiSkyHex),this.hemiLight.groundColor.setHex(e.hemiGroundHex),this.hemiLight.intensity=e.hemiIntensity,this.sunLight.color.setHex(e.sunHex),this.sunLight.intensity=e.sunIntensity,this.renderer.toneMappingExposure=e.exposure,xy(e.nightFactor),this.tram.setNightLightingFactor(e.nightFactor)}cycleHeadlights(){this.audio.unlock(),this.headlightMode=ux(this.headlightMode),this.tram.setHeadlightMode(this.headlightMode),this.setTemporaryHint(`Světla tramvaje: ${uh(this.headlightMode)}`,1400)}updateStreetPointLights(t,e,n){if(n<=.1){for(const r of this.streetPointLights)r.intensity=0;return}const i=[];for(const r of this.chunkGroups.values()){const a=r.userData.lampPositions;if(a)for(const l of a){const c=l.x-t,d=l.z-e,h=c*c+d*d;h<16900&&i.push({x:l.x,z:l.z,distSq:h})}}i.sort((r,a)=>r.distSq-a.distSq);const o=20*n;for(let r=0;r<this.streetPointLights.length;r++){const a=this.streetPointLights[r],l=i[r];l?(a.position.set(l.x,5.7,l.z),a.intensity=o):a.intensity=0}}filterNearChunk(t,e,n=160){const i=e.cx*e.chunkSize-n,o=(e.cx+1)*e.chunkSize+n,r=e.cz*e.chunkSize-n,a=(e.cz+1)*e.chunkSize+n;return t.filter(l=>l.points.some(([c,d])=>c>=i&&c<=o&&d>=r&&d<=a))}syncAiRoads(){if(!this.aiTraffic||!this.tramState)return;const t=this.trackNetwork.computeArticulatedPose(this.tramState.position,this.lastPose),e=this.chunkManager.getLoadedRoads(),n=e.length>0?e:this.allRoads;this.aiTraffic.setActiveRoads(n,t.joint)}handleChunkLoaded(t,e){if(this.chunkGroups.has(t)||this.disposed)return;const n=this.filterNearChunk(this.allTracks,e,160),i=this.filterNearChunk(e.roads.length>0?[...e.roads,...this.allRoads]:this.allRoads,e,160),o=Cy(t,e,n,i);this.chunkGroups.set(t,o),this.worldGroup.add(o),this.syncAiRoads()}handleChunkUnloaded(t){const e=this.chunkGroups.get(t);e&&(this.worldGroup.remove(e),od(e),this.chunkGroups.delete(t),this.syncAiRoads())}toggleCamera(){this.audio.unlock();const t=this.cameraController.toggleMode();this.tram.setCabViewVisibility(t==="cab")}ringBell(){this.audio.unlock(),this.audio.playBell(),this.setTemporaryHint("Zvonek tramvaje",900)}toggleDoors(){this.audio.unlock();const t=this.timetable.requestToggleDoors(this.tramState.speed);if(!t.ok){this.setTemporaryHint(t.message,2400);return}t.event==="opened"?(this.tram.setDoorsOpen(!0),this.setTemporaryHint(t.message,2200)):t.event==="closing_started"&&(this.audio.playDoorWarning(),this.setTemporaryHint(t.message,1500))}toggleNextSwitch(){var i;if(this.audio.unlock(),!this.trackNetwork||!this.tramState)return;const t=this.trackNetwork.toggleNextSwitch(this.tramState.position);if(t.reason==="occupied"){this.setTemporaryHint("Výhybka zablokována – podvozek tramvaje stojí na výhybce",2500);return}if(t.reason==="none_ahead"){this.setTemporaryHint("Žádná výhybka do 150 m před tramvají",2200);return}const e=this.trackNetwork.findUpcomingSwitch(this.tramState.position);(i=this.switchVisuals)==null||i.sync(e!=null&&e.locked?e.switchId:null);const n=this.trackNetwork.getOrderedActiveRouteStops(this.tramState.position,this.stops);if(this.timetable.syncRouteStops(n),t.newDirection){const o=Oo(t.newDirection),r=il(t.newDirection);this.setTemporaryHint(`Výhybka přehozena: ${o} ${r}`,1600)}}setDriveMode(t){if(this.audio.unlock(),this.driveMode=t,t==="navigation"&&this.trackNetwork&&this.tramState){if(this.reachableStops=this.trackNetwork.getReachableStops(this.tramState.position,this.stops),!this.selectedDestinationName||!this.reachableStops.some(e=>e.name===this.selectedDestinationName)){const e=this.reachableStops.find(n=>n.name==="Hlavní nádraží")??this.reachableStops[0]??null;this.selectedDestinationName=e?e.name:null}this.hud.setDestinations(this.reachableStops.map(e=>e.name),this.selectedDestinationName)}}selectDestination(t){this.selectedDestinationName=t}setTemporaryHint(t,e){this.statusHint=t,this.statusHintUntilMs=performance.now()+e}stepControllerUp(){if(this.lastDoorPhase!=="closed"){this.setTemporaryHint(`Zavřete dveře (${on(this.keyBindings.toggleDoors)}) před odjezdem`,1800);return}this.controllerNotchIndex=Ir(this.controllerNotchIndex,"step_up"),this.controllerNotchIndex>=0&&(this.reverseArmed=!1)}stepControllerDown(){if(this.lastDoorPhase!=="closed"){this.setTemporaryHint(`Zavřete dveře (${on(this.keyBindings.toggleDoors)}) před odjezdem`,1800);return}this.controllerNotchIndex=Ir(this.controllerNotchIndex,"step_down"),this.controllerNotchIndex<0&&Math.abs(this.tramState.speed)<=.15&&(this.reverseArmed=!0)}setControllerNeutral(){this.controllerNotchIndex=Ir(this.controllerNotchIndex,"coast_neutral"),this.reverseArmed=!1}setEmergencyBrake(t){this.controls.emergencyBrake=t,t&&(this.controllerNotchIndex=0,this.reverseArmed=!1)}isFallbackCodeUnbound(t){return!Object.values(this.keyBindings).includes(t)}dispose(){var t,e,n,i;this.disposed=!0,cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this.onResize),window.removeEventListener("keydown",this.onKeyDown),window.removeEventListener("keyup",this.onKeyUp),window.removeEventListener("blur",this.onWindowBlur),window.removeEventListener("pointerdown",this.onFirstGesture),this.audio.dispose(),this.cameraController.dispose(),this.hud.dispose(),this.dispecerScreen.dispose(),this.minimap.dispose(),this.mainMenu.dispose(),(t=this.switchVisuals)==null||t.dispose(),(e=this.signalVisuals)==null||e.dispose(),(n=this.aiTrafficVisuals)==null||n.dispose(),(i=this.pedestrianVisuals)==null||i.dispose();for(const o of this.chunkGroups.values())od(o);this.chunkGroups.clear(),this.renderer.dispose()}}const cl=document.querySelector("#app");if(!cl)throw new Error("Root element #app not found.");const ab=new rb(cl);ab.start().catch(s=>{console.error("Failed to start Ostrava Tram Simulator:",s),cl.innerHTML=`
    <main style="display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center;color:#fca5a5;">
      <div>
        <h1 style="margin:0 0 8px;">Chyba spuštění simulátoru</h1>
        <p style="margin:0;opacity:0.85;">${s instanceof Error?s.message:String(s)}</p>
      </div>
    </main>
  `});
