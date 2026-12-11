var Vh=Object.defineProperty;var Hh=(s,t,e)=>t in s?Vh(s,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):s[t]=e;var w=(s,t,e)=>Hh(s,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(i){if(i.ep)return;i.ep=!0;const o=e(i);fetch(i.href,o)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Za="175",zi={ROTATE:0,DOLLY:1,PAN:2},Li={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Gh=0,Il=1,Wh=2,Ld=1,kd=2,_n=3,Hn=0,Ue=1,on=2,Un=0,Oi=1,Ll=2,kl=3,Dl=4,Xh=5,ni=100,$h=101,qh=102,jh=103,Kh=104,Yh=200,Zh=201,Jh=202,Qh=203,ea=204,na=205,tu=206,eu=207,nu=208,iu=209,su=210,ou=211,ru=212,au=213,lu=214,ia=0,sa=1,oa=2,Bi=3,ra=4,aa=5,la=6,ca=7,Dd=0,cu=1,du=2,Bn=0,hu=1,uu=2,fu=3,Nd=4,pu=5,mu=6,gu=7,zd=300,Fi=301,Vi=302,da=303,ha=304,Ko=306,ua=1e3,si=1001,fa=1002,qe=1003,vu=1004,Ls=1005,un=1006,nr=1007,oi=1008,Tn=1009,Od=1010,Ud=1011,ys=1012,Ja=1013,li=1014,fn=1015,Rs=1016,Qa=1017,tl=1018,_s=1020,Bd=35902,Fd=1021,Vd=1022,an=1023,Hd=1024,Gd=1025,Ss=1026,Ms=1027,el=1028,nl=1029,Wd=1030,il=1031,sl=1033,Mo=33776,wo=33777,Eo=33778,To=33779,pa=35840,ma=35841,ga=35842,va=35843,xa=36196,ba=37492,ya=37496,_a=37808,Sa=37809,Ma=37810,wa=37811,Ea=37812,Ta=37813,Aa=37814,Ca=37815,Ra=37816,Pa=37817,Ia=37818,La=37819,ka=37820,Da=37821,Ao=36492,Na=36494,za=36495,Xd=36283,Oa=36284,Ua=36285,Ba=36286,xu=3200,bu=3201,$d=0,yu=1,zn="",Re="srgb",Hi="srgb-linear",ko="linear",re="srgb",mi=7680,Nl=519,_u=512,Su=513,Mu=514,qd=515,wu=516,Eu=517,Tu=518,Au=519,zl=35044,Ol="300 es",Sn=2e3,Do=2001;class ui{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const o=i.indexOf(e);o!==-1&&i.splice(o,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let o=0,r=i.length;o<r;o++)i[o].call(this,t);t.target=null}}}const Ae=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],fs=Math.PI/180,No=180/Math.PI;function Xi(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ae[s&255]+Ae[s>>8&255]+Ae[s>>16&255]+Ae[s>>24&255]+"-"+Ae[t&255]+Ae[t>>8&255]+"-"+Ae[t>>16&15|64]+Ae[t>>24&255]+"-"+Ae[e&63|128]+Ae[e>>8&255]+"-"+Ae[e>>16&255]+Ae[e>>24&255]+Ae[n&255]+Ae[n>>8&255]+Ae[n>>16&255]+Ae[n>>24&255]).toLowerCase()}function jt(s,t,e){return Math.max(t,Math.min(e,s))}function Cu(s,t){return(s%t+t)%t}function ir(s,t,e){return(1-e)*s+e*t}function Zi(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function Ne(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const Ru={DEG2RAD:fs};class ft{constructor(t=0,e=0){ft.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(jt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),o=this.x-t.x,r=this.y-t.y;return this.x=o*n-r*i+t.x,this.y=o*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Gt{constructor(t,e,n,i,o,r,a,l,c){Gt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,o,r,a,l,c)}set(t,e,n,i,o,r,a,l,c){const d=this.elements;return d[0]=t,d[1]=i,d[2]=a,d[3]=e,d[4]=o,d[5]=l,d[6]=n,d[7]=r,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,o=this.elements,r=n[0],a=n[3],l=n[6],c=n[1],d=n[4],h=n[7],u=n[2],f=n[5],g=n[8],v=i[0],m=i[3],p=i[6],y=i[1],b=i[4],x=i[7],E=i[2],M=i[5],T=i[8];return o[0]=r*v+a*y+l*E,o[3]=r*m+a*b+l*M,o[6]=r*p+a*x+l*T,o[1]=c*v+d*y+h*E,o[4]=c*m+d*b+h*M,o[7]=c*p+d*x+h*T,o[2]=u*v+f*y+g*E,o[5]=u*m+f*b+g*M,o[8]=u*p+f*x+g*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],d=t[8];return e*r*d-e*a*c-n*o*d+n*a*l+i*o*c-i*r*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],d=t[8],h=d*r-a*c,u=a*l-d*o,f=c*o-r*l,g=e*h+n*u+i*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=h*v,t[1]=(i*c-d*n)*v,t[2]=(a*n-i*r)*v,t[3]=u*v,t[4]=(d*e-i*l)*v,t[5]=(i*o-a*e)*v,t[6]=f*v,t[7]=(n*l-c*e)*v,t[8]=(r*e-n*o)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,o,r,a){const l=Math.cos(o),c=Math.sin(o);return this.set(n*l,n*c,-n*(l*r+c*a)+r+t,-i*c,i*l,-i*(-c*r+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(sr.makeScale(t,e)),this}rotate(t){return this.premultiply(sr.makeRotation(-t)),this}translate(t,e){return this.premultiply(sr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const sr=new Gt;function jd(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function zo(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Pu(){const s=zo("canvas");return s.style.display="block",s}const Ul={};function Co(s){s in Ul||(Ul[s]=!0,console.warn(s))}function Iu(s,t,e){return new Promise(function(n,i){function o(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(o,e);break;default:n()}}setTimeout(o,e)})}function Lu(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function ku(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Bl=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Fl=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Du(){const s={enabled:!0,workingColorSpace:Hi,spaces:{},convert:function(i,o,r){return this.enabled===!1||o===r||!o||!r||(this.spaces[o].transfer===re&&(i.r=wn(i.r),i.g=wn(i.g),i.b=wn(i.b)),this.spaces[o].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[o].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===re&&(i.r=Ui(i.r),i.g=Ui(i.g),i.b=Ui(i.b))),i},fromWorkingColorSpace:function(i,o){return this.convert(i,this.workingColorSpace,o)},toWorkingColorSpace:function(i,o){return this.convert(i,o,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===zn?ko:this.spaces[i].transfer},getLuminanceCoefficients:function(i,o=this.workingColorSpace){return i.fromArray(this.spaces[o].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,o,r){return i.copy(this.spaces[o].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Hi]:{primaries:t,whitePoint:n,transfer:ko,toXYZ:Bl,fromXYZ:Fl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Re},outputColorSpaceConfig:{drawingBufferColorSpace:Re}},[Re]:{primaries:t,whitePoint:n,transfer:re,toXYZ:Bl,fromXYZ:Fl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Re}}}),s}const ee=Du();function wn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ui(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let gi;class Nu{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{gi===void 0&&(gi=zo("canvas")),gi.width=t.width,gi.height=t.height;const i=gi.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=gi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=zo("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),o=i.data;for(let r=0;r<o.length;r++)o[r]=wn(o[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(wn(e[n]/255)*255):e[n]=wn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let zu=0;class ol{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:zu++}),this.uuid=Xi(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let o;if(Array.isArray(i)){o=[];for(let r=0,a=i.length;r<a;r++)i[r].isDataTexture?o.push(or(i[r].image)):o.push(or(i[r]))}else o=or(i);n.url=o}return e||(t.images[this.uuid]=n),n}}function or(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Nu.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Ou=0;class Pe extends ui{constructor(t=Pe.DEFAULT_IMAGE,e=Pe.DEFAULT_MAPPING,n=si,i=si,o=un,r=oi,a=an,l=Tn,c=Pe.DEFAULT_ANISOTROPY,d=zn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ou++}),this.uuid=Xi(),this.name="",this.source=new ol(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=o,this.minFilter=r,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ft(0,0),this.repeat=new ft(1,1),this.center=new ft(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==zd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ua:t.x=t.x-Math.floor(t.x);break;case si:t.x=t.x<0?0:1;break;case fa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ua:t.y=t.y-Math.floor(t.y);break;case si:t.y=t.y<0?0:1;break;case fa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Pe.DEFAULT_IMAGE=null;Pe.DEFAULT_MAPPING=zd;Pe.DEFAULT_ANISOTROPY=1;class le{constructor(t=0,e=0,n=0,i=1){le.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,o=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*o,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*o,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*o,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,o;const l=t.elements,c=l[0],d=l[4],h=l[8],u=l[1],f=l[5],g=l[9],v=l[2],m=l[6],p=l[10];if(Math.abs(d-u)<.01&&Math.abs(h-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+v)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(c+1)/2,x=(f+1)/2,E=(p+1)/2,M=(d+u)/4,T=(h+v)/4,C=(g+m)/4;return b>x&&b>E?b<.01?(n=0,i=.707106781,o=.707106781):(n=Math.sqrt(b),i=M/n,o=T/n):x>E?x<.01?(n=.707106781,i=0,o=.707106781):(i=Math.sqrt(x),n=M/i,o=C/i):E<.01?(n=.707106781,i=.707106781,o=0):(o=Math.sqrt(E),n=T/o,i=C/o),this.set(n,i,o,e),this}let y=Math.sqrt((m-g)*(m-g)+(h-v)*(h-v)+(u-d)*(u-d));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(h-v)/y,this.z=(u-d)/y,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this.z=jt(this.z,t.z,e.z),this.w=jt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this.z=jt(this.z,t,e),this.w=jt(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Uu extends ui{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new le(0,0,t,e),this.scissorTest=!1,this.viewport=new le(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:un,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const o=new Pe(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);o.flipY=!1,o.generateMipmaps=n.generateMipmaps,o.internalFormat=n.internalFormat,this.textures=[];const r=n.count;for(let a=0;a<r;a++)this.textures[a]=o.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,o=this.textures.length;i<o;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new ol(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ci extends Uu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Kd extends Pe{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=qe,this.minFilter=qe,this.wrapR=si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Bu extends Pe{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=qe,this.minFilter=qe,this.wrapR=si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class di{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,o,r,a){let l=n[i+0],c=n[i+1],d=n[i+2],h=n[i+3];const u=o[r+0],f=o[r+1],g=o[r+2],v=o[r+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=d,t[e+3]=h;return}if(a===1){t[e+0]=u,t[e+1]=f,t[e+2]=g,t[e+3]=v;return}if(h!==v||l!==u||c!==f||d!==g){let m=1-a;const p=l*u+c*f+d*g+h*v,y=p>=0?1:-1,b=1-p*p;if(b>Number.EPSILON){const E=Math.sqrt(b),M=Math.atan2(E,p*y);m=Math.sin(m*M)/E,a=Math.sin(a*M)/E}const x=a*y;if(l=l*m+u*x,c=c*m+f*x,d=d*m+g*x,h=h*m+v*x,m===1-a){const E=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=E,c*=E,d*=E,h*=E}}t[e]=l,t[e+1]=c,t[e+2]=d,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,i,o,r){const a=n[i],l=n[i+1],c=n[i+2],d=n[i+3],h=o[r],u=o[r+1],f=o[r+2],g=o[r+3];return t[e]=a*g+d*h+l*f-c*u,t[e+1]=l*g+d*u+c*h-a*f,t[e+2]=c*g+d*f+a*u-l*h,t[e+3]=d*g-a*h-l*u-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,o=t._z,r=t._order,a=Math.cos,l=Math.sin,c=a(n/2),d=a(i/2),h=a(o/2),u=l(n/2),f=l(i/2),g=l(o/2);switch(r){case"XYZ":this._x=u*d*h+c*f*g,this._y=c*f*h-u*d*g,this._z=c*d*g+u*f*h,this._w=c*d*h-u*f*g;break;case"YXZ":this._x=u*d*h+c*f*g,this._y=c*f*h-u*d*g,this._z=c*d*g-u*f*h,this._w=c*d*h+u*f*g;break;case"ZXY":this._x=u*d*h-c*f*g,this._y=c*f*h+u*d*g,this._z=c*d*g+u*f*h,this._w=c*d*h-u*f*g;break;case"ZYX":this._x=u*d*h-c*f*g,this._y=c*f*h+u*d*g,this._z=c*d*g-u*f*h,this._w=c*d*h+u*f*g;break;case"YZX":this._x=u*d*h+c*f*g,this._y=c*f*h+u*d*g,this._z=c*d*g-u*f*h,this._w=c*d*h-u*f*g;break;case"XZY":this._x=u*d*h-c*f*g,this._y=c*f*h-u*d*g,this._z=c*d*g+u*f*h,this._w=c*d*h+u*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],o=e[8],r=e[1],a=e[5],l=e[9],c=e[2],d=e[6],h=e[10],u=n+a+h;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(d-l)*f,this._y=(o-c)*f,this._z=(r-i)*f}else if(n>a&&n>h){const f=2*Math.sqrt(1+n-a-h);this._w=(d-l)/f,this._x=.25*f,this._y=(i+r)/f,this._z=(o+c)/f}else if(a>h){const f=2*Math.sqrt(1+a-n-h);this._w=(o-c)/f,this._x=(i+r)/f,this._y=.25*f,this._z=(l+d)/f}else{const f=2*Math.sqrt(1+h-n-a);this._w=(r-i)/f,this._x=(o+c)/f,this._y=(l+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(jt(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,o=t._z,r=t._w,a=e._x,l=e._y,c=e._z,d=e._w;return this._x=n*d+r*a+i*c-o*l,this._y=i*d+r*l+o*a-n*c,this._z=o*d+r*c+n*l-i*a,this._w=r*d-n*a-i*l-o*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,o=this._z,r=this._w;let a=r*t._w+n*t._x+i*t._y+o*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=r,this._x=n,this._y=i,this._z=o,this;const l=1-a*a;if(l<=Number.EPSILON){const f=1-e;return this._w=f*r+e*this._w,this._x=f*n+e*this._x,this._y=f*i+e*this._y,this._z=f*o+e*this._z,this.normalize(),this}const c=Math.sqrt(l),d=Math.atan2(c,a),h=Math.sin((1-e)*d)/c,u=Math.sin(e*d)/c;return this._w=r*h+this._w*u,this._x=n*h+this._x*u,this._y=i*h+this._y*u,this._z=o*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),o=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),o*Math.sin(e),o*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class N{constructor(t=0,e=0,n=0){N.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Vl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Vl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,o=t.elements;return this.x=o[0]*e+o[3]*n+o[6]*i,this.y=o[1]*e+o[4]*n+o[7]*i,this.z=o[2]*e+o[5]*n+o[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,o=t.elements,r=1/(o[3]*e+o[7]*n+o[11]*i+o[15]);return this.x=(o[0]*e+o[4]*n+o[8]*i+o[12])*r,this.y=(o[1]*e+o[5]*n+o[9]*i+o[13])*r,this.z=(o[2]*e+o[6]*n+o[10]*i+o[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,o=t.x,r=t.y,a=t.z,l=t.w,c=2*(r*i-a*n),d=2*(a*e-o*i),h=2*(o*n-r*e);return this.x=e+l*c+r*h-a*d,this.y=n+l*d+a*c-o*h,this.z=i+l*h+o*d-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i,this.y=o[1]*e+o[5]*n+o[9]*i,this.z=o[2]*e+o[6]*n+o[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=jt(this.x,t.x,e.x),this.y=jt(this.y,t.y,e.y),this.z=jt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=jt(this.x,t,e),this.y=jt(this.y,t,e),this.z=jt(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(jt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,o=t.z,r=e.x,a=e.y,l=e.z;return this.x=i*l-o*a,this.y=o*r-n*l,this.z=n*a-i*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return rr.copy(this).projectOnVector(t),this.sub(rr)}reflect(t){return this.sub(rr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(jt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const rr=new N,Vl=new di;class fi{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(tn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(tn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=tn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const o=n.getAttribute("position");if(e===!0&&o!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=o.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,tn):tn.fromBufferAttribute(o,r),tn.applyMatrix4(t.matrixWorld),this.expandByPoint(tn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ks.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ks.copy(n.boundingBox)),ks.applyMatrix4(t.matrixWorld),this.union(ks)}const i=t.children;for(let o=0,r=i.length;o<r;o++)this.expandByObject(i[o],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,tn),tn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ji),Ds.subVectors(this.max,Ji),vi.subVectors(t.a,Ji),xi.subVectors(t.b,Ji),bi.subVectors(t.c,Ji),Cn.subVectors(xi,vi),Rn.subVectors(bi,xi),jn.subVectors(vi,bi);let e=[0,-Cn.z,Cn.y,0,-Rn.z,Rn.y,0,-jn.z,jn.y,Cn.z,0,-Cn.x,Rn.z,0,-Rn.x,jn.z,0,-jn.x,-Cn.y,Cn.x,0,-Rn.y,Rn.x,0,-jn.y,jn.x,0];return!ar(e,vi,xi,bi,Ds)||(e=[1,0,0,0,1,0,0,0,1],!ar(e,vi,xi,bi,Ds))?!1:(Ns.crossVectors(Cn,Rn),e=[Ns.x,Ns.y,Ns.z],ar(e,vi,xi,bi,Ds))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,tn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(tn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(gn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),gn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),gn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),gn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),gn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),gn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),gn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),gn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(gn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const gn=[new N,new N,new N,new N,new N,new N,new N,new N],tn=new N,ks=new fi,vi=new N,xi=new N,bi=new N,Cn=new N,Rn=new N,jn=new N,Ji=new N,Ds=new N,Ns=new N,Kn=new N;function ar(s,t,e,n,i){for(let o=0,r=s.length-3;o<=r;o+=3){Kn.fromArray(s,o);const a=i.x*Math.abs(Kn.x)+i.y*Math.abs(Kn.y)+i.z*Math.abs(Kn.z),l=t.dot(Kn),c=e.dot(Kn),d=n.dot(Kn);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>a)return!1}return!0}const Fu=new fi,Qi=new N,lr=new N;class $i{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Fu.setFromPoints(t).getCenter(n);let i=0;for(let o=0,r=t.length;o<r;o++)i=Math.max(i,n.distanceToSquared(t[o]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Qi.subVectors(t,this.center);const e=Qi.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Qi,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(lr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Qi.copy(t.center).add(lr)),this.expandByPoint(Qi.copy(t.center).sub(lr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const vn=new N,cr=new N,zs=new N,Pn=new N,dr=new N,Os=new N,hr=new N;class rl{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,vn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=vn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(vn.copy(this.origin).addScaledVector(this.direction,e),vn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){cr.copy(t).add(e).multiplyScalar(.5),zs.copy(e).sub(t).normalize(),Pn.copy(this.origin).sub(cr);const o=t.distanceTo(e)*.5,r=-this.direction.dot(zs),a=Pn.dot(this.direction),l=-Pn.dot(zs),c=Pn.lengthSq(),d=Math.abs(1-r*r);let h,u,f,g;if(d>0)if(h=r*l-a,u=r*a-l,g=o*d,h>=0)if(u>=-g)if(u<=g){const v=1/d;h*=v,u*=v,f=h*(h+r*u+2*a)+u*(r*h+u+2*l)+c}else u=o,h=Math.max(0,-(r*u+a)),f=-h*h+u*(u+2*l)+c;else u=-o,h=Math.max(0,-(r*u+a)),f=-h*h+u*(u+2*l)+c;else u<=-g?(h=Math.max(0,-(-r*o+a)),u=h>0?-o:Math.min(Math.max(-o,-l),o),f=-h*h+u*(u+2*l)+c):u<=g?(h=0,u=Math.min(Math.max(-o,-l),o),f=u*(u+2*l)+c):(h=Math.max(0,-(r*o+a)),u=h>0?o:Math.min(Math.max(-o,-l),o),f=-h*h+u*(u+2*l)+c);else u=r>0?-o:o,h=Math.max(0,-(r*u+a)),f=-h*h+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(cr).addScaledVector(zs,u),f}intersectSphere(t,e){vn.subVectors(t.center,this.origin);const n=vn.dot(this.direction),i=vn.dot(vn)-n*n,o=t.radius*t.radius;if(i>o)return null;const r=Math.sqrt(o-i),a=n-r,l=n+r;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,o,r,a,l;const c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),d>=0?(o=(t.min.y-u.y)*d,r=(t.max.y-u.y)*d):(o=(t.max.y-u.y)*d,r=(t.min.y-u.y)*d),n>r||o>i||((o>n||isNaN(n))&&(n=o),(r<i||isNaN(i))&&(i=r),h>=0?(a=(t.min.z-u.z)*h,l=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,l=(t.min.z-u.z)*h),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,vn)!==null}intersectTriangle(t,e,n,i,o){dr.subVectors(e,t),Os.subVectors(n,t),hr.crossVectors(dr,Os);let r=this.direction.dot(hr),a;if(r>0){if(i)return null;a=1}else if(r<0)a=-1,r=-r;else return null;Pn.subVectors(this.origin,t);const l=a*this.direction.dot(Os.crossVectors(Pn,Os));if(l<0)return null;const c=a*this.direction.dot(dr.cross(Pn));if(c<0||l+c>r)return null;const d=-a*Pn.dot(hr);return d<0?null:this.at(d/r,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ce{constructor(t,e,n,i,o,r,a,l,c,d,h,u,f,g,v,m){ce.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,o,r,a,l,c,d,h,u,f,g,v,m)}set(t,e,n,i,o,r,a,l,c,d,h,u,f,g,v,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=o,p[5]=r,p[9]=a,p[13]=l,p[2]=c,p[6]=d,p[10]=h,p[14]=u,p[3]=f,p[7]=g,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ce().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/yi.setFromMatrixColumn(t,0).length(),o=1/yi.setFromMatrixColumn(t,1).length(),r=1/yi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*o,e[5]=n[5]*o,e[6]=n[6]*o,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,o=t.z,r=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),d=Math.cos(o),h=Math.sin(o);if(t.order==="XYZ"){const u=r*d,f=r*h,g=a*d,v=a*h;e[0]=l*d,e[4]=-l*h,e[8]=c,e[1]=f+g*c,e[5]=u-v*c,e[9]=-a*l,e[2]=v-u*c,e[6]=g+f*c,e[10]=r*l}else if(t.order==="YXZ"){const u=l*d,f=l*h,g=c*d,v=c*h;e[0]=u+v*a,e[4]=g*a-f,e[8]=r*c,e[1]=r*h,e[5]=r*d,e[9]=-a,e[2]=f*a-g,e[6]=v+u*a,e[10]=r*l}else if(t.order==="ZXY"){const u=l*d,f=l*h,g=c*d,v=c*h;e[0]=u-v*a,e[4]=-r*h,e[8]=g+f*a,e[1]=f+g*a,e[5]=r*d,e[9]=v-u*a,e[2]=-r*c,e[6]=a,e[10]=r*l}else if(t.order==="ZYX"){const u=r*d,f=r*h,g=a*d,v=a*h;e[0]=l*d,e[4]=g*c-f,e[8]=u*c+v,e[1]=l*h,e[5]=v*c+u,e[9]=f*c-g,e[2]=-c,e[6]=a*l,e[10]=r*l}else if(t.order==="YZX"){const u=r*l,f=r*c,g=a*l,v=a*c;e[0]=l*d,e[4]=v-u*h,e[8]=g*h+f,e[1]=h,e[5]=r*d,e[9]=-a*d,e[2]=-c*d,e[6]=f*h+g,e[10]=u-v*h}else if(t.order==="XZY"){const u=r*l,f=r*c,g=a*l,v=a*c;e[0]=l*d,e[4]=-h,e[8]=c*d,e[1]=u*h+v,e[5]=r*d,e[9]=f*h-g,e[2]=g*h-f,e[6]=a*d,e[10]=v*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Vu,t,Hu)}lookAt(t,e,n){const i=this.elements;return Fe.subVectors(t,e),Fe.lengthSq()===0&&(Fe.z=1),Fe.normalize(),In.crossVectors(n,Fe),In.lengthSq()===0&&(Math.abs(n.z)===1?Fe.x+=1e-4:Fe.z+=1e-4,Fe.normalize(),In.crossVectors(n,Fe)),In.normalize(),Us.crossVectors(Fe,In),i[0]=In.x,i[4]=Us.x,i[8]=Fe.x,i[1]=In.y,i[5]=Us.y,i[9]=Fe.y,i[2]=In.z,i[6]=Us.z,i[10]=Fe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,o=this.elements,r=n[0],a=n[4],l=n[8],c=n[12],d=n[1],h=n[5],u=n[9],f=n[13],g=n[2],v=n[6],m=n[10],p=n[14],y=n[3],b=n[7],x=n[11],E=n[15],M=i[0],T=i[4],C=i[8],S=i[12],_=i[1],R=i[5],L=i[9],k=i[13],z=i[2],F=i[6],H=i[10],X=i[14],G=i[3],st=i[7],Z=i[11],$=i[15];return o[0]=r*M+a*_+l*z+c*G,o[4]=r*T+a*R+l*F+c*st,o[8]=r*C+a*L+l*H+c*Z,o[12]=r*S+a*k+l*X+c*$,o[1]=d*M+h*_+u*z+f*G,o[5]=d*T+h*R+u*F+f*st,o[9]=d*C+h*L+u*H+f*Z,o[13]=d*S+h*k+u*X+f*$,o[2]=g*M+v*_+m*z+p*G,o[6]=g*T+v*R+m*F+p*st,o[10]=g*C+v*L+m*H+p*Z,o[14]=g*S+v*k+m*X+p*$,o[3]=y*M+b*_+x*z+E*G,o[7]=y*T+b*R+x*F+E*st,o[11]=y*C+b*L+x*H+E*Z,o[15]=y*S+b*k+x*X+E*$,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],o=t[12],r=t[1],a=t[5],l=t[9],c=t[13],d=t[2],h=t[6],u=t[10],f=t[14],g=t[3],v=t[7],m=t[11],p=t[15];return g*(+o*l*h-i*c*h-o*a*u+n*c*u+i*a*f-n*l*f)+v*(+e*l*f-e*c*u+o*r*u-i*r*f+i*c*d-o*l*d)+m*(+e*c*h-e*a*f-o*r*h+n*r*f+o*a*d-n*c*d)+p*(-i*a*d-e*l*h+e*a*u+i*r*h-n*r*u+n*l*d)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],d=t[8],h=t[9],u=t[10],f=t[11],g=t[12],v=t[13],m=t[14],p=t[15],y=h*m*c-v*u*c+v*l*f-a*m*f-h*l*p+a*u*p,b=g*u*c-d*m*c-g*l*f+r*m*f+d*l*p-r*u*p,x=d*v*c-g*h*c+g*a*f-r*v*f-d*a*p+r*h*p,E=g*h*l-d*v*l-g*a*u+r*v*u+d*a*m-r*h*m,M=e*y+n*b+i*x+o*E;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/M;return t[0]=y*T,t[1]=(v*u*o-h*m*o-v*i*f+n*m*f+h*i*p-n*u*p)*T,t[2]=(a*m*o-v*l*o+v*i*c-n*m*c-a*i*p+n*l*p)*T,t[3]=(h*l*o-a*u*o-h*i*c+n*u*c+a*i*f-n*l*f)*T,t[4]=b*T,t[5]=(d*m*o-g*u*o+g*i*f-e*m*f-d*i*p+e*u*p)*T,t[6]=(g*l*o-r*m*o-g*i*c+e*m*c+r*i*p-e*l*p)*T,t[7]=(r*u*o-d*l*o+d*i*c-e*u*c-r*i*f+e*l*f)*T,t[8]=x*T,t[9]=(g*h*o-d*v*o-g*n*f+e*v*f+d*n*p-e*h*p)*T,t[10]=(r*v*o-g*a*o+g*n*c-e*v*c-r*n*p+e*a*p)*T,t[11]=(d*a*o-r*h*o-d*n*c+e*h*c+r*n*f-e*a*f)*T,t[12]=E*T,t[13]=(d*v*i-g*h*i+g*n*u-e*v*u-d*n*m+e*h*m)*T,t[14]=(g*a*i-r*v*i-g*n*l+e*v*l+r*n*m-e*a*m)*T,t[15]=(r*h*i-d*a*i+d*n*l-e*h*l-r*n*u+e*a*u)*T,this}scale(t){const e=this.elements,n=t.x,i=t.y,o=t.z;return e[0]*=n,e[4]*=i,e[8]*=o,e[1]*=n,e[5]*=i,e[9]*=o,e[2]*=n,e[6]*=i,e[10]*=o,e[3]*=n,e[7]*=i,e[11]*=o,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),o=1-n,r=t.x,a=t.y,l=t.z,c=o*r,d=o*a;return this.set(c*r+n,c*a-i*l,c*l+i*a,0,c*a+i*l,d*a+n,d*l-i*r,0,c*l-i*a,d*l+i*r,o*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,o,r){return this.set(1,n,o,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,o=e._x,r=e._y,a=e._z,l=e._w,c=o+o,d=r+r,h=a+a,u=o*c,f=o*d,g=o*h,v=r*d,m=r*h,p=a*h,y=l*c,b=l*d,x=l*h,E=n.x,M=n.y,T=n.z;return i[0]=(1-(v+p))*E,i[1]=(f+x)*E,i[2]=(g-b)*E,i[3]=0,i[4]=(f-x)*M,i[5]=(1-(u+p))*M,i[6]=(m+y)*M,i[7]=0,i[8]=(g+b)*T,i[9]=(m-y)*T,i[10]=(1-(u+v))*T,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let o=yi.set(i[0],i[1],i[2]).length();const r=yi.set(i[4],i[5],i[6]).length(),a=yi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(o=-o),t.x=i[12],t.y=i[13],t.z=i[14],en.copy(this);const c=1/o,d=1/r,h=1/a;return en.elements[0]*=c,en.elements[1]*=c,en.elements[2]*=c,en.elements[4]*=d,en.elements[5]*=d,en.elements[6]*=d,en.elements[8]*=h,en.elements[9]*=h,en.elements[10]*=h,e.setFromRotationMatrix(en),n.x=o,n.y=r,n.z=a,this}makePerspective(t,e,n,i,o,r,a=Sn){const l=this.elements,c=2*o/(e-t),d=2*o/(n-i),h=(e+t)/(e-t),u=(n+i)/(n-i);let f,g;if(a===Sn)f=-(r+o)/(r-o),g=-2*r*o/(r-o);else if(a===Do)f=-r/(r-o),g=-r*o/(r-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,o,r,a=Sn){const l=this.elements,c=1/(e-t),d=1/(n-i),h=1/(r-o),u=(e+t)*c,f=(n+i)*d;let g,v;if(a===Sn)g=(r+o)*h,v=-2*h;else if(a===Do)g=o*h,v=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const yi=new N,en=new ce,Vu=new N(0,0,0),Hu=new N(1,1,1),In=new N,Us=new N,Fe=new N,Hl=new ce,Gl=new di;class dn{constructor(t=0,e=0,n=0,i=dn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,o=i[0],r=i[4],a=i[8],l=i[1],c=i[5],d=i[9],h=i[2],u=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(jt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-r,o)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-jt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,o),this._z=0);break;case"ZXY":this._x=Math.asin(jt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,o));break;case"ZYX":this._y=Math.asin(-jt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,o)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(jt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,o)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-jt(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,o)):(this._x=Math.atan2(-d,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Hl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Hl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Gl.setFromEuler(this),this.setFromQuaternion(Gl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}dn.DEFAULT_ORDER="XYZ";class Yd{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Gu=0;const Wl=new N,_i=new di,xn=new ce,Bs=new N,ts=new N,Wu=new N,Xu=new di,Xl=new N(1,0,0),$l=new N(0,1,0),ql=new N(0,0,1),jl={type:"added"},$u={type:"removed"},Si={type:"childadded",child:null},ur={type:"childremoved",child:null};class pe extends ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Gu++}),this.uuid=Xi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=pe.DEFAULT_UP.clone();const t=new N,e=new dn,n=new di,i=new N(1,1,1);function o(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(o),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ce},normalMatrix:{value:new Gt}}),this.matrix=new ce,this.matrixWorld=new ce,this.matrixAutoUpdate=pe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Yd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return _i.setFromAxisAngle(t,e),this.quaternion.multiply(_i),this}rotateOnWorldAxis(t,e){return _i.setFromAxisAngle(t,e),this.quaternion.premultiply(_i),this}rotateX(t){return this.rotateOnAxis(Xl,t)}rotateY(t){return this.rotateOnAxis($l,t)}rotateZ(t){return this.rotateOnAxis(ql,t)}translateOnAxis(t,e){return Wl.copy(t).applyQuaternion(this.quaternion),this.position.add(Wl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Xl,t)}translateY(t){return this.translateOnAxis($l,t)}translateZ(t){return this.translateOnAxis(ql,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(xn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Bs.copy(t):Bs.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),ts.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?xn.lookAt(ts,Bs,this.up):xn.lookAt(Bs,ts,this.up),this.quaternion.setFromRotationMatrix(xn),i&&(xn.extractRotation(i.matrixWorld),_i.setFromRotationMatrix(xn),this.quaternion.premultiply(_i.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(jl),Si.child=t,this.dispatchEvent(Si),Si.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent($u),ur.child=t,this.dispatchEvent(ur),ur.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),xn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),xn.multiply(t.parent.matrixWorld)),t.applyMatrix4(xn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(jl),Si.child=t,this.dispatchEvent(Si),Si.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let o=0,r=i.length;o<r;o++)i[o].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ts,t,Wu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ts,Xu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let o=0,r=i.length;o<r;o++)i[o].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function o(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=o(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){const h=l[c];o(t.shapes,h)}else o(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(o(t.materials,this.material[l]));i.material=a}else i.material=o(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];i.animations.push(o(t.animations,l))}}if(e){const a=r(t.geometries),l=r(t.materials),c=r(t.textures),d=r(t.images),h=r(t.shapes),u=r(t.skeletons),f=r(t.animations),g=r(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=i,n;function r(a){const l=[];for(const c in a){const d=a[c];delete d.metadata,l.push(d)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}pe.DEFAULT_UP=new N(0,1,0);pe.DEFAULT_MATRIX_AUTO_UPDATE=!0;pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const nn=new N,bn=new N,fr=new N,yn=new N,Mi=new N,wi=new N,Kl=new N,pr=new N,mr=new N,gr=new N,vr=new le,xr=new le,br=new le;class Ze{constructor(t=new N,e=new N,n=new N){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),nn.subVectors(t,e),i.cross(nn);const o=i.lengthSq();return o>0?i.multiplyScalar(1/Math.sqrt(o)):i.set(0,0,0)}static getBarycoord(t,e,n,i,o){nn.subVectors(i,e),bn.subVectors(n,e),fr.subVectors(t,e);const r=nn.dot(nn),a=nn.dot(bn),l=nn.dot(fr),c=bn.dot(bn),d=bn.dot(fr),h=r*c-a*a;if(h===0)return o.set(0,0,0),null;const u=1/h,f=(c*l-a*d)*u,g=(r*d-a*l)*u;return o.set(1-f-g,g,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,yn)===null?!1:yn.x>=0&&yn.y>=0&&yn.x+yn.y<=1}static getInterpolation(t,e,n,i,o,r,a,l){return this.getBarycoord(t,e,n,i,yn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(o,yn.x),l.addScaledVector(r,yn.y),l.addScaledVector(a,yn.z),l)}static getInterpolatedAttribute(t,e,n,i,o,r){return vr.setScalar(0),xr.setScalar(0),br.setScalar(0),vr.fromBufferAttribute(t,e),xr.fromBufferAttribute(t,n),br.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(vr,o.x),r.addScaledVector(xr,o.y),r.addScaledVector(br,o.z),r}static isFrontFacing(t,e,n,i){return nn.subVectors(n,e),bn.subVectors(t,e),nn.cross(bn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return nn.subVectors(this.c,this.b),bn.subVectors(this.a,this.b),nn.cross(bn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Ze.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Ze.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,o){return Ze.getInterpolation(t,this.a,this.b,this.c,e,n,i,o)}containsPoint(t){return Ze.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Ze.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,o=this.c;let r,a;Mi.subVectors(i,n),wi.subVectors(o,n),pr.subVectors(t,n);const l=Mi.dot(pr),c=wi.dot(pr);if(l<=0&&c<=0)return e.copy(n);mr.subVectors(t,i);const d=Mi.dot(mr),h=wi.dot(mr);if(d>=0&&h<=d)return e.copy(i);const u=l*h-d*c;if(u<=0&&l>=0&&d<=0)return r=l/(l-d),e.copy(n).addScaledVector(Mi,r);gr.subVectors(t,o);const f=Mi.dot(gr),g=wi.dot(gr);if(g>=0&&f<=g)return e.copy(o);const v=f*c-l*g;if(v<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(wi,a);const m=d*g-f*h;if(m<=0&&h-d>=0&&f-g>=0)return Kl.subVectors(o,i),a=(h-d)/(h-d+(f-g)),e.copy(i).addScaledVector(Kl,a);const p=1/(m+v+u);return r=v*p,a=u*p,e.copy(n).addScaledVector(Mi,r).addScaledVector(wi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Zd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ln={h:0,s:0,l:0},Fs={h:0,s:0,l:0};function yr(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Wt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Re){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ee.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=ee.workingColorSpace){return this.r=t,this.g=e,this.b=n,ee.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=ee.workingColorSpace){if(t=Cu(t,1),e=jt(e,0,1),n=jt(n,0,1),e===0)this.r=this.g=this.b=n;else{const o=n<=.5?n*(1+e):n+e-n*e,r=2*n-o;this.r=yr(r,o,t+1/3),this.g=yr(r,o,t),this.b=yr(r,o,t-1/3)}return ee.toWorkingColorSpace(this,i),this}setStyle(t,e=Re){function n(o){o!==void 0&&parseFloat(o)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let o;const r=i[1],a=i[2];switch(r){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,e);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,e);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const o=i[1],r=o.length;if(r===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(o,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Re){const n=Zd[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=wn(t.r),this.g=wn(t.g),this.b=wn(t.b),this}copyLinearToSRGB(t){return this.r=Ui(t.r),this.g=Ui(t.g),this.b=Ui(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Re){return ee.fromWorkingColorSpace(Ce.copy(this),t),Math.round(jt(Ce.r*255,0,255))*65536+Math.round(jt(Ce.g*255,0,255))*256+Math.round(jt(Ce.b*255,0,255))}getHexString(t=Re){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ee.workingColorSpace){ee.fromWorkingColorSpace(Ce.copy(this),e);const n=Ce.r,i=Ce.g,o=Ce.b,r=Math.max(n,i,o),a=Math.min(n,i,o);let l,c;const d=(a+r)/2;if(a===r)l=0,c=0;else{const h=r-a;switch(c=d<=.5?h/(r+a):h/(2-r-a),r){case n:l=(i-o)/h+(i<o?6:0);break;case i:l=(o-n)/h+2;break;case o:l=(n-i)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=d,t}getRGB(t,e=ee.workingColorSpace){return ee.fromWorkingColorSpace(Ce.copy(this),e),t.r=Ce.r,t.g=Ce.g,t.b=Ce.b,t}getStyle(t=Re){ee.fromWorkingColorSpace(Ce.copy(this),t);const e=Ce.r,n=Ce.g,i=Ce.b;return t!==Re?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Ln),this.setHSL(Ln.h+t,Ln.s+e,Ln.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ln),t.getHSL(Fs);const n=ir(Ln.h,Fs.h,e),i=ir(Ln.s,Fs.s,e),o=ir(Ln.l,Fs.l,e);return this.setHSL(n,i,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,o=t.elements;return this.r=o[0]*e+o[3]*n+o[6]*i,this.g=o[1]*e+o[4]*n+o[7]*i,this.b=o[2]*e+o[5]*n+o[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ce=new Wt;Wt.NAMES=Zd;let qu=0;class qi extends ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:qu++}),this.uuid=Xi(),this.name="",this.type="Material",this.blending=Oi,this.side=Hn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ea,this.blendDst=na,this.blendEquation=ni,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Wt(0,0,0),this.blendAlpha=0,this.depthFunc=Bi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Nl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mi,this.stencilZFail=mi,this.stencilZPass=mi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Oi&&(n.blending=this.blending),this.side!==Hn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ea&&(n.blendSrc=this.blendSrc),this.blendDst!==na&&(n.blendDst=this.blendDst),this.blendEquation!==ni&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Bi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Nl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==mi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==mi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==mi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(o){const r=[];for(const a in o){const l=o[a];delete l.metadata,r.push(l)}return r}if(e){const o=i(t.textures),r=i(t.images);o.length>0&&(n.textures=o),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let o=0;o!==i;++o)n[o]=e[o].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Gn extends qi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.combine=Dd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const be=new N,Vs=new ft;let ju=0;class ln{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ju++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=zl,this.updateRanges=[],this.gpuType=fn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,o=this.itemSize;i<o;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Vs.fromBufferAttribute(this,e),Vs.applyMatrix3(t),this.setXY(e,Vs.x,Vs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.applyMatrix3(t),this.setXYZ(e,be.x,be.y,be.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.applyMatrix4(t),this.setXYZ(e,be.x,be.y,be.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.applyNormalMatrix(t),this.setXYZ(e,be.x,be.y,be.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.transformDirection(t),this.setXYZ(e,be.x,be.y,be.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Zi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ne(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Zi(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ne(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Zi(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ne(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Zi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ne(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Zi(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ne(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ne(e,this.array),n=Ne(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Ne(e,this.array),n=Ne(n,this.array),i=Ne(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,o){return t*=this.itemSize,this.normalized&&(e=Ne(e,this.array),n=Ne(n,this.array),i=Ne(i,this.array),o=Ne(o,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==zl&&(t.usage=this.usage),t}}class Jd extends ln{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Qd extends ln{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class de extends ln{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Ku=0;const Ye=new ce,_r=new pe,Ei=new N,Ve=new fi,es=new fi,we=new N;class Ie extends ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ku++}),this.uuid=Xi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(jd(t)?Qd:Jd)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const o=new Gt().getNormalMatrix(t);n.applyNormalMatrix(o),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ye.makeRotationFromQuaternion(t),this.applyMatrix4(Ye),this}rotateX(t){return Ye.makeRotationX(t),this.applyMatrix4(Ye),this}rotateY(t){return Ye.makeRotationY(t),this.applyMatrix4(Ye),this}rotateZ(t){return Ye.makeRotationZ(t),this.applyMatrix4(Ye),this}translate(t,e,n){return Ye.makeTranslation(t,e,n),this.applyMatrix4(Ye),this}scale(t,e,n){return Ye.makeScale(t,e,n),this.applyMatrix4(Ye),this}lookAt(t){return _r.lookAt(t),_r.updateMatrix(),this.applyMatrix4(_r.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ei).negate(),this.translate(Ei.x,Ei.y,Ei.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,o=t.length;i<o;i++){const r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new de(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const o=t[i];e.setXYZ(i,o.x,o.y,o.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new fi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const o=e[n];Ve.setFromBufferAttribute(o),this.morphTargetsRelative?(we.addVectors(this.boundingBox.min,Ve.min),this.boundingBox.expandByPoint(we),we.addVectors(this.boundingBox.max,Ve.max),this.boundingBox.expandByPoint(we)):(this.boundingBox.expandByPoint(Ve.min),this.boundingBox.expandByPoint(Ve.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new $i);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){const n=this.boundingSphere.center;if(Ve.setFromBufferAttribute(t),e)for(let o=0,r=e.length;o<r;o++){const a=e[o];es.setFromBufferAttribute(a),this.morphTargetsRelative?(we.addVectors(Ve.min,es.min),Ve.expandByPoint(we),we.addVectors(Ve.max,es.max),Ve.expandByPoint(we)):(Ve.expandByPoint(es.min),Ve.expandByPoint(es.max))}Ve.getCenter(n);let i=0;for(let o=0,r=t.count;o<r;o++)we.fromBufferAttribute(t,o),i=Math.max(i,n.distanceToSquared(we));if(e)for(let o=0,r=e.length;o<r;o++){const a=e[o],l=this.morphTargetsRelative;for(let c=0,d=a.count;c<d;c++)we.fromBufferAttribute(a,c),l&&(Ei.fromBufferAttribute(t,c),we.add(Ei)),i=Math.max(i,n.distanceToSquared(we))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,o=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ln(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),a=[],l=[];for(let C=0;C<n.count;C++)a[C]=new N,l[C]=new N;const c=new N,d=new N,h=new N,u=new ft,f=new ft,g=new ft,v=new N,m=new N;function p(C,S,_){c.fromBufferAttribute(n,C),d.fromBufferAttribute(n,S),h.fromBufferAttribute(n,_),u.fromBufferAttribute(o,C),f.fromBufferAttribute(o,S),g.fromBufferAttribute(o,_),d.sub(c),h.sub(c),f.sub(u),g.sub(u);const R=1/(f.x*g.y-g.x*f.y);isFinite(R)&&(v.copy(d).multiplyScalar(g.y).addScaledVector(h,-f.y).multiplyScalar(R),m.copy(h).multiplyScalar(f.x).addScaledVector(d,-g.x).multiplyScalar(R),a[C].add(v),a[S].add(v),a[_].add(v),l[C].add(m),l[S].add(m),l[_].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let C=0,S=y.length;C<S;++C){const _=y[C],R=_.start,L=_.count;for(let k=R,z=R+L;k<z;k+=3)p(t.getX(k+0),t.getX(k+1),t.getX(k+2))}const b=new N,x=new N,E=new N,M=new N;function T(C){E.fromBufferAttribute(i,C),M.copy(E);const S=a[C];b.copy(S),b.sub(E.multiplyScalar(E.dot(S))).normalize(),x.crossVectors(M,S);const R=x.dot(l[C])<0?-1:1;r.setXYZW(C,b.x,b.y,b.z,R)}for(let C=0,S=y.length;C<S;++C){const _=y[C],R=_.start,L=_.count;for(let k=R,z=R+L;k<z;k+=3)T(t.getX(k+0)),T(t.getX(k+1)),T(t.getX(k+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ln(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);const i=new N,o=new N,r=new N,a=new N,l=new N,c=new N,d=new N,h=new N;if(t)for(let u=0,f=t.count;u<f;u+=3){const g=t.getX(u+0),v=t.getX(u+1),m=t.getX(u+2);i.fromBufferAttribute(e,g),o.fromBufferAttribute(e,v),r.fromBufferAttribute(e,m),d.subVectors(r,o),h.subVectors(i,o),d.cross(h),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),a.add(d),l.add(d),c.add(d),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,f=e.count;u<f;u+=3)i.fromBufferAttribute(e,u+0),o.fromBufferAttribute(e,u+1),r.fromBufferAttribute(e,u+2),d.subVectors(r,o),h.subVectors(i,o),d.cross(h),n.setXYZ(u+0,d.x,d.y,d.z),n.setXYZ(u+1,d.x,d.y,d.z),n.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)we.fromBufferAttribute(t,e),we.normalize(),t.setXYZ(e,we.x,we.y,we.z)}toNonIndexed(){function t(a,l){const c=a.array,d=a.itemSize,h=a.normalized,u=new c.constructor(l.length*d);let f=0,g=0;for(let v=0,m=l.length;v<m;v++){a.isInterleavedBufferAttribute?f=l[v]*a.data.stride+a.offset:f=l[v]*d;for(let p=0;p<d;p++)u[g++]=c[f++]}return new ln(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ie,n=this.index.array,i=this.attributes;for(const a in i){const l=i[a],c=t(l,n);e.setAttribute(a,c)}const o=this.morphAttributes;for(const a in o){const l=[],c=o[a];for(let d=0,h=c.length;d<h;d++){const u=c[d],f=t(u,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let a=0,l=r.length;a<l;a++){const c=r[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let o=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],d=[];for(let h=0,u=c.length;h<u;h++){const f=c[h];d.push(f.toJSON(t.data))}d.length>0&&(i[l]=d,o=!0)}o&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const i=t.attributes;for(const c in i){const d=i[c];this.setAttribute(c,d.clone(e))}const o=t.morphAttributes;for(const c in o){const d=[],h=o[c];for(let u=0,f=h.length;u<f;u++)d.push(h[u].clone(e));this.morphAttributes[c]=d}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let c=0,d=r.length;c<d;c++){const h=r[c];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Yl=new ce,Yn=new rl,Hs=new $i,Zl=new N,Gs=new N,Ws=new N,Xs=new N,Sr=new N,$s=new N,Jl=new N,qs=new N;class ct extends pe{constructor(t=new Ie,e=new Gn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=i.length;o<r;o++){const a=i[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,o=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const a=this.morphTargetInfluences;if(o&&a){$s.set(0,0,0);for(let l=0,c=o.length;l<c;l++){const d=a[l],h=o[l];d!==0&&(Sr.fromBufferAttribute(h,t),r?$s.addScaledVector(Sr,d):$s.addScaledVector(Sr.sub(e),d))}e.add($s)}return e}raycast(t,e){const n=this.geometry,i=this.material,o=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Hs.copy(n.boundingSphere),Hs.applyMatrix4(o),Yn.copy(t.ray).recast(t.near),!(Hs.containsPoint(Yn.origin)===!1&&(Yn.intersectSphere(Hs,Zl)===null||Yn.origin.distanceToSquared(Zl)>(t.far-t.near)**2))&&(Yl.copy(o).invert(),Yn.copy(t.ray).applyMatrix4(Yl),!(n.boundingBox!==null&&Yn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Yn)))}_computeIntersections(t,e,n){let i;const o=this.geometry,r=this.material,a=o.index,l=o.attributes.position,c=o.attributes.uv,d=o.attributes.uv1,h=o.attributes.normal,u=o.groups,f=o.drawRange;if(a!==null)if(Array.isArray(r))for(let g=0,v=u.length;g<v;g++){const m=u[g],p=r[m.materialIndex],y=Math.max(m.start,f.start),b=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let x=y,E=b;x<E;x+=3){const M=a.getX(x),T=a.getX(x+1),C=a.getX(x+2);i=js(this,p,t,n,c,d,h,M,T,C),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const y=a.getX(m),b=a.getX(m+1),x=a.getX(m+2);i=js(this,r,t,n,c,d,h,y,b,x),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(r))for(let g=0,v=u.length;g<v;g++){const m=u[g],p=r[m.materialIndex],y=Math.max(m.start,f.start),b=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let x=y,E=b;x<E;x+=3){const M=x,T=x+1,C=x+2;i=js(this,p,t,n,c,d,h,M,T,C),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const y=m,b=m+1,x=m+2;i=js(this,r,t,n,c,d,h,y,b,x),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}}function Yu(s,t,e,n,i,o,r,a){let l;if(t.side===Ue?l=n.intersectTriangle(r,o,i,!0,a):l=n.intersectTriangle(i,o,r,t.side===Hn,a),l===null)return null;qs.copy(a),qs.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(qs);return c<e.near||c>e.far?null:{distance:c,point:qs.clone(),object:s}}function js(s,t,e,n,i,o,r,a,l,c){s.getVertexPosition(a,Gs),s.getVertexPosition(l,Ws),s.getVertexPosition(c,Xs);const d=Yu(s,t,e,n,Gs,Ws,Xs,Jl);if(d){const h=new N;Ze.getBarycoord(Jl,Gs,Ws,Xs,h),i&&(d.uv=Ze.getInterpolatedAttribute(i,a,l,c,h,new ft)),o&&(d.uv1=Ze.getInterpolatedAttribute(o,a,l,c,h,new ft)),r&&(d.normal=Ze.getInterpolatedAttribute(r,a,l,c,h,new N),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));const u={a,b:l,c,normal:new N,materialIndex:0};Ze.getNormal(Gs,Ws,Xs,u.normal),d.face=u,d.barycoord=h}return d}class St extends Ie{constructor(t=1,e=1,n=1,i=1,o=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:o,depthSegments:r};const a=this;i=Math.floor(i),o=Math.floor(o),r=Math.floor(r);const l=[],c=[],d=[],h=[];let u=0,f=0;g("z","y","x",-1,-1,n,e,t,r,o,0),g("z","y","x",1,-1,n,e,-t,r,o,1),g("x","z","y",1,1,t,n,e,i,r,2),g("x","z","y",1,-1,t,n,-e,i,r,3),g("x","y","z",1,-1,t,e,n,i,o,4),g("x","y","z",-1,-1,t,e,-n,i,o,5),this.setIndex(l),this.setAttribute("position",new de(c,3)),this.setAttribute("normal",new de(d,3)),this.setAttribute("uv",new de(h,2));function g(v,m,p,y,b,x,E,M,T,C,S){const _=x/T,R=E/C,L=x/2,k=E/2,z=M/2,F=T+1,H=C+1;let X=0,G=0;const st=new N;for(let Z=0;Z<H;Z++){const $=Z*R-k;for(let it=0;it<F;it++){const Mt=it*_-L;st[v]=Mt*y,st[m]=$*b,st[p]=z,c.push(st.x,st.y,st.z),st[v]=0,st[m]=0,st[p]=M>0?1:-1,d.push(st.x,st.y,st.z),h.push(it/T),h.push(1-Z/C),X+=1}}for(let Z=0;Z<C;Z++)for(let $=0;$<T;$++){const it=u+$+F*Z,Mt=u+$+F*(Z+1),W=u+($+1)+F*(Z+1),ot=u+($+1)+F*Z;l.push(it,Mt,ot),l.push(Mt,W,ot),G+=6}a.addGroup(f,G,S),f+=G,u+=X}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new St(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Gi(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function ke(s){const t={};for(let e=0;e<s.length;e++){const n=Gi(s[e]);for(const i in n)t[i]=n[i]}return t}function Zu(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function th(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ee.workingColorSpace}const Ju={clone:Gi,merge:ke};var Qu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,tf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Wn extends qi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Qu,this.fragmentShader=tf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Gi(t.uniforms),this.uniformsGroups=Zu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const r=this.uniforms[i].value;r&&r.isTexture?e.uniforms[i]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[i]={type:"m4",value:r.toArray()}:e.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class eh extends pe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ce,this.projectionMatrix=new ce,this.projectionMatrixInverse=new ce,this.coordinateSystem=Sn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const kn=new N,Ql=new ft,tc=new ft;class Oe extends eh{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=No*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(fs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return No*2*Math.atan(Math.tan(fs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){kn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(kn.x,kn.y).multiplyScalar(-t/kn.z),kn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(kn.x,kn.y).multiplyScalar(-t/kn.z)}getViewSize(t,e){return this.getViewBounds(t,Ql,tc),e.subVectors(tc,Ql)}setViewOffset(t,e,n,i,o,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(fs*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,o=-.5*i;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;o+=r.offsetX*i/l,e-=r.offsetY*n/c,i*=r.width/l,n*=r.height/c}const a=this.filmOffset;a!==0&&(o+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Ti=-90,Ai=1;class ef extends pe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Oe(Ti,Ai,t,e);i.layers=this.layers,this.add(i);const o=new Oe(Ti,Ai,t,e);o.layers=this.layers,this.add(o);const r=new Oe(Ti,Ai,t,e);r.layers=this.layers,this.add(r);const a=new Oe(Ti,Ai,t,e);a.layers=this.layers,this.add(a);const l=new Oe(Ti,Ai,t,e);l.layers=this.layers,this.add(l);const c=new Oe(Ti,Ai,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,o,r,a,l]=e;for(const c of e)this.remove(c);if(t===Sn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Do)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[o,r,a,l,c,d]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,o),t.setRenderTarget(n,1,i),t.render(e,r),t.setRenderTarget(n,2,i),t.render(e,a),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,d),t.setRenderTarget(h,u,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class nh extends Pe{constructor(t=[],e=Fi,n,i,o,r,a,l,c,d){super(t,e,n,i,o,r,a,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class nf extends ci{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new nh(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:un}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new St(5,5,5),o=new Wn({name:"CubemapFromEquirect",uniforms:Gi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ue,blending:Un});o.uniforms.tEquirect.value=e;const r=new ct(i,o),a=e.minFilter;return e.minFilter===oi&&(e.minFilter=un),new ef(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){const o=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,i);t.setRenderTarget(o)}}class Jt extends pe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const sf={type:"move"};class Mr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Jt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Jt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Jt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,o=null,r=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){r=!0;for(const v of t.hand.values()){const m=e.getJointPose(v,n),p=this._getHandJoint(c,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=d.position.distanceTo(h.position),f=.02,g=.005;c.inputState.pinching&&u>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(o=e.getPose(t.gripSpace,n),o!==null&&(l.matrix.fromArray(o.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,o.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(o.linearVelocity)):l.hasLinearVelocity=!1,o.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(o.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&o!==null&&(i=o),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(sf)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=o!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Jt;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Oo{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Wt(t),this.near=e,this.far=n}clone(){return new Oo(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class of extends pe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new dn,this.environmentIntensity=1,this.environmentRotation=new dn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class rf extends Pe{constructor(t=null,e=1,n=1,i,o,r,a,l,c=qe,d=qe,h,u){super(null,r,a,l,c,d,i,o,h,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ec extends ln{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ci=new ce,nc=new ce,Ks=[],ic=new fi,af=new ce,ns=new ct,is=new $i;class Fn extends ct{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ec(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,af)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new fi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ci),ic.copy(t.boundingBox).applyMatrix4(Ci),this.boundingBox.union(ic)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new $i),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ci),is.copy(t.boundingSphere).applyMatrix4(Ci),this.boundingSphere.union(is)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,o=n.length+1,r=t*o+1;for(let a=0;a<n.length;a++)n[a]=i[r+a]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(ns.geometry=this.geometry,ns.material=this.material,ns.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),is.copy(this.boundingSphere),is.applyMatrix4(n),t.ray.intersectsSphere(is)!==!1))for(let o=0;o<i;o++){this.getMatrixAt(o,Ci),nc.multiplyMatrices(n,Ci),ns.matrixWorld=nc,ns.raycast(t,Ks);for(let r=0,a=Ks.length;r<a;r++){const l=Ks[r];l.instanceId=o,l.object=this,e.push(l)}Ks.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new ec(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new rf(new Float32Array(i*this.count),i,this.count,el,fn));const o=this.morphTexture.source.data.data;let r=0;for(let c=0;c<n.length;c++)r+=n[c];const a=this.geometry.morphTargetsRelative?1:1-r,l=i*t;o[l]=a,o.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const wr=new N,lf=new N,cf=new Gt;class Nn{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=wr.subVectors(n,e).cross(lf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(wr),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/i;return o<0||o>1?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||cf.getNormalMatrix(t),i=this.coplanarPoint(wr).applyMatrix4(t),o=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Zn=new $i,Ys=new N;class al{constructor(t=new Nn,e=new Nn,n=new Nn,i=new Nn,o=new Nn,r=new Nn){this.planes=[t,e,n,i,o,r]}set(t,e,n,i,o,r){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(o),a[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Sn){const n=this.planes,i=t.elements,o=i[0],r=i[1],a=i[2],l=i[3],c=i[4],d=i[5],h=i[6],u=i[7],f=i[8],g=i[9],v=i[10],m=i[11],p=i[12],y=i[13],b=i[14],x=i[15];if(n[0].setComponents(l-o,u-c,m-f,x-p).normalize(),n[1].setComponents(l+o,u+c,m+f,x+p).normalize(),n[2].setComponents(l+r,u+d,m+g,x+y).normalize(),n[3].setComponents(l-r,u-d,m-g,x-y).normalize(),n[4].setComponents(l-a,u-h,m-v,x-b).normalize(),e===Sn)n[5].setComponents(l+a,u+h,m+v,x+b).normalize();else if(e===Do)n[5].setComponents(a,h,v,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Zn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Zn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Zn)}intersectsSprite(t){return Zn.center.set(0,0,0),Zn.radius=.7071067811865476,Zn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Zn)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let o=0;o<6;o++)if(e[o].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(Ys.x=i.normal.x>0?t.max.x:t.min.x,Ys.y=i.normal.y>0?t.max.y:t.min.y,Ys.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Ys)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class ih extends qi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Wt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Uo=new N,Bo=new N,sc=new ce,ss=new rl,Zs=new $i,Er=new N,oc=new N;class df extends pe{constructor(t=new Ie,e=new ih){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let i=1,o=e.count;i<o;i++)Uo.fromBufferAttribute(e,i-1),Bo.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=Uo.distanceTo(Bo);t.setAttribute("lineDistance",new de(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,o=t.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Zs.copy(n.boundingSphere),Zs.applyMatrix4(i),Zs.radius+=o,t.ray.intersectsSphere(Zs)===!1)return;sc.copy(i).invert(),ss.copy(t.ray).applyMatrix4(sc);const a=o/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,d=n.index,u=n.attributes.position;if(d!==null){const f=Math.max(0,r.start),g=Math.min(d.count,r.start+r.count);for(let v=f,m=g-1;v<m;v+=c){const p=d.getX(v),y=d.getX(v+1),b=Js(this,t,ss,l,p,y,v);b&&e.push(b)}if(this.isLineLoop){const v=d.getX(g-1),m=d.getX(f),p=Js(this,t,ss,l,v,m,g-1);p&&e.push(p)}}else{const f=Math.max(0,r.start),g=Math.min(u.count,r.start+r.count);for(let v=f,m=g-1;v<m;v+=c){const p=Js(this,t,ss,l,v,v+1,v);p&&e.push(p)}if(this.isLineLoop){const v=Js(this,t,ss,l,g-1,f,g-1);v&&e.push(v)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=i.length;o<r;o++){const a=i[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}}function Js(s,t,e,n,i,o,r){const a=s.geometry.attributes.position;if(Uo.fromBufferAttribute(a,i),Bo.fromBufferAttribute(a,o),e.distanceSqToSegment(Uo,Bo,Er,oc)>n)return;Er.applyMatrix4(s.matrixWorld);const c=t.ray.origin.distanceTo(Er);if(!(c<t.near||c>t.far))return{distance:c,point:oc.clone().applyMatrix4(s.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:s}}const rc=new N,ac=new N;class sh extends df{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let i=0,o=e.count;i<o;i+=2)rc.fromBufferAttribute(e,i),ac.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+rc.distanceTo(ac);t.setAttribute("lineDistance",new de(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Fo extends Pe{constructor(t,e,n,i,o,r,a,l,c){super(t,e,n,i,o,r,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class oh extends Pe{constructor(t,e,n=li,i,o,r,a=qe,l=qe,c,d=Ss){if(d!==Ss&&d!==Ms)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super(null,i,o,r,a,l,d,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ol(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class pn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),o=0;e.push(0);for(let r=1;r<=t;r++)n=this.getPoint(r/t),o+=n.distanceTo(i),e.push(o),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const o=n.length;let r;e?r=e:r=t*n[o-1];let a=0,l=o-1,c;for(;a<=l;)if(i=Math.floor(a+(l-a)/2),c=n[i]-r,c<0)a=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===r)return i/(o-1);const d=n[i],u=n[i+1]-d,f=(r-d)/u;return(i+f)/(o-1)}getTangent(t,e){let i=t-1e-4,o=t+1e-4;i<0&&(i=0),o>1&&(o=1);const r=this.getPoint(i),a=this.getPoint(o),l=e||(r.isVector2?new ft:new N);return l.copy(a).sub(r).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new N,i=[],o=[],r=[],a=new N,l=new ce;for(let f=0;f<=t;f++){const g=f/t;i[f]=this.getTangentAt(g,new N)}o[0]=new N,r[0]=new N;let c=Number.MAX_VALUE;const d=Math.abs(i[0].x),h=Math.abs(i[0].y),u=Math.abs(i[0].z);d<=c&&(c=d,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),u<=c&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),o[0].crossVectors(i[0],a),r[0].crossVectors(i[0],o[0]);for(let f=1;f<=t;f++){if(o[f]=o[f-1].clone(),r[f]=r[f-1].clone(),a.crossVectors(i[f-1],i[f]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(jt(i[f-1].dot(i[f]),-1,1));o[f].applyMatrix4(l.makeRotationAxis(a,g))}r[f].crossVectors(i[f],o[f])}if(e===!0){let f=Math.acos(jt(o[0].dot(o[t]),-1,1));f/=t,i[0].dot(a.crossVectors(o[0],o[t]))>0&&(f=-f);for(let g=1;g<=t;g++)o[g].applyMatrix4(l.makeRotationAxis(i[g],f*g)),r[g].crossVectors(i[g],o[g])}return{tangents:i,normals:o,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class ll extends pn{constructor(t=0,e=0,n=1,i=1,o=0,r=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=o,this.aEndAngle=r,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new ft){const n=e,i=Math.PI*2;let o=this.aEndAngle-this.aStartAngle;const r=Math.abs(o)<Number.EPSILON;for(;o<0;)o+=i;for(;o>i;)o-=i;o<Number.EPSILON&&(r?o=0:o=i),this.aClockwise===!0&&!r&&(o===i?o=-i:o=o-i);const a=this.aStartAngle+t*o;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=l-this.aX,f=c-this.aY;l=u*d-f*h+this.aX,c=u*h+f*d+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class hf extends ll{constructor(t,e,n,i,o,r){super(t,e,n,n,i,o,r),this.isArcCurve=!0,this.type="ArcCurve"}}function cl(){let s=0,t=0,e=0,n=0;function i(o,r,a,l){s=o,t=a,e=-3*o+3*r-2*a-l,n=2*o-2*r+a+l}return{initCatmullRom:function(o,r,a,l,c){i(r,a,c*(a-o),c*(l-r))},initNonuniformCatmullRom:function(o,r,a,l,c,d,h){let u=(r-o)/c-(a-o)/(c+d)+(a-r)/d,f=(a-r)/d-(l-r)/(d+h)+(l-a)/h;u*=d,f*=d,i(r,a,u,f)},calc:function(o){const r=o*o,a=r*o;return s+t*o+e*r+n*a}}}const Qs=new N,Tr=new cl,Ar=new cl,Cr=new cl;class uf extends pn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new N){const n=e,i=this.points,o=i.length,r=(o-(this.closed?0:1))*t;let a=Math.floor(r),l=r-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/o)+1)*o:l===0&&a===o-1&&(a=o-2,l=1);let c,d;this.closed||a>0?c=i[(a-1)%o]:(Qs.subVectors(i[0],i[1]).add(i[0]),c=Qs);const h=i[a%o],u=i[(a+1)%o];if(this.closed||a+2<o?d=i[(a+2)%o]:(Qs.subVectors(i[o-1],i[o-2]).add(i[o-1]),d=Qs),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(h),f),v=Math.pow(h.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(d),f);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),Tr.initNonuniformCatmullRom(c.x,h.x,u.x,d.x,g,v,m),Ar.initNonuniformCatmullRom(c.y,h.y,u.y,d.y,g,v,m),Cr.initNonuniformCatmullRom(c.z,h.z,u.z,d.z,g,v,m)}else this.curveType==="catmullrom"&&(Tr.initCatmullRom(c.x,h.x,u.x,d.x,this.tension),Ar.initCatmullRom(c.y,h.y,u.y,d.y,this.tension),Cr.initCatmullRom(c.z,h.z,u.z,d.z,this.tension));return n.set(Tr.calc(l),Ar.calc(l),Cr.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new N().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function lc(s,t,e,n,i){const o=(n-t)*.5,r=(i-e)*.5,a=s*s,l=s*a;return(2*e-2*n+o+r)*l+(-3*e+3*n-2*o-r)*a+o*s+e}function ff(s,t){const e=1-s;return e*e*t}function pf(s,t){return 2*(1-s)*s*t}function mf(s,t){return s*s*t}function ps(s,t,e,n){return ff(s,t)+pf(s,e)+mf(s,n)}function gf(s,t){const e=1-s;return e*e*e*t}function vf(s,t){const e=1-s;return 3*e*e*s*t}function xf(s,t){return 3*(1-s)*s*s*t}function bf(s,t){return s*s*s*t}function ms(s,t,e,n,i){return gf(s,t)+vf(s,e)+xf(s,n)+bf(s,i)}class rh extends pn{constructor(t=new ft,e=new ft,n=new ft,i=new ft){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new ft){const n=e,i=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(ms(t,i.x,o.x,r.x,a.x),ms(t,i.y,o.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class yf extends pn{constructor(t=new N,e=new N,n=new N,i=new N){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new N){const n=e,i=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(ms(t,i.x,o.x,r.x,a.x),ms(t,i.y,o.y,r.y,a.y),ms(t,i.z,o.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class ah extends pn{constructor(t=new ft,e=new ft){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ft){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ft){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class _f extends pn{constructor(t=new N,e=new N){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new N){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new N){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class lh extends pn{constructor(t=new ft,e=new ft,n=new ft){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ft){const n=e,i=this.v0,o=this.v1,r=this.v2;return n.set(ps(t,i.x,o.x,r.x),ps(t,i.y,o.y,r.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Sf extends pn{constructor(t=new N,e=new N,n=new N){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new N){const n=e,i=this.v0,o=this.v1,r=this.v2;return n.set(ps(t,i.x,o.x,r.x),ps(t,i.y,o.y,r.y),ps(t,i.z,o.z,r.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ch extends pn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ft){const n=e,i=this.points,o=(i.length-1)*t,r=Math.floor(o),a=o-r,l=i[r===0?r:r-1],c=i[r],d=i[r>i.length-2?i.length-1:r+1],h=i[r>i.length-3?i.length-1:r+2];return n.set(lc(a,l.x,c.x,d.x,h.x),lc(a,l.y,c.y,d.y,h.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new ft().fromArray(i))}return this}}var Fa=Object.freeze({__proto__:null,ArcCurve:hf,CatmullRomCurve3:uf,CubicBezierCurve:rh,CubicBezierCurve3:yf,EllipseCurve:ll,LineCurve:ah,LineCurve3:_f,QuadraticBezierCurve:lh,QuadraticBezierCurve3:Sf,SplineCurve:ch});class Mf extends pn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Fa[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let o=0;for(;o<i.length;){if(i[o]>=n){const r=i[o]-n,a=this.curves[o],l=a.getLength(),c=l===0?0:1-r/l;return a.getPointAt(c,e)}o++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,o=this.curves;i<o.length;i++){const r=o[i],a=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,l=r.getPoints(a);for(let c=0;c<l.length;c++){const d=l[c];n&&n.equals(d)||(e.push(d),n=d)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new Fa[i.type]().fromJSON(i))}return this}}class cc extends Mf{constructor(t){super(),this.type="Path",this.currentPoint=new ft,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new ah(this.currentPoint.clone(),new ft(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const o=new lh(this.currentPoint.clone(),new ft(t,e),new ft(n,i));return this.curves.push(o),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,o,r){const a=new rh(this.currentPoint.clone(),new ft(t,e),new ft(n,i),new ft(o,r));return this.curves.push(a),this.currentPoint.set(o,r),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new ch(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,o,r){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,i,o,r),this}absarc(t,e,n,i,o,r){return this.absellipse(t,e,n,n,i,o,r),this}ellipse(t,e,n,i,o,r,a,l){const c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(t+c,e+d,n,i,o,r,a,l),this}absellipse(t,e,n,i,o,r,a,l){const c=new ll(t,e,n,i,o,r,a,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class ws extends Ie{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const o=[],r=[],a=[],l=[],c=new N,d=new ft;r.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let h=0,u=3;h<=e;h++,u+=3){const f=n+h/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),r.push(c.x,c.y,c.z),a.push(0,0,1),d.x=(r[u]/t+1)/2,d.y=(r[u+1]/t+1)/2,l.push(d.x,d.y)}for(let h=1;h<=e;h++)o.push(h,h+1,0);this.setIndex(o),this.setAttribute("position",new de(r,3)),this.setAttribute("normal",new de(a,3)),this.setAttribute("uv",new de(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ws(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class An extends Ie{constructor(t=1,e=1,n=1,i=32,o=1,r=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:o,openEnded:r,thetaStart:a,thetaLength:l};const c=this;i=Math.floor(i),o=Math.floor(o);const d=[],h=[],u=[],f=[];let g=0;const v=[],m=n/2;let p=0;y(),r===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(d),this.setAttribute("position",new de(h,3)),this.setAttribute("normal",new de(u,3)),this.setAttribute("uv",new de(f,2));function y(){const x=new N,E=new N;let M=0;const T=(e-t)/n;for(let C=0;C<=o;C++){const S=[],_=C/o,R=_*(e-t)+t;for(let L=0;L<=i;L++){const k=L/i,z=k*l+a,F=Math.sin(z),H=Math.cos(z);E.x=R*F,E.y=-_*n+m,E.z=R*H,h.push(E.x,E.y,E.z),x.set(F,T,H).normalize(),u.push(x.x,x.y,x.z),f.push(k,1-_),S.push(g++)}v.push(S)}for(let C=0;C<i;C++)for(let S=0;S<o;S++){const _=v[S][C],R=v[S+1][C],L=v[S+1][C+1],k=v[S][C+1];(t>0||S!==0)&&(d.push(_,R,k),M+=3),(e>0||S!==o-1)&&(d.push(R,L,k),M+=3)}c.addGroup(p,M,0),p+=M}function b(x){const E=g,M=new ft,T=new N;let C=0;const S=x===!0?t:e,_=x===!0?1:-1;for(let L=1;L<=i;L++)h.push(0,m*_,0),u.push(0,_,0),f.push(.5,.5),g++;const R=g;for(let L=0;L<=i;L++){const z=L/i*l+a,F=Math.cos(z),H=Math.sin(z);T.x=S*H,T.y=m*_,T.z=S*F,h.push(T.x,T.y,T.z),u.push(0,_,0),M.x=F*.5+.5,M.y=H*.5*_+.5,f.push(M.x,M.y),g++}for(let L=0;L<i;L++){const k=E+L,z=R+L;x===!0?d.push(z,z+1,k):d.push(z+1,z,k),C+=3}c.addGroup(p,C,x===!0?1:2),p+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new An(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class dl extends An{constructor(t=1,e=1,n=32,i=1,o=!1,r=0,a=Math.PI*2){super(0,t,e,n,i,o,r,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:o,thetaStart:r,thetaLength:a}}static fromJSON(t){return new dl(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}const to=new N,eo=new N,Rr=new N,no=new Ze;class wf extends Ie{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const i=Math.pow(10,4),o=Math.cos(fs*e),r=t.getIndex(),a=t.getAttribute("position"),l=r?r.count:a.count,c=[0,0,0],d=["a","b","c"],h=new Array(3),u={},f=[];for(let g=0;g<l;g+=3){r?(c[0]=r.getX(g),c[1]=r.getX(g+1),c[2]=r.getX(g+2)):(c[0]=g,c[1]=g+1,c[2]=g+2);const{a:v,b:m,c:p}=no;if(v.fromBufferAttribute(a,c[0]),m.fromBufferAttribute(a,c[1]),p.fromBufferAttribute(a,c[2]),no.getNormal(Rr),h[0]=`${Math.round(v.x*i)},${Math.round(v.y*i)},${Math.round(v.z*i)}`,h[1]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,h[2]=`${Math.round(p.x*i)},${Math.round(p.y*i)},${Math.round(p.z*i)}`,!(h[0]===h[1]||h[1]===h[2]||h[2]===h[0]))for(let y=0;y<3;y++){const b=(y+1)%3,x=h[y],E=h[b],M=no[d[y]],T=no[d[b]],C=`${x}_${E}`,S=`${E}_${x}`;S in u&&u[S]?(Rr.dot(u[S].normal)<=o&&(f.push(M.x,M.y,M.z),f.push(T.x,T.y,T.z)),u[S]=null):C in u||(u[C]={index0:c[y],index1:c[b],normal:Rr.clone()})}}for(const g in u)if(u[g]){const{index0:v,index1:m}=u[g];to.fromBufferAttribute(a,v),eo.fromBufferAttribute(a,m),f.push(to.x,to.y,to.z),f.push(eo.x,eo.y,eo.z)}this.setAttribute("position",new de(f,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class dh extends cc{constructor(t){super(t),this.uuid=Xi(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new cc().fromJSON(i))}return this}}function Ef(s,t,e=2){const n=t&&t.length,i=n?t[0]*e:s.length;let o=hh(s,0,i,e,!0);const r=[];if(!o||o.next===o.prev)return r;let a,l,c;if(n&&(o=Pf(s,t,o,e)),s.length>80*e){a=1/0,l=1/0;let d=-1/0,h=-1/0;for(let u=e;u<i;u+=e){const f=s[u],g=s[u+1];f<a&&(a=f),g<l&&(l=g),f>d&&(d=f),g>h&&(h=g)}c=Math.max(d-a,h-l),c=c!==0?32767/c:0}return Es(o,r,e,a,l,c,0),r}function hh(s,t,e,n,i){let o;if(i===Vf(s,t,e,n)>0)for(let r=t;r<e;r+=n)o=dc(r/n|0,s[r],s[r+1],o);else for(let r=e-n;r>=t;r-=n)o=dc(r/n|0,s[r],s[r+1],o);return o&&Wi(o,o.next)&&(As(o),o=o.next),o}function hi(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(Wi(e,e.next)||me(e.prev,e,e.next)===0)){if(As(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Es(s,t,e,n,i,o,r){if(!s)return;!r&&o&&Nf(s,n,i,o);let a=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(o?Af(s,n,i,o):Tf(s)){t.push(l.i,s.i,c.i),As(s),s=c.next,a=c.next;continue}if(s=c,s===a){r?r===1?(s=Cf(hi(s),t),Es(s,t,e,n,i,o,2)):r===2&&Rf(s,t,e,n,i,o):Es(hi(s),t,e,n,i,o,1);break}}}function Tf(s){const t=s.prev,e=s,n=s.next;if(me(t,e,n)>=0)return!1;const i=t.x,o=e.x,r=n.x,a=t.y,l=e.y,c=n.y,d=Math.min(i,o,r),h=Math.min(a,l,c),u=Math.max(i,o,r),f=Math.max(a,l,c);let g=n.next;for(;g!==t;){if(g.x>=d&&g.x<=u&&g.y>=h&&g.y<=f&&ls(i,a,o,l,r,c,g.x,g.y)&&me(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Af(s,t,e,n){const i=s.prev,o=s,r=s.next;if(me(i,o,r)>=0)return!1;const a=i.x,l=o.x,c=r.x,d=i.y,h=o.y,u=r.y,f=Math.min(a,l,c),g=Math.min(d,h,u),v=Math.max(a,l,c),m=Math.max(d,h,u),p=Va(f,g,t,e,n),y=Va(v,m,t,e,n);let b=s.prevZ,x=s.nextZ;for(;b&&b.z>=p&&x&&x.z<=y;){if(b.x>=f&&b.x<=v&&b.y>=g&&b.y<=m&&b!==i&&b!==r&&ls(a,d,l,h,c,u,b.x,b.y)&&me(b.prev,b,b.next)>=0||(b=b.prevZ,x.x>=f&&x.x<=v&&x.y>=g&&x.y<=m&&x!==i&&x!==r&&ls(a,d,l,h,c,u,x.x,x.y)&&me(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;b&&b.z>=p;){if(b.x>=f&&b.x<=v&&b.y>=g&&b.y<=m&&b!==i&&b!==r&&ls(a,d,l,h,c,u,b.x,b.y)&&me(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;x&&x.z<=y;){if(x.x>=f&&x.x<=v&&x.y>=g&&x.y<=m&&x!==i&&x!==r&&ls(a,d,l,h,c,u,x.x,x.y)&&me(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function Cf(s,t){let e=s;do{const n=e.prev,i=e.next.next;!Wi(n,i)&&fh(n,e,e.next,i)&&Ts(n,i)&&Ts(i,n)&&(t.push(n.i,e.i,i.i),As(e),As(e.next),e=s=i),e=e.next}while(e!==s);return hi(e)}function Rf(s,t,e,n,i,o){let r=s;do{let a=r.next.next;for(;a!==r.prev;){if(r.i!==a.i&&Uf(r,a)){let l=ph(r,a);r=hi(r,r.next),l=hi(l,l.next),Es(r,t,e,n,i,o,0),Es(l,t,e,n,i,o,0);return}a=a.next}r=r.next}while(r!==s)}function Pf(s,t,e,n){const i=[];for(let o=0,r=t.length;o<r;o++){const a=t[o]*n,l=o<r-1?t[o+1]*n:s.length,c=hh(s,a,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Of(c))}i.sort(If);for(let o=0;o<i.length;o++)e=Lf(i[o],e);return e}function If(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function Lf(s,t){const e=kf(s,t);if(!e)return t;const n=ph(e,s);return hi(n,n.next),hi(e,e.next)}function kf(s,t){let e=t;const n=s.x,i=s.y;let o=-1/0,r;if(Wi(s,e))return e;do{if(Wi(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){const h=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=n&&h>o&&(o=h,r=e.x<e.next.x?e:e.next,h===n))return r}e=e.next}while(e!==t);if(!r)return null;const a=r,l=r.x,c=r.y;let d=1/0;e=r;do{if(n>=e.x&&e.x>=l&&n!==e.x&&uh(i<c?n:o,i,l,c,i<c?o:n,i,e.x,e.y)){const h=Math.abs(i-e.y)/(n-e.x);Ts(e,s)&&(h<d||h===d&&(e.x>r.x||e.x===r.x&&Df(r,e)))&&(r=e,d=h)}e=e.next}while(e!==a);return r}function Df(s,t){return me(s.prev,s,t.prev)<0&&me(t.next,s,s.next)<0}function Nf(s,t,e,n){let i=s;do i.z===0&&(i.z=Va(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,zf(i)}function zf(s){let t,e=1;do{let n=s,i;s=null;let o=null;for(t=0;n;){t++;let r=n,a=0;for(let c=0;c<e&&(a++,r=r.nextZ,!!r);c++);let l=e;for(;a>0||l>0&&r;)a!==0&&(l===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,a--):(i=r,r=r.nextZ,l--),o?o.nextZ=i:s=i,i.prevZ=o,o=i;n=r}o.nextZ=null,e*=2}while(t>1);return s}function Va(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Of(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function uh(s,t,e,n,i,o,r,a){return(i-r)*(t-a)>=(s-r)*(o-a)&&(s-r)*(n-a)>=(e-r)*(t-a)&&(e-r)*(o-a)>=(i-r)*(n-a)}function ls(s,t,e,n,i,o,r,a){return!(s===r&&t===a)&&uh(s,t,e,n,i,o,r,a)}function Uf(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Bf(s,t)&&(Ts(s,t)&&Ts(t,s)&&Ff(s,t)&&(me(s.prev,s,t.prev)||me(s,t.prev,t))||Wi(s,t)&&me(s.prev,s,s.next)>0&&me(t.prev,t,t.next)>0)}function me(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Wi(s,t){return s.x===t.x&&s.y===t.y}function fh(s,t,e,n){const i=so(me(s,t,e)),o=so(me(s,t,n)),r=so(me(e,n,s)),a=so(me(e,n,t));return!!(i!==o&&r!==a||i===0&&io(s,e,t)||o===0&&io(s,n,t)||r===0&&io(e,s,n)||a===0&&io(e,t,n))}function io(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function so(s){return s>0?1:s<0?-1:0}function Bf(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&fh(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Ts(s,t){return me(s.prev,s,s.next)<0?me(s,t,s.next)>=0&&me(s,s.prev,t)>=0:me(s,t,s.prev)<0||me(s,s.next,t)<0}function Ff(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,o=(s.y+t.y)/2;do e.y>o!=e.next.y>o&&e.next.y!==e.y&&i<(e.next.x-e.x)*(o-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function ph(s,t){const e=Ha(s.i,s.x,s.y),n=Ha(t.i,t.x,t.y),i=s.next,o=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,o.next=n,n.prev=o,n}function dc(s,t,e,n){const i=Ha(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function As(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Ha(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Vf(s,t,e,n){let i=0;for(let o=t,r=e-n;o<e;o+=n)i+=(s[r]-s[o])*(s[o+1]+s[r+1]),r=o;return i}class Hf{static triangulate(t,e,n=2){return Ef(t,e,n)}}class gs{static area(t){const e=t.length;let n=0;for(let i=e-1,o=0;o<e;i=o++)n+=t[i].x*t[o].y-t[o].x*t[i].y;return n*.5}static isClockWise(t){return gs.area(t)<0}static triangulateShape(t,e){const n=[],i=[],o=[];hc(t),uc(n,t);let r=t.length;e.forEach(hc);for(let l=0;l<e.length;l++)i.push(r),r+=e[l].length,uc(n,e[l]);const a=Hf.triangulate(n,i);for(let l=0;l<a.length;l+=3)o.push(a.slice(l,l+3));return o}}function hc(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function uc(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class hl extends Ie{constructor(t=new dh([new ft(.5,.5),new ft(-.5,.5),new ft(-.5,-.5),new ft(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,i=[],o=[];for(let a=0,l=t.length;a<l;a++){const c=t[a];r(c)}this.setAttribute("position",new de(i,3)),this.setAttribute("uv",new de(o,2)),this.computeVertexNormals();function r(a){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,d=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1;let u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:f-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:Gf;let b,x=!1,E,M,T,C;p&&(b=p.getSpacedPoints(d),x=!0,u=!1,E=p.computeFrenetFrames(d,!1),M=new N,T=new N,C=new N),u||(m=0,f=0,g=0,v=0);const S=a.extractPoints(c);let _=S.shape;const R=S.holes;if(!gs.isClockWise(_)){_=_.reverse();for(let nt=0,rt=R.length;nt<rt;nt++){const Q=R[nt];gs.isClockWise(Q)&&(R[nt]=Q.reverse())}}function k(nt){const Q=10000000000000001e-36;let mt=nt[0];for(let tt=1;tt<=nt.length;tt++){const I=tt%nt.length,A=nt[I],B=A.x-mt.x,K=A.y-mt.y,et=B*B+K*K,J=Math.max(Math.abs(A.x),Math.abs(A.y),Math.abs(mt.x),Math.abs(mt.y)),It=Q*J*J;if(et<=It){nt.splice(I,1),tt--;continue}mt=A}}k(_),R.forEach(k);const z=R.length,F=_;for(let nt=0;nt<z;nt++){const rt=R[nt];_=_.concat(rt)}function H(nt,rt,Q){return rt||console.error("THREE.ExtrudeGeometry: vec does not exist"),nt.clone().addScaledVector(rt,Q)}const X=_.length;function G(nt,rt,Q){let mt,tt,I;const A=nt.x-rt.x,B=nt.y-rt.y,K=Q.x-nt.x,et=Q.y-nt.y,J=A*A+B*B,It=A*et-B*K;if(Math.abs(It)>Number.EPSILON){const pt=Math.sqrt(J),Et=Math.sqrt(K*K+et*et),Kt=rt.x-B/pt,ut=rt.y+A/pt,Ct=Q.x-et/Et,zt=Q.y+K/Et,Ot=((Ct-Kt)*et-(zt-ut)*K)/(A*et-B*K);mt=Kt+A*Ot-nt.x,tt=ut+B*Ot-nt.y;const Tt=mt*mt+tt*tt;if(Tt<=2)return new ft(mt,tt);I=Math.sqrt(Tt/2)}else{let pt=!1;A>Number.EPSILON?K>Number.EPSILON&&(pt=!0):A<-Number.EPSILON?K<-Number.EPSILON&&(pt=!0):Math.sign(B)===Math.sign(et)&&(pt=!0),pt?(mt=-B,tt=A,I=Math.sqrt(J)):(mt=A,tt=B,I=Math.sqrt(J/2))}return new ft(mt/I,tt/I)}const st=[];for(let nt=0,rt=F.length,Q=rt-1,mt=nt+1;nt<rt;nt++,Q++,mt++)Q===rt&&(Q=0),mt===rt&&(mt=0),st[nt]=G(F[nt],F[Q],F[mt]);const Z=[];let $,it=st.concat();for(let nt=0,rt=z;nt<rt;nt++){const Q=R[nt];$=[];for(let mt=0,tt=Q.length,I=tt-1,A=mt+1;mt<tt;mt++,I++,A++)I===tt&&(I=0),A===tt&&(A=0),$[mt]=G(Q[mt],Q[I],Q[A]);Z.push($),it=it.concat($)}const Mt=[],W=[];for(let nt=0;nt<m;nt++){const rt=nt/m,Q=f*Math.cos(rt*Math.PI/2),mt=g*Math.sin(rt*Math.PI/2)+v;for(let tt=0,I=F.length;tt<I;tt++){const A=H(F[tt],st[tt],mt);Vt(A.x,A.y,-Q),rt==0&&Mt.push(A)}for(let tt=0,I=z;tt<I;tt++){const A=R[tt];$=Z[tt];const B=[];for(let K=0,et=A.length;K<et;K++){const J=H(A[K],$[K],mt);Vt(J.x,J.y,-Q),rt==0&&B.push(J)}rt==0&&W.push(B)}}const ot=gs.triangulateShape(Mt,W),dt=ot.length,lt=g+v;for(let nt=0;nt<X;nt++){const rt=u?H(_[nt],it[nt],lt):_[nt];x?(T.copy(E.normals[0]).multiplyScalar(rt.x),M.copy(E.binormals[0]).multiplyScalar(rt.y),C.copy(b[0]).add(T).add(M),Vt(C.x,C.y,C.z)):Vt(rt.x,rt.y,0)}for(let nt=1;nt<=d;nt++)for(let rt=0;rt<X;rt++){const Q=u?H(_[rt],it[rt],lt):_[rt];x?(T.copy(E.normals[nt]).multiplyScalar(Q.x),M.copy(E.binormals[nt]).multiplyScalar(Q.y),C.copy(b[nt]).add(T).add(M),Vt(C.x,C.y,C.z)):Vt(Q.x,Q.y,h/d*nt)}for(let nt=m-1;nt>=0;nt--){const rt=nt/m,Q=f*Math.cos(rt*Math.PI/2),mt=g*Math.sin(rt*Math.PI/2)+v;for(let tt=0,I=F.length;tt<I;tt++){const A=H(F[tt],st[tt],mt);Vt(A.x,A.y,h+Q)}for(let tt=0,I=R.length;tt<I;tt++){const A=R[tt];$=Z[tt];for(let B=0,K=A.length;B<K;B++){const et=H(A[B],$[B],mt);x?Vt(et.x,et.y+b[d-1].y,b[d-1].x+Q):Vt(et.x,et.y,h+Q)}}}wt(),kt();function wt(){const nt=i.length/3;if(u){let rt=0,Q=X*rt;for(let mt=0;mt<dt;mt++){const tt=ot[mt];qt(tt[2]+Q,tt[1]+Q,tt[0]+Q)}rt=d+m*2,Q=X*rt;for(let mt=0;mt<dt;mt++){const tt=ot[mt];qt(tt[0]+Q,tt[1]+Q,tt[2]+Q)}}else{for(let rt=0;rt<dt;rt++){const Q=ot[rt];qt(Q[2],Q[1],Q[0])}for(let rt=0;rt<dt;rt++){const Q=ot[rt];qt(Q[0]+X*d,Q[1]+X*d,Q[2]+X*d)}}n.addGroup(nt,i.length/3-nt,0)}function kt(){const nt=i.length/3;let rt=0;Lt(F,rt),rt+=F.length;for(let Q=0,mt=R.length;Q<mt;Q++){const tt=R[Q];Lt(tt,rt),rt+=tt.length}n.addGroup(nt,i.length/3-nt,1)}function Lt(nt,rt){let Q=nt.length;for(;--Q>=0;){const mt=Q;let tt=Q-1;tt<0&&(tt=nt.length-1);for(let I=0,A=d+m*2;I<A;I++){const B=X*I,K=X*(I+1),et=rt+mt+B,J=rt+tt+B,It=rt+tt+K,pt=rt+mt+K;Ft(et,J,It,pt)}}}function Vt(nt,rt,Q){l.push(nt),l.push(rt),l.push(Q)}function qt(nt,rt,Q){D(nt),D(rt),D(Q);const mt=i.length/3,tt=y.generateTopUV(n,i,mt-3,mt-2,mt-1);Yt(tt[0]),Yt(tt[1]),Yt(tt[2])}function Ft(nt,rt,Q,mt){D(nt),D(rt),D(mt),D(rt),D(Q),D(mt);const tt=i.length/3,I=y.generateSideWallUV(n,i,tt-6,tt-3,tt-2,tt-1);Yt(I[0]),Yt(I[1]),Yt(I[3]),Yt(I[1]),Yt(I[2]),Yt(I[3])}function D(nt){i.push(l[nt*3+0]),i.push(l[nt*3+1]),i.push(l[nt*3+2])}function Yt(nt){o.push(nt.x),o.push(nt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Wf(e,n,t)}static fromJSON(t,e){const n=[];for(let o=0,r=t.shapes.length;o<r;o++){const a=e[t.shapes[o]];n.push(a)}const i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Fa[i.type]().fromJSON(i)),new hl(n,t.options)}}const Gf={generateTopUV:function(s,t,e,n,i){const o=t[e*3],r=t[e*3+1],a=t[n*3],l=t[n*3+1],c=t[i*3],d=t[i*3+1];return[new ft(o,r),new ft(a,l),new ft(c,d)]},generateSideWallUV:function(s,t,e,n,i,o){const r=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[n*3],d=t[n*3+1],h=t[n*3+2],u=t[i*3],f=t[i*3+1],g=t[i*3+2],v=t[o*3],m=t[o*3+1],p=t[o*3+2];return Math.abs(a-d)<Math.abs(r-c)?[new ft(r,1-l),new ft(c,1-h),new ft(u,1-g),new ft(v,1-p)]:[new ft(a,1-l),new ft(d,1-h),new ft(f,1-g),new ft(m,1-p)]}};function Wf(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){const o=s[n];e.shapes.push(o.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class cn extends Ie{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const o=t/2,r=e/2,a=Math.floor(n),l=Math.floor(i),c=a+1,d=l+1,h=t/a,u=e/l,f=[],g=[],v=[],m=[];for(let p=0;p<d;p++){const y=p*u-r;for(let b=0;b<c;b++){const x=b*h-o;g.push(x,-y,0),v.push(0,0,1),m.push(b/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<a;y++){const b=y+c*p,x=y+c*(p+1),E=y+1+c*(p+1),M=y+1+c*p;f.push(b,x,M),f.push(x,E,M)}this.setIndex(f),this.setAttribute("position",new de(g,3)),this.setAttribute("normal",new de(v,3)),this.setAttribute("uv",new de(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cn(t.width,t.height,t.widthSegments,t.heightSegments)}}class Vo extends Ie{constructor(t=1,e=32,n=16,i=0,o=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:o,thetaStart:r,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(r+a,Math.PI);let c=0;const d=[],h=new N,u=new N,f=[],g=[],v=[],m=[];for(let p=0;p<=n;p++){const y=[],b=p/n;let x=0;p===0&&r===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let E=0;E<=e;E++){const M=E/e;h.x=-t*Math.cos(i+M*o)*Math.sin(r+b*a),h.y=t*Math.cos(r+b*a),h.z=t*Math.sin(i+M*o)*Math.sin(r+b*a),g.push(h.x,h.y,h.z),u.copy(h).normalize(),v.push(u.x,u.y,u.z),m.push(M+x,1-b),y.push(c++)}d.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){const b=d[p][y+1],x=d[p][y],E=d[p+1][y],M=d[p+1][y+1];(p!==0||r>0)&&f.push(b,x,M),(p!==n-1||l<Math.PI)&&f.push(x,E,M)}this.setIndex(f),this.setAttribute("position",new de(g,3)),this.setAttribute("normal",new de(v,3)),this.setAttribute("uv",new de(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Vo(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class At extends qi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Wt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Wt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=$d,this.normalScale=new ft(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Xf extends qi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=xu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class $f extends qi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Yo extends pe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Wt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class qf extends Yo{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(pe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Wt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Pr=new ce,fc=new N,pc=new N;class ul{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ft(512,512),this.map=null,this.mapPass=null,this.matrix=new ce,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new al,this._frameExtents=new ft(1,1),this._viewportCount=1,this._viewports=[new le(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;fc.setFromMatrixPosition(t.matrixWorld),e.position.copy(fc),pc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(pc),e.updateMatrixWorld(),Pr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Pr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Pr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class jf extends ul{constructor(){super(new Oe(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){const e=this.camera,n=No*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height,o=t.distance||e.far;(n!==e.fov||i!==e.aspect||o!==e.far)&&(e.fov=n,e.aspect=i,e.far=o,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}}class Kf extends Yo{constructor(t,e,n=0,i=Math.PI/3,o=0,r=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(pe.DEFAULT_UP),this.updateMatrix(),this.target=new pe,this.distance=n,this.angle=i,this.penumbra=o,this.decay=r,this.map=null,this.shadow=new jf}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const mc=new ce,os=new N,Ir=new N;class Yf extends ul{constructor(){super(new Oe(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ft(4,2),this._viewportCount=6,this._viewports=[new le(2,1,1,1),new le(0,1,1,1),new le(3,1,1,1),new le(1,1,1,1),new le(3,0,1,1),new le(1,0,1,1)],this._cubeDirections=[new N(1,0,0),new N(-1,0,0),new N(0,0,1),new N(0,0,-1),new N(0,1,0),new N(0,-1,0)],this._cubeUps=[new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,0,1),new N(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,i=this.matrix,o=t.distance||n.far;o!==n.far&&(n.far=o,n.updateProjectionMatrix()),os.setFromMatrixPosition(t.matrixWorld),n.position.copy(os),Ir.copy(n.position),Ir.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Ir),n.updateMatrixWorld(),i.makeTranslation(-os.x,-os.y,-os.z),mc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(mc)}}class mh extends Yo{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Yf}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class gh extends eh{constructor(t=-1,e=1,n=1,i=-1,o=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=o,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,o,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let o=n-t,r=n+t,a=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=c*this.view.offsetX,r=o+c*this.view.width,a-=d*this.view.offsetY,l=a-d*this.view.height}this.projectionMatrix.makeOrthographic(o,r,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Zf extends ul{constructor(){super(new gh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Jf extends Yo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(pe.DEFAULT_UP),this.updateMatrix(),this.target=new pe,this.shadow=new Zf}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Qf extends Oe{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}class gc{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=jt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(jt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class tp extends ui{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){if(t===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}}function vc(s,t,e,n){const i=ep(n);switch(e){case Fd:return s*t;case Hd:return s*t;case Gd:return s*t*2;case el:return s*t/i.components*i.byteLength;case nl:return s*t/i.components*i.byteLength;case Wd:return s*t*2/i.components*i.byteLength;case il:return s*t*2/i.components*i.byteLength;case Vd:return s*t*3/i.components*i.byteLength;case an:return s*t*4/i.components*i.byteLength;case sl:return s*t*4/i.components*i.byteLength;case Mo:case wo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Eo:case To:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ma:case va:return Math.max(s,16)*Math.max(t,8)/4;case pa:case ga:return Math.max(s,8)*Math.max(t,8)/2;case xa:case ba:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ya:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case _a:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Sa:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Ma:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case wa:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Ea:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Ta:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Aa:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Ca:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Ra:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Pa:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Ia:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case La:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case ka:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Da:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Ao:case Na:case za:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Xd:case Oa:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Ua:case Ba:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function ep(s){switch(s){case Tn:case Od:return{byteLength:1,components:1};case ys:case Ud:case Rs:return{byteLength:2,components:1};case Qa:case tl:return{byteLength:2,components:4};case li:case Ja:case fn:return{byteLength:4,components:1};case Bd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Za}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Za);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function vh(){let s=null,t=!1,e=null,n=null;function i(o,r){e(o,r),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(o){e=o},setContext:function(o){s=o}}}function np(s){const t=new WeakMap;function e(a,l){const c=a.array,d=a.usage,h=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,d),a.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,l,c){const d=l.array,h=l.updateRanges;if(s.bindBuffer(c,a),h.length===0)s.bufferSubData(c,0,d);else{h.sort((f,g)=>f.start-g.start);let u=0;for(let f=1;f<h.length;f++){const g=h[u],v=h[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++u,h[u]=v)}h.length=u+1;for(let f=0,g=h.length;f<g;f++){const v=h[f];s.bufferSubData(c,v.start*d.BYTES_PER_ELEMENT,d,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function o(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(s.deleteBuffer(l.buffer),t.delete(a))}function r(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const d=t.get(a);(!d||d.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:i,remove:o,update:r}}var ip=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,sp=`#ifdef USE_ALPHAHASH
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
#endif`,op=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,rp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ap=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,lp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,cp=`#ifdef USE_AOMAP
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
#endif`,dp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,hp=`#ifdef USE_BATCHING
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
#endif`,up=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,fp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,pp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,mp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,gp=`#ifdef USE_IRIDESCENCE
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
#endif`,vp=`#ifdef USE_BUMPMAP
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
#endif`,xp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,bp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,yp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,_p=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Sp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Mp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,wp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ep=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Tp=`#define PI 3.141592653589793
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
} // validated`,Ap=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Cp=`vec3 transformedNormal = objectNormal;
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
#endif`,Rp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Pp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ip=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Lp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,kp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Dp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Np=`#ifdef USE_ENVMAP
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
#endif`,zp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Op=`#ifdef USE_ENVMAP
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
#endif`,Up=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Bp=`#ifdef USE_ENVMAP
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
#endif`,Fp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Vp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Hp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Gp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Wp=`#ifdef USE_GRADIENTMAP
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
}`,Xp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,$p=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,qp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,jp=`uniform bool receiveShadow;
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
#endif`,Kp=`#ifdef USE_ENVMAP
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
#endif`,Yp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Zp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Jp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Qp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,tm=`PhysicalMaterial material;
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
#endif`,em=`struct PhysicalMaterial {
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
}`,nm=`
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
#endif`,im=`#if defined( RE_IndirectDiffuse )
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
#endif`,sm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,om=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,rm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,am=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,cm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,dm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,hm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,um=`#if defined( USE_POINTS_UV )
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
#endif`,fm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,pm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,mm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,gm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,vm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,xm=`#ifdef USE_MORPHTARGETS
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
#endif`,bm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ym=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,_m=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Sm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Mm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Em=`#ifdef USE_NORMALMAP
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
#endif`,Tm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Am=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Cm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Rm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Pm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Im=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Lm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,km=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Dm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Nm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,zm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Om=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Um=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Bm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Vm=`float getShadowMask() {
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
}`,Hm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Gm=`#ifdef USE_SKINNING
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
#endif`,Wm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Xm=`#ifdef USE_SKINNING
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
#endif`,$m=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,qm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,jm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Km=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ym=`#ifdef USE_TRANSMISSION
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
#endif`,Zm=`#ifdef USE_TRANSMISSION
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
#endif`,Jm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Qm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,tg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,eg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const ng=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ig=`uniform sampler2D t2D;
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
}`,sg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,og=`#ifdef ENVMAP_TYPE_CUBE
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
}`,rg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ag=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lg=`#include <common>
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
}`,cg=`#if DEPTH_PACKING == 3200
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
}`,dg=`#define DISTANCE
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
}`,hg=`#define DISTANCE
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
}`,ug=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,fg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pg=`uniform float scale;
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
}`,mg=`uniform vec3 diffuse;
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
}`,gg=`#include <common>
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
}`,vg=`uniform vec3 diffuse;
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
}`,xg=`#define LAMBERT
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
}`,bg=`#define LAMBERT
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
}`,yg=`#define MATCAP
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
}`,_g=`#define MATCAP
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
}`,Sg=`#define NORMAL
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
}`,Mg=`#define NORMAL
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
}`,wg=`#define PHONG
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
}`,Eg=`#define PHONG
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
}`,Tg=`#define STANDARD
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
}`,Ag=`#define STANDARD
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
}`,Cg=`#define TOON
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
}`,Rg=`#define TOON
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
}`,Pg=`uniform float size;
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
}`,Ig=`uniform vec3 diffuse;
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
}`,Lg=`#include <common>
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
}`,kg=`uniform vec3 color;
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
}`,Dg=`uniform float rotation;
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
}`,Ng=`uniform vec3 diffuse;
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
}`,$t={alphahash_fragment:ip,alphahash_pars_fragment:sp,alphamap_fragment:op,alphamap_pars_fragment:rp,alphatest_fragment:ap,alphatest_pars_fragment:lp,aomap_fragment:cp,aomap_pars_fragment:dp,batching_pars_vertex:hp,batching_vertex:up,begin_vertex:fp,beginnormal_vertex:pp,bsdfs:mp,iridescence_fragment:gp,bumpmap_pars_fragment:vp,clipping_planes_fragment:xp,clipping_planes_pars_fragment:bp,clipping_planes_pars_vertex:yp,clipping_planes_vertex:_p,color_fragment:Sp,color_pars_fragment:Mp,color_pars_vertex:wp,color_vertex:Ep,common:Tp,cube_uv_reflection_fragment:Ap,defaultnormal_vertex:Cp,displacementmap_pars_vertex:Rp,displacementmap_vertex:Pp,emissivemap_fragment:Ip,emissivemap_pars_fragment:Lp,colorspace_fragment:kp,colorspace_pars_fragment:Dp,envmap_fragment:Np,envmap_common_pars_fragment:zp,envmap_pars_fragment:Op,envmap_pars_vertex:Up,envmap_physical_pars_fragment:Kp,envmap_vertex:Bp,fog_vertex:Fp,fog_pars_vertex:Vp,fog_fragment:Hp,fog_pars_fragment:Gp,gradientmap_pars_fragment:Wp,lightmap_pars_fragment:Xp,lights_lambert_fragment:$p,lights_lambert_pars_fragment:qp,lights_pars_begin:jp,lights_toon_fragment:Yp,lights_toon_pars_fragment:Zp,lights_phong_fragment:Jp,lights_phong_pars_fragment:Qp,lights_physical_fragment:tm,lights_physical_pars_fragment:em,lights_fragment_begin:nm,lights_fragment_maps:im,lights_fragment_end:sm,logdepthbuf_fragment:om,logdepthbuf_pars_fragment:rm,logdepthbuf_pars_vertex:am,logdepthbuf_vertex:lm,map_fragment:cm,map_pars_fragment:dm,map_particle_fragment:hm,map_particle_pars_fragment:um,metalnessmap_fragment:fm,metalnessmap_pars_fragment:pm,morphinstance_vertex:mm,morphcolor_vertex:gm,morphnormal_vertex:vm,morphtarget_pars_vertex:xm,morphtarget_vertex:bm,normal_fragment_begin:ym,normal_fragment_maps:_m,normal_pars_fragment:Sm,normal_pars_vertex:Mm,normal_vertex:wm,normalmap_pars_fragment:Em,clearcoat_normal_fragment_begin:Tm,clearcoat_normal_fragment_maps:Am,clearcoat_pars_fragment:Cm,iridescence_pars_fragment:Rm,opaque_fragment:Pm,packing:Im,premultiplied_alpha_fragment:Lm,project_vertex:km,dithering_fragment:Dm,dithering_pars_fragment:Nm,roughnessmap_fragment:zm,roughnessmap_pars_fragment:Om,shadowmap_pars_fragment:Um,shadowmap_pars_vertex:Bm,shadowmap_vertex:Fm,shadowmask_pars_fragment:Vm,skinbase_vertex:Hm,skinning_pars_vertex:Gm,skinning_vertex:Wm,skinnormal_vertex:Xm,specularmap_fragment:$m,specularmap_pars_fragment:qm,tonemapping_fragment:jm,tonemapping_pars_fragment:Km,transmission_fragment:Ym,transmission_pars_fragment:Zm,uv_pars_fragment:Jm,uv_pars_vertex:Qm,uv_vertex:tg,worldpos_vertex:eg,background_vert:ng,background_frag:ig,backgroundCube_vert:sg,backgroundCube_frag:og,cube_vert:rg,cube_frag:ag,depth_vert:lg,depth_frag:cg,distanceRGBA_vert:dg,distanceRGBA_frag:hg,equirect_vert:ug,equirect_frag:fg,linedashed_vert:pg,linedashed_frag:mg,meshbasic_vert:gg,meshbasic_frag:vg,meshlambert_vert:xg,meshlambert_frag:bg,meshmatcap_vert:yg,meshmatcap_frag:_g,meshnormal_vert:Sg,meshnormal_frag:Mg,meshphong_vert:wg,meshphong_frag:Eg,meshphysical_vert:Tg,meshphysical_frag:Ag,meshtoon_vert:Cg,meshtoon_frag:Rg,points_vert:Pg,points_frag:Ig,shadow_vert:Lg,shadow_frag:kg,sprite_vert:Dg,sprite_frag:Ng},gt={common:{diffuse:{value:new Wt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new ft(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Wt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Wt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new Wt(16777215)},opacity:{value:1},center:{value:new ft(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},hn={basic:{uniforms:ke([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.fog]),vertexShader:$t.meshbasic_vert,fragmentShader:$t.meshbasic_frag},lambert:{uniforms:ke([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Wt(0)}}]),vertexShader:$t.meshlambert_vert,fragmentShader:$t.meshlambert_frag},phong:{uniforms:ke([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Wt(0)},specular:{value:new Wt(1118481)},shininess:{value:30}}]),vertexShader:$t.meshphong_vert,fragmentShader:$t.meshphong_frag},standard:{uniforms:ke([gt.common,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.roughnessmap,gt.metalnessmap,gt.fog,gt.lights,{emissive:{value:new Wt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag},toon:{uniforms:ke([gt.common,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.gradientmap,gt.fog,gt.lights,{emissive:{value:new Wt(0)}}]),vertexShader:$t.meshtoon_vert,fragmentShader:$t.meshtoon_frag},matcap:{uniforms:ke([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,{matcap:{value:null}}]),vertexShader:$t.meshmatcap_vert,fragmentShader:$t.meshmatcap_frag},points:{uniforms:ke([gt.points,gt.fog]),vertexShader:$t.points_vert,fragmentShader:$t.points_frag},dashed:{uniforms:ke([gt.common,gt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$t.linedashed_vert,fragmentShader:$t.linedashed_frag},depth:{uniforms:ke([gt.common,gt.displacementmap]),vertexShader:$t.depth_vert,fragmentShader:$t.depth_frag},normal:{uniforms:ke([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,{opacity:{value:1}}]),vertexShader:$t.meshnormal_vert,fragmentShader:$t.meshnormal_frag},sprite:{uniforms:ke([gt.sprite,gt.fog]),vertexShader:$t.sprite_vert,fragmentShader:$t.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$t.background_vert,fragmentShader:$t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:$t.backgroundCube_vert,fragmentShader:$t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$t.cube_vert,fragmentShader:$t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$t.equirect_vert,fragmentShader:$t.equirect_frag},distanceRGBA:{uniforms:ke([gt.common,gt.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$t.distanceRGBA_vert,fragmentShader:$t.distanceRGBA_frag},shadow:{uniforms:ke([gt.lights,gt.fog,{color:{value:new Wt(0)},opacity:{value:1}}]),vertexShader:$t.shadow_vert,fragmentShader:$t.shadow_frag}};hn.physical={uniforms:ke([hn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new ft(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new Wt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new ft},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new Wt(0)},specularColor:{value:new Wt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new ft},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag};const oo={r:0,b:0,g:0},Jn=new dn,zg=new ce;function Og(s,t,e,n,i,o,r){const a=new Wt(0);let l=o===!0?0:1,c,d,h=null,u=0,f=null;function g(b){let x=b.isScene===!0?b.background:null;return x&&x.isTexture&&(x=(b.backgroundBlurriness>0?e:t).get(x)),x}function v(b){let x=!1;const E=g(b);E===null?p(a,l):E&&E.isColor&&(p(E,1),x=!0);const M=s.xr.getEnvironmentBlendMode();M==="additive"?n.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(s.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function m(b,x){const E=g(x);E&&(E.isCubeTexture||E.mapping===Ko)?(d===void 0&&(d=new ct(new St(1,1,1),new Wn({name:"BackgroundCubeMaterial",uniforms:Gi(hn.backgroundCube.uniforms),vertexShader:hn.backgroundCube.vertexShader,fragmentShader:hn.backgroundCube.fragmentShader,side:Ue,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(M,T,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(d)),Jn.copy(x.backgroundRotation),Jn.x*=-1,Jn.y*=-1,Jn.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(Jn.y*=-1,Jn.z*=-1),d.material.uniforms.envMap.value=E,d.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(zg.makeRotationFromEuler(Jn)),d.material.toneMapped=ee.getTransfer(E.colorSpace)!==re,(h!==E||u!==E.version||f!==s.toneMapping)&&(d.material.needsUpdate=!0,h=E,u=E.version,f=s.toneMapping),d.layers.enableAll(),b.unshift(d,d.geometry,d.material,0,0,null)):E&&E.isTexture&&(c===void 0&&(c=new ct(new cn(2,2),new Wn({name:"BackgroundMaterial",uniforms:Gi(hn.background.uniforms),vertexShader:hn.background.vertexShader,fragmentShader:hn.background.fragmentShader,side:Hn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=E,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=ee.getTransfer(E.colorSpace)!==re,E.matrixAutoUpdate===!0&&E.updateMatrix(),c.material.uniforms.uvTransform.value.copy(E.matrix),(h!==E||u!==E.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,h=E,u=E.version,f=s.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function p(b,x){b.getRGB(oo,th(s)),n.buffers.color.setClear(oo.r,oo.g,oo.b,x,r)}function y(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(b,x=1){a.set(b),l=x,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(b){l=b,p(a,l)},render:v,addToRenderList:m,dispose:y}}function Ug(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null);let o=i,r=!1;function a(_,R,L,k,z){let F=!1;const H=h(k,L,R);o!==H&&(o=H,c(o.object)),F=f(_,k,L,z),F&&g(_,k,L,z),z!==null&&t.update(z,s.ELEMENT_ARRAY_BUFFER),(F||r)&&(r=!1,x(_,R,L,k),z!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function l(){return s.createVertexArray()}function c(_){return s.bindVertexArray(_)}function d(_){return s.deleteVertexArray(_)}function h(_,R,L){const k=L.wireframe===!0;let z=n[_.id];z===void 0&&(z={},n[_.id]=z);let F=z[R.id];F===void 0&&(F={},z[R.id]=F);let H=F[k];return H===void 0&&(H=u(l()),F[k]=H),H}function u(_){const R=[],L=[],k=[];for(let z=0;z<e;z++)R[z]=0,L[z]=0,k[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:L,attributeDivisors:k,object:_,attributes:{},index:null}}function f(_,R,L,k){const z=o.attributes,F=R.attributes;let H=0;const X=L.getAttributes();for(const G in X)if(X[G].location>=0){const Z=z[G];let $=F[G];if($===void 0&&(G==="instanceMatrix"&&_.instanceMatrix&&($=_.instanceMatrix),G==="instanceColor"&&_.instanceColor&&($=_.instanceColor)),Z===void 0||Z.attribute!==$||$&&Z.data!==$.data)return!0;H++}return o.attributesNum!==H||o.index!==k}function g(_,R,L,k){const z={},F=R.attributes;let H=0;const X=L.getAttributes();for(const G in X)if(X[G].location>=0){let Z=F[G];Z===void 0&&(G==="instanceMatrix"&&_.instanceMatrix&&(Z=_.instanceMatrix),G==="instanceColor"&&_.instanceColor&&(Z=_.instanceColor));const $={};$.attribute=Z,Z&&Z.data&&($.data=Z.data),z[G]=$,H++}o.attributes=z,o.attributesNum=H,o.index=k}function v(){const _=o.newAttributes;for(let R=0,L=_.length;R<L;R++)_[R]=0}function m(_){p(_,0)}function p(_,R){const L=o.newAttributes,k=o.enabledAttributes,z=o.attributeDivisors;L[_]=1,k[_]===0&&(s.enableVertexAttribArray(_),k[_]=1),z[_]!==R&&(s.vertexAttribDivisor(_,R),z[_]=R)}function y(){const _=o.newAttributes,R=o.enabledAttributes;for(let L=0,k=R.length;L<k;L++)R[L]!==_[L]&&(s.disableVertexAttribArray(L),R[L]=0)}function b(_,R,L,k,z,F,H){H===!0?s.vertexAttribIPointer(_,R,L,z,F):s.vertexAttribPointer(_,R,L,k,z,F)}function x(_,R,L,k){v();const z=k.attributes,F=L.getAttributes(),H=R.defaultAttributeValues;for(const X in F){const G=F[X];if(G.location>=0){let st=z[X];if(st===void 0&&(X==="instanceMatrix"&&_.instanceMatrix&&(st=_.instanceMatrix),X==="instanceColor"&&_.instanceColor&&(st=_.instanceColor)),st!==void 0){const Z=st.normalized,$=st.itemSize,it=t.get(st);if(it===void 0)continue;const Mt=it.buffer,W=it.type,ot=it.bytesPerElement,dt=W===s.INT||W===s.UNSIGNED_INT||st.gpuType===Ja;if(st.isInterleavedBufferAttribute){const lt=st.data,wt=lt.stride,kt=st.offset;if(lt.isInstancedInterleavedBuffer){for(let Lt=0;Lt<G.locationSize;Lt++)p(G.location+Lt,lt.meshPerAttribute);_.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=lt.meshPerAttribute*lt.count)}else for(let Lt=0;Lt<G.locationSize;Lt++)m(G.location+Lt);s.bindBuffer(s.ARRAY_BUFFER,Mt);for(let Lt=0;Lt<G.locationSize;Lt++)b(G.location+Lt,$/G.locationSize,W,Z,wt*ot,(kt+$/G.locationSize*Lt)*ot,dt)}else{if(st.isInstancedBufferAttribute){for(let lt=0;lt<G.locationSize;lt++)p(G.location+lt,st.meshPerAttribute);_.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=st.meshPerAttribute*st.count)}else for(let lt=0;lt<G.locationSize;lt++)m(G.location+lt);s.bindBuffer(s.ARRAY_BUFFER,Mt);for(let lt=0;lt<G.locationSize;lt++)b(G.location+lt,$/G.locationSize,W,Z,$*ot,$/G.locationSize*lt*ot,dt)}}else if(H!==void 0){const Z=H[X];if(Z!==void 0)switch(Z.length){case 2:s.vertexAttrib2fv(G.location,Z);break;case 3:s.vertexAttrib3fv(G.location,Z);break;case 4:s.vertexAttrib4fv(G.location,Z);break;default:s.vertexAttrib1fv(G.location,Z)}}}}y()}function E(){C();for(const _ in n){const R=n[_];for(const L in R){const k=R[L];for(const z in k)d(k[z].object),delete k[z];delete R[L]}delete n[_]}}function M(_){if(n[_.id]===void 0)return;const R=n[_.id];for(const L in R){const k=R[L];for(const z in k)d(k[z].object),delete k[z];delete R[L]}delete n[_.id]}function T(_){for(const R in n){const L=n[R];if(L[_.id]===void 0)continue;const k=L[_.id];for(const z in k)d(k[z].object),delete k[z];delete L[_.id]}}function C(){S(),r=!0,o!==i&&(o=i,c(o.object))}function S(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:C,resetDefaultState:S,dispose:E,releaseStatesOfGeometry:M,releaseStatesOfProgram:T,initAttributes:v,enableAttribute:m,disableUnusedAttributes:y}}function Bg(s,t,e){let n;function i(c){n=c}function o(c,d){s.drawArrays(n,c,d),e.update(d,n,1)}function r(c,d,h){h!==0&&(s.drawArraysInstanced(n,c,d,h),e.update(d,n,h))}function a(c,d,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,h);let f=0;for(let g=0;g<h;g++)f+=d[g];e.update(f,n,1)}function l(c,d,h,u){if(h===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)r(c[g],d[g],u[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,d,0,u,0,h);let g=0;for(let v=0;v<h;v++)g+=d[v]*u[v];e.update(g,n,1)}}this.setMode=i,this.render=o,this.renderInstances=r,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Fg(s,t,e,n){let i;function o(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(T){return!(T!==an&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){const C=T===Rs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Tn&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==fn&&!C)}function l(T){if(T==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const d=l(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);const h=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),b=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),E=g>0,M=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:b,maxFragmentUniforms:x,vertexTextures:E,maxSamples:M}}function Vg(s){const t=this;let e=null,n=0,i=!1,o=!1;const r=new Nn,a=new Gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const f=h.length!==0||u||n!==0||i;return i=u,n=h.length,f},this.beginShadows=function(){o=!0,d(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(h,u){e=d(h,u,0)},this.setState=function(h,u,f){const g=h.clippingPlanes,v=h.clipIntersection,m=h.clipShadows,p=s.get(h);if(!i||g===null||g.length===0||o&&!m)o?d(null):c();else{const y=o?0:n,b=y*4;let x=p.clippingState||null;l.value=x,x=d(g,u,b,f);for(let E=0;E!==b;++E)x[E]=e[E];p.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function d(h,u,f,g){const v=h!==null?h.length:0;let m=null;if(v!==0){if(m=l.value,g!==!0||m===null){const p=f+v*4,y=u.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let b=0,x=f;b!==v;++b,x+=4)r.copy(h[b]).applyMatrix4(y,a),r.normal.toArray(m,x),m[x+3]=r.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function Hg(s){let t=new WeakMap;function e(r,a){return a===da?r.mapping=Fi:a===ha&&(r.mapping=Vi),r}function n(r){if(r&&r.isTexture){const a=r.mapping;if(a===da||a===ha)if(t.has(r)){const l=t.get(r).texture;return e(l,r.mapping)}else{const l=r.image;if(l&&l.height>0){const c=new nf(l.height);return c.fromEquirectangularTexture(s,r),t.set(r,c),r.addEventListener("dispose",i),e(c.texture,r.mapping)}else return null}}return r}function i(r){const a=r.target;a.removeEventListener("dispose",i);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function o(){t=new WeakMap}return{get:n,dispose:o}}const ki=4,xc=[.125,.215,.35,.446,.526,.582],ii=20,Lr=new gh,bc=new Wt;let kr=null,Dr=0,Nr=0,zr=!1;const ei=(1+Math.sqrt(5))/2,Ri=1/ei,yc=[new N(-ei,Ri,0),new N(ei,Ri,0),new N(-Ri,0,ei),new N(Ri,0,ei),new N(0,ei,-Ri),new N(0,ei,Ri),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],Gg=new N;class _c{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100,o={}){const{size:r=256,position:a=Gg}=o;kr=this._renderer.getRenderTarget(),Dr=this._renderer.getActiveCubeFace(),Nr=this._renderer.getActiveMipmapLevel(),zr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=wc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Mc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(kr,Dr,Nr),this._renderer.xr.enabled=zr,t.scissorTest=!1,ro(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Fi||t.mapping===Vi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),kr=this._renderer.getRenderTarget(),Dr=this._renderer.getActiveCubeFace(),Nr=this._renderer.getActiveMipmapLevel(),zr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:un,minFilter:un,generateMipmaps:!1,type:Rs,format:an,colorSpace:Hi,depthBuffer:!1},i=Sc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Sc(t,e,n);const{_lodMax:o}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Wg(o)),this._blurMaterial=Xg(o,t,e)}return i}_compileMaterial(t){const e=new ct(this._lodPlanes[0],t);this._renderer.compile(e,Lr)}_sceneToCubeUV(t,e,n,i,o){const l=new Oe(90,1,e,n),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(bc),h.toneMapping=Bn,h.autoClear=!1;const g=new Gn({name:"PMREM.Background",side:Ue,depthWrite:!1,depthTest:!1}),v=new ct(new St,g);let m=!1;const p=t.background;p?p.isColor&&(g.color.copy(p),t.background=null,m=!0):(g.color.copy(bc),m=!0);for(let y=0;y<6;y++){const b=y%3;b===0?(l.up.set(0,c[y],0),l.position.set(o.x,o.y,o.z),l.lookAt(o.x+d[y],o.y,o.z)):b===1?(l.up.set(0,0,c[y]),l.position.set(o.x,o.y,o.z),l.lookAt(o.x,o.y+d[y],o.z)):(l.up.set(0,c[y],0),l.position.set(o.x,o.y,o.z),l.lookAt(o.x,o.y,o.z+d[y]));const x=this._cubeSize;ro(i,b*x,y>2?x:0,x,x),h.setRenderTarget(i),m&&h.render(v,l),h.render(t,l)}v.geometry.dispose(),v.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=p}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===Fi||t.mapping===Vi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=wc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Mc());const o=i?this._cubemapMaterial:this._equirectMaterial,r=new ct(this._lodPlanes[0],o),a=o.uniforms;a.envMap.value=t;const l=this._cubeSize;ro(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(r,Lr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let o=1;o<i;o++){const r=Math.sqrt(this._sigmas[o]*this._sigmas[o]-this._sigmas[o-1]*this._sigmas[o-1]),a=yc[(i-o-1)%yc.length];this._blur(t,o-1,o,r,a)}e.autoClear=n}_blur(t,e,n,i,o){const r=this._pingPongRenderTarget;this._halfBlur(t,r,e,n,i,"latitudinal",o),this._halfBlur(r,t,n,n,i,"longitudinal",o)}_halfBlur(t,e,n,i,o,r,a){const l=this._renderer,c=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new ct(this._lodPlanes[i],c),u=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(o)?Math.PI/(2*f):2*Math.PI/(2*ii-1),v=o/g,m=isFinite(o)?1+Math.floor(d*v):ii;m>ii&&console.warn(`sigmaRadians, ${o}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ii}`);const p=[];let y=0;for(let T=0;T<ii;++T){const C=T/v,S=Math.exp(-C*C/2);p.push(S),T===0?y+=S:T<m&&(y+=2*S)}for(let T=0;T<p.length;T++)p[T]=p[T]/y;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=r==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:b}=this;u.dTheta.value=g,u.mipInt.value=b-n;const x=this._sizeLods[i],E=3*x*(i>b-ki?i-b+ki:0),M=4*(this._cubeSize-x);ro(e,E,M,3*x,2*x),l.setRenderTarget(e),l.render(h,Lr)}}function Wg(s){const t=[],e=[],n=[];let i=s;const o=s-ki+1+xc.length;for(let r=0;r<o;r++){const a=Math.pow(2,i);e.push(a);let l=1/a;r>s-ki?l=xc[r-s+ki-1]:r===0&&(l=0),n.push(l);const c=1/(a-2),d=-c,h=1+c,u=[d,d,h,d,h,h,d,d,h,h,d,h],f=6,g=6,v=3,m=2,p=1,y=new Float32Array(v*g*f),b=new Float32Array(m*g*f),x=new Float32Array(p*g*f);for(let M=0;M<f;M++){const T=M%3*2/3-1,C=M>2?0:-1,S=[T,C,0,T+2/3,C,0,T+2/3,C+1,0,T,C,0,T+2/3,C+1,0,T,C+1,0];y.set(S,v*g*M),b.set(u,m*g*M);const _=[M,M,M,M,M,M];x.set(_,p*g*M)}const E=new Ie;E.setAttribute("position",new ln(y,v)),E.setAttribute("uv",new ln(b,m)),E.setAttribute("faceIndex",new ln(x,p)),t.push(E),i>ki&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Sc(s,t,e){const n=new ci(s,t,e);return n.texture.mapping=Ko,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ro(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function Xg(s,t,e){const n=new Float32Array(ii),i=new N(0,1,0);return new Wn({name:"SphericalGaussianBlur",defines:{n:ii,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:fl(),fragmentShader:`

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
		`,blending:Un,depthTest:!1,depthWrite:!1})}function Mc(){return new Wn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:fl(),fragmentShader:`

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
		`,blending:Un,depthTest:!1,depthWrite:!1})}function wc(){return new Wn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:fl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Un,depthTest:!1,depthWrite:!1})}function fl(){return`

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
	`}function $g(s){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===da||l===ha,d=l===Fi||l===Vi;if(c||d){let h=t.get(a);const u=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new _c(s)),h=c?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{const f=a.image;return c&&f&&f.height>0||d&&f&&i(f)?(e===null&&(e=new _c(s)),h=c?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",o),h.texture):null}}}return a}function i(a){let l=0;const c=6;for(let d=0;d<c;d++)a[d]!==void 0&&l++;return l===c}function o(a){const l=a.target;l.removeEventListener("dispose",o);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function r(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:r}}function qg(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Co("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function jg(s,t,e,n){const i={},o=new WeakMap;function r(h){const u=h.target;u.index!==null&&t.remove(u.index);for(const g in u.attributes)t.remove(u.attributes[g]);u.removeEventListener("dispose",r),delete i[u.id];const f=o.get(u);f&&(t.remove(f),o.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return i[u.id]===!0||(u.addEventListener("dispose",r),i[u.id]=!0,e.memory.geometries++),u}function l(h){const u=h.attributes;for(const f in u)t.update(u[f],s.ARRAY_BUFFER)}function c(h){const u=[],f=h.index,g=h.attributes.position;let v=0;if(f!==null){const y=f.array;v=f.version;for(let b=0,x=y.length;b<x;b+=3){const E=y[b+0],M=y[b+1],T=y[b+2];u.push(E,M,M,T,T,E)}}else if(g!==void 0){const y=g.array;v=g.version;for(let b=0,x=y.length/3-1;b<x;b+=3){const E=b+0,M=b+1,T=b+2;u.push(E,M,M,T,T,E)}}else return;const m=new(jd(u)?Qd:Jd)(u,1);m.version=v;const p=o.get(h);p&&t.remove(p),o.set(h,m)}function d(h){const u=o.get(h);if(u){const f=h.index;f!==null&&u.version<f.version&&c(h)}else c(h);return o.get(h)}return{get:a,update:l,getWireframeAttribute:d}}function Kg(s,t,e){let n;function i(u){n=u}let o,r;function a(u){o=u.type,r=u.bytesPerElement}function l(u,f){s.drawElements(n,f,o,u*r),e.update(f,n,1)}function c(u,f,g){g!==0&&(s.drawElementsInstanced(n,f,o,u*r,g),e.update(f,n,g))}function d(u,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,o,u,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];e.update(m,n,1)}function h(u,f,g,v){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<u.length;p++)c(u[p]/r,f[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,o,u,0,v,0,g);let p=0;for(let y=0;y<g;y++)p+=f[y]*v[y];e.update(p,n,1)}}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function Yg(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,r,a){switch(e.calls++,r){case s.TRIANGLES:e.triangles+=a*(o/3);break;case s.LINES:e.lines+=a*(o/2);break;case s.LINE_STRIP:e.lines+=a*(o-1);break;case s.LINE_LOOP:e.lines+=a*o;break;case s.POINTS:e.points+=a*o;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Zg(s,t,e){const n=new WeakMap,i=new le;function o(r,a,l){const c=r.morphTargetInfluences,d=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=d!==void 0?d.length:0;let u=n.get(a);if(u===void 0||u.count!==h){let _=function(){C.dispose(),n.delete(a),a.removeEventListener("dispose",_)};var f=_;u!==void 0&&u.texture.dispose();const g=a.morphAttributes.position!==void 0,v=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],y=a.morphAttributes.normal||[],b=a.morphAttributes.color||[];let x=0;g===!0&&(x=1),v===!0&&(x=2),m===!0&&(x=3);let E=a.attributes.position.count*x,M=1;E>t.maxTextureSize&&(M=Math.ceil(E/t.maxTextureSize),E=t.maxTextureSize);const T=new Float32Array(E*M*4*h),C=new Kd(T,E,M,h);C.type=fn,C.needsUpdate=!0;const S=x*4;for(let R=0;R<h;R++){const L=p[R],k=y[R],z=b[R],F=E*M*4*R;for(let H=0;H<L.count;H++){const X=H*S;g===!0&&(i.fromBufferAttribute(L,H),T[F+X+0]=i.x,T[F+X+1]=i.y,T[F+X+2]=i.z,T[F+X+3]=0),v===!0&&(i.fromBufferAttribute(k,H),T[F+X+4]=i.x,T[F+X+5]=i.y,T[F+X+6]=i.z,T[F+X+7]=0),m===!0&&(i.fromBufferAttribute(z,H),T[F+X+8]=i.x,T[F+X+9]=i.y,T[F+X+10]=i.z,T[F+X+11]=z.itemSize===4?i.w:1)}}u={count:h,texture:C,size:new ft(E,M)},n.set(a,u),a.addEventListener("dispose",_)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",r.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const v=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(s,"morphTargetBaseInfluence",v),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:o}}function Jg(s,t,e,n){let i=new WeakMap;function o(l){const c=n.render.frame,d=l.geometry,h=t.get(l,d);if(i.get(h)!==c&&(t.update(h),i.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;i.get(u)!==c&&(u.update(),i.set(u,c))}return h}function r(){i=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:o,dispose:r}}const xh=new Pe,Ec=new oh(1,1),bh=new Kd,yh=new Bu,_h=new nh,Tc=[],Ac=[],Cc=new Float32Array(16),Rc=new Float32Array(9),Pc=new Float32Array(4);function ji(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let o=Tc[i];if(o===void 0&&(o=new Float32Array(i),Tc[i]=o),t!==0){n.toArray(o,0);for(let r=1,a=0;r!==t;++r)a+=e,s[r].toArray(o,a)}return o}function Se(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Me(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Zo(s,t){let e=Ac[t];e===void 0&&(e=new Int32Array(t),Ac[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Qg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function t0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;s.uniform2fv(this.addr,t),Me(e,t)}}function e0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Se(e,t))return;s.uniform3fv(this.addr,t),Me(e,t)}}function n0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;s.uniform4fv(this.addr,t),Me(e,t)}}function i0(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Me(e,t)}else{if(Se(e,n))return;Pc.set(n),s.uniformMatrix2fv(this.addr,!1,Pc),Me(e,n)}}function s0(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Me(e,t)}else{if(Se(e,n))return;Rc.set(n),s.uniformMatrix3fv(this.addr,!1,Rc),Me(e,n)}}function o0(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Me(e,t)}else{if(Se(e,n))return;Cc.set(n),s.uniformMatrix4fv(this.addr,!1,Cc),Me(e,n)}}function r0(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function a0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;s.uniform2iv(this.addr,t),Me(e,t)}}function l0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Se(e,t))return;s.uniform3iv(this.addr,t),Me(e,t)}}function c0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;s.uniform4iv(this.addr,t),Me(e,t)}}function d0(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function h0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;s.uniform2uiv(this.addr,t),Me(e,t)}}function u0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Se(e,t))return;s.uniform3uiv(this.addr,t),Me(e,t)}}function f0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;s.uniform4uiv(this.addr,t),Me(e,t)}}function p0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let o;this.type===s.SAMPLER_2D_SHADOW?(Ec.compareFunction=qd,o=Ec):o=xh,e.setTexture2D(t||o,i)}function m0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||yh,i)}function g0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||_h,i)}function v0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||bh,i)}function x0(s){switch(s){case 5126:return Qg;case 35664:return t0;case 35665:return e0;case 35666:return n0;case 35674:return i0;case 35675:return s0;case 35676:return o0;case 5124:case 35670:return r0;case 35667:case 35671:return a0;case 35668:case 35672:return l0;case 35669:case 35673:return c0;case 5125:return d0;case 36294:return h0;case 36295:return u0;case 36296:return f0;case 35678:case 36198:case 36298:case 36306:case 35682:return p0;case 35679:case 36299:case 36307:return m0;case 35680:case 36300:case 36308:case 36293:return g0;case 36289:case 36303:case 36311:case 36292:return v0}}function b0(s,t){s.uniform1fv(this.addr,t)}function y0(s,t){const e=ji(t,this.size,2);s.uniform2fv(this.addr,e)}function _0(s,t){const e=ji(t,this.size,3);s.uniform3fv(this.addr,e)}function S0(s,t){const e=ji(t,this.size,4);s.uniform4fv(this.addr,e)}function M0(s,t){const e=ji(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function w0(s,t){const e=ji(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function E0(s,t){const e=ji(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function T0(s,t){s.uniform1iv(this.addr,t)}function A0(s,t){s.uniform2iv(this.addr,t)}function C0(s,t){s.uniform3iv(this.addr,t)}function R0(s,t){s.uniform4iv(this.addr,t)}function P0(s,t){s.uniform1uiv(this.addr,t)}function I0(s,t){s.uniform2uiv(this.addr,t)}function L0(s,t){s.uniform3uiv(this.addr,t)}function k0(s,t){s.uniform4uiv(this.addr,t)}function D0(s,t,e){const n=this.cache,i=t.length,o=Zo(e,i);Se(n,o)||(s.uniform1iv(this.addr,o),Me(n,o));for(let r=0;r!==i;++r)e.setTexture2D(t[r]||xh,o[r])}function N0(s,t,e){const n=this.cache,i=t.length,o=Zo(e,i);Se(n,o)||(s.uniform1iv(this.addr,o),Me(n,o));for(let r=0;r!==i;++r)e.setTexture3D(t[r]||yh,o[r])}function z0(s,t,e){const n=this.cache,i=t.length,o=Zo(e,i);Se(n,o)||(s.uniform1iv(this.addr,o),Me(n,o));for(let r=0;r!==i;++r)e.setTextureCube(t[r]||_h,o[r])}function O0(s,t,e){const n=this.cache,i=t.length,o=Zo(e,i);Se(n,o)||(s.uniform1iv(this.addr,o),Me(n,o));for(let r=0;r!==i;++r)e.setTexture2DArray(t[r]||bh,o[r])}function U0(s){switch(s){case 5126:return b0;case 35664:return y0;case 35665:return _0;case 35666:return S0;case 35674:return M0;case 35675:return w0;case 35676:return E0;case 5124:case 35670:return T0;case 35667:case 35671:return A0;case 35668:case 35672:return C0;case 35669:case 35673:return R0;case 5125:return P0;case 36294:return I0;case 36295:return L0;case 36296:return k0;case 35678:case 36198:case 36298:case 36306:case 35682:return D0;case 35679:case 36299:case 36307:return N0;case 35680:case 36300:case 36308:case 36293:return z0;case 36289:case 36303:case 36311:case 36292:return O0}}class B0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=x0(e.type)}}class F0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=U0(e.type)}}class V0{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let o=0,r=i.length;o!==r;++o){const a=i[o];a.setValue(t,e[a.id],n)}}}const Or=/(\w+)(\])?(\[|\.)?/g;function Ic(s,t){s.seq.push(t),s.map[t.id]=t}function H0(s,t,e){const n=s.name,i=n.length;for(Or.lastIndex=0;;){const o=Or.exec(n),r=Or.lastIndex;let a=o[1];const l=o[2]==="]",c=o[3];if(l&&(a=a|0),c===void 0||c==="["&&r+2===i){Ic(e,c===void 0?new B0(a,s,t):new F0(a,s,t));break}else{let h=e.map[a];h===void 0&&(h=new V0(a),Ic(e,h)),e=h}}}class Ro{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const o=t.getActiveUniform(e,i),r=t.getUniformLocation(e,o.name);H0(o,r,this)}}setValue(t,e,n,i){const o=this.map[e];o!==void 0&&o.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let o=0,r=e.length;o!==r;++o){const a=e[o],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,o=t.length;i!==o;++i){const r=t[i];r.id in e&&n.push(r)}return n}}function Lc(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const G0=37297;let W0=0;function X0(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),o=Math.min(t+6,e.length);for(let r=i;r<o;r++){const a=r+1;n.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return n.join(`
`)}const kc=new Gt;function $0(s){ee._getMatrix(kc,ee.workingColorSpace,s);const t=`mat3( ${kc.elements.map(e=>e.toFixed(4))} )`;switch(ee.getTransfer(s)){case ko:return[t,"LinearTransferOETF"];case re:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Dc(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const o=/ERROR: 0:(\d+)/.exec(i);if(o){const r=parseInt(o[1]);return e.toUpperCase()+`

`+i+`

`+X0(s.getShaderSource(t),r)}else return i}function q0(s,t){const e=$0(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function j0(s,t){let e;switch(t){case hu:e="Linear";break;case uu:e="Reinhard";break;case fu:e="Cineon";break;case Nd:e="ACESFilmic";break;case mu:e="AgX";break;case gu:e="Neutral";break;case pu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ao=new N;function K0(){ee.getLuminanceCoefficients(ao);const s=ao.x.toFixed(4),t=ao.y.toFixed(4),e=ao.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Y0(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(cs).join(`
`)}function Z0(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function J0(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const o=s.getActiveAttrib(t,i),r=o.name;let a=1;o.type===s.FLOAT_MAT2&&(a=2),o.type===s.FLOAT_MAT3&&(a=3),o.type===s.FLOAT_MAT4&&(a=4),e[r]={type:o.type,location:s.getAttribLocation(t,r),locationSize:a}}return e}function cs(s){return s!==""}function Nc(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function zc(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Q0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ga(s){return s.replace(Q0,ev)}const tv=new Map;function ev(s,t){let e=$t[t];if(e===void 0){const n=tv.get(t);if(n!==void 0)e=$t[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Ga(e)}const nv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Oc(s){return s.replace(nv,iv)}function iv(s,t,e,n){let i="";for(let o=parseInt(t);o<parseInt(e);o++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return i}function Uc(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}function sv(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Ld?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===kd?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===_n&&(t="SHADOWMAP_TYPE_VSM"),t}function ov(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Fi:case Vi:t="ENVMAP_TYPE_CUBE";break;case Ko:t="ENVMAP_TYPE_CUBE_UV";break}return t}function rv(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Vi:t="ENVMAP_MODE_REFRACTION";break}return t}function av(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Dd:t="ENVMAP_BLENDING_MULTIPLY";break;case cu:t="ENVMAP_BLENDING_MIX";break;case du:t="ENVMAP_BLENDING_ADD";break}return t}function lv(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function cv(s,t,e,n){const i=s.getContext(),o=e.defines;let r=e.vertexShader,a=e.fragmentShader;const l=sv(e),c=ov(e),d=rv(e),h=av(e),u=lv(e),f=Y0(e),g=Z0(o),v=i.createProgram();let m,p,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(cs).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(cs).join(`
`),p.length>0&&(p+=`
`)):(m=[Uc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+d:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(cs).join(`
`),p=[Uc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+d:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Bn?"#define TONE_MAPPING":"",e.toneMapping!==Bn?$t.tonemapping_pars_fragment:"",e.toneMapping!==Bn?j0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",$t.colorspace_pars_fragment,q0("linearToOutputTexel",e.outputColorSpace),K0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(cs).join(`
`)),r=Ga(r),r=Nc(r,e),r=zc(r,e),a=Ga(a),a=Nc(a,e),a=zc(a,e),r=Oc(r),a=Oc(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Ol?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ol?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const b=y+m+r,x=y+p+a,E=Lc(i,i.VERTEX_SHADER,b),M=Lc(i,i.FRAGMENT_SHADER,x);i.attachShader(v,E),i.attachShader(v,M),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function T(R){if(s.debug.checkShaderErrors){const L=i.getProgramInfoLog(v).trim(),k=i.getShaderInfoLog(E).trim(),z=i.getShaderInfoLog(M).trim();let F=!0,H=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(F=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,E,M);else{const X=Dc(i,E,"vertex"),G=Dc(i,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+L+`
`+X+`
`+G)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(k===""||z==="")&&(H=!1);H&&(R.diagnostics={runnable:F,programLog:L,vertexShader:{log:k,prefix:m},fragmentShader:{log:z,prefix:p}})}i.deleteShader(E),i.deleteShader(M),C=new Ro(i,v),S=J0(i,v)}let C;this.getUniforms=function(){return C===void 0&&T(this),C};let S;this.getAttributes=function(){return S===void 0&&T(this),S};let _=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=i.getProgramParameter(v,G0)),_},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=W0++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=E,this.fragmentShader=M,this}let dv=0;class hv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),o=this._getShaderStage(n),r=this._getShaderCacheForMaterial(t);return r.has(i)===!1&&(r.add(i),i.usedTimes++),r.has(o)===!1&&(r.add(o),o.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new uv(t),e.set(t,n)),n}}class uv{constructor(t){this.id=dv++,this.code=t,this.usedTimes=0}}function fv(s,t,e,n,i,o,r){const a=new Yd,l=new hv,c=new Set,d=[],h=i.logarithmicDepthBuffer,u=i.vertexTextures;let f=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(S){return c.add(S),S===0?"uv":`uv${S}`}function m(S,_,R,L,k){const z=L.fog,F=k.geometry,H=S.isMeshStandardMaterial?L.environment:null,X=(S.isMeshStandardMaterial?e:t).get(S.envMap||H),G=X&&X.mapping===Ko?X.image.height:null,st=g[S.type];S.precision!==null&&(f=i.getMaxPrecision(S.precision),f!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));const Z=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,$=Z!==void 0?Z.length:0;let it=0;F.morphAttributes.position!==void 0&&(it=1),F.morphAttributes.normal!==void 0&&(it=2),F.morphAttributes.color!==void 0&&(it=3);let Mt,W,ot,dt;if(st){const oe=hn[st];Mt=oe.vertexShader,W=oe.fragmentShader}else Mt=S.vertexShader,W=S.fragmentShader,l.update(S),ot=l.getVertexShaderID(S),dt=l.getFragmentShaderID(S);const lt=s.getRenderTarget(),wt=s.state.buffers.depth.getReversed(),kt=k.isInstancedMesh===!0,Lt=k.isBatchedMesh===!0,Vt=!!S.map,qt=!!S.matcap,Ft=!!X,D=!!S.aoMap,Yt=!!S.lightMap,nt=!!S.bumpMap,rt=!!S.normalMap,Q=!!S.displacementMap,mt=!!S.emissiveMap,tt=!!S.metalnessMap,I=!!S.roughnessMap,A=S.anisotropy>0,B=S.clearcoat>0,K=S.dispersion>0,et=S.iridescence>0,J=S.sheen>0,It=S.transmission>0,pt=A&&!!S.anisotropyMap,Et=B&&!!S.clearcoatMap,Kt=B&&!!S.clearcoatNormalMap,ut=B&&!!S.clearcoatRoughnessMap,Ct=et&&!!S.iridescenceMap,zt=et&&!!S.iridescenceThicknessMap,Ot=J&&!!S.sheenColorMap,Tt=J&&!!S.sheenRoughnessMap,Zt=!!S.specularMap,Xt=!!S.specularColorMap,he=!!S.specularIntensityMap,O=It&&!!S.transmissionMap,xt=It&&!!S.thicknessMap,Y=!!S.gradientMap,at=!!S.alphaMap,_t=S.alphaTest>0,bt=!!S.alphaHash,Ht=!!S.extensions;let ge=Bn;S.toneMapped&&(lt===null||lt.isXRRenderTarget===!0)&&(ge=s.toneMapping);const Te={shaderID:st,shaderType:S.type,shaderName:S.name,vertexShader:Mt,fragmentShader:W,defines:S.defines,customVertexShaderID:ot,customFragmentShaderID:dt,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:Lt,batchingColor:Lt&&k._colorsTexture!==null,instancing:kt,instancingColor:kt&&k.instanceColor!==null,instancingMorph:kt&&k.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:lt===null?s.outputColorSpace:lt.isXRRenderTarget===!0?lt.texture.colorSpace:Hi,alphaToCoverage:!!S.alphaToCoverage,map:Vt,matcap:qt,envMap:Ft,envMapMode:Ft&&X.mapping,envMapCubeUVHeight:G,aoMap:D,lightMap:Yt,bumpMap:nt,normalMap:rt,displacementMap:u&&Q,emissiveMap:mt,normalMapObjectSpace:rt&&S.normalMapType===yu,normalMapTangentSpace:rt&&S.normalMapType===$d,metalnessMap:tt,roughnessMap:I,anisotropy:A,anisotropyMap:pt,clearcoat:B,clearcoatMap:Et,clearcoatNormalMap:Kt,clearcoatRoughnessMap:ut,dispersion:K,iridescence:et,iridescenceMap:Ct,iridescenceThicknessMap:zt,sheen:J,sheenColorMap:Ot,sheenRoughnessMap:Tt,specularMap:Zt,specularColorMap:Xt,specularIntensityMap:he,transmission:It,transmissionMap:O,thicknessMap:xt,gradientMap:Y,opaque:S.transparent===!1&&S.blending===Oi&&S.alphaToCoverage===!1,alphaMap:at,alphaTest:_t,alphaHash:bt,combine:S.combine,mapUv:Vt&&v(S.map.channel),aoMapUv:D&&v(S.aoMap.channel),lightMapUv:Yt&&v(S.lightMap.channel),bumpMapUv:nt&&v(S.bumpMap.channel),normalMapUv:rt&&v(S.normalMap.channel),displacementMapUv:Q&&v(S.displacementMap.channel),emissiveMapUv:mt&&v(S.emissiveMap.channel),metalnessMapUv:tt&&v(S.metalnessMap.channel),roughnessMapUv:I&&v(S.roughnessMap.channel),anisotropyMapUv:pt&&v(S.anisotropyMap.channel),clearcoatMapUv:Et&&v(S.clearcoatMap.channel),clearcoatNormalMapUv:Kt&&v(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ut&&v(S.clearcoatRoughnessMap.channel),iridescenceMapUv:Ct&&v(S.iridescenceMap.channel),iridescenceThicknessMapUv:zt&&v(S.iridescenceThicknessMap.channel),sheenColorMapUv:Ot&&v(S.sheenColorMap.channel),sheenRoughnessMapUv:Tt&&v(S.sheenRoughnessMap.channel),specularMapUv:Zt&&v(S.specularMap.channel),specularColorMapUv:Xt&&v(S.specularColorMap.channel),specularIntensityMapUv:he&&v(S.specularIntensityMap.channel),transmissionMapUv:O&&v(S.transmissionMap.channel),thicknessMapUv:xt&&v(S.thicknessMap.channel),alphaMapUv:at&&v(S.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(rt||A),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:k.isPoints===!0&&!!F.attributes.uv&&(Vt||at),fog:!!z,useFog:S.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:wt,skinning:k.isSkinnedMesh===!0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:$,morphTextureStride:it,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:S.dithering,shadowMapEnabled:s.shadowMap.enabled&&R.length>0,shadowMapType:s.shadowMap.type,toneMapping:ge,decodeVideoTexture:Vt&&S.map.isVideoTexture===!0&&ee.getTransfer(S.map.colorSpace)===re,decodeVideoTextureEmissive:mt&&S.emissiveMap.isVideoTexture===!0&&ee.getTransfer(S.emissiveMap.colorSpace)===re,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===on,flipSided:S.side===Ue,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:Ht&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&S.extensions.multiDraw===!0||Lt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return Te.vertexUv1s=c.has(1),Te.vertexUv2s=c.has(2),Te.vertexUv3s=c.has(3),c.clear(),Te}function p(S){const _=[];if(S.shaderID?_.push(S.shaderID):(_.push(S.customVertexShaderID),_.push(S.customFragmentShaderID)),S.defines!==void 0)for(const R in S.defines)_.push(R),_.push(S.defines[R]);return S.isRawShaderMaterial===!1&&(y(_,S),b(_,S),_.push(s.outputColorSpace)),_.push(S.customProgramCacheKey),_.join()}function y(S,_){S.push(_.precision),S.push(_.outputColorSpace),S.push(_.envMapMode),S.push(_.envMapCubeUVHeight),S.push(_.mapUv),S.push(_.alphaMapUv),S.push(_.lightMapUv),S.push(_.aoMapUv),S.push(_.bumpMapUv),S.push(_.normalMapUv),S.push(_.displacementMapUv),S.push(_.emissiveMapUv),S.push(_.metalnessMapUv),S.push(_.roughnessMapUv),S.push(_.anisotropyMapUv),S.push(_.clearcoatMapUv),S.push(_.clearcoatNormalMapUv),S.push(_.clearcoatRoughnessMapUv),S.push(_.iridescenceMapUv),S.push(_.iridescenceThicknessMapUv),S.push(_.sheenColorMapUv),S.push(_.sheenRoughnessMapUv),S.push(_.specularMapUv),S.push(_.specularColorMapUv),S.push(_.specularIntensityMapUv),S.push(_.transmissionMapUv),S.push(_.thicknessMapUv),S.push(_.combine),S.push(_.fogExp2),S.push(_.sizeAttenuation),S.push(_.morphTargetsCount),S.push(_.morphAttributeCount),S.push(_.numDirLights),S.push(_.numPointLights),S.push(_.numSpotLights),S.push(_.numSpotLightMaps),S.push(_.numHemiLights),S.push(_.numRectAreaLights),S.push(_.numDirLightShadows),S.push(_.numPointLightShadows),S.push(_.numSpotLightShadows),S.push(_.numSpotLightShadowsWithMaps),S.push(_.numLightProbes),S.push(_.shadowMapType),S.push(_.toneMapping),S.push(_.numClippingPlanes),S.push(_.numClipIntersection),S.push(_.depthPacking)}function b(S,_){a.disableAll(),_.supportsVertexTextures&&a.enable(0),_.instancing&&a.enable(1),_.instancingColor&&a.enable(2),_.instancingMorph&&a.enable(3),_.matcap&&a.enable(4),_.envMap&&a.enable(5),_.normalMapObjectSpace&&a.enable(6),_.normalMapTangentSpace&&a.enable(7),_.clearcoat&&a.enable(8),_.iridescence&&a.enable(9),_.alphaTest&&a.enable(10),_.vertexColors&&a.enable(11),_.vertexAlphas&&a.enable(12),_.vertexUv1s&&a.enable(13),_.vertexUv2s&&a.enable(14),_.vertexUv3s&&a.enable(15),_.vertexTangents&&a.enable(16),_.anisotropy&&a.enable(17),_.alphaHash&&a.enable(18),_.batching&&a.enable(19),_.dispersion&&a.enable(20),_.batchingColor&&a.enable(21),S.push(a.mask),a.disableAll(),_.fog&&a.enable(0),_.useFog&&a.enable(1),_.flatShading&&a.enable(2),_.logarithmicDepthBuffer&&a.enable(3),_.reverseDepthBuffer&&a.enable(4),_.skinning&&a.enable(5),_.morphTargets&&a.enable(6),_.morphNormals&&a.enable(7),_.morphColors&&a.enable(8),_.premultipliedAlpha&&a.enable(9),_.shadowMapEnabled&&a.enable(10),_.doubleSided&&a.enable(11),_.flipSided&&a.enable(12),_.useDepthPacking&&a.enable(13),_.dithering&&a.enable(14),_.transmission&&a.enable(15),_.sheen&&a.enable(16),_.opaque&&a.enable(17),_.pointsUvs&&a.enable(18),_.decodeVideoTexture&&a.enable(19),_.decodeVideoTextureEmissive&&a.enable(20),_.alphaToCoverage&&a.enable(21),S.push(a.mask)}function x(S){const _=g[S.type];let R;if(_){const L=hn[_];R=Ju.clone(L.uniforms)}else R=S.uniforms;return R}function E(S,_){let R;for(let L=0,k=d.length;L<k;L++){const z=d[L];if(z.cacheKey===_){R=z,++R.usedTimes;break}}return R===void 0&&(R=new cv(s,_,S,o),d.push(R)),R}function M(S){if(--S.usedTimes===0){const _=d.indexOf(S);d[_]=d[d.length-1],d.pop(),S.destroy()}}function T(S){l.remove(S)}function C(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:E,releaseProgram:M,releaseShaderCache:T,programs:d,dispose:C}}function pv(){let s=new WeakMap;function t(r){return s.has(r)}function e(r){let a=s.get(r);return a===void 0&&(a={},s.set(r,a)),a}function n(r){s.delete(r)}function i(r,a,l){s.get(r)[a]=l}function o(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:o}}function mv(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function Bc(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Fc(){const s=[];let t=0;const e=[],n=[],i=[];function o(){t=0,e.length=0,n.length=0,i.length=0}function r(h,u,f,g,v,m){let p=s[t];return p===void 0?(p={id:h.id,object:h,geometry:u,material:f,groupOrder:g,renderOrder:h.renderOrder,z:v,group:m},s[t]=p):(p.id=h.id,p.object=h,p.geometry=u,p.material=f,p.groupOrder=g,p.renderOrder=h.renderOrder,p.z=v,p.group=m),t++,p}function a(h,u,f,g,v,m){const p=r(h,u,f,g,v,m);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):e.push(p)}function l(h,u,f,g,v,m){const p=r(h,u,f,g,v,m);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):e.unshift(p)}function c(h,u){e.length>1&&e.sort(h||mv),n.length>1&&n.sort(u||Bc),i.length>1&&i.sort(u||Bc)}function d(){for(let h=t,u=s.length;h<u;h++){const f=s[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:o,push:a,unshift:l,finish:d,sort:c}}function gv(){let s=new WeakMap;function t(n,i){const o=s.get(n);let r;return o===void 0?(r=new Fc,s.set(n,[r])):i>=o.length?(r=new Fc,o.push(r)):r=o[i],r}function e(){s=new WeakMap}return{get:t,dispose:e}}function vv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new N,color:new Wt};break;case"SpotLight":e={position:new N,direction:new N,color:new Wt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new Wt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new Wt,groundColor:new Wt};break;case"RectAreaLight":e={color:new Wt,position:new N,halfWidth:new N,halfHeight:new N};break}return s[t.id]=e,e}}}function xv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ft};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ft};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ft,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let bv=0;function yv(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function _v(s){const t=new vv,e=xv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new N);const i=new N,o=new ce,r=new ce;function a(c){let d=0,h=0,u=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let f=0,g=0,v=0,m=0,p=0,y=0,b=0,x=0,E=0,M=0,T=0;c.sort(yv);for(let S=0,_=c.length;S<_;S++){const R=c[S],L=R.color,k=R.intensity,z=R.distance,F=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)d+=L.r*k,h+=L.g*k,u+=L.b*k;else if(R.isLightProbe){for(let H=0;H<9;H++)n.probe[H].addScaledVector(R.sh.coefficients[H],k);T++}else if(R.isDirectionalLight){const H=t.get(R);if(H.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const X=R.shadow,G=e.get(R);G.shadowIntensity=X.intensity,G.shadowBias=X.bias,G.shadowNormalBias=X.normalBias,G.shadowRadius=X.radius,G.shadowMapSize=X.mapSize,n.directionalShadow[f]=G,n.directionalShadowMap[f]=F,n.directionalShadowMatrix[f]=R.shadow.matrix,y++}n.directional[f]=H,f++}else if(R.isSpotLight){const H=t.get(R);H.position.setFromMatrixPosition(R.matrixWorld),H.color.copy(L).multiplyScalar(k),H.distance=z,H.coneCos=Math.cos(R.angle),H.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),H.decay=R.decay,n.spot[v]=H;const X=R.shadow;if(R.map&&(n.spotLightMap[E]=R.map,E++,X.updateMatrices(R),R.castShadow&&M++),n.spotLightMatrix[v]=X.matrix,R.castShadow){const G=e.get(R);G.shadowIntensity=X.intensity,G.shadowBias=X.bias,G.shadowNormalBias=X.normalBias,G.shadowRadius=X.radius,G.shadowMapSize=X.mapSize,n.spotShadow[v]=G,n.spotShadowMap[v]=F,x++}v++}else if(R.isRectAreaLight){const H=t.get(R);H.color.copy(L).multiplyScalar(k),H.halfWidth.set(R.width*.5,0,0),H.halfHeight.set(0,R.height*.5,0),n.rectArea[m]=H,m++}else if(R.isPointLight){const H=t.get(R);if(H.color.copy(R.color).multiplyScalar(R.intensity),H.distance=R.distance,H.decay=R.decay,R.castShadow){const X=R.shadow,G=e.get(R);G.shadowIntensity=X.intensity,G.shadowBias=X.bias,G.shadowNormalBias=X.normalBias,G.shadowRadius=X.radius,G.shadowMapSize=X.mapSize,G.shadowCameraNear=X.camera.near,G.shadowCameraFar=X.camera.far,n.pointShadow[g]=G,n.pointShadowMap[g]=F,n.pointShadowMatrix[g]=R.shadow.matrix,b++}n.point[g]=H,g++}else if(R.isHemisphereLight){const H=t.get(R);H.skyColor.copy(R.color).multiplyScalar(k),H.groundColor.copy(R.groundColor).multiplyScalar(k),n.hemi[p]=H,p++}}m>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=gt.LTC_FLOAT_1,n.rectAreaLTC2=gt.LTC_FLOAT_2):(n.rectAreaLTC1=gt.LTC_HALF_1,n.rectAreaLTC2=gt.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=h,n.ambient[2]=u;const C=n.hash;(C.directionalLength!==f||C.pointLength!==g||C.spotLength!==v||C.rectAreaLength!==m||C.hemiLength!==p||C.numDirectionalShadows!==y||C.numPointShadows!==b||C.numSpotShadows!==x||C.numSpotMaps!==E||C.numLightProbes!==T)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=b,n.pointShadowMap.length=b,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=b,n.spotLightMatrix.length=x+E-M,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=M,n.numLightProbes=T,C.directionalLength=f,C.pointLength=g,C.spotLength=v,C.rectAreaLength=m,C.hemiLength=p,C.numDirectionalShadows=y,C.numPointShadows=b,C.numSpotShadows=x,C.numSpotMaps=E,C.numLightProbes=T,n.version=bv++)}function l(c,d){let h=0,u=0,f=0,g=0,v=0;const m=d.matrixWorldInverse;for(let p=0,y=c.length;p<y;p++){const b=c[p];if(b.isDirectionalLight){const x=n.directional[h];x.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),h++}else if(b.isSpotLight){const x=n.spot[f];x.position.setFromMatrixPosition(b.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),f++}else if(b.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(b.matrixWorld),x.position.applyMatrix4(m),r.identity(),o.copy(b.matrixWorld),o.premultiply(m),r.extractRotation(o),x.halfWidth.set(b.width*.5,0,0),x.halfHeight.set(0,b.height*.5,0),x.halfWidth.applyMatrix4(r),x.halfHeight.applyMatrix4(r),g++}else if(b.isPointLight){const x=n.point[u];x.position.setFromMatrixPosition(b.matrixWorld),x.position.applyMatrix4(m),u++}else if(b.isHemisphereLight){const x=n.hemi[v];x.direction.setFromMatrixPosition(b.matrixWorld),x.direction.transformDirection(m),v++}}}return{setup:a,setupView:l,state:n}}function Vc(s){const t=new _v(s),e=[],n=[];function i(d){c.camera=d,e.length=0,n.length=0}function o(d){e.push(d)}function r(d){n.push(d)}function a(){t.setup(e)}function l(d){t.setupView(e,d)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:a,setupLightsView:l,pushLight:o,pushShadow:r}}function Sv(s){let t=new WeakMap;function e(i,o=0){const r=t.get(i);let a;return r===void 0?(a=new Vc(s),t.set(i,[a])):o>=r.length?(a=new Vc(s),r.push(a)):a=r[o],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const Mv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,wv=`uniform sampler2D shadow_pass;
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
}`;function Ev(s,t,e){let n=new al;const i=new ft,o=new ft,r=new le,a=new Xf({depthPacking:bu}),l=new $f,c={},d=e.maxTextureSize,h={[Hn]:Ue,[Ue]:Hn,[on]:on},u=new Wn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ft},radius:{value:4}},vertexShader:Mv,fragmentShader:wv}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const g=new Ie;g.setAttribute("position",new ln(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new ct(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ld;let p=this.type;this.render=function(M,T,C){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;const S=s.getRenderTarget(),_=s.getActiveCubeFace(),R=s.getActiveMipmapLevel(),L=s.state;L.setBlending(Un),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);const k=p!==_n&&this.type===_n,z=p===_n&&this.type!==_n;for(let F=0,H=M.length;F<H;F++){const X=M[F],G=X.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",X,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;i.copy(G.mapSize);const st=G.getFrameExtents();if(i.multiply(st),o.copy(G.mapSize),(i.x>d||i.y>d)&&(i.x>d&&(o.x=Math.floor(d/st.x),i.x=o.x*st.x,G.mapSize.x=o.x),i.y>d&&(o.y=Math.floor(d/st.y),i.y=o.y*st.y,G.mapSize.y=o.y)),G.map===null||k===!0||z===!0){const $=this.type!==_n?{minFilter:qe,magFilter:qe}:{};G.map!==null&&G.map.dispose(),G.map=new ci(i.x,i.y,$),G.map.texture.name=X.name+".shadowMap",G.camera.updateProjectionMatrix()}s.setRenderTarget(G.map),s.clear();const Z=G.getViewportCount();for(let $=0;$<Z;$++){const it=G.getViewport($);r.set(o.x*it.x,o.y*it.y,o.x*it.z,o.y*it.w),L.viewport(r),G.updateMatrices(X,$),n=G.getFrustum(),x(T,C,G.camera,X,this.type)}G.isPointLightShadow!==!0&&this.type===_n&&y(G,C),G.needsUpdate=!1}p=this.type,m.needsUpdate=!1,s.setRenderTarget(S,_,R)};function y(M,T){const C=t.update(v);u.defines.VSM_SAMPLES!==M.blurSamples&&(u.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new ci(i.x,i.y)),u.uniforms.shadow_pass.value=M.map.texture,u.uniforms.resolution.value=M.mapSize,u.uniforms.radius.value=M.radius,s.setRenderTarget(M.mapPass),s.clear(),s.renderBufferDirect(T,null,C,u,v,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,s.setRenderTarget(M.map),s.clear(),s.renderBufferDirect(T,null,C,f,v,null)}function b(M,T,C,S){let _=null;const R=C.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(R!==void 0)_=R;else if(_=C.isPointLight===!0?l:a,s.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const L=_.uuid,k=T.uuid;let z=c[L];z===void 0&&(z={},c[L]=z);let F=z[k];F===void 0&&(F=_.clone(),z[k]=F,T.addEventListener("dispose",E)),_=F}if(_.visible=T.visible,_.wireframe=T.wireframe,S===_n?_.side=T.shadowSide!==null?T.shadowSide:T.side:_.side=T.shadowSide!==null?T.shadowSide:h[T.side],_.alphaMap=T.alphaMap,_.alphaTest=T.alphaTest,_.map=T.map,_.clipShadows=T.clipShadows,_.clippingPlanes=T.clippingPlanes,_.clipIntersection=T.clipIntersection,_.displacementMap=T.displacementMap,_.displacementScale=T.displacementScale,_.displacementBias=T.displacementBias,_.wireframeLinewidth=T.wireframeLinewidth,_.linewidth=T.linewidth,C.isPointLight===!0&&_.isMeshDistanceMaterial===!0){const L=s.properties.get(_);L.light=C}return _}function x(M,T,C,S,_){if(M.visible===!1)return;if(M.layers.test(T.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&_===_n)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,M.matrixWorld);const k=t.update(M),z=M.material;if(Array.isArray(z)){const F=k.groups;for(let H=0,X=F.length;H<X;H++){const G=F[H],st=z[G.materialIndex];if(st&&st.visible){const Z=b(M,st,S,_);M.onBeforeShadow(s,M,T,C,k,Z,G),s.renderBufferDirect(C,null,k,Z,M,G),M.onAfterShadow(s,M,T,C,k,Z,G)}}}else if(z.visible){const F=b(M,z,S,_);M.onBeforeShadow(s,M,T,C,k,F,null),s.renderBufferDirect(C,null,k,F,M,null),M.onAfterShadow(s,M,T,C,k,F,null)}}const L=M.children;for(let k=0,z=L.length;k<z;k++)x(L[k],T,C,S,_)}function E(M){M.target.removeEventListener("dispose",E);for(const C in c){const S=c[C],_=M.target.uuid;_ in S&&(S[_].dispose(),delete S[_])}}}const Tv={[ia]:sa,[oa]:la,[ra]:ca,[Bi]:aa,[sa]:ia,[la]:oa,[ca]:ra,[aa]:Bi};function Av(s,t){function e(){let O=!1;const xt=new le;let Y=null;const at=new le(0,0,0,0);return{setMask:function(_t){Y!==_t&&!O&&(s.colorMask(_t,_t,_t,_t),Y=_t)},setLocked:function(_t){O=_t},setClear:function(_t,bt,Ht,ge,Te){Te===!0&&(_t*=ge,bt*=ge,Ht*=ge),xt.set(_t,bt,Ht,ge),at.equals(xt)===!1&&(s.clearColor(_t,bt,Ht,ge),at.copy(xt))},reset:function(){O=!1,Y=null,at.set(-1,0,0,0)}}}function n(){let O=!1,xt=!1,Y=null,at=null,_t=null;return{setReversed:function(bt){if(xt!==bt){const Ht=t.get("EXT_clip_control");bt?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT),xt=bt;const ge=_t;_t=null,this.setClear(ge)}},getReversed:function(){return xt},setTest:function(bt){bt?lt(s.DEPTH_TEST):wt(s.DEPTH_TEST)},setMask:function(bt){Y!==bt&&!O&&(s.depthMask(bt),Y=bt)},setFunc:function(bt){if(xt&&(bt=Tv[bt]),at!==bt){switch(bt){case ia:s.depthFunc(s.NEVER);break;case sa:s.depthFunc(s.ALWAYS);break;case oa:s.depthFunc(s.LESS);break;case Bi:s.depthFunc(s.LEQUAL);break;case ra:s.depthFunc(s.EQUAL);break;case aa:s.depthFunc(s.GEQUAL);break;case la:s.depthFunc(s.GREATER);break;case ca:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}at=bt}},setLocked:function(bt){O=bt},setClear:function(bt){_t!==bt&&(xt&&(bt=1-bt),s.clearDepth(bt),_t=bt)},reset:function(){O=!1,Y=null,at=null,_t=null,xt=!1}}}function i(){let O=!1,xt=null,Y=null,at=null,_t=null,bt=null,Ht=null,ge=null,Te=null;return{setTest:function(oe){O||(oe?lt(s.STENCIL_TEST):wt(s.STENCIL_TEST))},setMask:function(oe){xt!==oe&&!O&&(s.stencilMask(oe),xt=oe)},setFunc:function(oe,Je,mn){(Y!==oe||at!==Je||_t!==mn)&&(s.stencilFunc(oe,Je,mn),Y=oe,at=Je,_t=mn)},setOp:function(oe,Je,mn){(bt!==oe||Ht!==Je||ge!==mn)&&(s.stencilOp(oe,Je,mn),bt=oe,Ht=Je,ge=mn)},setLocked:function(oe){O=oe},setClear:function(oe){Te!==oe&&(s.clearStencil(oe),Te=oe)},reset:function(){O=!1,xt=null,Y=null,at=null,_t=null,bt=null,Ht=null,ge=null,Te=null}}}const o=new e,r=new n,a=new i,l=new WeakMap,c=new WeakMap;let d={},h={},u=new WeakMap,f=[],g=null,v=!1,m=null,p=null,y=null,b=null,x=null,E=null,M=null,T=new Wt(0,0,0),C=0,S=!1,_=null,R=null,L=null,k=null,z=null;const F=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,X=0;const G=s.getParameter(s.VERSION);G.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(G)[1]),H=X>=1):G.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),H=X>=2);let st=null,Z={};const $=s.getParameter(s.SCISSOR_BOX),it=s.getParameter(s.VIEWPORT),Mt=new le().fromArray($),W=new le().fromArray(it);function ot(O,xt,Y,at){const _t=new Uint8Array(4),bt=s.createTexture();s.bindTexture(O,bt),s.texParameteri(O,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(O,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ht=0;Ht<Y;Ht++)O===s.TEXTURE_3D||O===s.TEXTURE_2D_ARRAY?s.texImage3D(xt,0,s.RGBA,1,1,at,0,s.RGBA,s.UNSIGNED_BYTE,_t):s.texImage2D(xt+Ht,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,_t);return bt}const dt={};dt[s.TEXTURE_2D]=ot(s.TEXTURE_2D,s.TEXTURE_2D,1),dt[s.TEXTURE_CUBE_MAP]=ot(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),dt[s.TEXTURE_2D_ARRAY]=ot(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),dt[s.TEXTURE_3D]=ot(s.TEXTURE_3D,s.TEXTURE_3D,1,1),o.setClear(0,0,0,1),r.setClear(1),a.setClear(0),lt(s.DEPTH_TEST),r.setFunc(Bi),nt(!1),rt(Il),lt(s.CULL_FACE),D(Un);function lt(O){d[O]!==!0&&(s.enable(O),d[O]=!0)}function wt(O){d[O]!==!1&&(s.disable(O),d[O]=!1)}function kt(O,xt){return h[O]!==xt?(s.bindFramebuffer(O,xt),h[O]=xt,O===s.DRAW_FRAMEBUFFER&&(h[s.FRAMEBUFFER]=xt),O===s.FRAMEBUFFER&&(h[s.DRAW_FRAMEBUFFER]=xt),!0):!1}function Lt(O,xt){let Y=f,at=!1;if(O){Y=u.get(xt),Y===void 0&&(Y=[],u.set(xt,Y));const _t=O.textures;if(Y.length!==_t.length||Y[0]!==s.COLOR_ATTACHMENT0){for(let bt=0,Ht=_t.length;bt<Ht;bt++)Y[bt]=s.COLOR_ATTACHMENT0+bt;Y.length=_t.length,at=!0}}else Y[0]!==s.BACK&&(Y[0]=s.BACK,at=!0);at&&s.drawBuffers(Y)}function Vt(O){return g!==O?(s.useProgram(O),g=O,!0):!1}const qt={[ni]:s.FUNC_ADD,[$h]:s.FUNC_SUBTRACT,[qh]:s.FUNC_REVERSE_SUBTRACT};qt[jh]=s.MIN,qt[Kh]=s.MAX;const Ft={[Yh]:s.ZERO,[Zh]:s.ONE,[Jh]:s.SRC_COLOR,[ea]:s.SRC_ALPHA,[su]:s.SRC_ALPHA_SATURATE,[nu]:s.DST_COLOR,[tu]:s.DST_ALPHA,[Qh]:s.ONE_MINUS_SRC_COLOR,[na]:s.ONE_MINUS_SRC_ALPHA,[iu]:s.ONE_MINUS_DST_COLOR,[eu]:s.ONE_MINUS_DST_ALPHA,[ou]:s.CONSTANT_COLOR,[ru]:s.ONE_MINUS_CONSTANT_COLOR,[au]:s.CONSTANT_ALPHA,[lu]:s.ONE_MINUS_CONSTANT_ALPHA};function D(O,xt,Y,at,_t,bt,Ht,ge,Te,oe){if(O===Un){v===!0&&(wt(s.BLEND),v=!1);return}if(v===!1&&(lt(s.BLEND),v=!0),O!==Xh){if(O!==m||oe!==S){if((p!==ni||x!==ni)&&(s.blendEquation(s.FUNC_ADD),p=ni,x=ni),oe)switch(O){case Oi:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ll:s.blendFunc(s.ONE,s.ONE);break;case kl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Dl:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case Oi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ll:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case kl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Dl:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}y=null,b=null,E=null,M=null,T.set(0,0,0),C=0,m=O,S=oe}return}_t=_t||xt,bt=bt||Y,Ht=Ht||at,(xt!==p||_t!==x)&&(s.blendEquationSeparate(qt[xt],qt[_t]),p=xt,x=_t),(Y!==y||at!==b||bt!==E||Ht!==M)&&(s.blendFuncSeparate(Ft[Y],Ft[at],Ft[bt],Ft[Ht]),y=Y,b=at,E=bt,M=Ht),(ge.equals(T)===!1||Te!==C)&&(s.blendColor(ge.r,ge.g,ge.b,Te),T.copy(ge),C=Te),m=O,S=!1}function Yt(O,xt){O.side===on?wt(s.CULL_FACE):lt(s.CULL_FACE);let Y=O.side===Ue;xt&&(Y=!Y),nt(Y),O.blending===Oi&&O.transparent===!1?D(Un):D(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),r.setFunc(O.depthFunc),r.setTest(O.depthTest),r.setMask(O.depthWrite),o.setMask(O.colorWrite);const at=O.stencilWrite;a.setTest(at),at&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),mt(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?lt(s.SAMPLE_ALPHA_TO_COVERAGE):wt(s.SAMPLE_ALPHA_TO_COVERAGE)}function nt(O){_!==O&&(O?s.frontFace(s.CW):s.frontFace(s.CCW),_=O)}function rt(O){O!==Gh?(lt(s.CULL_FACE),O!==R&&(O===Il?s.cullFace(s.BACK):O===Wh?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):wt(s.CULL_FACE),R=O}function Q(O){O!==L&&(H&&s.lineWidth(O),L=O)}function mt(O,xt,Y){O?(lt(s.POLYGON_OFFSET_FILL),(k!==xt||z!==Y)&&(s.polygonOffset(xt,Y),k=xt,z=Y)):wt(s.POLYGON_OFFSET_FILL)}function tt(O){O?lt(s.SCISSOR_TEST):wt(s.SCISSOR_TEST)}function I(O){O===void 0&&(O=s.TEXTURE0+F-1),st!==O&&(s.activeTexture(O),st=O)}function A(O,xt,Y){Y===void 0&&(st===null?Y=s.TEXTURE0+F-1:Y=st);let at=Z[Y];at===void 0&&(at={type:void 0,texture:void 0},Z[Y]=at),(at.type!==O||at.texture!==xt)&&(st!==Y&&(s.activeTexture(Y),st=Y),s.bindTexture(O,xt||dt[O]),at.type=O,at.texture=xt)}function B(){const O=Z[st];O!==void 0&&O.type!==void 0&&(s.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function K(){try{s.compressedTexImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function et(){try{s.compressedTexImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function J(){try{s.texSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function It(){try{s.texSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function pt(){try{s.compressedTexSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Et(){try{s.compressedTexSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Kt(){try{s.texStorage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ut(){try{s.texStorage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Ct(){try{s.texImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function zt(){try{s.texImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Ot(O){Mt.equals(O)===!1&&(s.scissor(O.x,O.y,O.z,O.w),Mt.copy(O))}function Tt(O){W.equals(O)===!1&&(s.viewport(O.x,O.y,O.z,O.w),W.copy(O))}function Zt(O,xt){let Y=c.get(xt);Y===void 0&&(Y=new WeakMap,c.set(xt,Y));let at=Y.get(O);at===void 0&&(at=s.getUniformBlockIndex(xt,O.name),Y.set(O,at))}function Xt(O,xt){const at=c.get(xt).get(O);l.get(xt)!==at&&(s.uniformBlockBinding(xt,at,O.__bindingPointIndex),l.set(xt,at))}function he(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),r.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),d={},st=null,Z={},h={},u=new WeakMap,f=[],g=null,v=!1,m=null,p=null,y=null,b=null,x=null,E=null,M=null,T=new Wt(0,0,0),C=0,S=!1,_=null,R=null,L=null,k=null,z=null,Mt.set(0,0,s.canvas.width,s.canvas.height),W.set(0,0,s.canvas.width,s.canvas.height),o.reset(),r.reset(),a.reset()}return{buffers:{color:o,depth:r,stencil:a},enable:lt,disable:wt,bindFramebuffer:kt,drawBuffers:Lt,useProgram:Vt,setBlending:D,setMaterial:Yt,setFlipSided:nt,setCullFace:rt,setLineWidth:Q,setPolygonOffset:mt,setScissorTest:tt,activeTexture:I,bindTexture:A,unbindTexture:B,compressedTexImage2D:K,compressedTexImage3D:et,texImage2D:Ct,texImage3D:zt,updateUBOMapping:Zt,uniformBlockBinding:Xt,texStorage2D:Kt,texStorage3D:ut,texSubImage2D:J,texSubImage3D:It,compressedTexSubImage2D:pt,compressedTexSubImage3D:Et,scissor:Ot,viewport:Tt,reset:he}}function Cv(s,t,e,n,i,o,r){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ft,d=new WeakMap;let h;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,A){return f?new OffscreenCanvas(I,A):zo("canvas")}function v(I,A,B){let K=1;const et=tt(I);if((et.width>B||et.height>B)&&(K=B/Math.max(et.width,et.height)),K<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){const J=Math.floor(K*et.width),It=Math.floor(K*et.height);h===void 0&&(h=g(J,It));const pt=A?g(J,It):h;return pt.width=J,pt.height=It,pt.getContext("2d").drawImage(I,0,0,J,It),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+J+"x"+It+")."),pt}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),I;return I}function m(I){return I.generateMipmaps}function p(I){s.generateMipmap(I)}function y(I){return I.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?s.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function b(I,A,B,K,et=!1){if(I!==null){if(s[I]!==void 0)return s[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let J=A;if(A===s.RED&&(B===s.FLOAT&&(J=s.R32F),B===s.HALF_FLOAT&&(J=s.R16F),B===s.UNSIGNED_BYTE&&(J=s.R8)),A===s.RED_INTEGER&&(B===s.UNSIGNED_BYTE&&(J=s.R8UI),B===s.UNSIGNED_SHORT&&(J=s.R16UI),B===s.UNSIGNED_INT&&(J=s.R32UI),B===s.BYTE&&(J=s.R8I),B===s.SHORT&&(J=s.R16I),B===s.INT&&(J=s.R32I)),A===s.RG&&(B===s.FLOAT&&(J=s.RG32F),B===s.HALF_FLOAT&&(J=s.RG16F),B===s.UNSIGNED_BYTE&&(J=s.RG8)),A===s.RG_INTEGER&&(B===s.UNSIGNED_BYTE&&(J=s.RG8UI),B===s.UNSIGNED_SHORT&&(J=s.RG16UI),B===s.UNSIGNED_INT&&(J=s.RG32UI),B===s.BYTE&&(J=s.RG8I),B===s.SHORT&&(J=s.RG16I),B===s.INT&&(J=s.RG32I)),A===s.RGB_INTEGER&&(B===s.UNSIGNED_BYTE&&(J=s.RGB8UI),B===s.UNSIGNED_SHORT&&(J=s.RGB16UI),B===s.UNSIGNED_INT&&(J=s.RGB32UI),B===s.BYTE&&(J=s.RGB8I),B===s.SHORT&&(J=s.RGB16I),B===s.INT&&(J=s.RGB32I)),A===s.RGBA_INTEGER&&(B===s.UNSIGNED_BYTE&&(J=s.RGBA8UI),B===s.UNSIGNED_SHORT&&(J=s.RGBA16UI),B===s.UNSIGNED_INT&&(J=s.RGBA32UI),B===s.BYTE&&(J=s.RGBA8I),B===s.SHORT&&(J=s.RGBA16I),B===s.INT&&(J=s.RGBA32I)),A===s.RGB&&B===s.UNSIGNED_INT_5_9_9_9_REV&&(J=s.RGB9_E5),A===s.RGBA){const It=et?ko:ee.getTransfer(K);B===s.FLOAT&&(J=s.RGBA32F),B===s.HALF_FLOAT&&(J=s.RGBA16F),B===s.UNSIGNED_BYTE&&(J=It===re?s.SRGB8_ALPHA8:s.RGBA8),B===s.UNSIGNED_SHORT_4_4_4_4&&(J=s.RGBA4),B===s.UNSIGNED_SHORT_5_5_5_1&&(J=s.RGB5_A1)}return(J===s.R16F||J===s.R32F||J===s.RG16F||J===s.RG32F||J===s.RGBA16F||J===s.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function x(I,A){let B;return I?A===null||A===li||A===_s?B=s.DEPTH24_STENCIL8:A===fn?B=s.DEPTH32F_STENCIL8:A===ys&&(B=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===li||A===_s?B=s.DEPTH_COMPONENT24:A===fn?B=s.DEPTH_COMPONENT32F:A===ys&&(B=s.DEPTH_COMPONENT16),B}function E(I,A){return m(I)===!0||I.isFramebufferTexture&&I.minFilter!==qe&&I.minFilter!==un?Math.log2(Math.max(A.width,A.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?A.mipmaps.length:1}function M(I){const A=I.target;A.removeEventListener("dispose",M),C(A),A.isVideoTexture&&d.delete(A)}function T(I){const A=I.target;A.removeEventListener("dispose",T),_(A)}function C(I){const A=n.get(I);if(A.__webglInit===void 0)return;const B=I.source,K=u.get(B);if(K){const et=K[A.__cacheKey];et.usedTimes--,et.usedTimes===0&&S(I),Object.keys(K).length===0&&u.delete(B)}n.remove(I)}function S(I){const A=n.get(I);s.deleteTexture(A.__webglTexture);const B=I.source,K=u.get(B);delete K[A.__cacheKey],r.memory.textures--}function _(I){const A=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(A.__webglFramebuffer[K]))for(let et=0;et<A.__webglFramebuffer[K].length;et++)s.deleteFramebuffer(A.__webglFramebuffer[K][et]);else s.deleteFramebuffer(A.__webglFramebuffer[K]);A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer[K])}else{if(Array.isArray(A.__webglFramebuffer))for(let K=0;K<A.__webglFramebuffer.length;K++)s.deleteFramebuffer(A.__webglFramebuffer[K]);else s.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&s.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let K=0;K<A.__webglColorRenderbuffer.length;K++)A.__webglColorRenderbuffer[K]&&s.deleteRenderbuffer(A.__webglColorRenderbuffer[K]);A.__webglDepthRenderbuffer&&s.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const B=I.textures;for(let K=0,et=B.length;K<et;K++){const J=n.get(B[K]);J.__webglTexture&&(s.deleteTexture(J.__webglTexture),r.memory.textures--),n.remove(B[K])}n.remove(I)}let R=0;function L(){R=0}function k(){const I=R;return I>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+i.maxTextures),R+=1,I}function z(I){const A=[];return A.push(I.wrapS),A.push(I.wrapT),A.push(I.wrapR||0),A.push(I.magFilter),A.push(I.minFilter),A.push(I.anisotropy),A.push(I.internalFormat),A.push(I.format),A.push(I.type),A.push(I.generateMipmaps),A.push(I.premultiplyAlpha),A.push(I.flipY),A.push(I.unpackAlignment),A.push(I.colorSpace),A.join()}function F(I,A){const B=n.get(I);if(I.isVideoTexture&&Q(I),I.isRenderTargetTexture===!1&&I.version>0&&B.__version!==I.version){const K=I.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{W(B,I,A);return}}e.bindTexture(s.TEXTURE_2D,B.__webglTexture,s.TEXTURE0+A)}function H(I,A){const B=n.get(I);if(I.version>0&&B.__version!==I.version){W(B,I,A);return}e.bindTexture(s.TEXTURE_2D_ARRAY,B.__webglTexture,s.TEXTURE0+A)}function X(I,A){const B=n.get(I);if(I.version>0&&B.__version!==I.version){W(B,I,A);return}e.bindTexture(s.TEXTURE_3D,B.__webglTexture,s.TEXTURE0+A)}function G(I,A){const B=n.get(I);if(I.version>0&&B.__version!==I.version){ot(B,I,A);return}e.bindTexture(s.TEXTURE_CUBE_MAP,B.__webglTexture,s.TEXTURE0+A)}const st={[ua]:s.REPEAT,[si]:s.CLAMP_TO_EDGE,[fa]:s.MIRRORED_REPEAT},Z={[qe]:s.NEAREST,[vu]:s.NEAREST_MIPMAP_NEAREST,[Ls]:s.NEAREST_MIPMAP_LINEAR,[un]:s.LINEAR,[nr]:s.LINEAR_MIPMAP_NEAREST,[oi]:s.LINEAR_MIPMAP_LINEAR},$={[_u]:s.NEVER,[Au]:s.ALWAYS,[Su]:s.LESS,[qd]:s.LEQUAL,[Mu]:s.EQUAL,[Tu]:s.GEQUAL,[wu]:s.GREATER,[Eu]:s.NOTEQUAL};function it(I,A){if(A.type===fn&&t.has("OES_texture_float_linear")===!1&&(A.magFilter===un||A.magFilter===nr||A.magFilter===Ls||A.magFilter===oi||A.minFilter===un||A.minFilter===nr||A.minFilter===Ls||A.minFilter===oi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(I,s.TEXTURE_WRAP_S,st[A.wrapS]),s.texParameteri(I,s.TEXTURE_WRAP_T,st[A.wrapT]),(I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY)&&s.texParameteri(I,s.TEXTURE_WRAP_R,st[A.wrapR]),s.texParameteri(I,s.TEXTURE_MAG_FILTER,Z[A.magFilter]),s.texParameteri(I,s.TEXTURE_MIN_FILTER,Z[A.minFilter]),A.compareFunction&&(s.texParameteri(I,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(I,s.TEXTURE_COMPARE_FUNC,$[A.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===qe||A.minFilter!==Ls&&A.minFilter!==oi||A.type===fn&&t.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){const B=t.get("EXT_texture_filter_anisotropic");s.texParameterf(I,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,i.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function Mt(I,A){let B=!1;I.__webglInit===void 0&&(I.__webglInit=!0,A.addEventListener("dispose",M));const K=A.source;let et=u.get(K);et===void 0&&(et={},u.set(K,et));const J=z(A);if(J!==I.__cacheKey){et[J]===void 0&&(et[J]={texture:s.createTexture(),usedTimes:0},r.memory.textures++,B=!0),et[J].usedTimes++;const It=et[I.__cacheKey];It!==void 0&&(et[I.__cacheKey].usedTimes--,It.usedTimes===0&&S(A)),I.__cacheKey=J,I.__webglTexture=et[J].texture}return B}function W(I,A,B){let K=s.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(K=s.TEXTURE_2D_ARRAY),A.isData3DTexture&&(K=s.TEXTURE_3D);const et=Mt(I,A),J=A.source;e.bindTexture(K,I.__webglTexture,s.TEXTURE0+B);const It=n.get(J);if(J.version!==It.__version||et===!0){e.activeTexture(s.TEXTURE0+B);const pt=ee.getPrimaries(ee.workingColorSpace),Et=A.colorSpace===zn?null:ee.getPrimaries(A.colorSpace),Kt=A.colorSpace===zn||pt===Et?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Kt);let ut=v(A.image,!1,i.maxTextureSize);ut=mt(A,ut);const Ct=o.convert(A.format,A.colorSpace),zt=o.convert(A.type);let Ot=b(A.internalFormat,Ct,zt,A.colorSpace,A.isVideoTexture);it(K,A);let Tt;const Zt=A.mipmaps,Xt=A.isVideoTexture!==!0,he=It.__version===void 0||et===!0,O=J.dataReady,xt=E(A,ut);if(A.isDepthTexture)Ot=x(A.format===Ms,A.type),he&&(Xt?e.texStorage2D(s.TEXTURE_2D,1,Ot,ut.width,ut.height):e.texImage2D(s.TEXTURE_2D,0,Ot,ut.width,ut.height,0,Ct,zt,null));else if(A.isDataTexture)if(Zt.length>0){Xt&&he&&e.texStorage2D(s.TEXTURE_2D,xt,Ot,Zt[0].width,Zt[0].height);for(let Y=0,at=Zt.length;Y<at;Y++)Tt=Zt[Y],Xt?O&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,Tt.width,Tt.height,Ct,zt,Tt.data):e.texImage2D(s.TEXTURE_2D,Y,Ot,Tt.width,Tt.height,0,Ct,zt,Tt.data);A.generateMipmaps=!1}else Xt?(he&&e.texStorage2D(s.TEXTURE_2D,xt,Ot,ut.width,ut.height),O&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ut.width,ut.height,Ct,zt,ut.data)):e.texImage2D(s.TEXTURE_2D,0,Ot,ut.width,ut.height,0,Ct,zt,ut.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){Xt&&he&&e.texStorage3D(s.TEXTURE_2D_ARRAY,xt,Ot,Zt[0].width,Zt[0].height,ut.depth);for(let Y=0,at=Zt.length;Y<at;Y++)if(Tt=Zt[Y],A.format!==an)if(Ct!==null)if(Xt){if(O)if(A.layerUpdates.size>0){const _t=vc(Tt.width,Tt.height,A.format,A.type);for(const bt of A.layerUpdates){const Ht=Tt.data.subarray(bt*_t/Tt.data.BYTES_PER_ELEMENT,(bt+1)*_t/Tt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,bt,Tt.width,Tt.height,1,Ct,Ht)}A.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,0,Tt.width,Tt.height,ut.depth,Ct,Tt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,Y,Ot,Tt.width,Tt.height,ut.depth,0,Tt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xt?O&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,0,Tt.width,Tt.height,ut.depth,Ct,zt,Tt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,Y,Ot,Tt.width,Tt.height,ut.depth,0,Ct,zt,Tt.data)}else{Xt&&he&&e.texStorage2D(s.TEXTURE_2D,xt,Ot,Zt[0].width,Zt[0].height);for(let Y=0,at=Zt.length;Y<at;Y++)Tt=Zt[Y],A.format!==an?Ct!==null?Xt?O&&e.compressedTexSubImage2D(s.TEXTURE_2D,Y,0,0,Tt.width,Tt.height,Ct,Tt.data):e.compressedTexImage2D(s.TEXTURE_2D,Y,Ot,Tt.width,Tt.height,0,Tt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xt?O&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,Tt.width,Tt.height,Ct,zt,Tt.data):e.texImage2D(s.TEXTURE_2D,Y,Ot,Tt.width,Tt.height,0,Ct,zt,Tt.data)}else if(A.isDataArrayTexture)if(Xt){if(he&&e.texStorage3D(s.TEXTURE_2D_ARRAY,xt,Ot,ut.width,ut.height,ut.depth),O)if(A.layerUpdates.size>0){const Y=vc(ut.width,ut.height,A.format,A.type);for(const at of A.layerUpdates){const _t=ut.data.subarray(at*Y/ut.data.BYTES_PER_ELEMENT,(at+1)*Y/ut.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,at,ut.width,ut.height,1,Ct,zt,_t)}A.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ut.width,ut.height,ut.depth,Ct,zt,ut.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Ot,ut.width,ut.height,ut.depth,0,Ct,zt,ut.data);else if(A.isData3DTexture)Xt?(he&&e.texStorage3D(s.TEXTURE_3D,xt,Ot,ut.width,ut.height,ut.depth),O&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ut.width,ut.height,ut.depth,Ct,zt,ut.data)):e.texImage3D(s.TEXTURE_3D,0,Ot,ut.width,ut.height,ut.depth,0,Ct,zt,ut.data);else if(A.isFramebufferTexture){if(he)if(Xt)e.texStorage2D(s.TEXTURE_2D,xt,Ot,ut.width,ut.height);else{let Y=ut.width,at=ut.height;for(let _t=0;_t<xt;_t++)e.texImage2D(s.TEXTURE_2D,_t,Ot,Y,at,0,Ct,zt,null),Y>>=1,at>>=1}}else if(Zt.length>0){if(Xt&&he){const Y=tt(Zt[0]);e.texStorage2D(s.TEXTURE_2D,xt,Ot,Y.width,Y.height)}for(let Y=0,at=Zt.length;Y<at;Y++)Tt=Zt[Y],Xt?O&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,Ct,zt,Tt):e.texImage2D(s.TEXTURE_2D,Y,Ot,Ct,zt,Tt);A.generateMipmaps=!1}else if(Xt){if(he){const Y=tt(ut);e.texStorage2D(s.TEXTURE_2D,xt,Ot,Y.width,Y.height)}O&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,Ct,zt,ut)}else e.texImage2D(s.TEXTURE_2D,0,Ot,Ct,zt,ut);m(A)&&p(K),It.__version=J.version,A.onUpdate&&A.onUpdate(A)}I.__version=A.version}function ot(I,A,B){if(A.image.length!==6)return;const K=Mt(I,A),et=A.source;e.bindTexture(s.TEXTURE_CUBE_MAP,I.__webglTexture,s.TEXTURE0+B);const J=n.get(et);if(et.version!==J.__version||K===!0){e.activeTexture(s.TEXTURE0+B);const It=ee.getPrimaries(ee.workingColorSpace),pt=A.colorSpace===zn?null:ee.getPrimaries(A.colorSpace),Et=A.colorSpace===zn||It===pt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Et);const Kt=A.isCompressedTexture||A.image[0].isCompressedTexture,ut=A.image[0]&&A.image[0].isDataTexture,Ct=[];for(let at=0;at<6;at++)!Kt&&!ut?Ct[at]=v(A.image[at],!0,i.maxCubemapSize):Ct[at]=ut?A.image[at].image:A.image[at],Ct[at]=mt(A,Ct[at]);const zt=Ct[0],Ot=o.convert(A.format,A.colorSpace),Tt=o.convert(A.type),Zt=b(A.internalFormat,Ot,Tt,A.colorSpace),Xt=A.isVideoTexture!==!0,he=J.__version===void 0||K===!0,O=et.dataReady;let xt=E(A,zt);it(s.TEXTURE_CUBE_MAP,A);let Y;if(Kt){Xt&&he&&e.texStorage2D(s.TEXTURE_CUBE_MAP,xt,Zt,zt.width,zt.height);for(let at=0;at<6;at++){Y=Ct[at].mipmaps;for(let _t=0;_t<Y.length;_t++){const bt=Y[_t];A.format!==an?Ot!==null?Xt?O&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,_t,0,0,bt.width,bt.height,Ot,bt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,_t,Zt,bt.width,bt.height,0,bt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xt?O&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,_t,0,0,bt.width,bt.height,Ot,Tt,bt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,_t,Zt,bt.width,bt.height,0,Ot,Tt,bt.data)}}}else{if(Y=A.mipmaps,Xt&&he){Y.length>0&&xt++;const at=tt(Ct[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,xt,Zt,at.width,at.height)}for(let at=0;at<6;at++)if(ut){Xt?O&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,0,0,Ct[at].width,Ct[at].height,Ot,Tt,Ct[at].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,Zt,Ct[at].width,Ct[at].height,0,Ot,Tt,Ct[at].data);for(let _t=0;_t<Y.length;_t++){const Ht=Y[_t].image[at].image;Xt?O&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,_t+1,0,0,Ht.width,Ht.height,Ot,Tt,Ht.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,_t+1,Zt,Ht.width,Ht.height,0,Ot,Tt,Ht.data)}}else{Xt?O&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,0,0,Ot,Tt,Ct[at]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,Zt,Ot,Tt,Ct[at]);for(let _t=0;_t<Y.length;_t++){const bt=Y[_t];Xt?O&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,_t+1,0,0,Ot,Tt,bt.image[at]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,_t+1,Zt,Ot,Tt,bt.image[at])}}}m(A)&&p(s.TEXTURE_CUBE_MAP),J.__version=et.version,A.onUpdate&&A.onUpdate(A)}I.__version=A.version}function dt(I,A,B,K,et,J){const It=o.convert(B.format,B.colorSpace),pt=o.convert(B.type),Et=b(B.internalFormat,It,pt,B.colorSpace),Kt=n.get(A),ut=n.get(B);if(ut.__renderTarget=A,!Kt.__hasExternalTextures){const Ct=Math.max(1,A.width>>J),zt=Math.max(1,A.height>>J);et===s.TEXTURE_3D||et===s.TEXTURE_2D_ARRAY?e.texImage3D(et,J,Et,Ct,zt,A.depth,0,It,pt,null):e.texImage2D(et,J,Et,Ct,zt,0,It,pt,null)}e.bindFramebuffer(s.FRAMEBUFFER,I),rt(A)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,K,et,ut.__webglTexture,0,nt(A)):(et===s.TEXTURE_2D||et>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,K,et,ut.__webglTexture,J),e.bindFramebuffer(s.FRAMEBUFFER,null)}function lt(I,A,B){if(s.bindRenderbuffer(s.RENDERBUFFER,I),A.depthBuffer){const K=A.depthTexture,et=K&&K.isDepthTexture?K.type:null,J=x(A.stencilBuffer,et),It=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,pt=nt(A);rt(A)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,pt,J,A.width,A.height):B?s.renderbufferStorageMultisample(s.RENDERBUFFER,pt,J,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,J,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,It,s.RENDERBUFFER,I)}else{const K=A.textures;for(let et=0;et<K.length;et++){const J=K[et],It=o.convert(J.format,J.colorSpace),pt=o.convert(J.type),Et=b(J.internalFormat,It,pt,J.colorSpace),Kt=nt(A);B&&rt(A)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Kt,Et,A.width,A.height):rt(A)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Kt,Et,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,Et,A.width,A.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function wt(I,A){if(A&&A.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,I),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const K=n.get(A.depthTexture);K.__renderTarget=A,(!K.__webglTexture||A.depthTexture.image.width!==A.width||A.depthTexture.image.height!==A.height)&&(A.depthTexture.image.width=A.width,A.depthTexture.image.height=A.height,A.depthTexture.needsUpdate=!0),F(A.depthTexture,0);const et=K.__webglTexture,J=nt(A);if(A.depthTexture.format===Ss)rt(A)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,et,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,et,0);else if(A.depthTexture.format===Ms)rt(A)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,et,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,et,0);else throw new Error("Unknown depthTexture format")}function kt(I){const A=n.get(I),B=I.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==I.depthTexture){const K=I.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),K){const et=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,K.removeEventListener("dispose",et)};K.addEventListener("dispose",et),A.__depthDisposeCallback=et}A.__boundDepthTexture=K}if(I.depthTexture&&!A.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");wt(A.__webglFramebuffer,I)}else if(B){A.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer[K]),A.__webglDepthbuffer[K]===void 0)A.__webglDepthbuffer[K]=s.createRenderbuffer(),lt(A.__webglDepthbuffer[K],I,!1);else{const et=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,J=A.__webglDepthbuffer[K];s.bindRenderbuffer(s.RENDERBUFFER,J),s.framebufferRenderbuffer(s.FRAMEBUFFER,et,s.RENDERBUFFER,J)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=s.createRenderbuffer(),lt(A.__webglDepthbuffer,I,!1);else{const K=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,et=A.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,et),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,et)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Lt(I,A,B){const K=n.get(I);A!==void 0&&dt(K.__webglFramebuffer,I,I.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),B!==void 0&&kt(I)}function Vt(I){const A=I.texture,B=n.get(I),K=n.get(A);I.addEventListener("dispose",T);const et=I.textures,J=I.isWebGLCubeRenderTarget===!0,It=et.length>1;if(It||(K.__webglTexture===void 0&&(K.__webglTexture=s.createTexture()),K.__version=A.version,r.memory.textures++),J){B.__webglFramebuffer=[];for(let pt=0;pt<6;pt++)if(A.mipmaps&&A.mipmaps.length>0){B.__webglFramebuffer[pt]=[];for(let Et=0;Et<A.mipmaps.length;Et++)B.__webglFramebuffer[pt][Et]=s.createFramebuffer()}else B.__webglFramebuffer[pt]=s.createFramebuffer()}else{if(A.mipmaps&&A.mipmaps.length>0){B.__webglFramebuffer=[];for(let pt=0;pt<A.mipmaps.length;pt++)B.__webglFramebuffer[pt]=s.createFramebuffer()}else B.__webglFramebuffer=s.createFramebuffer();if(It)for(let pt=0,Et=et.length;pt<Et;pt++){const Kt=n.get(et[pt]);Kt.__webglTexture===void 0&&(Kt.__webglTexture=s.createTexture(),r.memory.textures++)}if(I.samples>0&&rt(I)===!1){B.__webglMultisampledFramebuffer=s.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let pt=0;pt<et.length;pt++){const Et=et[pt];B.__webglColorRenderbuffer[pt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,B.__webglColorRenderbuffer[pt]);const Kt=o.convert(Et.format,Et.colorSpace),ut=o.convert(Et.type),Ct=b(Et.internalFormat,Kt,ut,Et.colorSpace,I.isXRRenderTarget===!0),zt=nt(I);s.renderbufferStorageMultisample(s.RENDERBUFFER,zt,Ct,I.width,I.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+pt,s.RENDERBUFFER,B.__webglColorRenderbuffer[pt])}s.bindRenderbuffer(s.RENDERBUFFER,null),I.depthBuffer&&(B.__webglDepthRenderbuffer=s.createRenderbuffer(),lt(B.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(J){e.bindTexture(s.TEXTURE_CUBE_MAP,K.__webglTexture),it(s.TEXTURE_CUBE_MAP,A);for(let pt=0;pt<6;pt++)if(A.mipmaps&&A.mipmaps.length>0)for(let Et=0;Et<A.mipmaps.length;Et++)dt(B.__webglFramebuffer[pt][Et],I,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Et);else dt(B.__webglFramebuffer[pt],I,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0);m(A)&&p(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(It){for(let pt=0,Et=et.length;pt<Et;pt++){const Kt=et[pt],ut=n.get(Kt);e.bindTexture(s.TEXTURE_2D,ut.__webglTexture),it(s.TEXTURE_2D,Kt),dt(B.__webglFramebuffer,I,Kt,s.COLOR_ATTACHMENT0+pt,s.TEXTURE_2D,0),m(Kt)&&p(s.TEXTURE_2D)}e.unbindTexture()}else{let pt=s.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(pt=I.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(pt,K.__webglTexture),it(pt,A),A.mipmaps&&A.mipmaps.length>0)for(let Et=0;Et<A.mipmaps.length;Et++)dt(B.__webglFramebuffer[Et],I,A,s.COLOR_ATTACHMENT0,pt,Et);else dt(B.__webglFramebuffer,I,A,s.COLOR_ATTACHMENT0,pt,0);m(A)&&p(pt),e.unbindTexture()}I.depthBuffer&&kt(I)}function qt(I){const A=I.textures;for(let B=0,K=A.length;B<K;B++){const et=A[B];if(m(et)){const J=y(I),It=n.get(et).__webglTexture;e.bindTexture(J,It),p(J),e.unbindTexture()}}}const Ft=[],D=[];function Yt(I){if(I.samples>0){if(rt(I)===!1){const A=I.textures,B=I.width,K=I.height;let et=s.COLOR_BUFFER_BIT;const J=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,It=n.get(I),pt=A.length>1;if(pt)for(let Et=0;Et<A.length;Et++)e.bindFramebuffer(s.FRAMEBUFFER,It.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Et,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,It.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Et,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,It.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,It.__webglFramebuffer);for(let Et=0;Et<A.length;Et++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(et|=s.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(et|=s.STENCIL_BUFFER_BIT)),pt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,It.__webglColorRenderbuffer[Et]);const Kt=n.get(A[Et]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Kt,0)}s.blitFramebuffer(0,0,B,K,0,0,B,K,et,s.NEAREST),l===!0&&(Ft.length=0,D.length=0,Ft.push(s.COLOR_ATTACHMENT0+Et),I.depthBuffer&&I.resolveDepthBuffer===!1&&(Ft.push(J),D.push(J),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,D)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ft))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),pt)for(let Et=0;Et<A.length;Et++){e.bindFramebuffer(s.FRAMEBUFFER,It.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Et,s.RENDERBUFFER,It.__webglColorRenderbuffer[Et]);const Kt=n.get(A[Et]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,It.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Et,s.TEXTURE_2D,Kt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,It.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&l){const A=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[A])}}}function nt(I){return Math.min(i.maxSamples,I.samples)}function rt(I){const A=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Q(I){const A=r.render.frame;d.get(I)!==A&&(d.set(I,A),I.update())}function mt(I,A){const B=I.colorSpace,K=I.format,et=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||B!==Hi&&B!==zn&&(ee.getTransfer(B)===re?(K!==an||et!==Tn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),A}function tt(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=k,this.resetTextureUnits=L,this.setTexture2D=F,this.setTexture2DArray=H,this.setTexture3D=X,this.setTextureCube=G,this.rebindTextures=Lt,this.setupRenderTarget=Vt,this.updateRenderTargetMipmap=qt,this.updateMultisampleRenderTarget=Yt,this.setupDepthRenderbuffer=kt,this.setupFrameBufferTexture=dt,this.useMultisampledRTT=rt}function Rv(s,t){function e(n,i=zn){let o;const r=ee.getTransfer(i);if(n===Tn)return s.UNSIGNED_BYTE;if(n===Qa)return s.UNSIGNED_SHORT_4_4_4_4;if(n===tl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Bd)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Od)return s.BYTE;if(n===Ud)return s.SHORT;if(n===ys)return s.UNSIGNED_SHORT;if(n===Ja)return s.INT;if(n===li)return s.UNSIGNED_INT;if(n===fn)return s.FLOAT;if(n===Rs)return s.HALF_FLOAT;if(n===Fd)return s.ALPHA;if(n===Vd)return s.RGB;if(n===an)return s.RGBA;if(n===Hd)return s.LUMINANCE;if(n===Gd)return s.LUMINANCE_ALPHA;if(n===Ss)return s.DEPTH_COMPONENT;if(n===Ms)return s.DEPTH_STENCIL;if(n===el)return s.RED;if(n===nl)return s.RED_INTEGER;if(n===Wd)return s.RG;if(n===il)return s.RG_INTEGER;if(n===sl)return s.RGBA_INTEGER;if(n===Mo||n===wo||n===Eo||n===To)if(r===re)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(n===Mo)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===wo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Eo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===To)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(n===Mo)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===wo)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Eo)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===To)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===pa||n===ma||n===ga||n===va)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(n===pa)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ma)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ga)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===va)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===xa||n===ba||n===ya)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(n===xa||n===ba)return r===re?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(n===ya)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===_a||n===Sa||n===Ma||n===wa||n===Ea||n===Ta||n===Aa||n===Ca||n===Ra||n===Pa||n===Ia||n===La||n===ka||n===Da)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(n===_a)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Sa)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ma)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===wa)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ea)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ta)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Aa)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ca)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ra)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Pa)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ia)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===La)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ka)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Da)return r===re?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ao||n===Na||n===za)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(n===Ao)return r===re?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Na)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===za)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Xd||n===Oa||n===Ua||n===Ba)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(n===Ao)return o.COMPRESSED_RED_RGTC1_EXT;if(n===Oa)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ua)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ba)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===_s?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const Pv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Iv=`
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

}`;class Lv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new Pe,o=t.properties.get(i);o.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Wn({vertexShader:Pv,fragmentShader:Iv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ct(new cn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class kv extends ui{constructor(t,e){super();const n=this;let i=null,o=1,r=null,a="local-floor",l=1,c=null,d=null,h=null,u=null,f=null,g=null;const v=new Lv,m=e.getContextAttributes();let p=null,y=null;const b=[],x=[],E=new ft;let M=null;const T=new Oe;T.viewport=new le;const C=new Oe;C.viewport=new le;const S=[T,C],_=new Qf;let R=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let ot=b[W];return ot===void 0&&(ot=new Mr,b[W]=ot),ot.getTargetRaySpace()},this.getControllerGrip=function(W){let ot=b[W];return ot===void 0&&(ot=new Mr,b[W]=ot),ot.getGripSpace()},this.getHand=function(W){let ot=b[W];return ot===void 0&&(ot=new Mr,b[W]=ot),ot.getHandSpace()};function k(W){const ot=x.indexOf(W.inputSource);if(ot===-1)return;const dt=b[ot];dt!==void 0&&(dt.update(W.inputSource,W.frame,c||r),dt.dispatchEvent({type:W.type,data:W.inputSource}))}function z(){i.removeEventListener("select",k),i.removeEventListener("selectstart",k),i.removeEventListener("selectend",k),i.removeEventListener("squeeze",k),i.removeEventListener("squeezestart",k),i.removeEventListener("squeezeend",k),i.removeEventListener("end",z),i.removeEventListener("inputsourceschange",F);for(let W=0;W<b.length;W++){const ot=x[W];ot!==null&&(x[W]=null,b[W].disconnect(ot))}R=null,L=null,v.reset(),t.setRenderTarget(p),f=null,u=null,h=null,i=null,y=null,Mt.stop(),n.isPresenting=!1,t.setPixelRatio(M),t.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){o=W,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){a=W,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(W){c=W},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(W){if(i=W,i!==null){if(p=t.getRenderTarget(),i.addEventListener("select",k),i.addEventListener("selectstart",k),i.addEventListener("selectend",k),i.addEventListener("squeeze",k),i.addEventListener("squeezestart",k),i.addEventListener("squeezeend",k),i.addEventListener("end",z),i.addEventListener("inputsourceschange",F),m.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(E),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let dt=null,lt=null,wt=null;m.depth&&(wt=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,dt=m.stencil?Ms:Ss,lt=m.stencil?_s:li);const kt={colorFormat:e.RGBA8,depthFormat:wt,scaleFactor:o};h=new XRWebGLBinding(i,e),u=h.createProjectionLayer(kt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),y=new ci(u.textureWidth,u.textureHeight,{format:an,type:Tn,depthTexture:new oh(u.textureWidth,u.textureHeight,lt,void 0,void 0,void 0,void 0,void 0,void 0,dt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const dt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:o};f=new XRWebGLLayer(i,e,dt),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new ci(f.framebufferWidth,f.framebufferHeight,{format:an,type:Tn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await i.requestReferenceSpace(a),Mt.setContext(i),Mt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function F(W){for(let ot=0;ot<W.removed.length;ot++){const dt=W.removed[ot],lt=x.indexOf(dt);lt>=0&&(x[lt]=null,b[lt].disconnect(dt))}for(let ot=0;ot<W.added.length;ot++){const dt=W.added[ot];let lt=x.indexOf(dt);if(lt===-1){for(let kt=0;kt<b.length;kt++)if(kt>=x.length){x.push(dt),lt=kt;break}else if(x[kt]===null){x[kt]=dt,lt=kt;break}if(lt===-1)break}const wt=b[lt];wt&&wt.connect(dt)}}const H=new N,X=new N;function G(W,ot,dt){H.setFromMatrixPosition(ot.matrixWorld),X.setFromMatrixPosition(dt.matrixWorld);const lt=H.distanceTo(X),wt=ot.projectionMatrix.elements,kt=dt.projectionMatrix.elements,Lt=wt[14]/(wt[10]-1),Vt=wt[14]/(wt[10]+1),qt=(wt[9]+1)/wt[5],Ft=(wt[9]-1)/wt[5],D=(wt[8]-1)/wt[0],Yt=(kt[8]+1)/kt[0],nt=Lt*D,rt=Lt*Yt,Q=lt/(-D+Yt),mt=Q*-D;if(ot.matrixWorld.decompose(W.position,W.quaternion,W.scale),W.translateX(mt),W.translateZ(Q),W.matrixWorld.compose(W.position,W.quaternion,W.scale),W.matrixWorldInverse.copy(W.matrixWorld).invert(),wt[10]===-1)W.projectionMatrix.copy(ot.projectionMatrix),W.projectionMatrixInverse.copy(ot.projectionMatrixInverse);else{const tt=Lt+Q,I=Vt+Q,A=nt-mt,B=rt+(lt-mt),K=qt*Vt/I*tt,et=Ft*Vt/I*tt;W.projectionMatrix.makePerspective(A,B,K,et,tt,I),W.projectionMatrixInverse.copy(W.projectionMatrix).invert()}}function st(W,ot){ot===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(ot.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(i===null)return;let ot=W.near,dt=W.far;v.texture!==null&&(v.depthNear>0&&(ot=v.depthNear),v.depthFar>0&&(dt=v.depthFar)),_.near=C.near=T.near=ot,_.far=C.far=T.far=dt,(R!==_.near||L!==_.far)&&(i.updateRenderState({depthNear:_.near,depthFar:_.far}),R=_.near,L=_.far),T.layers.mask=W.layers.mask|2,C.layers.mask=W.layers.mask|4,_.layers.mask=T.layers.mask|C.layers.mask;const lt=W.parent,wt=_.cameras;st(_,lt);for(let kt=0;kt<wt.length;kt++)st(wt[kt],lt);wt.length===2?G(_,T,C):_.projectionMatrix.copy(T.projectionMatrix),Z(W,_,lt)};function Z(W,ot,dt){dt===null?W.matrix.copy(ot.matrixWorld):(W.matrix.copy(dt.matrixWorld),W.matrix.invert(),W.matrix.multiply(ot.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(ot.projectionMatrix),W.projectionMatrixInverse.copy(ot.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=No*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(W){l=W,u!==null&&(u.fixedFoveation=W),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=W)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(_)};let $=null;function it(W,ot){if(d=ot.getViewerPose(c||r),g=ot,d!==null){const dt=d.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let lt=!1;dt.length!==_.cameras.length&&(_.cameras.length=0,lt=!0);for(let Lt=0;Lt<dt.length;Lt++){const Vt=dt[Lt];let qt=null;if(f!==null)qt=f.getViewport(Vt);else{const D=h.getViewSubImage(u,Vt);qt=D.viewport,Lt===0&&(t.setRenderTargetTextures(y,D.colorTexture,D.depthStencilTexture),t.setRenderTarget(y))}let Ft=S[Lt];Ft===void 0&&(Ft=new Oe,Ft.layers.enable(Lt),Ft.viewport=new le,S[Lt]=Ft),Ft.matrix.fromArray(Vt.transform.matrix),Ft.matrix.decompose(Ft.position,Ft.quaternion,Ft.scale),Ft.projectionMatrix.fromArray(Vt.projectionMatrix),Ft.projectionMatrixInverse.copy(Ft.projectionMatrix).invert(),Ft.viewport.set(qt.x,qt.y,qt.width,qt.height),Lt===0&&(_.matrix.copy(Ft.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),lt===!0&&_.cameras.push(Ft)}const wt=i.enabledFeatures;if(wt&&wt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&h){const Lt=h.getDepthInformation(dt[0]);Lt&&Lt.isValid&&Lt.texture&&v.init(t,Lt,i.renderState)}}for(let dt=0;dt<b.length;dt++){const lt=x[dt],wt=b[dt];lt!==null&&wt!==void 0&&wt.update(lt,ot,c||r)}$&&$(W,ot),ot.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ot}),g=null}const Mt=new vh;Mt.setAnimationLoop(it),this.setAnimationLoop=function(W){$=W},this.dispose=function(){}}}const Qn=new dn,Dv=new ce;function Nv(s,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,th(s)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,y,b,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?o(m,p):p.isMeshToonMaterial?(o(m,p),h(m,p)):p.isMeshPhongMaterial?(o(m,p),d(m,p)):p.isMeshStandardMaterial?(o(m,p),u(m,p),p.isMeshPhysicalMaterial&&f(m,p,x)):p.isMeshMatcapMaterial?(o(m,p),g(m,p)):p.isMeshDepthMaterial?o(m,p):p.isMeshDistanceMaterial?(o(m,p),v(m,p)):p.isMeshNormalMaterial?o(m,p):p.isLineBasicMaterial?(r(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,y,b):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function o(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ue&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ue&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const y=t.get(p),b=y.envMap,x=y.envMapRotation;b&&(m.envMap.value=b,Qn.copy(x),Qn.x*=-1,Qn.y*=-1,Qn.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Qn.y*=-1,Qn.z*=-1),m.envMapRotation.value.setFromMatrix4(Dv.makeRotationFromEuler(Qn)),m.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function r(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,y,b){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=b*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function d(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ue&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){const y=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function zv(s,t,e,n){let i={},o={},r=[];const a=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,b){const x=b.program;n.uniformBlockBinding(y,x)}function c(y,b){let x=i[y.id];x===void 0&&(g(y),x=d(y),i[y.id]=x,y.addEventListener("dispose",m));const E=b.program;n.updateUBOMapping(y,E);const M=t.render.frame;o[y.id]!==M&&(u(y),o[y.id]=M)}function d(y){const b=h();y.__bindingPointIndex=b;const x=s.createBuffer(),E=y.__size,M=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,E,M),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,b,x),x}function h(){for(let y=0;y<a;y++)if(r.indexOf(y)===-1)return r.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(y){const b=i[y.id],x=y.uniforms,E=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,b);for(let M=0,T=x.length;M<T;M++){const C=Array.isArray(x[M])?x[M]:[x[M]];for(let S=0,_=C.length;S<_;S++){const R=C[S];if(f(R,M,S,E)===!0){const L=R.__offset,k=Array.isArray(R.value)?R.value:[R.value];let z=0;for(let F=0;F<k.length;F++){const H=k[F],X=v(H);typeof H=="number"||typeof H=="boolean"?(R.__data[0]=H,s.bufferSubData(s.UNIFORM_BUFFER,L+z,R.__data)):H.isMatrix3?(R.__data[0]=H.elements[0],R.__data[1]=H.elements[1],R.__data[2]=H.elements[2],R.__data[3]=0,R.__data[4]=H.elements[3],R.__data[5]=H.elements[4],R.__data[6]=H.elements[5],R.__data[7]=0,R.__data[8]=H.elements[6],R.__data[9]=H.elements[7],R.__data[10]=H.elements[8],R.__data[11]=0):(H.toArray(R.__data,z),z+=X.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,L,R.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(y,b,x,E){const M=y.value,T=b+"_"+x;if(E[T]===void 0)return typeof M=="number"||typeof M=="boolean"?E[T]=M:E[T]=M.clone(),!0;{const C=E[T];if(typeof M=="number"||typeof M=="boolean"){if(C!==M)return E[T]=M,!0}else if(C.equals(M)===!1)return C.copy(M),!0}return!1}function g(y){const b=y.uniforms;let x=0;const E=16;for(let T=0,C=b.length;T<C;T++){const S=Array.isArray(b[T])?b[T]:[b[T]];for(let _=0,R=S.length;_<R;_++){const L=S[_],k=Array.isArray(L.value)?L.value:[L.value];for(let z=0,F=k.length;z<F;z++){const H=k[z],X=v(H),G=x%E,st=G%X.boundary,Z=G+st;x+=st,Z!==0&&E-Z<X.storage&&(x+=E-Z),L.__data=new Float32Array(X.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=x,x+=X.storage}}}const M=x%E;return M>0&&(x+=E-M),y.__size=x,y.__cache={},this}function v(y){const b={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(b.boundary=4,b.storage=4):y.isVector2?(b.boundary=8,b.storage=8):y.isVector3||y.isColor?(b.boundary=16,b.storage=12):y.isVector4?(b.boundary=16,b.storage=16):y.isMatrix3?(b.boundary=48,b.storage=48):y.isMatrix4?(b.boundary=64,b.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),b}function m(y){const b=y.target;b.removeEventListener("dispose",m);const x=r.indexOf(b.__bindingPointIndex);r.splice(x,1),s.deleteBuffer(i[b.id]),delete i[b.id],delete o[b.id]}function p(){for(const y in i)s.deleteBuffer(i[y]);r=[],i={},o={}}return{bind:l,update:c,dispose:p}}class Ov{constructor(t={}){const{canvas:e=Pu(),context:n=null,depth:i=!0,stencil:o=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,p=null;const y=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Bn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const x=this;let E=!1;this._outputColorSpace=Re;let M=0,T=0,C=null,S=-1,_=null;const R=new le,L=new le;let k=null;const z=new Wt(0);let F=0,H=e.width,X=e.height,G=1,st=null,Z=null;const $=new le(0,0,H,X),it=new le(0,0,H,X);let Mt=!1;const W=new al;let ot=!1,dt=!1;const lt=new ce,wt=new ce,kt=new N,Lt=new le,Vt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let qt=!1;function Ft(){return C===null?G:1}let D=n;function Yt(P,U){return e.getContext(P,U)}try{const P={alpha:!0,depth:i,stencil:o,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Za}`),e.addEventListener("webglcontextlost",at,!1),e.addEventListener("webglcontextrestored",_t,!1),e.addEventListener("webglcontextcreationerror",bt,!1),D===null){const U="webgl2";if(D=Yt(U,P),D===null)throw Yt(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let nt,rt,Q,mt,tt,I,A,B,K,et,J,It,pt,Et,Kt,ut,Ct,zt,Ot,Tt,Zt,Xt,he,O;function xt(){nt=new qg(D),nt.init(),Xt=new Rv(D,nt),rt=new Fg(D,nt,t,Xt),Q=new Av(D,nt),rt.reverseDepthBuffer&&u&&Q.buffers.depth.setReversed(!0),mt=new Yg(D),tt=new pv,I=new Cv(D,nt,Q,tt,rt,Xt,mt),A=new Hg(x),B=new $g(x),K=new np(D),he=new Ug(D,K),et=new jg(D,K,mt,he),J=new Jg(D,et,K,mt),Ot=new Zg(D,rt,I),ut=new Vg(tt),It=new fv(x,A,B,nt,rt,he,ut),pt=new Nv(x,tt),Et=new gv,Kt=new Sv(nt),zt=new Og(x,A,B,Q,J,f,l),Ct=new Ev(x,J,rt),O=new zv(D,mt,rt,Q),Tt=new Bg(D,nt,mt),Zt=new Kg(D,nt,mt),mt.programs=It.programs,x.capabilities=rt,x.extensions=nt,x.properties=tt,x.renderLists=Et,x.shadowMap=Ct,x.state=Q,x.info=mt}xt();const Y=new kv(x,D);this.xr=Y,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){const P=nt.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){const P=nt.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(P){P!==void 0&&(G=P,this.setSize(H,X,!1))},this.getSize=function(P){return P.set(H,X)},this.setSize=function(P,U,q=!0){if(Y.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=P,X=U,e.width=Math.floor(P*G),e.height=Math.floor(U*G),q===!0&&(e.style.width=P+"px",e.style.height=U+"px"),this.setViewport(0,0,P,U)},this.getDrawingBufferSize=function(P){return P.set(H*G,X*G).floor()},this.setDrawingBufferSize=function(P,U,q){H=P,X=U,G=q,e.width=Math.floor(P*q),e.height=Math.floor(U*q),this.setViewport(0,0,P,U)},this.getCurrentViewport=function(P){return P.copy(R)},this.getViewport=function(P){return P.copy($)},this.setViewport=function(P,U,q,j){P.isVector4?$.set(P.x,P.y,P.z,P.w):$.set(P,U,q,j),Q.viewport(R.copy($).multiplyScalar(G).round())},this.getScissor=function(P){return P.copy(it)},this.setScissor=function(P,U,q,j){P.isVector4?it.set(P.x,P.y,P.z,P.w):it.set(P,U,q,j),Q.scissor(L.copy(it).multiplyScalar(G).round())},this.getScissorTest=function(){return Mt},this.setScissorTest=function(P){Q.setScissorTest(Mt=P)},this.setOpaqueSort=function(P){st=P},this.setTransparentSort=function(P){Z=P},this.getClearColor=function(P){return P.copy(zt.getClearColor())},this.setClearColor=function(){zt.setClearColor(...arguments)},this.getClearAlpha=function(){return zt.getClearAlpha()},this.setClearAlpha=function(){zt.setClearAlpha(...arguments)},this.clear=function(P=!0,U=!0,q=!0){let j=0;if(P){let V=!1;if(C!==null){const ht=C.texture.format;V=ht===sl||ht===il||ht===nl}if(V){const ht=C.texture.type,vt=ht===Tn||ht===li||ht===ys||ht===_s||ht===Qa||ht===tl,Rt=zt.getClearColor(),Pt=zt.getClearAlpha(),Bt=Rt.r,Ut=Rt.g,Dt=Rt.b;vt?(g[0]=Bt,g[1]=Ut,g[2]=Dt,g[3]=Pt,D.clearBufferuiv(D.COLOR,0,g)):(v[0]=Bt,v[1]=Ut,v[2]=Dt,v[3]=Pt,D.clearBufferiv(D.COLOR,0,v))}else j|=D.COLOR_BUFFER_BIT}U&&(j|=D.DEPTH_BUFFER_BIT),q&&(j|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(j)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",at,!1),e.removeEventListener("webglcontextrestored",_t,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),zt.dispose(),Et.dispose(),Kt.dispose(),tt.dispose(),A.dispose(),B.dispose(),J.dispose(),he.dispose(),O.dispose(),It.dispose(),Y.dispose(),Y.removeEventListener("sessionstart",wl),Y.removeEventListener("sessionend",El),$n.stop()};function at(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function _t(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;const P=mt.autoReset,U=Ct.enabled,q=Ct.autoUpdate,j=Ct.needsUpdate,V=Ct.type;xt(),mt.autoReset=P,Ct.enabled=U,Ct.autoUpdate=q,Ct.needsUpdate=j,Ct.type=V}function bt(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function Ht(P){const U=P.target;U.removeEventListener("dispose",Ht),ge(U)}function ge(P){Te(P),tt.remove(P)}function Te(P){const U=tt.get(P).programs;U!==void 0&&(U.forEach(function(q){It.releaseProgram(q)}),P.isShaderMaterial&&It.releaseShaderCache(P))}this.renderBufferDirect=function(P,U,q,j,V,ht){U===null&&(U=Vt);const vt=V.isMesh&&V.matrixWorld.determinant()<0,Rt=Nh(P,U,q,j,V);Q.setMaterial(j,vt);let Pt=q.index,Bt=1;if(j.wireframe===!0){if(Pt=et.getWireframeAttribute(q),Pt===void 0)return;Bt=2}const Ut=q.drawRange,Dt=q.attributes.position;let Qt=Ut.start*Bt,ne=(Ut.start+Ut.count)*Bt;ht!==null&&(Qt=Math.max(Qt,ht.start*Bt),ne=Math.min(ne,(ht.start+ht.count)*Bt)),Pt!==null?(Qt=Math.max(Qt,0),ne=Math.min(ne,Pt.count)):Dt!=null&&(Qt=Math.max(Qt,0),ne=Math.min(ne,Dt.count));const xe=ne-Qt;if(xe<0||xe===1/0)return;he.setup(V,j,Rt,q,Pt);let ve,te=Tt;if(Pt!==null&&(ve=K.get(Pt),te=Zt,te.setIndex(ve)),V.isMesh)j.wireframe===!0?(Q.setLineWidth(j.wireframeLinewidth*Ft()),te.setMode(D.LINES)):te.setMode(D.TRIANGLES);else if(V.isLine){let Nt=j.linewidth;Nt===void 0&&(Nt=1),Q.setLineWidth(Nt*Ft()),V.isLineSegments?te.setMode(D.LINES):V.isLineLoop?te.setMode(D.LINE_LOOP):te.setMode(D.LINE_STRIP)}else V.isPoints?te.setMode(D.POINTS):V.isSprite&&te.setMode(D.TRIANGLES);if(V.isBatchedMesh)if(V._multiDrawInstances!==null)Co("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),te.renderMultiDrawInstances(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount,V._multiDrawInstances);else if(nt.get("WEBGL_multi_draw"))te.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const Nt=V._multiDrawStarts,Ee=V._multiDrawCounts,ie=V._multiDrawCount,Qe=Pt?K.get(Pt).bytesPerElement:1,pi=tt.get(j).currentProgram.getUniforms();for(let Be=0;Be<ie;Be++)pi.setValue(D,"_gl_DrawID",Be),te.render(Nt[Be]/Qe,Ee[Be])}else if(V.isInstancedMesh)te.renderInstances(Qt,xe,V.count);else if(q.isInstancedBufferGeometry){const Nt=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Ee=Math.min(q.instanceCount,Nt);te.renderInstances(Qt,xe,Ee)}else te.render(Qt,xe)};function oe(P,U,q){P.transparent===!0&&P.side===on&&P.forceSinglePass===!1?(P.side=Ue,P.needsUpdate=!0,Is(P,U,q),P.side=Hn,P.needsUpdate=!0,Is(P,U,q),P.side=on):Is(P,U,q)}this.compile=function(P,U,q=null){q===null&&(q=P),p=Kt.get(q),p.init(U),b.push(p),q.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),P!==q&&P.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),p.setupLights();const j=new Set;return P.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const ht=V.material;if(ht)if(Array.isArray(ht))for(let vt=0;vt<ht.length;vt++){const Rt=ht[vt];oe(Rt,q,V),j.add(Rt)}else oe(ht,q,V),j.add(ht)}),p=b.pop(),j},this.compileAsync=function(P,U,q=null){const j=this.compile(P,U,q);return new Promise(V=>{function ht(){if(j.forEach(function(vt){tt.get(vt).currentProgram.isReady()&&j.delete(vt)}),j.size===0){V(P);return}setTimeout(ht,10)}nt.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let Je=null;function mn(P){Je&&Je(P)}function wl(){$n.stop()}function El(){$n.start()}const $n=new vh;$n.setAnimationLoop(mn),typeof self<"u"&&$n.setContext(self),this.setAnimationLoop=function(P){Je=P,Y.setAnimationLoop(P),P===null?$n.stop():$n.start()},Y.addEventListener("sessionstart",wl),Y.addEventListener("sessionend",El),this.render=function(P,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(U),U=Y.getCamera()),P.isScene===!0&&P.onBeforeRender(x,P,U,C),p=Kt.get(P,b.length),p.init(U),b.push(p),wt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),W.setFromProjectionMatrix(wt),dt=this.localClippingEnabled,ot=ut.init(this.clippingPlanes,dt),m=Et.get(P,y.length),m.init(),y.push(m),Y.enabled===!0&&Y.isPresenting===!0){const ht=x.xr.getDepthSensingMesh();ht!==null&&tr(ht,U,-1/0,x.sortObjects)}tr(P,U,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(st,Z),qt=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,qt&&zt.addToRenderList(m,P),this.info.render.frame++,ot===!0&&ut.beginShadows();const q=p.state.shadowsArray;Ct.render(q,P,U),ot===!0&&ut.endShadows(),this.info.autoReset===!0&&this.info.reset();const j=m.opaque,V=m.transmissive;if(p.setupLights(),U.isArrayCamera){const ht=U.cameras;if(V.length>0)for(let vt=0,Rt=ht.length;vt<Rt;vt++){const Pt=ht[vt];Al(j,V,P,Pt)}qt&&zt.render(P);for(let vt=0,Rt=ht.length;vt<Rt;vt++){const Pt=ht[vt];Tl(m,P,Pt,Pt.viewport)}}else V.length>0&&Al(j,V,P,U),qt&&zt.render(P),Tl(m,P,U);C!==null&&T===0&&(I.updateMultisampleRenderTarget(C),I.updateRenderTargetMipmap(C)),P.isScene===!0&&P.onAfterRender(x,P,U),he.resetDefaultState(),S=-1,_=null,b.pop(),b.length>0?(p=b[b.length-1],ot===!0&&ut.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?m=y[y.length-1]:m=null};function tr(P,U,q,j){if(P.visible===!1)return;if(P.layers.test(U.layers)){if(P.isGroup)q=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(U);else if(P.isLight)p.pushLight(P),P.castShadow&&p.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||W.intersectsSprite(P)){j&&Lt.setFromMatrixPosition(P.matrixWorld).applyMatrix4(wt);const vt=J.update(P),Rt=P.material;Rt.visible&&m.push(P,vt,Rt,q,Lt.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||W.intersectsObject(P))){const vt=J.update(P),Rt=P.material;if(j&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),Lt.copy(P.boundingSphere.center)):(vt.boundingSphere===null&&vt.computeBoundingSphere(),Lt.copy(vt.boundingSphere.center)),Lt.applyMatrix4(P.matrixWorld).applyMatrix4(wt)),Array.isArray(Rt)){const Pt=vt.groups;for(let Bt=0,Ut=Pt.length;Bt<Ut;Bt++){const Dt=Pt[Bt],Qt=Rt[Dt.materialIndex];Qt&&Qt.visible&&m.push(P,vt,Qt,q,Lt.z,Dt)}}else Rt.visible&&m.push(P,vt,Rt,q,Lt.z,null)}}const ht=P.children;for(let vt=0,Rt=ht.length;vt<Rt;vt++)tr(ht[vt],U,q,j)}function Tl(P,U,q,j){const V=P.opaque,ht=P.transmissive,vt=P.transparent;p.setupLightsView(q),ot===!0&&ut.setGlobalState(x.clippingPlanes,q),j&&Q.viewport(R.copy(j)),V.length>0&&Ps(V,U,q),ht.length>0&&Ps(ht,U,q),vt.length>0&&Ps(vt,U,q),Q.buffers.depth.setTest(!0),Q.buffers.depth.setMask(!0),Q.buffers.color.setMask(!0),Q.setPolygonOffset(!1)}function Al(P,U,q,j){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[j.id]===void 0&&(p.state.transmissionRenderTarget[j.id]=new ci(1,1,{generateMipmaps:!0,type:nt.has("EXT_color_buffer_half_float")||nt.has("EXT_color_buffer_float")?Rs:Tn,minFilter:oi,samples:4,stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ee.workingColorSpace}));const ht=p.state.transmissionRenderTarget[j.id],vt=j.viewport||R;ht.setSize(vt.z*x.transmissionResolutionScale,vt.w*x.transmissionResolutionScale);const Rt=x.getRenderTarget();x.setRenderTarget(ht),x.getClearColor(z),F=x.getClearAlpha(),F<1&&x.setClearColor(16777215,.5),x.clear(),qt&&zt.render(q);const Pt=x.toneMapping;x.toneMapping=Bn;const Bt=j.viewport;if(j.viewport!==void 0&&(j.viewport=void 0),p.setupLightsView(j),ot===!0&&ut.setGlobalState(x.clippingPlanes,j),Ps(P,q,j),I.updateMultisampleRenderTarget(ht),I.updateRenderTargetMipmap(ht),nt.has("WEBGL_multisampled_render_to_texture")===!1){let Ut=!1;for(let Dt=0,Qt=U.length;Dt<Qt;Dt++){const ne=U[Dt],xe=ne.object,ve=ne.geometry,te=ne.material,Nt=ne.group;if(te.side===on&&xe.layers.test(j.layers)){const Ee=te.side;te.side=Ue,te.needsUpdate=!0,Cl(xe,q,j,ve,te,Nt),te.side=Ee,te.needsUpdate=!0,Ut=!0}}Ut===!0&&(I.updateMultisampleRenderTarget(ht),I.updateRenderTargetMipmap(ht))}x.setRenderTarget(Rt),x.setClearColor(z,F),Bt!==void 0&&(j.viewport=Bt),x.toneMapping=Pt}function Ps(P,U,q){const j=U.isScene===!0?U.overrideMaterial:null;for(let V=0,ht=P.length;V<ht;V++){const vt=P[V],Rt=vt.object,Pt=vt.geometry,Bt=vt.group;let Ut=vt.material;Ut.allowOverride===!0&&j!==null&&(Ut=j),Rt.layers.test(q.layers)&&Cl(Rt,U,q,Pt,Ut,Bt)}}function Cl(P,U,q,j,V,ht){P.onBeforeRender(x,U,q,j,V,ht),P.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),V.onBeforeRender(x,U,q,j,P,ht),V.transparent===!0&&V.side===on&&V.forceSinglePass===!1?(V.side=Ue,V.needsUpdate=!0,x.renderBufferDirect(q,U,j,V,P,ht),V.side=Hn,V.needsUpdate=!0,x.renderBufferDirect(q,U,j,V,P,ht),V.side=on):x.renderBufferDirect(q,U,j,V,P,ht),P.onAfterRender(x,U,q,j,V,ht)}function Is(P,U,q){U.isScene!==!0&&(U=Vt);const j=tt.get(P),V=p.state.lights,ht=p.state.shadowsArray,vt=V.state.version,Rt=It.getParameters(P,V.state,ht,U,q),Pt=It.getProgramCacheKey(Rt);let Bt=j.programs;j.environment=P.isMeshStandardMaterial?U.environment:null,j.fog=U.fog,j.envMap=(P.isMeshStandardMaterial?B:A).get(P.envMap||j.environment),j.envMapRotation=j.environment!==null&&P.envMap===null?U.environmentRotation:P.envMapRotation,Bt===void 0&&(P.addEventListener("dispose",Ht),Bt=new Map,j.programs=Bt);let Ut=Bt.get(Pt);if(Ut!==void 0){if(j.currentProgram===Ut&&j.lightsStateVersion===vt)return Pl(P,Rt),Ut}else Rt.uniforms=It.getUniforms(P),P.onBeforeCompile(Rt,x),Ut=It.acquireProgram(Rt,Pt),Bt.set(Pt,Ut),j.uniforms=Rt.uniforms;const Dt=j.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Dt.clippingPlanes=ut.uniform),Pl(P,Rt),j.needsLights=Oh(P),j.lightsStateVersion=vt,j.needsLights&&(Dt.ambientLightColor.value=V.state.ambient,Dt.lightProbe.value=V.state.probe,Dt.directionalLights.value=V.state.directional,Dt.directionalLightShadows.value=V.state.directionalShadow,Dt.spotLights.value=V.state.spot,Dt.spotLightShadows.value=V.state.spotShadow,Dt.rectAreaLights.value=V.state.rectArea,Dt.ltc_1.value=V.state.rectAreaLTC1,Dt.ltc_2.value=V.state.rectAreaLTC2,Dt.pointLights.value=V.state.point,Dt.pointLightShadows.value=V.state.pointShadow,Dt.hemisphereLights.value=V.state.hemi,Dt.directionalShadowMap.value=V.state.directionalShadowMap,Dt.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Dt.spotShadowMap.value=V.state.spotShadowMap,Dt.spotLightMatrix.value=V.state.spotLightMatrix,Dt.spotLightMap.value=V.state.spotLightMap,Dt.pointShadowMap.value=V.state.pointShadowMap,Dt.pointShadowMatrix.value=V.state.pointShadowMatrix),j.currentProgram=Ut,j.uniformsList=null,Ut}function Rl(P){if(P.uniformsList===null){const U=P.currentProgram.getUniforms();P.uniformsList=Ro.seqWithValue(U.seq,P.uniforms)}return P.uniformsList}function Pl(P,U){const q=tt.get(P);q.outputColorSpace=U.outputColorSpace,q.batching=U.batching,q.batchingColor=U.batchingColor,q.instancing=U.instancing,q.instancingColor=U.instancingColor,q.instancingMorph=U.instancingMorph,q.skinning=U.skinning,q.morphTargets=U.morphTargets,q.morphNormals=U.morphNormals,q.morphColors=U.morphColors,q.morphTargetsCount=U.morphTargetsCount,q.numClippingPlanes=U.numClippingPlanes,q.numIntersection=U.numClipIntersection,q.vertexAlphas=U.vertexAlphas,q.vertexTangents=U.vertexTangents,q.toneMapping=U.toneMapping}function Nh(P,U,q,j,V){U.isScene!==!0&&(U=Vt),I.resetTextureUnits();const ht=U.fog,vt=j.isMeshStandardMaterial?U.environment:null,Rt=C===null?x.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Hi,Pt=(j.isMeshStandardMaterial?B:A).get(j.envMap||vt),Bt=j.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,Ut=!!q.attributes.tangent&&(!!j.normalMap||j.anisotropy>0),Dt=!!q.morphAttributes.position,Qt=!!q.morphAttributes.normal,ne=!!q.morphAttributes.color;let xe=Bn;j.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(xe=x.toneMapping);const ve=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,te=ve!==void 0?ve.length:0,Nt=tt.get(j),Ee=p.state.lights;if(ot===!0&&(dt===!0||P!==_)){const Le=P===_&&j.id===S;ut.setState(j,P,Le)}let ie=!1;j.version===Nt.__version?(Nt.needsLights&&Nt.lightsStateVersion!==Ee.state.version||Nt.outputColorSpace!==Rt||V.isBatchedMesh&&Nt.batching===!1||!V.isBatchedMesh&&Nt.batching===!0||V.isBatchedMesh&&Nt.batchingColor===!0&&V.colorTexture===null||V.isBatchedMesh&&Nt.batchingColor===!1&&V.colorTexture!==null||V.isInstancedMesh&&Nt.instancing===!1||!V.isInstancedMesh&&Nt.instancing===!0||V.isSkinnedMesh&&Nt.skinning===!1||!V.isSkinnedMesh&&Nt.skinning===!0||V.isInstancedMesh&&Nt.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Nt.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Nt.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Nt.instancingMorph===!1&&V.morphTexture!==null||Nt.envMap!==Pt||j.fog===!0&&Nt.fog!==ht||Nt.numClippingPlanes!==void 0&&(Nt.numClippingPlanes!==ut.numPlanes||Nt.numIntersection!==ut.numIntersection)||Nt.vertexAlphas!==Bt||Nt.vertexTangents!==Ut||Nt.morphTargets!==Dt||Nt.morphNormals!==Qt||Nt.morphColors!==ne||Nt.toneMapping!==xe||Nt.morphTargetsCount!==te)&&(ie=!0):(ie=!0,Nt.__version=j.version);let Qe=Nt.currentProgram;ie===!0&&(Qe=Is(j,U,V));let pi=!1,Be=!1,Yi=!1;const fe=Qe.getUniforms(),je=Nt.uniforms;if(Q.useProgram(Qe.program)&&(pi=!0,Be=!0,Yi=!0),j.id!==S&&(S=j.id,Be=!0),pi||_!==P){Q.buffers.depth.getReversed()?(lt.copy(P.projectionMatrix),Lu(lt),ku(lt),fe.setValue(D,"projectionMatrix",lt)):fe.setValue(D,"projectionMatrix",P.projectionMatrix),fe.setValue(D,"viewMatrix",P.matrixWorldInverse);const De=fe.map.cameraPosition;De!==void 0&&De.setValue(D,kt.setFromMatrixPosition(P.matrixWorld)),rt.logarithmicDepthBuffer&&fe.setValue(D,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(j.isMeshPhongMaterial||j.isMeshToonMaterial||j.isMeshLambertMaterial||j.isMeshBasicMaterial||j.isMeshStandardMaterial||j.isShaderMaterial)&&fe.setValue(D,"isOrthographic",P.isOrthographicCamera===!0),_!==P&&(_=P,Be=!0,Yi=!0)}if(V.isSkinnedMesh){fe.setOptional(D,V,"bindMatrix"),fe.setOptional(D,V,"bindMatrixInverse");const Le=V.skeleton;Le&&(Le.boneTexture===null&&Le.computeBoneTexture(),fe.setValue(D,"boneTexture",Le.boneTexture,I))}V.isBatchedMesh&&(fe.setOptional(D,V,"batchingTexture"),fe.setValue(D,"batchingTexture",V._matricesTexture,I),fe.setOptional(D,V,"batchingIdTexture"),fe.setValue(D,"batchingIdTexture",V._indirectTexture,I),fe.setOptional(D,V,"batchingColorTexture"),V._colorsTexture!==null&&fe.setValue(D,"batchingColorTexture",V._colorsTexture,I));const Ke=q.morphAttributes;if((Ke.position!==void 0||Ke.normal!==void 0||Ke.color!==void 0)&&Ot.update(V,q,Qe),(Be||Nt.receiveShadow!==V.receiveShadow)&&(Nt.receiveShadow=V.receiveShadow,fe.setValue(D,"receiveShadow",V.receiveShadow)),j.isMeshGouraudMaterial&&j.envMap!==null&&(je.envMap.value=Pt,je.flipEnvMap.value=Pt.isCubeTexture&&Pt.isRenderTargetTexture===!1?-1:1),j.isMeshStandardMaterial&&j.envMap===null&&U.environment!==null&&(je.envMapIntensity.value=U.environmentIntensity),Be&&(fe.setValue(D,"toneMappingExposure",x.toneMappingExposure),Nt.needsLights&&zh(je,Yi),ht&&j.fog===!0&&pt.refreshFogUniforms(je,ht),pt.refreshMaterialUniforms(je,j,G,X,p.state.transmissionRenderTarget[P.id]),Ro.upload(D,Rl(Nt),je,I)),j.isShaderMaterial&&j.uniformsNeedUpdate===!0&&(Ro.upload(D,Rl(Nt),je,I),j.uniformsNeedUpdate=!1),j.isSpriteMaterial&&fe.setValue(D,"center",V.center),fe.setValue(D,"modelViewMatrix",V.modelViewMatrix),fe.setValue(D,"normalMatrix",V.normalMatrix),fe.setValue(D,"modelMatrix",V.matrixWorld),j.isShaderMaterial||j.isRawShaderMaterial){const Le=j.uniformsGroups;for(let De=0,er=Le.length;De<er;De++){const qn=Le[De];O.update(qn,Qe),O.bind(qn,Qe)}}return Qe}function zh(P,U){P.ambientLightColor.needsUpdate=U,P.lightProbe.needsUpdate=U,P.directionalLights.needsUpdate=U,P.directionalLightShadows.needsUpdate=U,P.pointLights.needsUpdate=U,P.pointLightShadows.needsUpdate=U,P.spotLights.needsUpdate=U,P.spotLightShadows.needsUpdate=U,P.rectAreaLights.needsUpdate=U,P.hemisphereLights.needsUpdate=U}function Oh(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(P,U,q){const j=tt.get(P);j.__autoAllocateDepthBuffer=P.resolveDepthBuffer===!1,j.__autoAllocateDepthBuffer===!1&&(j.__useRenderToTexture=!1),tt.get(P.texture).__webglTexture=U,tt.get(P.depthTexture).__webglTexture=j.__autoAllocateDepthBuffer?void 0:q,j.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(P,U){const q=tt.get(P);q.__webglFramebuffer=U,q.__useDefaultFramebuffer=U===void 0};const Uh=D.createFramebuffer();this.setRenderTarget=function(P,U=0,q=0){C=P,M=U,T=q;let j=!0,V=null,ht=!1,vt=!1;if(P){const Pt=tt.get(P);if(Pt.__useDefaultFramebuffer!==void 0)Q.bindFramebuffer(D.FRAMEBUFFER,null),j=!1;else if(Pt.__webglFramebuffer===void 0)I.setupRenderTarget(P);else if(Pt.__hasExternalTextures)I.rebindTextures(P,tt.get(P.texture).__webglTexture,tt.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){const Dt=P.depthTexture;if(Pt.__boundDepthTexture!==Dt){if(Dt!==null&&tt.has(Dt)&&(P.width!==Dt.image.width||P.height!==Dt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");I.setupDepthRenderbuffer(P)}}const Bt=P.texture;(Bt.isData3DTexture||Bt.isDataArrayTexture||Bt.isCompressedArrayTexture)&&(vt=!0);const Ut=tt.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(Ut[U])?V=Ut[U][q]:V=Ut[U],ht=!0):P.samples>0&&I.useMultisampledRTT(P)===!1?V=tt.get(P).__webglMultisampledFramebuffer:Array.isArray(Ut)?V=Ut[q]:V=Ut,R.copy(P.viewport),L.copy(P.scissor),k=P.scissorTest}else R.copy($).multiplyScalar(G).floor(),L.copy(it).multiplyScalar(G).floor(),k=Mt;if(q!==0&&(V=Uh),Q.bindFramebuffer(D.FRAMEBUFFER,V)&&j&&Q.drawBuffers(P,V),Q.viewport(R),Q.scissor(L),Q.setScissorTest(k),ht){const Pt=tt.get(P.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+U,Pt.__webglTexture,q)}else if(vt){const Pt=tt.get(P.texture),Bt=U;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,Pt.__webglTexture,q,Bt)}else if(P!==null&&q!==0){const Pt=tt.get(P.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Pt.__webglTexture,q)}S=-1},this.readRenderTargetPixels=function(P,U,q,j,V,ht,vt){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=tt.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&vt!==void 0&&(Rt=Rt[vt]),Rt){Q.bindFramebuffer(D.FRAMEBUFFER,Rt);try{const Pt=P.texture,Bt=Pt.format,Ut=Pt.type;if(!rt.textureFormatReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!rt.textureTypeReadable(Ut)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=P.width-j&&q>=0&&q<=P.height-V&&D.readPixels(U,q,j,V,Xt.convert(Bt),Xt.convert(Ut),ht)}finally{const Pt=C!==null?tt.get(C).__webglFramebuffer:null;Q.bindFramebuffer(D.FRAMEBUFFER,Pt)}}},this.readRenderTargetPixelsAsync=async function(P,U,q,j,V,ht,vt){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Rt=tt.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&vt!==void 0&&(Rt=Rt[vt]),Rt)if(U>=0&&U<=P.width-j&&q>=0&&q<=P.height-V){Q.bindFramebuffer(D.FRAMEBUFFER,Rt);const Pt=P.texture,Bt=Pt.format,Ut=Pt.type;if(!rt.textureFormatReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!rt.textureTypeReadable(Ut))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Dt=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Dt),D.bufferData(D.PIXEL_PACK_BUFFER,ht.byteLength,D.STREAM_READ),D.readPixels(U,q,j,V,Xt.convert(Bt),Xt.convert(Ut),0);const Qt=C!==null?tt.get(C).__webglFramebuffer:null;Q.bindFramebuffer(D.FRAMEBUFFER,Qt);const ne=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Iu(D,ne,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Dt),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,ht),D.deleteBuffer(Dt),D.deleteSync(ne),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(P,U=null,q=0){const j=Math.pow(2,-q),V=Math.floor(P.image.width*j),ht=Math.floor(P.image.height*j),vt=U!==null?U.x:0,Rt=U!==null?U.y:0;I.setTexture2D(P,0),D.copyTexSubImage2D(D.TEXTURE_2D,q,0,0,vt,Rt,V,ht),Q.unbindTexture()};const Bh=D.createFramebuffer(),Fh=D.createFramebuffer();this.copyTextureToTexture=function(P,U,q=null,j=null,V=0,ht=null){ht===null&&(V!==0?(Co("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ht=V,V=0):ht=0);let vt,Rt,Pt,Bt,Ut,Dt,Qt,ne,xe;const ve=P.isCompressedTexture?P.mipmaps[ht]:P.image;if(q!==null)vt=q.max.x-q.min.x,Rt=q.max.y-q.min.y,Pt=q.isBox3?q.max.z-q.min.z:1,Bt=q.min.x,Ut=q.min.y,Dt=q.isBox3?q.min.z:0;else{const Ke=Math.pow(2,-V);vt=Math.floor(ve.width*Ke),Rt=Math.floor(ve.height*Ke),P.isDataArrayTexture?Pt=ve.depth:P.isData3DTexture?Pt=Math.floor(ve.depth*Ke):Pt=1,Bt=0,Ut=0,Dt=0}j!==null?(Qt=j.x,ne=j.y,xe=j.z):(Qt=0,ne=0,xe=0);const te=Xt.convert(U.format),Nt=Xt.convert(U.type);let Ee;U.isData3DTexture?(I.setTexture3D(U,0),Ee=D.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(I.setTexture2DArray(U,0),Ee=D.TEXTURE_2D_ARRAY):(I.setTexture2D(U,0),Ee=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,U.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,U.unpackAlignment);const ie=D.getParameter(D.UNPACK_ROW_LENGTH),Qe=D.getParameter(D.UNPACK_IMAGE_HEIGHT),pi=D.getParameter(D.UNPACK_SKIP_PIXELS),Be=D.getParameter(D.UNPACK_SKIP_ROWS),Yi=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,ve.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,ve.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Bt),D.pixelStorei(D.UNPACK_SKIP_ROWS,Ut),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Dt);const fe=P.isDataArrayTexture||P.isData3DTexture,je=U.isDataArrayTexture||U.isData3DTexture;if(P.isDepthTexture){const Ke=tt.get(P),Le=tt.get(U),De=tt.get(Ke.__renderTarget),er=tt.get(Le.__renderTarget);Q.bindFramebuffer(D.READ_FRAMEBUFFER,De.__webglFramebuffer),Q.bindFramebuffer(D.DRAW_FRAMEBUFFER,er.__webglFramebuffer);for(let qn=0;qn<Pt;qn++)fe&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,tt.get(P).__webglTexture,V,Dt+qn),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,tt.get(U).__webglTexture,ht,xe+qn)),D.blitFramebuffer(Bt,Ut,vt,Rt,Qt,ne,vt,Rt,D.DEPTH_BUFFER_BIT,D.NEAREST);Q.bindFramebuffer(D.READ_FRAMEBUFFER,null),Q.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(V!==0||P.isRenderTargetTexture||tt.has(P)){const Ke=tt.get(P),Le=tt.get(U);Q.bindFramebuffer(D.READ_FRAMEBUFFER,Bh),Q.bindFramebuffer(D.DRAW_FRAMEBUFFER,Fh);for(let De=0;De<Pt;De++)fe?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Ke.__webglTexture,V,Dt+De):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Ke.__webglTexture,V),je?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Le.__webglTexture,ht,xe+De):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Le.__webglTexture,ht),V!==0?D.blitFramebuffer(Bt,Ut,vt,Rt,Qt,ne,vt,Rt,D.COLOR_BUFFER_BIT,D.NEAREST):je?D.copyTexSubImage3D(Ee,ht,Qt,ne,xe+De,Bt,Ut,vt,Rt):D.copyTexSubImage2D(Ee,ht,Qt,ne,Bt,Ut,vt,Rt);Q.bindFramebuffer(D.READ_FRAMEBUFFER,null),Q.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else je?P.isDataTexture||P.isData3DTexture?D.texSubImage3D(Ee,ht,Qt,ne,xe,vt,Rt,Pt,te,Nt,ve.data):U.isCompressedArrayTexture?D.compressedTexSubImage3D(Ee,ht,Qt,ne,xe,vt,Rt,Pt,te,ve.data):D.texSubImage3D(Ee,ht,Qt,ne,xe,vt,Rt,Pt,te,Nt,ve):P.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,ht,Qt,ne,vt,Rt,te,Nt,ve.data):P.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,ht,Qt,ne,ve.width,ve.height,te,ve.data):D.texSubImage2D(D.TEXTURE_2D,ht,Qt,ne,vt,Rt,te,Nt,ve);D.pixelStorei(D.UNPACK_ROW_LENGTH,ie),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Qe),D.pixelStorei(D.UNPACK_SKIP_PIXELS,pi),D.pixelStorei(D.UNPACK_SKIP_ROWS,Be),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Yi),ht===0&&U.generateMipmaps&&D.generateMipmap(Ee),Q.unbindTexture()},this.copyTextureToTexture3D=function(P,U,q=null,j=null,V=0){return Co('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(P,U,q,j,V)},this.initRenderTarget=function(P){tt.get(P).__webglFramebuffer===void 0&&I.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?I.setTextureCube(P,0):P.isData3DTexture?I.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?I.setTexture2DArray(P,0):I.setTexture2D(P,0),Q.unbindTexture()},this.resetState=function(){M=0,T=0,C=null,Q.reset(),he.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Sn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ee._getDrawingBufferColorSpace(t),e.unpackColorSpace=ee._getUnpackColorSpace()}}const Hc="ostrava_tram_volume_v1";class Uv{constructor(){w(this,"ctx",null);w(this,"masterGain",null);w(this,"masterVolume",.8);w(this,"tractionOscA",null);w(this,"tractionOscB",null);w(this,"tractionGain",null);w(this,"rumbleGain",null);w(this,"noiseBuffer",null);w(this,"wheelDistAccum",0);w(this,"disposed",!1);var t;if(typeof window<"u")try{const e=(t=window.localStorage)==null?void 0:t.getItem(Hc);if(e!==null){const n=Number(e);Number.isFinite(n)&&(this.masterVolume=Math.max(0,Math.min(1,n)))}}catch{}}getMasterVolume(){return this.masterVolume}setMasterVolume(t){var n;const e=Math.max(0,Math.min(1,t));if(this.masterVolume=e,this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(.35*e,this.ctx.currentTime,.03),typeof window<"u")try{(n=window.localStorage)==null||n.setItem(Hc,String(e))}catch{}}unlock(){if(!(this.disposed||typeof window>"u"))try{if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;const e=new t;this.ctx=e;const n=e.createGain();n.gain.value=.35*this.masterVolume,n.connect(e.destination),this.masterGain=n,this.noiseBuffer=this.createNoiseBuffer(e,1.5),this.setupContinuousGraphs(e,n)}this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}catch{}}isUnlocked(){return this.ctx!==null&&this.ctx.state==="running"}createNoiseBuffer(t,e){const n=t.sampleRate,i=Math.max(1,Math.floor(n*e)),o=t.createBuffer(1,i,n),r=o.getChannelData(0);for(let a=0;a<i;a++)r[a]=Math.random()*2-1;return o}setupContinuousGraphs(t,e){const n=t.createBiquadFilter();n.type="lowpass",n.frequency.value=1600;const i=t.createGain();i.gain.value=0;const o=t.createOscillator();o.type="triangle",o.frequency.value=180;const r=t.createOscillator();r.type="sine",r.frequency.value=360;const a=t.createGain();if(a.gain.value=.45,o.connect(n),r.connect(a),a.connect(n),n.connect(i),i.connect(e),o.start(),r.start(),this.tractionOscA=o,this.tractionOscB=r,this.tractionGain=i,this.noiseBuffer){const l=t.createBufferSource();l.buffer=this.noiseBuffer,l.loop=!0;const c=t.createBiquadFilter();c.type="bandpass",c.frequency.value=140,c.Q.value=.9;const d=t.createGain();d.gain.value=0,l.connect(c),c.connect(d),d.connect(e),l.start(),this.rumbleGain=d}}playBell(){if(this.disposed)return;this.unlock();const t=this.ctx,e=this.masterGain;if(!(!t||!e))try{const n=t.currentTime,i=[0,.16],o=[{freq:1046,amp:.42,decay:.72},{freq:1568,amp:.34,decay:.58},{freq:2793,amp:.22,decay:.36},{freq:3840,amp:.12,decay:.22}];for(const r of i){const a=n+r;for(const l of o){const c=t.createOscillator(),d=t.createGain();c.type="sine",c.frequency.setValueAtTime(l.freq,a),d.gain.setValueAtTime(1e-4,a),d.gain.linearRampToValueAtTime(l.amp,a+.008),d.gain.exponentialRampToValueAtTime(1e-4,a+l.decay),c.connect(d),d.connect(e),c.start(a),c.stop(a+l.decay+.03)}}}catch{}}playDoorWarning(){if(this.disposed)return;this.unlock();const t=this.ctx,e=this.masterGain;if(!(!t||!e))try{const n=t.currentTime,i=[0,.33,.66],o=.2;for(const r of i){const a=n+r,l=t.createBiquadFilter();l.type="bandpass",l.frequency.setValueAtTime(1050,a),l.Q.setValueAtTime(1.8,a);const c=t.createGain();c.gain.setValueAtTime(1e-4,a),c.gain.linearRampToValueAtTime(.24,a+.015),c.gain.setValueAtTime(.24,a+o-.025),c.gain.exponentialRampToValueAtTime(1e-4,a+o);const d=t.createOscillator();d.type="square",d.frequency.setValueAtTime(780,a);const h=t.createOscillator();h.type="sawtooth",h.frequency.setValueAtTime(1170,a),d.connect(l),h.connect(l),l.connect(c),c.connect(e),d.start(a),h.start(a),d.stop(a+o+.02),h.stop(a+o+.02)}}catch{}}triggerWheelClack(t,e){const n=this.ctx,i=this.masterGain;if(!(!n||!i))try{const o=n.currentTime,r=Math.min(1,Math.max(.18,Math.abs(e)/14)),a=t?[0,.09,.22]:[0,.11];for(const l of a){const c=o+l,d=n.createOscillator(),h=n.createGain();d.type=t?"triangle":"sine";const u=t?210:108;if(d.frequency.setValueAtTime(u,c),d.frequency.exponentialRampToValueAtTime(48,c+.06),h.gain.setValueAtTime(1e-4,c),h.gain.linearRampToValueAtTime((t?.3:.2)*r,c+.005),h.gain.exponentialRampToValueAtTime(1e-4,c+.075),d.connect(h),h.connect(i),d.start(c),d.stop(c+.09),t&&this.noiseBuffer){const f=n.createBufferSource();f.buffer=this.noiseBuffer;const g=n.createBiquadFilter();g.type="bandpass",g.frequency.setValueAtTime(1450,c),g.Q.setValueAtTime(2.5,c);const v=n.createGain();v.gain.setValueAtTime(1e-4,c),v.gain.linearRampToValueAtTime(.16*r,c+.004),v.gain.exponentialRampToValueAtTime(1e-4,c+.06),f.connect(g),g.connect(v),v.connect(i),f.start(c),f.stop(c+.07)}}}catch{}}update(t){if(!(this.disposed||!this.ctx||this.ctx.state!=="running"))try{const e=this.ctx.currentTime,n=Math.abs(t.speedMs),i=Math.abs(t.controller);if(this.tractionOscA&&this.tractionOscB&&this.tractionGain){const o=165+n*42+i*55;this.tractionOscA.frequency.setTargetAtTime(o,e,.06),this.tractionOscB.frequency.setTargetAtTime(o*2,e,.06);const a=n>.15||i>.05?Math.min(.16,.02+i*.1+(t.braking?.03:0)):0;this.tractionGain.gain.setTargetAtTime(a,e,.08)}if(this.rumbleGain){const o=n>.2?Math.min(.14,n*.011):0;this.rumbleGain.gain.setTargetAtTime(o,e,.08)}if(n>.35&&t.dt>0){this.wheelDistAccum+=n*Math.min(.1,t.dt);const o=t.inSwitchZone?4.2:12.5;this.wheelDistAccum>=o&&(this.wheelDistAccum%=o,this.triggerWheelClack(t.inSwitchZone,n))}}catch{}}dispose(){var t,e;this.disposed=!0;try{(t=this.tractionOscA)==null||t.stop(),(e=this.tractionOscB)==null||e.stop(),this.ctx&&this.ctx.close().catch(()=>{})}catch{}this.ctx=null}}function Bv(s,t){const e=Math.hypot(s,t);return e<1e-6?{x:0,z:-1}:{x:s/e,z:t/e}}function Fv(s,t,e,n,i){const o=(p,y)=>Math.max(1e-4,Math.sqrt(Math.hypot(y.x-p.x,y.z-p.z))),a=0+o(s,t),l=a+o(t,e),c=l+o(e,n),d=a+(l-a)*i,h=(p,y,b,x)=>{const E=(d-b)/(x-b);return{x:p.x+(y.x-p.x)*E,z:p.z+(y.z-p.z)*E}},u=h(s,t,0,a),f=h(t,e,a,l),g=h(e,n,l,c),v=h(u,f,0,l),m=h(f,g,a,c);return h(v,m,a,l)}function Sh(s,t=1.5){if(s.length<=2)return[...s];const e=s.length,n=[s[0]];for(let i=0;i<e-1;i++){const o=s[i],r=s[i+1],a=i>0?s[i-1]:{x:2*o.x-r.x,z:2*o.z-r.z},l=i+2<e?s[i+2]:{x:2*r.x-o.x,z:2*r.z-o.z},c=Math.hypot(r.x-o.x,r.z-o.z),d=Math.max(1,Math.min(20,Math.ceil(c/t)));for(let h=1;h<=d;h++){const u=h/d,f=h===d?r:Fv(a,o,r,l,u),g=f.x,v=f.z,m=n[n.length-1];Math.hypot(g-m.x,v-m.z)>=.1&&n.push({x:g,z:v})}}return n}class Gc{constructor(t,e=1.5){w(this,"points");w(this,"totalLength");w(this,"cumulativeLengths");const n=[];for(const a of t){const l=n[n.length-1];(!l||Math.hypot(a.x-l.x,a.z-l.z)>=.1)&&n.push({x:a.x,z:a.z})}if(n.length<2)throw new Error("TrackPath requires at least 2 distinct points.");const i=e>0?Sh(n,e):n;this.points=i;const o=[0];let r=0;for(let a=1;a<i.length;a++)r+=Math.hypot(i[a].x-i[a-1].x,i[a].z-i[a-1].z),o.push(r);this.cumulativeLengths=o,this.totalLength=r}sampleAtDistance(t){const e=Math.max(0,Math.min(this.totalLength,t)),n=this.cumulativeLengths;let i=0,o=n.length-2;for(;i<o;){const f=i+o+1>>1;n[f]<=e?i=f:o=f-1}const r=this.points[i],a=this.points[i+1],l=n[i+1]-n[i],c=l>1e-6?(e-n[i])/l:0,d=r.x+(a.x-r.x)*c,h=r.z+(a.z-r.z)*c,u=Bv(a.x-r.x,a.z-r.z);return{x:d,z:h,tangentX:u.x,tangentZ:u.z,heading:Math.atan2(u.x,u.z),distance:e}}findClosestDistance(t,e){let n=1/0,i=0;for(let o=0;o<this.points.length-1;o++){const r=this.points[o],a=this.points[o+1],l=a.x-r.x,c=a.z-r.z,d=l*l+c*c;let h=0;d>1e-8&&(h=((t-r.x)*l+(e-r.z)*c)/d,h=Math.max(0,Math.min(1,h)));const u=r.x+l*h,f=r.z+c*h,g=(t-u)*(t-u)+(e-f)*(e-f);if(g<n){n=g;const v=this.cumulativeLengths[o+1]-this.cumulativeLengths[o];i=this.cumulativeLengths[o]+v*h}}return i}}function Mh(s,t,e){let n="",i=1/0;for(const o of e){const r=o.name.trim();if(!r)continue;const a=o.x-s,l=o.z-t,c=a*a+l*l;c<i&&(i=c,n=r)}return n?{name:n,distanceMeters:Math.round(Math.sqrt(i))}:null}function Vv(s,t,e,n,i){const o=[];for(const m of n){const p=m.name.trim();if(!p)continue;const y=s.findClosestDistance(m.x,m.z),b=s.sampleAtDistance(y),x=Math.hypot(m.x-b.x,m.z-b.z);if(x>35)continue;const E=o.findIndex(M=>M.name.toLowerCase()===p.toLowerCase()&&Math.abs(M.arc-y)<50);E>=0?x<o[E].lateralDist&&(o[E]={name:p,arc:y,lateralDist:x}):o.push({name:p,arc:y,lateralDist:x})}o.sort((m,p)=>m.arc-p.arc);const r=e<-.15?-1:1;let a=null,l=1/0;for(const m of o){const p=Math.abs(m.arc-t);p<l&&(l=p,a=m)}const c=a!==null&&l<=22,d=c&&a?a.name:null,h=(m,p)=>{let y=null,b=1/0;for(const x of o){if(p&&x.name.toLowerCase()===p.toLowerCase())continue;const E=(x.arc-t)*m;E>2&&E<b&&(b=E,y=x)}return y};let u=h(r,d);if(!u&&o.length>0&&(u=h(-r,d)),!u&&!c&&o.length===0){const m=s.sampleAtDistance(t),p=Mh(m.x,m.z,n);return p?{currentStopName:null,nextStopName:p.name,nextStopDistanceMeters:p.distanceMeters,atStop:!1,announcementText:`Příští zastávka: ${p.name} (${p.distanceMeters} m)`}:{currentStopName:null,nextStopName:null,nextStopDistanceMeters:null,atStop:!1,announcementText:"Trasa DPO Ostrava"}}const f=u?u.name:null,g=u?Math.round(Math.abs(u.arc-t)):null;let v;return c&&d?i?v=`Zastávka ${d} — nástup a výstup`:f?v=`Zastávka ${d} • Příští: ${f}`:v=`Zastávka ${d}`:f&&g!==null?v=`Příští zastávka: ${f} (${g} m)`:v="Trasa DPO Ostrava",{currentStopName:d,nextStopName:f,nextStopDistanceMeters:g,atStop:c,announcementText:v}}const wh=[{index:-4,code:"B4",label:"B4",displayLabel:"B4 • -100 %",value:-1,percent:-100},{index:-3,code:"B3",label:"B3",displayLabel:"B3 • -75 %",value:-.75,percent:-75},{index:-2,code:"B2",label:"B2",displayLabel:"B2 • -50 %",value:-.5,percent:-50},{index:-1,code:"B1",label:"B1",displayLabel:"B1 • -20 %",value:-.2,percent:-20},{index:0,code:"N",label:"Výběh",displayLabel:"Výběh • 0 %",value:0,percent:0},{index:1,code:"J1",label:"J1",displayLabel:"J1 • +20 %",value:.2,percent:20},{index:2,code:"J2",label:"J2",displayLabel:"J2 • +50 %",value:.5,percent:50},{index:3,code:"J3",label:"J3",displayLabel:"J3 • +75 %",value:.75,percent:75},{index:4,code:"J4",label:"J4",displayLabel:"J4 • +100 %",value:1,percent:100}],Eh=-4,Hv=4;function Po(s){return Math.max(Eh,Math.min(Hv,Math.round(s)))}function Ur(s,t){const e=Po(s);switch(t){case"step_up":return Po(e+1);case"step_down":return Po(e-1);case"coast_neutral":default:return 0}}function Wa(s){const t=Po(s);return wh[t-Eh]}const vs={maxForwardSpeed:19.44,maxReverseSpeed:5.56,maxAccel:1.35,serviceBrakeDecel:1.8,emergencyBrakeDecel:3,rollingDrag:.08,aeroDragCoeff:.0022,trackEndMargin:14,emptyMassKg:33e3,passengerMassKg:75,maxTractionForceN:52e3,maxServiceBrakeForceN:68e3,magneticTrackBrakeForceN:62e3,rollingResistanceCoeff:.008,aeroDragFactor:2.57,controllerRampUpRate:2.6,controllerBrakeRampRate:4.5,controllerReleaseRate:3,standardSpeedLimitKmh:50,mediumCurveSpeedLimitKmh:30,switchCurveSpeedLimitKmh:15,mediumCurveRadiusMeters:70,sharpCurveRadiusMeters:30},Xa=28;function Gv(s,t,e,n,i=0,o=0,r=100){if(e<=0)return{speed:s,throttle:i,controller:i,acceleration:o,jerk:0,passengerCount:Math.max(0,Math.round(t.passengerCount??Xa)),braking:!1,magneticBrakeActive:!1,emergencyBrake:t.emergencyBrake,overspeed:!1,speedLimitKmh:t.speedLimitKmh??(t.inSwitchOrCurveZone?n.switchCurveSpeedLimitKmh:n.standardSpeedLimitKmh),comfort:r};const a=Math.max(0,Math.round(t.passengerCount??Xa)),l=Math.max(1e4,n.emptyMassKg+a*n.passengerMassKg),c=t.speedLimitKmh??(t.inSwitchOrCurveZone?n.switchCurveSpeedLimitKmh:n.standardSpeedLimitKmh);let d=s,h=i,u=!1;const f=t.emergencyBrake;let g=!1;const v=t.targetController!==void 0,m=v?Math.max(-1,Math.min(1,t.targetController)):0;if(f)h=-1,g=!0,u=Math.abs(d)>.01;else if(t.doorsOpen)Math.abs(d)>.01?(h=-.8,u=!0):h=0;else if(v){const _=2.2*e,R=m-h;Math.abs(R)<=_?h=m:h+=Math.sign(R)*_,h<-.001&&(u=d>.005||!t.allowReverse&&m<-.001)}else if(t.accelerate&&!t.brakeOrReverse)d<-.05?(u=!0,h=Math.min(1,Math.max(.25,h+n.controllerBrakeRampRate*e))):(h<0&&(h=0),h=Math.min(1,h+n.controllerRampUpRate*e));else if(t.brakeOrReverse&&!t.accelerate)d>.005?(u=!0,h>0&&(h=0),h=Math.max(-1,h-n.controllerBrakeRampRate*e)):(h>0&&(h=0),h=Math.max(-.45,h-n.controllerRampUpRate*.75*e));else{const _=n.controllerReleaseRate*e;Math.abs(h)<=_?h=0:h-=Math.sign(h)*_}const p=l*9.81*n.rollingResistanceCoeff,y=n.aeroDragFactor*d*d,b=p+y;if(f){const R=(n.maxServiceBrakeForceN+n.magneticTrackBrakeForceN+b)/l;Math.abs(d)<=R*e?d=0:d-=Math.sign(d)*R*e}else if(t.doorsOpen)if(Math.abs(d)>.01){const _=(n.maxServiceBrakeForceN*.8+b)/l;Math.abs(d)<=_*e?d=0:d-=Math.sign(d)*_*e}else d=0;else if(v)if(h>.001)if(d<-.05){const _=(n.maxServiceBrakeForceN*Math.max(.3,h)+b)/l;d=Math.min(0,d+_*e)}else{const R=(h*n.maxTractionForceN-b)/l;d=Math.max(0,Math.min(n.maxForwardSpeed,d+R*e))}else if(h<-.001)if(d>.005){const L=(Math.abs(h)*n.maxServiceBrakeForceN+b)/l*e;d=d<=L?0:d-L}else if(t.allowReverse){const _=Math.max(.2,Math.abs(h)),R=-n.maxReverseSpeed*_;if(d>R){const L=_*n.maxTractionForceN*.55-b,k=Math.max(.1,L/l);d=Math.max(R,d-k*e)}else d=R}else if(d<-.005){const L=(Math.max(.25,Math.abs(h))*n.maxServiceBrakeForceN+b)/l*e;d=Math.abs(d)<=L?0:d+L}else d=0;else if(Math.abs(d)>.001){const R=b/l*e;Math.abs(d)<=R?d=0:d-=Math.sign(d)*R}else d=0;else if(t.accelerate&&!t.brakeOrReverse)if(d<-.05){const _=(n.maxServiceBrakeForceN*Math.max(.3,h)+b)/l;d=Math.min(0,d+_*e)}else{const R=(h*n.maxTractionForceN-b)/l;d=Math.max(0,Math.min(n.maxForwardSpeed,d+R*e))}else if(t.brakeOrReverse&&!t.accelerate)if(d>.005){const R=(Math.max(.15,Math.abs(h))*n.maxServiceBrakeForceN+b)/l;d=Math.max(0,d-R*e)}else{const R=Math.max(.15,Math.abs(h))*n.maxTractionForceN*.55-b,L=Math.max(.1,R/l);d=Math.max(-n.maxReverseSpeed,d-L*e)}else if(Math.abs(d)>.001){const R=b/l*e;Math.abs(d)<=R?d=0:d-=Math.sign(d)*R}else d=0;const x=(d-s)/e,E=Math.abs(x-o)/e,M=Math.abs(d)*3.6,T=M>c+1,C=t.suppressOverspeedPenalty?!1:T;let S=r;if(C){const _=M-c,R=c<=15?1.8+_*.45:.8+_*.25;S-=R*e}return g&&Math.abs(s)>1?S-=9*e:E>4.5&&Math.abs(s)>.5?S-=Math.min(4,(E-4.5)*.6)*e:!C&&!g&&E<2&&Math.abs(d)>.5&&(S+=.35*e),S=Math.max(0,Math.min(100,S)),{speed:d,throttle:h,controller:h,acceleration:x,jerk:E,passengerCount:a,comfort:S,speedLimitKmh:c,overspeed:C,magneticBrakeActive:g,braking:u,emergencyBrake:f}}const pl={sectionLength:10.8,bogieHalfSpacing:3.1,jointGap:1.6,cabEyeAheadOfCentre:5.1,maxArticulationRad:35*Math.PI/180,minGuardRadius:8};function Wv(s=pl){return s.sectionLength+s.jointGap}function Xv(s=pl){const t=Wv(s)/2;return[t+s.bogieHalfSpacing,t-s.bogieHalfSpacing,-t+s.bogieHalfSpacing,-t-s.bogieHalfSpacing]}function ds(s){return Math.atan2(Math.sin(s),Math.cos(s))}function Br(s,t){return s+ds(t-s)}function Wc(s,t,e){const n=t.x-s.x,i=t.z-s.z;return Math.hypot(n,i)>1e-4?Math.atan2(n,i):e}const Xc=6,$c=.02;function $v(s,t,e=pl){const n={x:(s.front1.x+s.rear1.x)/2,z:(s.front1.z+s.rear1.z)/2};let i={x:(s.front2.x+s.rear2.x)/2,z:(s.front2.z+s.rear2.z)/2},o=Wc(s.rear1,s.front1,(t==null?void 0:t.frontSection.heading)??0),r=Wc(s.rear2,s.front2,(t==null?void 0:t.rearSection.heading)??o);if(t){o=Br(t.frontSection.heading,o),r=Br(t.rearSection.heading,r);const x=Math.hypot(n.x-t.frontSection.x,n.z-t.frontSection.z),E=Math.hypot(i.x-t.rearSection.x,i.z-t.rearSection.z);if(x<Xc&&E<Xc){const M=x/e.minGuardRadius+$c,T=E/e.minGuardRadius+$c;o=t.frontSection.heading+Math.max(-M,Math.min(M,o-t.frontSection.heading)),r=t.rearSection.heading+Math.max(-T,Math.min(T,r-t.rearSection.heading))}}else r=Br(o,r);const a=e.sectionLength/2,l=e.jointGap/2,c={x:Math.sin(o),z:Math.cos(o)},d=ds(o-r);if(Math.abs(d)>e.maxArticulationRad){r=o-Math.sign(d)*e.maxArticulationRad;const x={x:n.x-c.x*(a+l),z:n.z-c.z*(a+l)};i={x:x.x-Math.sin(r)*(a+l),z:x.z-Math.cos(r)*(a+l)}}const h={x:Math.sin(r),z:Math.cos(r)},u={x:n.x-c.x*a,z:n.z-c.z*a},f={x:i.x+h.x*a,z:i.z+h.z*a},g=o-ds(o-r)/2;let v=g;const m=u.x-f.x,p=u.z-f.z;if(Math.hypot(m,p)>.3){const x=Math.atan2(m,p);Math.abs(ds(x-g))<e.maxArticulationRad&&(v=g+ds(x-g))}const y={x:n.x,z:n.z,heading:o},b={x:i.x,z:i.z,heading:r};return{frontSection:y,rearSection:b,joint:{x:(u.x+f.x)/2,z:(u.z+f.z)/2,heading:v},cabEye:{x:n.x+c.x*e.cabEyeAheadOfCentre,z:n.z+c.z*e.cabEyeAheadOfCentre,heading:o}}}const Fr=12.5,qc=150,lo=11.6,qv=120,jv=12,Kv=120;function jc(s,t=Xa){return{position:s,speed:0,throttle:0,controller:0,acceleration:0,jerk:0,passengerCount:t,comfort:100,speedLimitKmh:vs.standardSpeedLimitKmh,pendingSpeedLimitKmh:vs.standardSpeedLimitKmh,pendingSpeedLimitDurationSec:0,speedLimitGraceRemainingSec:0,upcomingSpeedLimit:null,overspeed:!1,inSwitchOrCurveZone:!1,magneticBrakeActive:!1,braking:!1,emergencyBrake:!1}}function rs(s,t){const e=Math.hypot(s,t);return e<1e-6?{x:0,z:-1}:{x:s/e,z:t/e}}function sn(s,t){return`${s}:${t}`}function ml(s){switch(s){case"left":return"VLEVO";case"right":return"VPRAVO";default:return"PŘÍMO"}}function Ho(s){switch(s){case"left":return"↖";case"right":return"↗";default:return"↑"}}function hs(s,t,e){const n=t[t.length-1],i=Math.max(0,Math.min(n,e));let o=0,r=t.length-2;for(;o<r;){const h=o+r+1>>1;t[h]<=i?o=h:r=h-1}const a=s[o],l=s[o+1],c=t[o+1]-t[o],d=c>1e-6?(i-t[o])/c:0;return{x:a.x+(l.x-a.x)*d,z:a.z+(l.z-a.z)*d}}function Vr(s,t,e){let n=1/0;for(let i=0;i<e.length-1;i++){const o=e[i],r=e[i+1],a=r.x-o.x,l=r.z-o.z,c=a*a+l*l;let d=0;c>1e-8&&(d=Math.max(0,Math.min(1,((s-o.x)*a+(t-o.z)*l)/c)));const h=o.x+a*d,u=o.z+l*d,f=(s-h)*(s-h)+(t-u)*(t-u);f<n&&(n=f)}return Math.sqrt(n)}class gl{constructor(t,e,n,i){w(this,"edgesById",new Map);w(this,"allEdges",[]);w(this,"incidentByNode",new Map);w(this,"transitions",new Map);w(this,"switchesById",new Map);w(this,"allSwitches",[]);w(this,"switchByStem",new Map);this.allEdges=t;for(const o of t)this.edgesById.set(o.id,o);this.incidentByNode=e,this.transitions=n,this.allSwitches=i;for(const o of i)this.switchesById.set(o.id,o),this.switchByStem.set(sn(o.stemEdgeId,o.stemForward),o)}static fromRawTracks(t){const e=[],n=new Set;let i=-1;const o=[],r=(x,E)=>{for(const T of o)if(Math.hypot(T.x-x,T.z-E)<=.35)return T.id;const M=i--;return o.push({id:M,x,z:E}),M};for(const x of t){if(n.has(x.id)||x.points.length<2)continue;n.add(x.id);const E=[],M=[],T=x.nodeIds.length===x.points.length;for(let C=0;C<x.points.length;C++){const[S,_]=x.points[C],R=E[E.length-1];R&&Math.hypot(S-R.x,_-R.z)<.05&&C<x.points.length-1||(E.push({x:S,z:_}),M.push(T?x.nodeIds[C]:r(S,_)))}E.length>=2&&e.push({id:x.id,oneway:x.oneway==="yes",nodeIds:M,points:E})}const a=new Map,l=new Map,c=new Set;for(const x of e){const E=new Set;c.add(x.nodeIds[0]),c.add(x.nodeIds[x.nodeIds.length-1]);for(const M of x.nodeIds)l.set(M,(l.get(M)??0)+1),E.has(M)?c.add(M):(E.add(M),a.set(M,(a.get(M)??0)+1))}for(const[x,E]of a.entries())E>1&&c.add(x);const d=new Map;for(const x of e)for(let E=0;E<x.nodeIds.length;E++)d.has(x.nodeIds[E])||d.set(x.nodeIds[E],x.points[E]);const h=new Map,u=Array.from(d.keys());for(const x of e)for(const E of[0,x.nodeIds.length-1]){const M=x.nodeIds[E];if((l.get(M)??0)>1||h.has(M))continue;const T=x.points[E];for(const C of u){if(C===M)continue;const S=d.get(C);if(Math.hypot(S.x-T.x,S.z-T.z)<=.35){h.set(M,C),c.add(C);break}}}if(h.size>0)for(const x of e)for(let E=0;E<x.nodeIds.length;E++){const M=h.get(x.nodeIds[E]);M!==void 0&&(x.nodeIds[E]=M)}const f=[];let g=0;for(const x of e){let E=0;for(let M=1;M<x.nodeIds.length;M++){const T=M===x.nodeIds.length-1;if(!c.has(x.nodeIds[M])&&!T)continue;const C=x.points.slice(E,M+1);let S=0;for(let _=1;_<C.length;_++)S+=Math.hypot(C[_].x-C[_-1].x,C[_].z-C[_-1].z);if(S>=.25){const _=Sh(C,1.5),R=[0];let L=0;for(let k=1;k<_.length;k++)L+=Math.hypot(_[k].x-_[k-1].x,_[k].z-_[k-1].z),R.push(L);if(L>=.25&&_.length>=2){const k=_[0],z=_[_.length-1],F=Math.min(3.5,L),H=hs(_,R,F),X=hs(_,R,Math.max(0,L-F)),G=Math.min(18,L),st=hs(_,R,G),Z=hs(_,R,Math.max(0,L-G));f.push({id:g++,osmWayId:x.id,oneway:x.oneway,startNodeId:x.nodeIds[E],endNodeId:x.nodeIds[M],points:_,cumulativeLengths:R,length:L,dirFromStart:rs(H.x-k.x,H.z-k.z),dirFromEnd:rs(X.x-z.x,X.z-z.z),lookaheadDirFromStart:rs(st.x-k.x,st.z-k.z),lookaheadDirFromEnd:rs(Z.x-z.x,Z.z-z.z)})}}E=M}}const v=new Map,m=(x,E)=>{const M=v.get(x);M?M.push(E):v.set(x,[E])};for(const x of f)m(x.startNodeId,{edgeId:x.id,forward:1,osmWayId:x.osmWayId,outDir:x.dirFromStart,lookaheadDir:x.lookaheadDirFromStart}),m(x.endNodeId,{edgeId:x.id,forward:-1,osmWayId:x.osmWayId,outDir:x.dirFromEnd,lookaheadDir:x.lookaheadDirFromEnd});const p=new Map,y=[];for(const x of f)for(const E of[1,-1]){const M=E===1?x.endNodeId:x.startNodeId,T=E===1?x.points[x.points.length-1]:x.points[0],C=E===1?x.dirFromEnd:x.dirFromStart,S={x:-C.x,z:-C.z},_=v.get(M)??[],R=sn(x.id,E);if(_.length===4){const $=_.find(W=>W.edgeId!==x.id&&W.osmWayId===x.osmWayId&&S.x*W.outDir.x+S.z*W.outDir.z>.5);if($){p.set(R,{candidates:[{edgeId:$.edgeId,forward:$.forward}]});continue}let it=null,Mt=.7;for(const W of _){if(W.edgeId===x.id)continue;const ot=S.x*W.outDir.x+S.z*W.outDir.z;ot>Mt&&(Mt=ot,it=W)}if(it){p.set(R,{candidates:[{edgeId:it.edgeId,forward:it.forward}]});continue}}const L=_.filter($=>$.edgeId!==x.id&&S.x*$.outDir.x+S.z*$.outDir.z>.55);if(L.length===0){p.set(R,{candidates:[]});continue}if(L.length===1){p.set(R,{candidates:[{edgeId:L[0].edgeId,forward:L[0].forward}]});continue}const k=new Map;for(const $ of f)k.set($.id,$);const z=L.map($=>{const it=S.x*$.lookaheadDir.z-S.z*$.lookaheadDir.x,Mt=S.x*$.lookaheadDir.x+S.z*$.lookaheadDir.z,W=Math.atan2(it,Mt),ot=k.get($.edgeId),dt=Yv(ot,$.forward,4.5);return{cand:$,turnAngleRad:W,bladePoints:dt}});z.sort(($,it)=>Math.abs($.turnAngleRad)-Math.abs(it.turnAngleRad));const F=Math.abs(z[0].turnAngleRad*180/Math.PI),H=Math.abs(z[1].turnAngleRad*180/Math.PI),X=F<=12||F<=18&&H-F>=4,G=z.map(($,it)=>{let Mt;return it===0?Mt=X?"straight":$.turnAngleRad<0?"left":"right":Mt=$.turnAngleRad-z[0].turnAngleRad<0?"left":"right",{edgeId:$.cand.edgeId,forward:$.cand.forward,direction:Mt,turnAngleRad:$.turnAngleRad,outTangent:$.cand.outDir,bladePoints:$.bladePoints}}),st=`sw-${M}-${x.id}`,Z={id:st,nodeId:M,x:T.x,z:T.z,stemEdgeId:x.id,stemForward:E,stemTravelDir:S,branches:G,activeBranchIndex:0};y.push(Z),p.set(R,{switchId:st,candidates:G.map($=>({edgeId:$.edgeId,forward:$.forward}))})}const b=new Map;for(const x of f)b.set(x.id,x);for(const x of f)for(const E of[1,-1]){const M=E===1?x.endNodeId:x.startNodeId,T=sn(x.id,E),C=p.get(T);if(!C)continue;let S=null;for(let _=0;_<C.candidates.length;_++){const R=C.candidates[_],L=b.get(R.edgeId);if(!L)continue;(R.forward===1?L.startNodeId:L.endNodeId)!==M&&(R.forward===1?L.endNodeId:L.startNodeId)===M&&(S??(S=[...C.candidates]),S[_]={edgeId:R.edgeId,forward:R.forward===1?-1:1})}S&&p.set(T,{...C,candidates:S})}return new gl(f,v,p,y)}getEdges(){return this.allEdges}getEdge(t){return this.edgesById.get(t)}getSwitches(){return this.allSwitches}getSwitch(t){return this.switchesById.get(t)}getNextDirectedEdge(t,e){const n=sn(t,e),i=this.switchByStem.get(n);if(i){const r=i.branches[i.activeBranchIndex]??i.branches[0];return{edgeId:r.edgeId,forward:r.forward,switchNode:i}}const o=this.transitions.get(n);return!o||o.candidates.length===0?null:o.candidates[0]}sampleEdge(t,e,n){const i=this.edgesById.get(t);if(!i)throw new Error(`Unknown track edge ${t}`);const o=Math.max(0,Math.min(i.length,n)),r=e===1?o:i.length-o,a=i.cumulativeLengths;let l=0,c=a.length-2;for(;l<c;){const y=l+c+1>>1;a[y]<=r?l=y:c=y-1}const d=i.points[l],h=i.points[l+1],u=a[l+1]-a[l],f=u>1e-6?(r-a[l])/u:0,g=d.x+(h.x-d.x)*f,v=d.z+(h.z-d.z)*f,m=rs(h.x-d.x,h.z-d.z),p=e===1?m:{x:-m.x,z:-m.z};return{x:g,z:v,tangentX:p.x,tangentZ:p.z,heading:Math.atan2(p.x,p.z),distance:o}}findBackwardEdge(t,e){const n=this.edgesById.get(t);if(!n)return null;const i=e===1?n.startNodeId:n.endNodeId,o=e===1?n.dirFromStart:n.dirFromEnd,r=this.incidentByNode.get(i)??[];let a=null,l=.5;for(const c of r){if(c.edgeId===t)continue;const d=-c.outDir.x,h=-c.outDir.z,u=o.x*d+o.z*h;u>l&&(l=u,a={edgeId:c.edgeId,forward:c.forward===1?-1:1})}return a}peekNext(t,e,n,i){if(t.aheadEdges&&e<t.aheadEdges.length)return t.aheadEdges[e];const o=this.getNextDirectedEdge(n,i);return o?{edgeId:o.edgeId,forward:o.forward}:null}sampleFromPosition(t,e,n=!1){let i=t.edgeId,o=t.forward,r=this.edgesById.get(i);if(!r)throw new Error(`Unknown track edge ${i}`);if(e>=0){let d=t.offsetOnEdge+e,h=0,u=0;for(;d>r.length&&u++<64;){const f=this.peekNext(t,h++,i,o);if(!f){if(n){const g=d-r.length,v=this.sampleEdge(i,o,r.length);return{...v,x:v.x+v.tangentX*g,z:v.z+v.tangentZ*g,distance:v.distance+g}}d=r.length;break}d-=r.length,i=f.edgeId,o=f.forward,r=this.edgesById.get(i)}return this.sampleEdge(i,o,d)}let a=-e;if(t.offsetOnEdge>=a)return this.sampleEdge(i,o,t.offsetOnEdge-a);a-=t.offsetOnEdge;let l=t.passedEdges.length-1,c=0;for(;a>0&&c++<64;){let d=null;if(l>=0?(d=t.passedEdges[l],l--):d=this.findBackwardEdge(i,o),!d){if(n){const u=this.sampleEdge(i,o,0);return{...u,x:u.x-u.tangentX*a,z:u.z-u.tangentZ*a,distance:-a}}return this.sampleEdge(i,o,0)}const h=this.edgesById.get(d.edgeId);if(i=d.edgeId,o=d.forward,r=h,a<=r.length)return this.sampleEdge(i,o,r.length-a);a-=r.length}if(n&&a>0){const d=this.sampleEdge(i,o,0);return{...d,x:d.x-d.tangentX*a,z:d.z-d.tangentZ*a,distance:-a}}return this.sampleEdge(i,o,0)}computeArticulatedPose(t,e=null){const[n,i,o,r]=Xv(),a=this.sampleFromPosition(t,n,!0),l=this.sampleFromPosition(t,i,!0),c=this.sampleFromPosition(t,o,!0),d=this.sampleFromPosition(t,r,!0);return $v({front1:{x:a.x,z:a.z},rear1:{x:l.x,z:l.z},front2:{x:c.x,z:c.z},rear2:{x:d.x,z:d.z}},e)}validateDirectedContinuity(){const t=[];for(const e of this.allEdges)for(const n of[1,-1]){const i=n===1?e.endNodeId:e.startNodeId,o=this.getNextDirectedEdge(e.id,n);if(o){const r=this.edgesById.get(o.edgeId);if(!r)t.push(`Edge ${e.id}/${n} -> missing edge ${o.edgeId}`);else{const a=o.forward===1?r.startNodeId:r.endNodeId;a!==i&&t.push(`Edge ${e.id}/${n} exit node ${i} != ${o.edgeId}/${o.forward} entry node ${a}`);const l=this.sampleEdge(e.id,n,e.length),c=this.sampleEdge(o.edgeId,o.forward,0),d=l.tangentX*c.tangentX+l.tangentZ*c.tangentZ;d<=0&&t.push(`Edge ${e.id}/${n} -> ${o.edgeId}/${o.forward} tangent reversal (dot=${d.toFixed(3)})`)}}}for(const e of this.allSwitches){const n=this.edgesById.get(e.stemEdgeId);if(!n){t.push(`Switch ${e.id} references missing stem edge ${e.stemEdgeId}`);continue}const i=this.sampleEdge(e.stemEdgeId,e.stemForward,n.length);for(const o of e.branches){const r=this.edgesById.get(o.edgeId);if(!r){t.push(`Switch ${e.id} branch references missing edge ${o.edgeId}`);continue}const a=o.forward===1?r.startNodeId:r.endNodeId;a!==e.nodeId&&t.push(`Switch ${e.id} node ${e.nodeId} != branch ${o.edgeId}/${o.forward} entry node ${a}`);const l=this.sampleEdge(o.edgeId,o.forward,0),c=i.tangentX*l.tangentX+i.tangentZ*l.tangentZ;c<=0&&t.push(`Switch ${e.id} branch ${o.edgeId}/${o.forward} tangent reversal (dot=${c.toFixed(3)})`)}}return t}getRouteEdgeIdsAhead(t,e=400){const n=new Set,i=this.edgesById.get(t.edgeId);if(!i)return n;n.add(t.edgeId);let o=t.edgeId,r=t.forward,a=Math.max(0,i.length-t.offsetOnEdge),l=0,c=0;for(;a<e&&c++<128;){const d=this.peekNext(t,l++,o,r);if(!d)break;n.add(d.edgeId);const h=this.edgesById.get(d.edgeId);if(!h)break;a+=h.length,o=d.edgeId,r=d.forward}return n}isSwitchOccupied(t,e){const n=this.switchesById.get(e);if(!n)return!1;const i=this.edgesById.get(t.edgeId);if(!i)return!1;let o=t.edgeId,r=t.forward,a=i.length-t.offsetOnEdge,l=0;for(;a<=Fr&&l++<16;){if(o===n.stemEdgeId&&r===n.stemForward)return!0;const f=this.getNextDirectedEdge(o,r);if(!f)break;o=f.edgeId,r=f.forward;const g=this.edgesById.get(o);a+=g.length}let c=t.edgeId,d=t.forward,h=t.offsetOnEdge,u=t.passedEdges.length-1;for(l=0;h<=Fr&&l++<16;){const f=u>=0?t.passedEdges[u--]:this.findBackwardEdge(c,d);if(!f)break;if(f.edgeId===n.stemEdgeId&&f.forward===n.stemForward)return!0;c=f.edgeId,d=f.forward;const g=this.edgesById.get(c);h+=g.length}return!1}findUpcomingSwitch(t,e=qc){for(const c of this.allSwitches)if(this.isSwitchOccupied(t,c.id)){const d=c.branches[c.activeBranchIndex]??c.branches[0];return{switchId:c.id,distanceMeters:0,direction:d.direction,activeBranchIndex:c.activeBranchIndex,branchCount:c.branches.length,locked:!0}}const n=this.edgesById.get(t.edgeId);if(!n)return null;let i=t.edgeId,o=t.forward,r=n.length-t.offsetOnEdge,a=0;const l=e+lo;for(;r<=l&&a++<64;){const c=this.switchByStem.get(sn(i,o));if(c){const u=c.branches[c.activeBranchIndex]??c.branches[0],f=Math.max(0,Math.round(r-lo));return{switchId:c.id,distanceMeters:f,direction:u.direction,activeBranchIndex:c.activeBranchIndex,branchCount:c.branches.length,locked:r<=Fr}}const d=this.getNextDirectedEdge(i,o);if(!d)break;i=d.edgeId,o=d.forward;const h=this.edgesById.get(i);r+=h.length}return null}setSwitchBranch(t,e,n){const i=this.switchesById.get(t);if(!i)return{switched:!1,switchId:null,reason:"none_ahead"};if(n&&this.isSwitchOccupied(n,t))return{switched:!1,switchId:t,reason:"occupied"};const o=i.branches.length,r=(e%o+o)%o;return i.activeBranchIndex=r,{switched:!0,switchId:t,reason:"switched",newDirection:i.branches[r].direction,activeBranchIndex:r}}toggleNextSwitch(t,e=qc){const n=this.findUpcomingSwitch(t,e);return n?n.locked?{switched:!1,switchId:n.switchId,reason:"occupied"}:this.setSwitchBranch(n.switchId,n.activeBranchIndex+1,t):{switched:!1,switchId:null,reason:"none_ahead"}}distanceToDeadEndForward(t,e){const n=this.edgesById.get(t.edgeId);if(!n)return 0;let i=n.length-t.offsetOnEdge,o=t.edgeId,r=t.forward,a=0;for(;i<e&&a++<32;){const l=this.getNextDirectedEdge(o,r);if(!l)return i;o=l.edgeId,r=l.forward,i+=this.edgesById.get(o).length}return 1/0}distanceToDeadEndBackward(t,e){let n=t.offsetOnEdge,i=t.edgeId,o=t.forward,r=t.passedEdges.length-1,a=0;for(;n<e&&a++<32;){const l=r>=0?t.passedEdges[r--]:this.findBackwardEdge(i,o);if(!l)return n;i=l.edgeId,o=l.forward,n+=this.edgesById.get(i).length}return 1/0}commitAheadPath(t){const e=this.edgesById.get(t.edgeId);if(!e)return t;let n=Math.max(0,e.length-t.offsetOnEdge),i=t.edgeId,o=t.forward;const r=[];for(const l of t.aheadEdges??[]){if(n>Kv)break;const c=this.edgesById.get(l.edgeId);if(!c)break;r.push({edgeId:l.edgeId,forward:l.forward}),i=l.edgeId,o=l.forward,n+=c.length}let a=0;for(;n<jv&&a++<32;){const l=this.getNextDirectedEdge(i,o);if(!l)break;const c=this.edgesById.get(l.edgeId);if(!c)break;r.push({edgeId:l.edgeId,forward:l.forward}),i=l.edgeId,o=l.forward,n+=c.length}return{edgeId:t.edgeId,forward:t.forward,offsetOnEdge:t.offsetOnEdge,passedEdges:t.passedEdges,aheadEdges:r}}advanceAlongPath(t,e){let n=t.edgeId,i=t.forward,o=t.offsetOnEdge;const r=[...t.passedEdges],a=[...t.aheadEdges??[]],l=()=>{var f;let h=0,u=r.length;for(let g=r.length-1;g>=0;g--){const v=((f=this.edgesById.get(r[g].edgeId))==null?void 0:f.length)??0;if(h+=v,u=g,h>=qv)break}u>0&&r.splice(0,u)};if(e>=0){let h=o+e,u=this.edgesById.get(n),f=0;for(;h>u.length&&f++<32;){const g=a.length>0?a.shift():this.getNextDirectedEdge(n,i);if(!g){h=u.length;break}r.push({edgeId:n,forward:i}),h-=u.length,n=g.edgeId,i=g.forward,u=this.edgesById.get(n)}return l(),this.commitAheadPath({edgeId:n,forward:i,offsetOnEdge:Math.max(0,Math.min(u.length,h)),passedEdges:r,aheadEdges:a})}let c=-e;if(o>=c)return this.commitAheadPath({edgeId:n,forward:i,offsetOnEdge:o-c,passedEdges:r,aheadEdges:a});c-=o;let d=0;for(;c>0&&d++<32;){const h=r.length>0?r.pop():this.findBackwardEdge(n,i);if(!h)return this.commitAheadPath({edgeId:n,forward:i,offsetOnEdge:0,passedEdges:r,aheadEdges:a});a.unshift({edgeId:n,forward:i});const u=this.edgesById.get(h.edgeId);if(n=h.edgeId,i=h.forward,c<=u.length)return this.commitAheadPath({edgeId:n,forward:i,offsetOnEdge:u.length-c,passedEdges:r,aheadEdges:a});c-=u.length}return this.commitAheadPath({edgeId:n,forward:i,offsetOnEdge:0,passedEdges:r,aheadEdges:a})}advancePosition(t,e){return this.advanceAlongPath(t,e)}computeCurveRadiusMeters(t){const n=[-5,0,5];let i=0,o=0;for(const a of n){const l=this.sampleFromPosition(t,a-14),c=this.sampleFromPosition(t,a),d=this.sampleFromPosition(t,a+14),h=Math.hypot(c.x-l.x,c.z-l.z),u=Math.hypot(d.x-c.x,d.z-c.z),f=Math.hypot(d.x-l.x,d.z-l.z);if(h<6||u<6||f<8)continue;const v=2*Math.abs((c.x-l.x)*(d.z-l.z)-(c.z-l.z)*(d.x-l.x))/(h*u*f);i+=v,o++}if(o===0)return 1/0;const r=i/o;return r>1e-5?1/r:1/0}getSpeedLimitAtPosition(t,e={},n){const i={...vs,...e},o=this.computeCurveRadiusMeters(t),r=this.findUpcomingSwitch(t,28);if(r&&(r.locked||r.distanceMeters<=6))return{limitKmh:i.switchCurveSpeedLimitKmh,reason:"switch",curveRadiusMeters:o,inSwitchZone:!0};const a=i.sharpCurveRadiusMeters,l=a+4,c=i.mediumCurveRadiusMeters,d=c+6;return(n===i.switchCurveSpeedLimitKmh?o<=l:o<a)?{limitKmh:i.switchCurveSpeedLimitKmh,reason:"curve",curveRadiusMeters:o,inSwitchZone:!1}:(n===i.mediumCurveSpeedLimitKmh?o<=d:o<c)?{limitKmh:i.mediumCurveSpeedLimitKmh,reason:"curve",curveRadiusMeters:o,inSwitchZone:!1}:{limitKmh:i.standardSpeedLimitKmh,reason:"normal",curveRadiusMeters:o,inSwitchZone:!1}}findUpcomingSpeedLimitReduction(t,e,n=75,i={}){const o={...vs,...i};let r=null;if(e>o.switchCurveSpeedLimitKmh){const l=this.findUpcomingSwitch(t,n);l&&!l.locked&&l.distanceMeters>6&&(r={limitKmh:o.switchCurveSpeedLimitKmh,distanceMeters:Math.max(1,Math.round(l.distanceMeters-5)),reason:"switch"})}const a=6;for(let l=a;l<=n;l+=a){const c=this.advancePosition(t,l),d=this.getSpeedLimitAtPosition(c,i);if(d.limitKmh<e){const h={limitKmh:d.limitKmh,distanceMeters:Math.round(l),reason:d.reason==="switch"?"switch":"curve"};(!r||h.distanceMeters<r.distanceMeters)&&(r=h);break}}return r}stepTram(t,e,n,i={}){const o={...vs,...i},r=Math.max(0,Math.min(.1,n));if(r===0)return t;const a=this.getSpeedLimitAtPosition(t.position,i,t.speedLimitKmh);let l=t.speedLimitKmh,c=a.limitKmh,d=0,h=Math.max(0,t.speedLimitGraceRemainingSec-r);if(e.speedLimitKmh!==void 0)l=e.speedLimitKmh,c=e.speedLimitKmh,d=0;else if(a.limitKmh!==t.speedLimitKmh){const b=t.pendingSpeedLimitKmh===a.limitKmh?t.pendingSpeedLimitDurationSec+r:r,x=a.inSwitchZone?.15:a.limitKmh<t.speedLimitKmh?1:.6;b>=x?(a.limitKmh<t.speedLimitKmh&&(h=2.5),l=a.limitKmh,c=a.limitKmh,d=0):(c=a.limitKmh,d=b)}const u=e.inSwitchOrCurveZone??(l<o.standardSpeedLimitKmh||a.inSwitchZone),f=e.suppressOverspeedPenalty??h>0,g=Gv(t.speed,{...e,passengerCount:e.passengerCount??t.passengerCount,speedLimitKmh:l,inSwitchOrCurveZone:u,suppressOverspeedPenalty:f},r,o,t.controller,t.acceleration,t.comfort);let v=g.speed,m=v*r;if(m>0){const b=this.distanceToDeadEndForward(t.position,o.trackEndMargin+m+1);if(b<1/0){const x=Math.max(0,b-o.trackEndMargin);m>=x&&(m=x,v=0)}}else if(m<0){const b=this.distanceToDeadEndBackward(t.position,o.trackEndMargin-m+1);if(b<1/0){const x=Math.max(0,b-o.trackEndMargin);-m>=x&&(m=-x,v=0)}}const p=this.advancePosition(t.position,m),y=this.findUpcomingSpeedLimitReduction(p,l,75,i);return{position:p,speed:v,throttle:g.throttle,controller:g.controller,acceleration:g.acceleration,jerk:g.jerk,passengerCount:g.passengerCount,comfort:g.comfort,speedLimitKmh:g.speedLimitKmh,pendingSpeedLimitKmh:c,pendingSpeedLimitDurationSec:d,speedLimitGraceRemainingSec:h,upcomingSpeedLimit:y,overspeed:g.overspeed,inSwitchOrCurveZone:u,magneticBrakeActive:g.magneticBrakeActive,braking:g.braking,emergencyBrake:g.emergencyBrake}}findInitialSpawnPosition(t={x:205,z:-222},e=48){if(this.allEdges.length===0)throw new Error("TrackNetwork has no drivable edges.");let n=null;for(const a of this.allSwitches){if(Math.hypot(a.x-t.x,a.z-t.z)>350)continue;const c=this.edgesById.get(a.stemEdgeId);if(!c||c.oneway&&a.stemForward===-1)continue;const d=e+lo,h={edgeId:a.stemEdgeId,forward:a.stemForward,offsetOnEdge:c.length,passedEdges:[]},u=this.advancePosition(h,-d);if(this.distanceToDeadEndBackward(u,20)<14)continue;const g=this.sampleFromPosition(u,0),v=Math.hypot(g.x-t.x,g.z-t.z);(!n||v<n.score)&&(n={pos:u,score:v})}if(n)return n.pos;let i=this.allEdges[0],o=1/0,r=0;for(const a of this.allEdges){const l=Vr(t.x,t.z,a.points);l<o&&(o=l,i=a,r=a.length*.5)}return{edgeId:i.id,forward:1,offsetOnEdge:r,passedEdges:[]}}getDirectedOutgoingOptions(t,e){const n=sn(t,e),i=this.switchByStem.get(n);if(i)return i.branches.map(r=>({edgeId:r.edgeId,forward:r.forward}));const o=this.transitions.get(n);return o?[...o.candidates]:[]}getReachableStops(t,e,n=35){const i=new Map,o=sn(t.edgeId,t.forward);if(!this.edgesById.get(t.edgeId))return[];const a=[{edgeId:t.edgeId,forward:t.forward,dist:0}];i.set(o,0);let l=0;for(;l<a.length;){const d=a[l++],h=this.edgesById.get(d.edgeId),u=d.dist+(d.edgeId===t.edgeId&&d.forward===t.forward?Math.max(0,h.length-t.offsetOnEdge):h.length);for(const f of this.getDirectedOutgoingOptions(d.edgeId,d.forward)){const g=sn(f.edgeId,f.forward);i.has(g)||(i.set(g,u),a.push({edgeId:f.edgeId,forward:f.forward,dist:u}))}}const c=new Map;for(const d of e){const h=d.name.trim();if(!h)continue;let u=1/0,f=1/0;for(const g of a){const v=this.edgesById.get(g.edgeId),m=Vr(d.x,d.z,v.points);m<=n&&(m<u||g.dist<f)&&(m<u-2||g.dist<f)&&(u=m,f=g.dist)}if(u<=n){const g=h.toLowerCase(),v=c.get(g);(!v||f<v.routeDist)&&c.set(g,{stop:{id:d.id,name:h,x:d.x,z:d.z},routeDist:f,lateral:u})}}return Array.from(c.values()).sort((d,h)=>d.routeDist-h.routeDist).map(d=>d.stop)}computeRouteGuidance(t,e,n=35){const i=this.sampleFromPosition(t,0),o=Math.hypot(e.x-i.x,e.z-i.z);if(o<=28)return{targetStopName:e.name,reachable:!0,arrived:!0,totalDistanceMeters:Math.round(o),nextSwitchId:null,nextSwitchDistanceMeters:null,requiredBranchIndex:null,requiredDirection:null,alreadyAligned:!0,instructionText:`Cíl dosažen: ${e.name}`};const r=new Map,a=new Map,l=new Map,c=new Set,d=sn(t.edgeId,t.forward);r.set(d,0),l.set(d,{edgeId:t.edgeId,forward:t.forward});const h=[{key:d,cost:0}];let u=null,f=1/0;for(;h.length>0;){h.sort((C,S)=>C.cost-S.cost);const{key:p,cost:y}=h.shift();if(c.has(p))continue;c.add(p);const b=l.get(p),x=this.edgesById.get(b.edgeId);if(Vr(e.x,e.z,x.points)<=n){const C=this.findOffsetAlongDirectedEdge(x,b.forward,e.x,e.z);if(p!==d||C>=t.offsetOnEdge-5){const _=p===d?Math.max(0,C-t.offsetOnEdge):y+C;_<f&&(f=_,u=p);break}}const M=p===d?Math.max(0,x.length-t.offsetOnEdge):x.length,T=y+M;for(const C of this.getDirectedOutgoingOptions(b.edgeId,b.forward)){const S=sn(C.edgeId,C.forward);if(c.has(S))continue;const _=r.get(S)??1/0;T<_&&(r.set(S,T),a.set(S,p),l.set(S,C),h.push({key:S,cost:T}))}}if(!u)return{targetStopName:e.name,reachable:!1,arrived:!1,totalDistanceMeters:null,nextSwitchId:null,nextSwitchDistanceMeters:null,requiredBranchIndex:null,requiredDirection:null,alreadyAligned:!1,instructionText:`Cíl ${e.name} není z této větve dostupný`};const g=[];let v=u;for(;v;)g.push(l.get(v)),v=a.get(v);g.reverse();let m=this.edgesById.get(t.edgeId).length-t.offsetOnEdge;for(let p=0;p<g.length-1;p++){const y=g[p],b=g[p+1],x=this.switchByStem.get(sn(y.edgeId,y.forward));if(x){const E=x.branches.findIndex(M=>M.edgeId===b.edgeId&&M.forward===b.forward);if(E>=0){const M=x.branches[E].direction,T=x.activeBranchIndex===E,C=Math.max(0,Math.round(m-lo)),S=Ho(M),_=ml(M);return{targetStopName:e.name,reachable:!0,arrived:!1,totalDistanceMeters:Math.round(f),nextSwitchId:x.id,nextSwitchDistanceMeters:C,requiredBranchIndex:E,requiredDirection:M,alreadyAligned:T,instructionText:T?`Cíl ${e.name} (${Math.round(f)} m): výhybka správně (${S} ${_})`:`Cíl ${e.name}: přehoďte výhybku (${C} m) na ${S} ${_} [G]`}}}m+=this.edgesById.get(b.edgeId).length}return{targetStopName:e.name,reachable:!0,arrived:!1,totalDistanceMeters:Math.round(f),nextSwitchId:null,nextSwitchDistanceMeters:null,requiredBranchIndex:null,requiredDirection:null,alreadyAligned:!0,instructionText:`Cíl ${e.name}: pokračujte přímo (${Math.round(f)} m)`}}findOffsetAlongDirectedEdge(t,e,n,i){let o=1/0,r=0;for(let a=0;a<t.points.length-1;a++){const l=t.points[a],c=t.points[a+1],d=c.x-l.x,h=c.z-l.z,u=d*d+h*h;let f=0;u>1e-8&&(f=Math.max(0,Math.min(1,((n-l.x)*d+(i-l.z)*h)/u)));const g=l.x+d*f,v=l.z+h*f,m=(n-g)*(n-g)+(i-v)*(i-v);if(m<o){o=m;const p=t.cumulativeLengths[a+1]-t.cumulativeLengths[a];r=t.cumulativeLengths[a]+p*f}}return e===1?r:t.length-r}computeStopAnnouncement(t,e,n,i){const a=[];for(let h=-80;h<=1500;h+=4){const u=this.sampleFromPosition(t,h),f=a[a.length-1];(!f||Math.hypot(u.x-f.x,u.z-f.z)>=.2)&&a.push({x:u.x,z:u.z})}if(a.length<2)return{currentStopName:null,nextStopName:null,nextStopDistanceMeters:null,atStop:!1,announcementText:"Trasa DPO Ostrava"};const l=new Gc(a,0),c=this.sampleFromPosition(t,0),d=l.findClosestDistance(c.x,c.z);return Vv(l,d,e,n,i)}getOrderedActiveRouteStops(t,e,n=3500){const o=[];for(let d=-30;d<=n;d+=5){const h=this.sampleFromPosition(t,d),u=o[o.length-1];(!u||Math.hypot(h.x-u.x,h.z-u.z)>=.25)&&o.push({x:h.x,z:h.z})}if(o.length<2)return[];const r=new Gc(o,0),a=this.sampleFromPosition(t,0),l=r.findClosestDistance(a.x,a.z),c=[];for(const d of e){const h=d.name.trim();if(!h)continue;const u=r.findClosestDistance(d.x,d.z),f=r.sampleAtDistance(u),g=Math.hypot(d.x-f.x,d.z-f.z);if(g>26)continue;const v=u-l;if(v<-22)continue;const m=c.findIndex(y=>y.stop.name.toLowerCase()===h.toLowerCase()&&Math.abs(y.distanceMeters-v)<70),p={stop:{id:d.id,name:h,x:d.x,z:d.z},distanceMeters:v,lateralMeters:g};m>=0?g<c[m].lateralMeters&&(c[m]=p):c.push(p)}return c.sort((d,h)=>d.distanceMeters-h.distanceMeters),c}}function Yv(s,t,e){const n=[],i=s.length,o=Math.min(e,i),r=4;for(let a=0;a<=r;a++){const l=o*a/r,c=t===1?l:i-l;n.push(hs(s.points,s.cumulativeLengths,c))}return n}const Pi=24,Kc=6,Zv=1.1,Hr=7.5;function $a(s){const t=Math.round(s);if(t===0)return"0:00";const e=t<0?"-":"+",n=Math.abs(t),i=Math.floor(n/60),o=n%60;return`${e}${i}:${o.toString().padStart(2,"0")}`}function Jv(s){const t=Math.round(s),e=$a(t);return t<-5?{kind:"ahead",label:"Předstih",displayText:`Předstih ${e}`,color:"#38bdf8"}:t<=15?{kind:"on_time",label:"Na čas",displayText:t===0?"Na čas":`Na čas ${e}`,color:"#4ade80"}:t<=45?{kind:"minor_delay",label:"Zpoždění",displayText:`Zpoždění ${e}`,color:"#fb923c"}:{kind:"major_delay",label:"Zpoždění",displayText:`Zpoždění ${e}`,color:"#f87171"}}class Qv{constructor(t={}){w(this,"lineLabel");w(this,"boardingDurationSec");w(this,"elapsedShiftSec",0);w(this,"doorPhase","closed");w(this,"boardingRemainingSec",0);w(this,"boardingTotalSec",Kc);w(this,"doorClosingRemainingSec",0);w(this,"passengerCount");w(this,"driverScore",100);w(this,"stopsServiced",0);w(this,"onTimeStopsServiced",0);w(this,"delayedStopsServiced",0);w(this,"totalPassengersServiced",0);w(this,"violationsCount",0);w(this,"lastViolationText",null);w(this,"lastViolationTimeSec",-1/0);w(this,"lastScheduleDeviationSec",0);w(this,"scheduledStops",[]);w(this,"servicedStopNames",new Set);w(this,"activeStop",null);w(this,"pendingBoardingStop",null);w(this,"livePassengerAppliedForStop",!1);w(this,"lastSnapshot",null);this.lineLabel=t.lineLabel??"Linka 2 • Centrum",this.boardingDurationSec=t.boardingDurationSec??Kc,this.boardingTotalSec=this.boardingDurationSec,this.passengerCount=t.initialPassengers??28}resetShift(t,e,n){this.lineLabel=t,this.elapsedShiftSec=0,this.doorPhase="closed",this.boardingRemainingSec=0,this.doorClosingRemainingSec=0,n!==void 0&&Number.isFinite(n)&&(this.passengerCount=Math.max(0,Math.min(220,Math.round(n)))),this.driverScore=100,this.stopsServiced=0,this.onTimeStopsServiced=0,this.delayedStopsServiced=0,this.totalPassengersServiced=0,this.violationsCount=0,this.lastViolationText=null,this.lastViolationTimeSec=-1/0,this.servicedStopNames.clear(),this.activeStop=null,this.pendingBoardingStop=null,this.livePassengerAppliedForStop=!1,this.lastScheduleDeviationSec=0,this.lastSnapshot=null,this.scheduledStops=this.buildScheduleEntries(e,0)}initializeSchedule(t){this.scheduledStops=this.buildScheduleEntries(t,0)}applyLivePassengerDelta(t){return t===0?this.passengerCount:(this.passengerCount=Math.max(0,Math.min(180,this.passengerCount+t)),this.pendingBoardingStop&&(this.livePassengerAppliedForStop=!0),this.passengerCount)}recordBoardedPassengers(t){const e=Math.max(0,Math.round(Number.isFinite(t)?t:0));e>0&&(this.totalPassengersServiced+=e)}recordViolation(t,e){this.driverScore=Math.max(0,this.driverScore-Math.max(0,t)),this.violationsCount++,this.lastViolationText=e,this.lastViolationTimeSec=this.elapsedShiftSec}syncRouteStops(t){const e=new Map;for(const r of this.scheduledStops)e.set(r.name.trim().toLowerCase(),r);const n=[];let i=0,o=this.elapsedShiftSec;for(let r=0;r<t.length;r++){const a=t[r],l=a.stop.name.trim().toLowerCase();if(this.servicedStopNames.has(l))continue;const c=Math.max(0,a.distanceMeters),d=e.get(l);let h;if(d)h=d.targetArrivalSec;else if(n.length===0&&c<=Pi)h=o;else{const u=Math.max(0,c-i),f=Math.max(15,u/Hr),g=n.length===0?0:10;h=o+g+f}n.push({stopId:a.stop.id,name:a.stop.name,x:a.stop.x,z:a.stop.z,targetArrivalSec:h}),i=c,o=h}this.scheduledStops=n}buildScheduleEntries(t,e){const n=[];let i=0,o=e;for(let r=0;r<t.length;r++){const a=t[r],l=a.stop.name.trim().toLowerCase();if(this.servicedStopNames.has(l))continue;const c=Math.max(0,a.distanceMeters);let d;if(n.length===0&&c<=Pi)d=e;else{const h=Math.max(0,c-i),u=Math.max(15,h/Hr),f=n.length===0?0:10;d=o+f+u}n.push({stopId:a.stop.id,name:a.stop.name,x:a.stop.x,z:a.stop.z,targetArrivalSec:d}),i=c,o=d}return n}requestToggleDoors(t){if(this.doorPhase==="closing")return{ok:!1,event:"blocked_already_closing",message:"Dveře se již zavírají…"};if(this.doorPhase==="open")return this.boardingRemainingSec>.05?{ok:!1,event:"blocked_boarding",message:`Probíhá nástup cestujících (zbývá ${Math.ceil(this.boardingRemainingSec)} s)`}:(this.doorPhase="closing",this.doorClosingRemainingSec=Zv,{ok:!0,event:"closing_started",message:"Výstraha dveří — zavírání…"});if(Math.abs(t)>=.35)return{ok:!1,event:"blocked_moving",message:"Zastavte tramvaj před otevřením dveří"};if(this.doorPhase="open",this.activeStop){const e=this.activeStop.name.toLowerCase();if(!this.servicedStopNames.has(e)){const n=this.scheduledStops.find(o=>o.name.toLowerCase()===e),i=n?this.elapsedShiftSec-n.targetArrivalSec:0;return this.boardingRemainingSec=this.boardingDurationSec,this.boardingTotalSec=this.boardingDurationSec,this.pendingBoardingStop={stopId:this.activeStop.stopId,name:this.activeStop.name,arrivalDeviationSec:i},this.livePassengerAppliedForStop=!1,{ok:!0,event:"opened",message:`Zastávka ${this.activeStop.name} — nástup a výstup`}}}return this.boardingRemainingSec=0,{ok:!0,event:"opened",message:"Dveře otevřeny"}}step(t,e,n,i,o,r,a="E"){const l=Math.max(0,Math.min(.25,t));this.elapsedShiftSec+=l,this.scheduledStops.length===0&&i.length>0&&this.initializeSchedule(i);for(const b of Array.from(this.servicedStopNames)){const x=i.find(E=>E.stop.name.toLowerCase()===b);x&&Math.hypot(x.stop.x-e.x,x.stop.z-e.z)>55&&this.servicedStopNames.delete(b)}let c=null,d=Pi;for(const b of i){const x=Math.hypot(b.stop.x-e.x,b.stop.z-e.z);(Math.abs(b.distanceMeters)<=Pi||x<=Pi)&&x<=d&&(d=x,c=b.stop)}if(this.activeStop=c?{stopId:c.id,name:c.name,x:c.x,z:c.z}:null,this.doorPhase==="open"&&this.boardingRemainingSec>0&&(this.boardingRemainingSec=Math.max(0,this.boardingRemainingSec-l),this.boardingRemainingSec===0&&this.pendingBoardingStop)){const b=this.pendingBoardingStop;if(this.pendingBoardingStop=null,this.servicedStopNames.add(b.name.toLowerCase()),this.stopsServiced++,!this.livePassengerAppliedForStop){const T=Math.abs(b.stopId)%15-4;this.passengerCount=Math.max(6,Math.min(145,this.passengerCount+T)),this.totalPassengersServiced+=Math.max(6,Math.abs(b.stopId)%10+6)}this.livePassengerAppliedForStop=!1;const x=Math.abs(b.arrivalDeviationSec);x<=15?this.onTimeStopsServiced++:this.delayedStopsServiced++;const E=x<=10?5:x<=30?2:-4,M=r>=85?2:r>=65?0:-4;this.driverScore=Math.max(0,Math.min(200,this.driverScore+E+M))}this.doorPhase==="closing"&&(this.doorClosingRemainingSec=Math.max(0,this.doorClosingRemainingSec-l),this.doorClosingRemainingSec===0&&(this.doorPhase="closed")),o&&l>0&&(this.driverScore=Math.max(0,this.driverScore-2*l));const h=i.find(b=>!this.servicedStopNames.has(b.stop.name.trim().toLowerCase())),u=(h&&this.scheduledStops.some(b=>b.name.trim().toLowerCase()===h.stop.name.trim().toLowerCase())?h:i.find(b=>!this.servicedStopNames.has(b.stop.name.trim().toLowerCase())&&this.scheduledStops.some(x=>x.name.trim().toLowerCase()===b.stop.name.trim().toLowerCase())))??void 0,f=u?this.scheduledStops.find(b=>b.name.trim().toLowerCase()===u.stop.name.trim().toLowerCase()):void 0;let g=this.lastScheduleDeviationSec;if(u&&f){const b=Math.max(0,u.distanceMeters),x=b<=Pi?this.elapsedShiftSec:this.elapsedShiftSec+b/Hr;g=Math.round(x-f.targetArrivalSec),this.lastScheduleDeviationSec=g}let v="driving",m=h?`Další zastávka: ${h.stop.name} (${Math.max(0,Math.round(h.distanceMeters))} m)`:"Volná trať DPO Ostrava";this.doorPhase==="closing"?(v="closing",m="Výstraha dveří — zavírání…"):this.doorPhase==="open"?this.boardingRemainingSec>0?(v="boarding",m=`Nástup cestujících: ${Math.ceil(this.boardingRemainingSec)} s`):(v="ready_to_close",m=`Nástup dokončen — zavřete dveře (${a})`):this.activeStop&&!this.servicedStopNames.has(this.activeStop.name.toLowerCase())&&Math.abs(n)<.35&&(v="in_zone_ready",m=`Ve stanici ${this.activeStop.name} — otevřete dveře (${a})`);const p=this.lastViolationText&&this.elapsedShiftSec-this.lastViolationTimeSec<=8?this.lastViolationText:null,y={lineLabel:this.lineLabel,elapsedShiftSec:this.elapsedShiftSec,doorPhase:this.doorPhase,doorsOpen:this.doorPhase!=="closed",stopCyclePhase:v,boardingRemainingSec:this.boardingRemainingSec,boardingTotalSec:this.boardingTotalSec,activeStopId:this.activeStop?this.activeStop.stopId:null,activeStopName:this.activeStop?this.activeStop.name:null,nextScheduledStopName:h?h.stop.name:null,nextScheduledStopDistanceMeters:h?Math.max(0,Math.round(h.distanceMeters)):null,scheduleDeviationSec:g,formattedDeviation:$a(g),passengerCount:this.passengerCount,driverScore:Math.round(this.driverScore),stopsServiced:this.stopsServiced,onTimeStopsServiced:this.onTimeStopsServiced,delayedStopsServiced:this.delayedStopsServiced,totalPassengersServiced:this.totalPassengersServiced,violationsCount:this.violationsCount,lastViolationText:p,stopCycleMessage:m};return this.lastSnapshot=y,y}getSnapshot(){return this.lastSnapshot?{...this.lastSnapshot,passengerCount:this.passengerCount,driverScore:Math.round(this.driverScore),stopsServiced:this.stopsServiced,onTimeStopsServiced:this.onTimeStopsServiced,delayedStopsServiced:this.delayedStopsServiced,totalPassengersServiced:this.totalPassengersServiced,violationsCount:this.violationsCount}:{lineLabel:this.lineLabel,elapsedShiftSec:this.elapsedShiftSec,doorPhase:this.doorPhase,doorsOpen:this.doorPhase!=="closed",stopCyclePhase:"driving",boardingRemainingSec:this.boardingRemainingSec,boardingTotalSec:this.boardingTotalSec,activeStopId:null,activeStopName:null,nextScheduledStopName:null,nextScheduledStopDistanceMeters:null,scheduleDeviationSec:this.lastScheduleDeviationSec,formattedDeviation:$a(this.lastScheduleDeviationSec),passengerCount:this.passengerCount,driverScore:Math.round(this.driverScore),stopsServiced:this.stopsServiced,onTimeStopsServiced:this.onTimeStopsServiced,delayedStopsServiced:this.delayedStopsServiced,totalPassengersServiced:this.totalPassengersServiced,violationsCount:this.violationsCount,lastViolationText:null,stopCycleMessage:"Volná trať DPO Ostrava"}}}const tx=new Set(["primary","secondary","tertiary","residential","unclassified"]),ex={primary:5,secondary:4,tertiary:3,unclassified:2,residential:1},nx=12.5,ix=11,sx=24,ox=9,Yc=2.45,Zc=3.6,rx=15,ax=25,lx=6.5,cx=5/3.6;function vl(s){switch(s){case"straight":return{topLeft:!1,topCenter:!0,topRight:!1,bottomCenter:!0};case"left":return{topLeft:!0,topCenter:!1,topRight:!1,bottomCenter:!0};case"right":return{topLeft:!1,topCenter:!1,topRight:!0,bottomCenter:!0};case"stop":default:return{topLeft:!0,topCenter:!1,topRight:!0,bottomCenter:!1}}}function dx(s){switch(s){case"straight":return"Jízda přímo";case"left":return"Jízda vlevo";case"right":return"Jízda vpravo";case"stop":default:return"Stůj"}}function hx(s,t,e,n,i,o,r,a){const l=e-s,c=n-t,d=r-i,h=a-o,u=l*h-c*d;if(Math.abs(u)<1e-6)return null;const f=i-s,g=o-t,v=(f*h-g*d)/u,m=(f*c-g*l)/u;return v>=0&&v<=1&&m>=0&&m<=1?{x:s+l*v,z:t+c*v,t:v,u:m}:null}function ux(s,t,e){const n=((s+t.phaseOffsetSec)%t.cycleDurationSec+t.cycleDurationSec)%t.cycleDurationSec,i=t.tramDurationSec,o=i+t.intergreenClearSec,r=o+t.intergreenReadySec,a=r+t.roadDurationSec;return n<i?{tramAspect:e==="stop"?"straight":e,roadAspect:"red"}:n<o?{tramAspect:"stop",roadAspect:"red"}:n<r?{tramAspect:"stop",roadAspect:"red_amber"}:n<a?{tramAspect:"stop",roadAspect:"green"}:{tramAspect:"stop",roadAspect:"amber"}}class Go{constructor(t,e){w(this,"network");w(this,"intersections");w(this,"tramApproachesByEdge",new Map);w(this,"tramApproachesById",new Map);w(this,"intersectionsById",new Map);w(this,"lastViolationBySignal",new Map);w(this,"legalGreenEntries",new Set);w(this,"simTimeSec",0);this.network=t,this.intersections=e;for(const n of e){this.intersectionsById.set(n.id,n);for(const i of n.tramApproaches){this.tramApproachesById.set(i.signalId,i);const o=`${i.edgeId}:${i.forward}`,r=this.tramApproachesByEdge.get(o);r?r.push(i):this.tramApproachesByEdge.set(o,[i])}}this.step(0)}static fromNetworkAndRoads(t,e,n=[]){const i=t.getEdges(),o=e.filter(u=>tx.has(u.highway)&&u.points.length>=2),r=[];for(const u of i){let f=1/0,g=-1/0,v=1/0,m=-1/0;for(const p of u.points)p.x<f&&(f=p.x),p.x>g&&(g=p.x),p.z<v&&(v=p.z),p.z>m&&(m=p.z);for(const p of o){let y=1/0,b=-1/0,x=1/0,E=-1/0;for(const[M,T]of p.points)M<y&&(y=M),M>b&&(b=M),T<x&&(x=T),T>E&&(E=T);if(!(g<y||f>b||m<x||v>E))for(let M=0;M<u.points.length-1;M++){const T=u.points[M],C=u.points[M+1],S=u.cumulativeLengths[M],_=u.cumulativeLengths[M+1]-S;for(let R=0;R<p.points.length-1;R++){const[L,k]=p.points[R],[z,F]=p.points[R+1],H=hx(T.x,T.z,C.x,C.z,L,k,z,F);if(!H)continue;const X=C.x-T.x,G=C.z-T.z,st=z-L,Z=F-k,$=Math.hypot(X,G),it=Math.hypot(st,Z);$<1e-4||it<1e-4||Math.abs((X*st+G*Z)/($*it))>.92||r.push({x:H.x,z:H.z,edgeId:u.id,edgeArc:S+_*H.t,roadId:p.id,roadName:(p.name??"").trim(),highway:p.highway,priority:ex[p.highway]??1,roadSegIndex:R})}}}}r.sort((u,f)=>f.priority-u.priority||u.edgeId-f.edgeId);const a=[];for(const u of r){let f=!1;for(const g of a)if(Math.hypot(u.x-g.x,u.z-g.z)<=38){g.items.push(u);const v=g.items.length;g.x=g.items.reduce((m,p)=>m+p.x,0)/v,g.z=g.items.reduce((m,p)=>m+p.z,0)/v,g.priority=Math.max(g.priority,u.priority),f=!0;break}f||a.push({x:u.x,z:u.z,priority:u.priority,items:[u]})}a.sort((u,f)=>f.priority-u.priority||f.items.length-u.items.length);const l=[];for(const u of a){const f=Math.hypot(u.x,u.z)<700;u.priority<2&&u.items.length<2&&!f||l.some(g=>Math.hypot(g.x-u.x,g.z-u.z)<78)||l.push(u)}const c=new Map;for(const u of o)c.set(u.id,u);const d=new Map;if(n.length>0)for(const u of i){const f=[];for(const g of n){let v=196,m=-1;for(let p=0;p<u.points.length-1;p++){const y=u.points[p],b=u.points[p+1],x=b.x-y.x,E=b.z-y.z,M=x*x+E*E;if(M<1e-6)continue;const T=Math.max(0,Math.min(1,((g.x-y.x)*x+(g.z-y.z)*E)/M)),C=y.x+x*T,S=y.z+E*T,_=(g.x-C)*(g.x-C)+(g.z-S)*(g.z-S);if(_<=v){v=_;const R=u.cumulativeLengths[p+1]-u.cumulativeLengths[p];m=u.cumulativeLengths[p]+R*T}}m>=0&&f.push(m)}f.length>0&&d.set(u.id,f)}const h=[];return l.forEach((u,f)=>{var E;const g=`ix-${f+1}`;let m=((E=u.items.find(M=>M.roadName.length>0))==null?void 0:E.roadName)??"";if(!m&&n.length>0){let M=140;for(const T of n){const C=Math.hypot(T.x-u.x,T.z-u.z);C<M&&(M=C,m=`Křižovatka ${T.name}`)}}m||(m=`Křižovatka #${f+1}`);const p=[],y=new Set;for(const M of u.items){const T=t.getEdge(M.edgeId);if(!T)continue;const C=d.get(T.id)??[],S=T.oneway?[1]:[1,-1];for(const _ of S){const R=_===1?M.edgeArc:T.length-M.edgeArc;let L=R-nx;for(const X of C){const G=_===1?X:T.length-X,st=G+ix+ox;L>=G-sx&&L<st&&(L=st)}if(L<4||L>T.length-4)continue;const k=`${T.id}:${_}`;if(y.has(k))continue;y.add(k);const z=t.sampleEdge(T.id,_,L),F=-z.tangentZ,H=z.tangentX;p.push({signalId:`${g}-tr-${T.id}-${_===1?"f":"r"}`,intersectionId:g,intersectionName:m,edgeId:T.id,forward:_,stopLineOffset:L,crossingOffsetMeters:Math.max(4,R-L),x:z.x,z:z.z,heading:z.heading,forwardX:z.tangentX,forwardZ:z.tangentZ,poleX:z.x+F*Yc,poleZ:z.z+H*Yc})}}const b=[],x=new Set;for(const M of u.items){if(x.has(M.roadId))continue;const T=c.get(M.roadId);if(!T)continue;x.add(M.roadId);const C=T.points[M.roadSegIndex],S=T.points[M.roadSegIndex+1],_=S[0]-C[0],R=S[1]-C[1],L=Math.hypot(_,R);if(L<1e-4)continue;const k=_/L,z=R/L;for(const F of[1,-1]){const H=k*F,X=z*F,G=M.x-H*13,st=M.z-X*13,Z=-X,$=H;b.push({signalId:`${g}-rd-${T.id}-${F===1?"p":"m"}`,intersectionId:g,roadId:T.id,x:G,z:st,travelDirX:H,travelDirZ:X,heading:Math.atan2(H,X),poleX:G+Z*Zc,poleZ:st+$*Zc})}}if(p.length>0&&b.length>0){const M=38+f%3*2;h.push({id:g,name:m,x:u.x,z:u.z,cycleDurationSec:M,phaseOffsetSec:f*7.5%M,tramDurationSec:17,intergreenClearSec:1.5,intergreenReadySec:1.5,roadDurationSec:M-22,amberDurationSec:2,tramAspect:"straight",roadAspect:"red",tramApproaches:p,roadApproaches:b})}}),new Go(t,h)}static fromSpecs(t,e){return new Go(t,e)}getSimTimeSec(){return this.simTimeSec}getIntersections(){return this.intersections}getRoadApproachesNear(t,e,n){const i=n*n,o=[];for(const r of this.intersections){const a=r.x-t,l=r.z-e;if(!(a*a+l*l>(n+45)*(n+45)))for(const c of r.roadApproaches){const d=c.x-t,h=c.z-e;d*d+h*h<=i&&o.push(c)}}return o}getRoadAspectForIntersection(t){var e;return((e=this.intersectionsById.get(t))==null?void 0:e.roadAspect)??"red"}resolvePreferredTramAspect(t,e){if(e.length===0||t.tramApproaches.length===0)return"straight";for(const n of t.tramApproaches)for(const i of e)if(Math.hypot(i.x-n.x,i.z-n.z)<=45){const r=i.branches[i.activeBranchIndex]??i.branches[0];if(r)return r.direction}return"straight"}step(t,e=this.network.getSwitches()){const n=Math.max(0,Math.min(.25,t));this.simTimeSec+=n;for(const i of this.intersections){const o=this.resolvePreferredTramAspect(i,e),r=ux(this.simTimeSec,i,o);i.tramAspect=r.tramAspect,i.roadAspect=r.roadAspect}}findUpcomingTramSignal(t,e=this.network,n=180){if(!e.getEdge(t.edgeId))return null;let o=t.edgeId,r=t.forward,a=t.offsetOnEdge,l=0,c=0;for(;l<=n+15&&c++<48;){const d=`${o}:${r}`,h=this.tramApproachesByEdge.get(d);if(h){let g=null,v=1/0;for(const m of h){const p=l+(m.stopLineOffset-a);p>=-2&&p<=n&&p<v&&(v=p,g=m)}if(g){const m=this.intersectionsById.get(g.intersectionId),p=(m==null?void 0:m.tramAspect)??"straight";return{signalId:g.signalId,intersectionId:g.intersectionId,intersectionName:g.intersectionName,distanceMeters:Math.max(0,Math.round(v)),aspect:p,dots:vl(p)}}}const u=e.getEdge(o);if(!u)break;l+=u.length-a,a=0;const f=e.getNextDirectedEdge(o,r);if(!f)break;o=f.edgeId,r=f.forward}return null}checkRedLightViolation(t,e,n,i=this.simTimeSec){const o=e.x-t.x,r=e.z-t.z,a=o*o+r*r>=1e-6;for(const l of this.intersections){const c=e.x-l.x,d=e.z-l.z;if(!(c*c+d*d<=2025)){for(const u of l.tramApproaches)this.legalGreenEntries.delete(u.signalId);continue}for(const u of l.tramApproaches){const f=(e.x-u.x)*u.forwardX+(e.z-u.z)*u.forwardZ,g=Math.abs((e.x-u.x)*-u.forwardZ+(e.z-u.z)*u.forwardX);if(f<-1||f>26||g>8){this.legalGreenEntries.delete(u.signalId);continue}if(l.tramAspect!=="stop"){f>=-.5&&f<=24&&g<=4&&this.legalGreenEntries.add(u.signalId);continue}if(this.legalGreenEntries.has(u.signalId)||!a)continue;const v=(t.x-u.x)*u.forwardX+(t.z-u.z)*u.forwardZ;if(f>v+1e-4&&g<=3.8&&f<=24){const m=f>=lx&&n>cx,p=u.crossingOffsetMeters??12.5,y=(Math.hypot(c,d)<=4.5||f>=Math.max(10.5,p-1.5))&&n>.6;if(m||y){const b=this.lastViolationBySignal.get(u.signalId)??-1/0;if(i-b>=rx)return this.lastViolationBySignal.set(u.signalId,i),{signalId:u.signalId,intersectionName:l.name,pointsPenalty:ax,reason:`Průjezd na „Stůj“ (${l.name})`}}}}}return null}}const Xe={sedan:{width:1.76,height:.72,length:4.25},hatchback:{width:1.74,height:.72,length:4.05},van:{width:1.88,height:1.65,length:4.95},bus:{width:2.42,height:2.55,length:10.6}},qa=1.9,Gr=28,Jc=52,Qc=8,fx=new Set(["primary","secondary","tertiary","residential","unclassified"]),td=[14870768,3359061,1920728,12131356,1013358,13273604,4674921],Wr=1.65,px=.8,Dn=32;function mx(s){switch(s){case"primary":return 4.2;case"secondary":return 3.5;case"tertiary":return 3;default:return 2.6}}function gx(s){let t=s.maxSpeedMs;if(s.distanceToTramMeters!==null&&s.distanceToTramMeters<=28){if(s.distanceToTramMeters<=13)return 0;t=Math.min(t,Math.max(0,(s.distanceToTramMeters-13)*.55))}if(s.distanceToRedLightMeters!==null&&s.distanceToRedLightMeters<=28){if(s.distanceToRedLightMeters<=3.5)return 0;t=Math.min(t,Math.max(0,(s.distanceToRedLightMeters-3.5)*.45))}if(s.distanceToLeadCarMeters!==null&&s.distanceToLeadCarMeters<=18){if(s.distanceToLeadCarMeters<=Qc)return 0;t=Math.min(t,Math.max(0,(s.distanceToLeadCarMeters-Qc)*1.15))}return Math.max(0,t)}function vx(s){let t=Math.min(s.maxSpeedMs,s.speedLimitMs);if(s.distanceToObstacleTramMeters!==null){if(s.distanceToObstacleTramMeters<=Gr)return 0;if(s.distanceToObstacleTramMeters<=Jc){const e=(s.distanceToObstacleTramMeters-Gr)/(Jc-Gr);t=Math.min(t,e*8.5)}}if(s.distanceToStopSignalMeters!==null){if(s.distanceToStopSignalMeters<=5)return 0;if(s.distanceToStopSignalMeters<=40){const e=(s.distanceToStopSignalMeters-5)/35;t=Math.min(t,e*9)}}return Math.max(0,t)}class xx{constructor(t){w(this,"cells",new Map);let e=0;for(const n of t.getEdges()){const i=n.points;for(let o=0;o<i.length-1;o++){const r=i[o],a=i[o+1],l=a.x-r.x,c=a.z-r.z,d=Math.hypot(l,c);if(d<1e-4)continue;const h={id:e++,ax:r.x,az:r.z,bx:a.x,bz:a.z,tx:l/d,tz:c/d},u=Math.floor(Math.min(r.x,a.x)/Dn),f=Math.floor(Math.max(r.x,a.x)/Dn),g=Math.floor(Math.min(r.z,a.z)/Dn),v=Math.floor(Math.max(r.z,a.z)/Dn);for(let m=u;m<=f;m++)for(let p=g;p<=v;p++){const y=`${m}:${p}`,b=this.cells.get(y);b?b.push(h):this.cells.set(y,[h])}}}}queryParallelClearance(t,e,n,i,o=9){const r=Math.floor((t-o)/Dn),a=Math.floor((t+o)/Dn),l=Math.floor((e-o)/Dn),c=Math.floor((e+o)/Dn);let d=1/0,h=t,u=e;const f=new Set;for(let g=r;g<=a;g++)for(let v=l;v<=c;v++){const m=this.cells.get(`${g}:${v}`);if(m)for(const p of m){if(f.has(p.id)||(f.add(p.id),Math.abs(n*p.tx+i*p.tz)<px))continue;const b=p.bx-p.ax,x=p.bz-p.az,E=b*b+x*x,M=Math.max(0,Math.min(1,((t-p.ax)*b+(e-p.az)*x)/E)),T=p.ax+b*M,C=p.az+x*M,S=Math.hypot(t-T,e-C);S<d&&(d=S,h=T,u=C)}}return{minDist:d,nearestTrackX:h,nearestTrackZ:u}}}function bx(s,t){const e=[],n=new Set,i=qa+Xe.sedan.width*.5,o=qa+Xe.bus.width*.5,r=o+.09;for(const a of s){if(n.has(a.id)||!fx.has(a.highway)||a.points.length<2)continue;n.add(a.id);const l=[];let c=0;for(let u=0;u<a.points.length;u++){const f={x:a.points[u][0],z:a.points[u][1]};if(u>0){const g=Math.hypot(f.x-l[l.length-1].x,f.z-l[l.length-1].z);if(g<.25)continue;c+=g}l.push(f)}if(l.length<2||c<42)continue;const h=mx(a.highway)+1.8;for(const u of[1,-1]){const f=u===1?l:[...l].reverse(),g=[0];for(let R=1;R<f.length;R++)g.push(g[R-1]+Math.hypot(f[R].x-f[R-1].x,f[R].z-f[R-1].z));const v=g[g.length-1],m=Math.max(2,Math.ceil(v/8)+1),p=[];let y=0;for(let R=0;R<m;R++){const L=R/(m-1)*v;for(;y<g.length-2&&g[y+1]<L;)y++;const k=f[y],z=f[y+1],F=g[y+1]-g[y],H=F>1e-5?(L-g[y])/F:0,X=k.x+(z.x-k.x)*H,G=k.z+(z.z-k.z)*H,st=z.x-k.x,Z=z.z-k.z,$=Math.hypot(st,Z)||1,it=st/$,Mt=Z/$,W=-Mt,ot=it;let dt=X+W*Wr,lt=G+ot*Wr,kt=t.queryParallelClearance(dt,lt,it,Mt).minDist;if(kt<r){let Lt=dt,Vt=lt,qt=kt;const Ft=[.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3];for(const D of Ft){const Yt=Wr+D;if(Math.abs(Yt)>h)continue;const nt=X+W*Yt,rt=G+ot*Yt,Q=t.queryParallelClearance(nt,rt,it,Mt);if(Q.minDist>qt+.05&&(qt=Q.minDist,Lt=nt,Vt=rt,qt>=r))break}dt=Lt,lt=Vt,kt=qt}p.push({x:dt,z:lt,trackDist:kt})}let b=-1,x=-1,E=-1;for(let R=0;R<p.length;R++)p[R].trackDist>=i?(E===-1&&(E=R),R-E>x-b&&(b=E,x=R)):E=-1;if(b===-1||x-b<1)continue;const M=[],T=[0];let C=0,S=1/0;for(let R=b;R<=x;R++){const L=p[R];if(L.trackDist<S&&(S=L.trackDist),M.length>0){const k=Math.hypot(L.x-M[M.length-1].x,L.z-M[M.length-1].z);if(k<.25)continue;C+=k,T.push(C)}M.push({x:L.x,z:L.z})}if(M.length<2||C<42)continue;const _=M[Math.floor(M.length/2)];e.push({laneId:`${a.id}:${u}`,roadId:a.id,highway:a.highway,direction:u,points:M,cumulativeLengths:T,totalLength:C,midX:_.x,midZ:_.z,minParallelTrackCenterDist:S,allowsWideVehicles:S>=o})}}return e}function as(s,t){const e=Math.max(0,Math.min(s.totalLength,t)),n=s.cumulativeLengths;let i=0,o=n.length-2;for(;i<o;){const p=i+o+1>>1;n[p]<=e?i=p:o=p-1}const r=s.points[i],a=s.points[i+1],l=n[i+1]-n[i],c=l>1e-5?(e-n[i])/l:0,d=r.x+(a.x-r.x)*c,h=r.z+(a.z-r.z)*c,u=a.x-r.x,f=a.z-r.z,g=Math.hypot(u,f)||1,v=u/g,m=f/g;return{x:d,z:h,tx:v,tz:m,heading:Math.atan2(v,m)}}class yx{constructor(t,e,n,i={}){w(this,"network");w(this,"trackIndex");w(this,"drivableLanes",[]);w(this,"lanesById",new Map);w(this,"cars",[]);w(this,"trams",[]);w(this,"targetCarCount");this.network=t,this.trackIndex=new xx(t),this.targetCarCount=i.targetCarCount??26;const o=i.targetTramCount??4;this.setActiveRoads(e,n),this.spawnInitialTrams(n,o)}setActiveRoads(t,e){this.drivableLanes=bx(t,this.trackIndex),this.lanesById.clear();for(const n of this.drivableLanes)this.lanesById.set(n.laneId,n);this.cars.length===0&&this.drivableLanes.length>0&&this.spawnInitialCars(e)}getDrivableLanes(){return this.drivableLanes}getCars(){return this.cars}getTrams(){return this.trams}pickKindForLane(t,e){return!e.allowsWideVehicles&&(t==="bus"||t==="van")?"sedan":t}spawnInitialCars(t){const e=[...this.drivableLanes].sort((r,a)=>Math.hypot(r.midX-t.x,r.midZ-t.z)-Math.hypot(a.midX-t.x,a.midZ-t.z)),n=e.filter(r=>Math.hypot(r.midX-t.x,r.midZ-t.z)<620),i=n.length>0?n:e;if(i.length===0)return;const o=["sedan","hatchback","sedan","van","bus","hatchback"];for(let r=0;r<this.targetCarCount;r++){const a=i[r*3%i.length],l=r*29%Math.max(10,Math.floor(a.totalLength-16))+8,c=as(a,l),d=this.pickKindForLane(o[r%o.length],a),h=a.highway==="primary"||a.highway==="secondary"?12.5:9.8;this.cars.push({id:r+1,roadId:a.roadId,laneId:a.laneId,kind:d,colorHex:td[r%td.length],direction:a.direction,distanceAlongRoad:l,speedMs:h*.65,maxSpeedMs:d==="bus"?Math.min(h,10.5):h,x:c.x,z:c.z,heading:c.heading,braking:!1})}}spawnInitialTrams(t,e){const n=this.network.getEdges().filter(a=>a.length>=65);if(n.length===0)return;const i=[{lineNumber:"1",destination:"Výškovice"},{lineNumber:"2",destination:"Hlavní nádraží"},{lineNumber:"4",destination:"Martinov"},{lineNumber:"8",destination:"Poruba, Vřesinská"},{lineNumber:"12",destination:"Dubina"}],o=[...n].sort((a,l)=>l.length-a.length),r=[t];for(const a of o){if(this.trams.length>=e)break;const l=a.length*.5,c=a.oneway||this.trams.length%2===0?1:-1,d={edgeId:a.id,forward:c,offsetOnEdge:l,passedEdges:[]},h=this.network.sampleEdge(a.id,c,l);if(r.some(g=>Math.hypot(g.x-h.x,g.z-h.z)<85))continue;r.push({x:h.x,z:h.z});const f=i[this.trams.length%i.length];this.trams.push({id:this.trams.length+1,lineNumber:f.lineNumber,destination:f.destination,position:d,speedMs:6.5,maxSpeedMs:11.8,pose:this.network.computeArticulatedPose(d),waitTimerSec:0,braking:!1})}}relocateCarNearPlayer(t,e,n){const i=t.kind==="bus"||t.kind==="van",o=this.drivableLanes.filter(c=>{if(i&&!c.allowsWideVehicles)return!1;const d=Math.hypot(c.midX-e.x,c.midZ-e.z);return d>=110&&d<=480}),r=o.length>0?o:this.drivableLanes.filter(c=>!i||c.allowsWideVehicles);if(r.length===0)return;const a=r[Math.abs(n)%r.length];t.roadId=a.roadId,t.laneId=a.laneId,t.direction=a.direction,t.distanceAlongRoad=6,t.speedMs=6;const l=as(a,t.distanceAlongRoad);t.x=l.x,t.z=l.z,t.heading=l.heading}step(t,e,n){const i=Math.max(0,Math.min(.15,t));if(i<=0)return;const o=l=>{const c=Math.sin(l.frontSection.heading),d=Math.cos(l.frontSection.heading),h=Math.sin(l.rearSection.heading),u=Math.cos(l.rearSection.heading);return[{x:l.frontSection.x+c*5.2,z:l.frontSection.z+d*5.2},{x:l.frontSection.x,z:l.frontSection.z},{x:l.joint.x,z:l.joint.z},{x:l.rearSection.x,z:l.rearSection.z},{x:l.rearSection.x-h*5.2,z:l.rearSection.z-u*5.2}]},r=[...o(e),...this.trams.flatMap(l=>o(l.pose))];for(let l=0;l<this.trams.length;l++){const c=this.trams[l];if(c.waitTimerSec>0){if(c.waitTimerSec=Math.max(0,c.waitTimerSec-i),c.speedMs=0,c.braking=!0,c.waitTimerSec===0){const S=this.network.getEdge(c.position.edgeId);if(S){const _=c.position.forward===1?-1:1;c.position=this.network.commitAheadPath({edgeId:S.id,forward:_,offsetOnEdge:Math.max(1,S.length-c.position.offsetOnEdge),passedEdges:[],aheadEdges:[]}),c.pose=this.network.computeArticulatedPose(c.position,null)}}continue}const d=n.findUpcomingTramSignal(c.position,this.network,48),h=d&&d.aspect==="stop"?d.distanceMeters:null,u=Math.sin(c.pose.frontSection.heading),f=Math.cos(c.pose.frontSection.heading);let g=null;const v=(S,_,R)=>{const L=S-c.pose.joint.x,k=_-c.pose.joint.z,z=L*u+k*f,F=Math.abs(L*-f+k*u);if(R!==void 0){const H=Math.sin(R),X=Math.cos(R);if(u*H+f*X<-.3&&F>1.8)return}z>0&&z<62&&F<4.5&&(g=g===null?z:Math.min(g,z))};v(e.joint.x,e.joint.z,e.frontSection.heading),v(e.frontSection.x,e.frontSection.z,e.frontSection.heading),v(e.rearSection.x,e.rearSection.z,e.rearSection.heading);for(let S=0;S<this.trams.length;S++)l!==S&&v(this.trams[S].pose.joint.x,this.trams[S].pose.joint.z,this.trams[S].pose.frontSection.heading);const p=this.network.getSpeedLimitAtPosition(c.position).limitKmh/3.6,y=this.network.getEdge(c.position.edgeId),b=y?this.network.getNextDirectedEdge(c.position.edgeId,c.position.forward):null,x=y?y.length-c.position.offsetOnEdge:0,E=!b&&x<20;let M=vx({maxSpeedMs:c.maxSpeedMs,speedLimitMs:p,distanceToStopSignalMeters:h,distanceToObstacleTramMeters:g});E&&(M=Math.min(M,Math.max(0,(x-13)*.6)));const T=M>c.speedMs?1.15:-2.6;if(M>c.speedMs?(c.speedMs=Math.min(M,c.speedMs+T*i),c.braking=!1):(c.speedMs=Math.max(M,c.speedMs+T*i),c.braking=c.speedMs>M+.1),E&&x<=14&&c.speedMs<.25){c.speedMs=0,c.waitTimerSec=3.8;continue}const C=this.advanceNetworkTram(c.position,c.speedMs*i);C.hitDeadEnd&&(c.speedMs=0,c.waitTimerSec=3.8),c.position=C.position,c.pose=this.network.computeArticulatedPose(c.position,c.pose)}const a=n.getRoadApproachesNear(e.joint.x,e.joint.z,650);for(let l=0;l<this.cars.length;l++){const c=this.cars[l];let d=this.lanesById.get(c.laneId);if((!d||Math.hypot(c.x-e.joint.x,c.z-e.joint.z)>680)&&(this.relocateCarNearPlayer(c,e.joint,l*17+Math.floor(c.x)),d=this.lanesById.get(c.laneId),!d))continue;const h=as(d,c.distanceAlongRoad),u=h.tx,f=h.tz,g=Xe[c.kind].width*.5;let v=null;for(const E of a){const M=n.getRoadAspectForIntersection(E.intersectionId);if(M!=="red"&&M!=="amber"||u*E.travelDirX+f*E.travelDirZ<.55)continue;const C=E.x-c.x,S=E.z-c.z,_=C*u+S*f,R=Math.abs(C*-f+S*u);_>=0&&_<=30&&R<=5.2&&(v=v===null?_:Math.min(v,_))}let m=null;const p=qa+g+.35;for(const E of r){const M=E.x-c.x,T=E.z-c.z,C=M*u+T*f,S=Math.abs(M*-f+T*u);if(C>=-3&&C<=30&&S<=p){const _=Math.max(0,C);m=m===null?_:Math.min(m,_)}}let y=null;for(let E=0;E<this.cars.length;E++){if(l===E)continue;const M=this.cars[E],T=M.x-c.x,C=M.z-c.z,S=T*u+C*f,_=Math.abs(T*-f+C*u);S>0&&S<=22&&_<=2.3&&(y=y===null?S:Math.min(y,S))}const b=gx({maxSpeedMs:c.maxSpeedMs,distanceToRedLightMeters:v,distanceToTramMeters:m,distanceToLeadCarMeters:y});if(b>c.speedMs?(c.speedMs=Math.min(b,c.speedMs+2.6*i),c.braking=!1):(c.speedMs=Math.max(b,c.speedMs-5.8*i),c.braking=c.speedMs>b+.15||b===0),c.distanceAlongRoad+=c.speedMs*i,c.distanceAlongRoad>=d.totalLength-4){const E=d.direction===1?-1:1,M=this.lanesById.get(`${d.roadId}:${E}`),T=c.kind==="bus"||c.kind==="van";if(M&&(!T||M.allowsWideVehicles)&&m===null)d=M,c.laneId=M.laneId,c.direction=M.direction,c.distanceAlongRoad=4,c.speedMs*=.4;else if(this.lanesById.size>1){const C=Array.from(this.lanesById.values()),S=d.laneId,_=C.find((R,L)=>{if(R.laneId===S||T&&!R.allowsWideVehicles)return!1;const k=as(R,Math.min(8,R.totalLength*.2));return Math.hypot(k.x-e.joint.x,k.z-e.joint.z)>65&&(L+c.id)%3>=0})??C[c.id*7%C.length];_?(d=_,c.laneId=_.laneId,c.direction=_.direction,c.distanceAlongRoad=Math.min(6,_.totalLength*.15),c.speedMs=c.maxSpeedMs*.45):(c.distanceAlongRoad=Math.max(0,d.totalLength-4),c.speedMs=0)}else c.distanceAlongRoad=Math.max(0,d.totalLength-4),c.speedMs=0}const x=as(d,c.distanceAlongRoad);c.x=x.x,c.z=x.z,c.heading=x.heading}}advanceNetworkTram(t,e){if(e<=0)return{position:t,hitDeadEnd:!1};const n=this.network.advanceAlongPath(t,e),i=this.network.getEdge(n.edgeId);return i?!(n.aheadEdges&&n.aheadEdges.length>0||this.network.getNextDirectedEdge(n.edgeId,n.forward)!==null)&&n.offsetOnEdge>=i.length-1e-6?{position:{...n,offsetOnEdge:Math.max(0,i.length-.5),aheadEdges:[]},hitDeadEnd:!0}:{position:n,hitDeadEnd:!1}:{position:n,hitDeadEnd:!0}}}const xs=[{id:"1",number:"1",name:"Linka 1: Hlavní nádraží ↔ Dubina",badgeColor:"#e11d48",forwardDestination:"Dubina",reverseDestination:"Hlavní nádraží",stopNames:["Hlavní nádraží","Křižíkova","Stodolní","Elektra","Karolina","Náměstí Republiky","Důl Jeremenko","Mírové náměstí","Nádraží Vítkovice","Zábřeh","Dubina"]},{id:"2",number:"2",name:"Linka 2: Hlavní nádraží ↔ Výškovice",badgeColor:"#0284c7",forwardDestination:"Výškovice",reverseDestination:"Hlavní nádraží",stopNames:["Hlavní nádraží","Křižíkova","Stodolní","Elektra","Karolina","Výstaviště","Dolní Vítkovice","Mírové náměstí","Zábřeh","Nové Výškovice","Výškovice"]},{id:"4",number:"4",name:"Linka 4: Martinov ↔ Nová huť jižní brána",badgeColor:"#16a34a",forwardDestination:"Nová huť jižní brána",reverseDestination:"Martinov",stopNames:["Martinov","Třebovická","Svinov,mosty","Hulváky","Mariánské náměstí","Krajský úřad","Náměstí Republiky","Karolina","Výstaviště","Dolní Vítkovice","Nová Huť hlavní brána 1"]},{id:"8",number:"8",name:"Linka 8: Hlavní nádraží ↔ Poruba, Vřesinská",badgeColor:"#d97706",forwardDestination:"Poruba, Vřesinská",reverseDestination:"Hlavní nádraží",stopNames:["Hlavní nádraží","Stodolní","Elektra","Náměstí Republiky","Krajský úřad","Mariánské náměstí","Hulváky","Svinov,mosty","Třebovice,OC","Poruba,vozovna","Vřesinská"]}];function ja(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}function _x(s,t){const e=ja(s);if(!e)return null;let n=null,i=null;for(const o of t){const r=ja(o.name);if(r===e){n=o;break}!i&&(r.includes(e)||e.includes(r))&&(i=o)}return n??i}function Sx(s){return xs.find(t=>t.id===s)??xs[1]}function Mx(s,t,e,n){const i=Sx(s),o=t==="forward"?i.stopNames:[...i.stopNames].reverse(),r=[],a=new Set;for(const m of o){const p=_x(m,n);if(p){const y=ja(p.name);a.has(y)||(a.add(y),r.push(p))}}const l=r[0]??n[0]??null,c=r[1]??null,d=t==="forward"?i.forwardDestination:i.reverseDestination,h=t==="forward"?i.reverseDestination:i.forwardDestination;let u;if(l){const m=e.getEdges();let p=1/0,y=null;const b=c?c.x-l.x:0,x=c?c.z-l.z:-1,E=Math.hypot(b,x)||1,M=b/E,T=x/E;for(const C of m)if(!(C.length<18)){for(const S of[1,-1])if(!(C.oneway&&S===-1))for(const _ of[.25,.5,.75]){const R=Math.max(12,Math.min(C.length-12,C.length*_)),L=e.sampleEdge(C.id,S,R),k=Math.hypot(L.x-l.x,L.z-l.z);if(k>140)continue;const z=L.tangentX*M+L.tangentZ*T,H=(e.getNextDirectedEdge(C.id,S)!==null?0:120)+(1-z)*25,X=k+H;X<p&&(p=X,y={edgeId:C.id,forward:S,offsetOnEdge:R,passedEdges:[]})}}u=y??e.findInitialSpawnPosition({x:l.x,z:l.z},48)}else u=e.findInitialSpawnPosition();const f=[];let g=0;for(let m=0;m<r.length;m++){const p=r[m];if(m>0){const y=r[m-1];g+=Math.hypot(p.x-y.x,p.z-y.z)}f.push({stop:p,distanceMeters:g,lateralMeters:0})}const v=r[r.length-1]??null;return{lineId:i.id,lineNumber:i.number,direction:t,originName:h,destinationName:d,lineLabel:`Linka ${i.number} • ${d}`,buseDestination:d,badgeColor:i.badgeColor,resolvedStops:r,orderedRouteStops:f,spawnPosition:u,targetStop:v}}function wx(s,t,e,n,i,o,r,a=!0){const l=r*.5,c=l/Math.max(10,o),d=s-e,h=t-n;let u,f;if(a){const p=Math.sin(i),y=Math.cos(i);f=d*p+h*y,u=d*-y+h*p}else u=d,f=-h;const g=l+u*c,v=l-f*c,m=g>=-8&&g<=r+8&&v>=-8&&v<=r+8;return{px:g,py:v,inBounds:m}}const bs={day:{id:"day",label:"Den",skyHex:10208482,fogHex:10208482,fogNear:280,fogFar:1150,sunHex:16775144,sunIntensity:1.55,sunOffset:[140,220,110],hemiSkyHex:15660799,hemiGroundHex:4674921,hemiIntensity:.95,exposure:1.05,nightFactor:0},dusk:{id:"dusk",label:"Soumrak",skyHex:3880278,fogHex:4996956,fogNear:210,fogFar:900,sunHex:16751186,sunIntensity:.85,sunOffset:[-180,52,130],hemiSkyHex:10321328,hemiGroundHex:2500920,hemiIntensity:.55,exposure:.92,nightFactor:.65},night:{id:"night",label:"Noc",skyHex:462107,fogHex:593952,fogNear:140,fogFar:680,sunHex:9417704,sunIntensity:.24,sunOffset:[-110,160,-90],hemiSkyHex:1979224,hemiGroundHex:725280,hemiIntensity:.28,exposure:.88,nightFactor:1}};function Ex(s){return s==="day"?"dusk":s==="dusk"?"night":"day"}function Tx(s){return s==="low"?"high":s==="high"?"off":"low"}function Th(s){switch(s){case"high":return"Dálková";case"low":return"Potkávací";case"off":default:return"Vypnuto"}}const Ah="ostrava_tram_keybinds_v1",Vn=[{id:"controllerUp",label:"Řadič + (vyšší stupeň)",shortLabel:"tah +",description:"Posune stupňový řadič o 1 stupeň nahoru (B4 → 0 → J4)",defaultCode:"KeyW"},{id:"controllerDown",label:"Řadič − (nižší stupeň / brzda)",shortLabel:"brzda −",description:"Posune stupňový řadič o 1 stupeň dolů (J4 → 0 → B4)",defaultCode:"KeyS"},{id:"controllerNeutral",label:"Výběh 0 % (neutrál)",shortLabel:"výběh",description:"Okamžitý skok řadiče na nulový stupeň (0 %)",defaultCode:"KeyQ"},{id:"emergencyBrake",label:"Nouzová brzda",shortLabel:"mag. brzda",description:"Držení aktivuje elektromagnetickou kolejnicovou brzdu",defaultCode:"Space"},{id:"toggleDoors",label:"Dveře",shortLabel:"Dveře",description:"Otevře nebo spustí výstrahu a zavření dveří",defaultCode:"KeyE"},{id:"toggleSwitch",label:"Výhybka",shortLabel:"Výhybka",description:"Přehodí nejbližší neobsazenou výhybku před tramvají",defaultCode:"KeyG"},{id:"ringBell",label:"Zvonek",shortLabel:"Zvonek",description:"Zazvoní výstražným zvonkem tramvaje",defaultCode:"KeyH"},{id:"toggleCamera",label:"Kamera",shortLabel:"Kamera",description:"Přepne mezi volnou kamerou a kabinou řidiče",defaultCode:"KeyC"},{id:"toggleMinimap",label:"Minimapa",shortLabel:"Mapa",description:"Zobrazí nebo skryje minimapu sítě DPO",defaultCode:"KeyM"},{id:"cycleTimeOfDay",label:"Denní doba",shortLabel:"Den/noc",description:"Přepíná Den → Soumrak → Noc",defaultCode:"KeyN"},{id:"cycleHeadlights",label:"Světla tramvaje",shortLabel:"Světla",description:"Přepíná potkávací / dálková / vypnutá světla",defaultCode:"KeyL"}],Ch={controllerUp:"KeyW",controllerDown:"KeyS",controllerNeutral:"KeyQ",emergencyBrake:"Space",toggleDoors:"KeyE",toggleSwitch:"KeyG",ringBell:"KeyH",toggleCamera:"KeyC",toggleMinimap:"KeyM",cycleTimeOfDay:"KeyN",cycleHeadlights:"KeyL"};function Rh(){return{...Ch}}function rn(s){return s?s==="Space"?"Mezerník":s==="ArrowUp"?"↑":s==="ArrowDown"?"↓":s==="ArrowLeft"?"←":s==="ArrowRight"?"→":s==="Enter"?"Enter":s==="ShiftLeft"||s==="ShiftRight"?"Shift":s==="ControlLeft"||s==="ControlRight"?"Ctrl":s==="AltLeft"||s==="AltRight"?"Alt":s==="Tab"?"Tab":s==="Backspace"?"Backspace":s.startsWith("Key")&&s.length===4?s.slice(3).toUpperCase():s.startsWith("Digit")&&s.length===6?s.slice(5):s.startsWith("Numpad")?`Num ${s.slice(6)}`:s:"—"}function Ax(s){const t=new Set;for(const e of Vn){const n=s[e.id];if(!n||t.has(n))return!0;t.add(n)}return!1}function Cx(s,t,e){const n=e.trim();if(!n||n==="Escape")return{bindings:{...s},swappedWith:null};const i={...s},o=i[t];if(o===n)return{bindings:i,swappedWith:null};let r=null;for(const a of Vn)if(a.id!==t&&i[a.id]===n){i[a.id]=o,r=a.id;break}return i[t]=n,{bindings:i,swappedWith:r}}function Ph(s,t){if(t)try{t.setItem(Ah,JSON.stringify(s))}catch{}}function Rx(s){const t=Rh();if(!s)return t;try{const e=s.getItem(Ah);if(!e)return t;const n=JSON.parse(e);if(!n||typeof n!="object")return t;const i={...t},o=new Set;for(const r of Vn){const a=n[r.id];typeof a=="string"&&a.trim().length>0&&a!=="Escape"&&!o.has(a)?(i[r.id]=a,o.add(a)):i[r.id]=""}for(const r of Vn)if(!i[r.id]){if(!o.has(r.defaultCode))i[r.id]=r.defaultCode,o.add(r.defaultCode);else for(const a of Vn)if(!o.has(a.defaultCode)){i[r.id]=a.defaultCode,o.add(a.defaultCode);break}}return Ax(i)?t:i}catch{return t}}function Px(s){const t=Rh();return Ph(t,s),t}const Ix=180,Lx=215,kx=45,Dx=[-2.4,2.2],Nx=1.26,co=[2450411,14427686,366185,14251782,4674921,8141549,561586,12456508],ho=[1976635,3359061,988970,4144966];function ed(s){let t=s>>>0||1;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Xr(s,t,e){const n=Math.cos(s.angle),i=Math.sin(s.angle);return{x:s.x+t*n+e*i,z:s.z-t*i+e*n}}function zx(s,t,e){const n=t-s.x,i=e-s.z,o=Math.cos(s.angle),r=Math.sin(s.angle);return{lx:n*o-i*r,lz:n*r+i*o}}function nd(s,t){const e=s.joint.heading,n=Math.cos(e),i=-Math.sin(e),o=t.x-s.joint.x,r=t.z-s.joint.z,a=o*n+r*i>=0?1:-1,l=[s.frontSection,s.rearSection],c=[];for(const d of l){const h=Math.cos(d.heading),u=Math.sin(d.heading),f=a*Nx;for(const g of Dx)c.push({x:d.x+f*h+g*u,z:d.z-f*u+g*h,normalX:a*h,normalZ:-a*u,side:a})}return{side:a,doors:c}}class Ox{constructor(){w(this,"platforms",new Map);w(this,"activeStops",new Set);w(this,"servicedVisitStops",new Set);w(this,"agents",[]);w(this,"nextAgentId",1);w(this,"alightSchedule",null)}registerPlatforms(t){this.platforms.clear(),this.activeStops.clear(),this.servicedVisitStops.clear(),this.agents=[],this.alightSchedule=null;for(const e of t)this.platforms.set(e.stopId,e)}getActiveAgents(){return this.agents}step(t,e){const n=Math.max(0,Math.min(.25,t));let i=0,o=0;for(const l of this.platforms.values()){const c=Math.hypot(l.x-e.tramPos.x,l.z-e.tramPos.z);c<=Ix&&!this.activeStops.has(l.stopId)?(this.activeStops.add(l.stopId),this.spawnWaitingCrowd(l)):c>Lx&&this.activeStops.has(l.stopId)&&(this.activeStops.delete(l.stopId),this.agents=this.agents.filter(d=>d.stopId!==l.stopId)),c>45&&this.servicedVisitStops.has(l.stopId)&&this.servicedVisitStops.delete(l.stopId)}const r=e.doorsOpen&&Math.abs(e.tramSpeedMs)<.35&&e.activeStopId!==null&&this.platforms.has(e.activeStopId);if(r&&e.activeStopId!==null){const l=this.platforms.get(e.activeStopId);if(!this.servicedVisitStops.has(l.stopId)){this.servicedVisitStops.add(l.stopId);const c=2+Math.abs(l.stopId)*3%5;this.alightSchedule={stopId:l.stopId,remaining:c,cooldownSec:.25,doorCursor:0},this.assignWaitingToDoors(l,e.pose)}}if(r){if(this.alightSchedule&&this.alightSchedule.remaining>0){const l=this.platforms.get(this.alightSchedule.stopId);if(l&&(this.alightSchedule.cooldownSec-=n,this.alightSchedule.cooldownSec<=0)){const{doors:c}=nd(e.pose,l),d=c[this.alightSchedule.doorCursor%c.length];this.alightSchedule.doorCursor+=1,this.alightSchedule.remaining-=1,this.alightSchedule.cooldownSec=.35+this.alightSchedule.doorCursor%3*.1,this.spawnAlightingAgent(l,d),o+=1}}}else{this.alightSchedule=null;for(const l of this.agents)if(l.state==="walking_to_door"){l.state="waiting",l.delayRemainingSec=0;const c=this.platforms.get(l.stopId);if(c){const d=zx(c,l.x,l.z),h=Math.max(-c.width*.5+.36,d.lx),u=Xr(c,h,d.lz);l.x=u.x,l.z=u.z,l.yaw=Math.atan2(-Math.cos(c.angle),Math.sin(c.angle))}}}const a=[];for(const l of this.agents){const c=this.platforms.get(l.stopId);if(c){if(l.state==="waiting"){Math.hypot(e.tramNosePos.x-l.x,e.tramNosePos.z-l.z)<=kx&&(l.yaw=Math.atan2(e.tramNosePos.x-l.x,e.tramNosePos.z-l.z)),a.push(l);continue}if(l.state==="walking_to_door"){if(l.delayRemainingSec>0){l.delayRemainingSec=Math.max(0,l.delayRemainingSec-n),a.push(l);continue}const d=l.targetX-l.x,h=l.targetZ-l.z,u=Math.hypot(d,h),f=l.walkSpeedMs*n;if(u<=Math.max(.42,f)){l.state="boarded",i+=1;continue}l.x+=d/u*f,l.z+=h/u*f,l.yaw=Math.atan2(d,h),l.walkPhase+=n*8.5,a.push(l);continue}if(l.state==="alighting"){const d=l.targetX-l.x,h=l.targetZ-l.z,u=Math.hypot(d,h),f=l.walkSpeedMs*n;if(u<=Math.max(.25,f)){l.x=l.targetX,l.z=l.targetZ,l.state="leaving";const g=(l.id%2===0?1:-1)*(c.length*.42),v=Xr(c,c.width*.5+1.8,g);l.targetX=v.x,l.targetZ=v.z,l.leaveDistRemaining=Math.hypot(v.x-l.x,v.z-l.z),a.push(l);continue}l.x+=d/u*f,l.z+=h/u*f,l.yaw=Math.atan2(d,h),l.walkPhase+=n*8.5,a.push(l);continue}if(l.state==="leaving"){const d=l.targetX-l.x,h=l.targetZ-l.z,u=Math.hypot(d,h),f=l.walkSpeedMs*n;if(u<=Math.max(.25,f))continue;l.x+=d/u*f,l.z+=h/u*f,l.yaw=Math.atan2(d,h),l.walkPhase+=n*8,l.opacity=Math.max(0,Math.min(1,u/2.4)),a.push(l)}}}return this.agents=a,{boardedDelta:i,alightedDelta:o,activeCount:this.agents.length}}spawnWaitingCrowd(t){const e=ed(t.stopId*2654435761),n=3+Math.abs(t.stopId)*7%10,i=Math.atan2(-Math.cos(t.angle),Math.sin(t.angle)),o=Math.max(2.5,t.length*.4);for(let r=0;r<n;r++){let l=(n>1?r/(n-1)-.5:0)*o*1.8+(e()-.5)*.9;l=Math.max(-o,Math.min(o,l));const c=Math.abs(l)<2.2?-.35+e()*.45:-.35+e()*.72,d=Xr(t,c,l);this.agents.push({id:this.nextAgentId++,stopId:t.stopId,coatColor:co[Math.floor(e()*co.length)],pantsColor:ho[Math.floor(e()*ho.length)],heightScale:.93+e()*.14,walkSpeedMs:1.38+e()*.28,state:"waiting",x:d.x,z:d.z,yaw:i+(e()-.5)*.35,walkPhase:e()*Math.PI*2,opacity:1,delayRemainingSec:0,targetX:d.x,targetZ:d.z,leaveDistRemaining:0})}}assignWaitingToDoors(t,e){const{doors:n}=nd(e,t);let i=0;for(const o of this.agents){if(o.stopId!==t.stopId||o.state!=="waiting")continue;let r=n[0],a=1/0;for(const l of n){const c=(l.x-o.x)**2+(l.z-o.z)**2;c<a&&(a=c,r=l)}o.state="walking_to_door",o.targetX=r.x,o.targetZ=r.z,o.delayRemainingSec=i%6*.18,i+=1}}spawnAlightingAgent(t,e){const n=this.nextAgentId++,i=ed(n*1103515245),o=e.x+e.normalX*1.15,r=e.z+e.normalZ*1.15;this.agents.push({id:n,stopId:t.stopId,coatColor:co[Math.floor(i()*co.length)],pantsColor:ho[Math.floor(i()*ho.length)],heightScale:.94+i()*.13,walkSpeedMs:1.42+i()*.25,state:"alighting",x:e.x,z:e.z,yaw:Math.atan2(e.normalX,e.normalZ),walkPhase:0,opacity:1,delayRemainingSec:0,targetX:o,targetZ:r,leaveDistRemaining:0})}}const id={t3_solo:{modelId:"t3_solo",displayName:"Tatra T3",footerLabel:"DPO OSTRAVA • Tatra T3",capacity:110,physicsOverrides:{maxForwardSpeed:16.67,maxAccel:1.15,serviceBrakeDecel:1.65,emptyMassKg:16500,maxTractionForceN:34e3},livery:{bodyHex:1920728,upperHex:16317180,stripeHex:16436245,roofHex:14870768,maskHex:1981066,showAccentStripe:!0}},t3_pair:{modelId:"t3_pair",displayName:"Tatra T3 + T3",footerLabel:"DPO OSTRAVA • Tatra T3 + T3",capacity:220,physicsOverrides:{maxForwardSpeed:16.11,maxAccel:1.05,serviceBrakeDecel:1.6,emptyMassKg:33e3,maxTractionForceN:6e4},livery:{bodyHex:1920728,upperHex:16317180,stripeHex:16436245,roofHex:14870768,maskHex:1981066,showAccentStripe:!0}},vario_lf:{modelId:"vario_lf",displayName:"VarioLF",footerLabel:"DPO OSTRAVA • VarioLF",capacity:160,physicsOverrides:{maxForwardSpeed:18.06,maxAccel:1.25,serviceBrakeDecel:1.75,emptyMassKg:21500,maxTractionForceN:42e3},livery:{bodyHex:165063,upperHex:16317180,stripeHex:3718648,roofHex:12248829,maskHex:988970,showAccentStripe:!0}},stadler_nova:{modelId:"stadler_nova",displayName:"Stadler Tango NF2",footerLabel:"DPO OSTRAVA • Stadler Tango NF2",capacity:210,physicsOverrides:{maxForwardSpeed:19.44,maxAccel:1.35,serviceBrakeDecel:1.8,emptyMassKg:33e3,maxTractionForceN:52e3},livery:{bodyHex:39352,upperHex:39352,stripeHex:440020,roofHex:14870768,maskHex:1120295,showAccentStripe:!1}}};function Wo(s){return id[s]??id.stadler_nova}const Ux=new Set(["1","2","4","8"]);function Bx(s){const t=s==null?void 0:s.numberLabel.trim();if(t&&Ux.has(t))return t;const e=(s==null?void 0:s.stopIds)??[];return e.includes("poruba_s")||e.includes("svinov")?"8":e.includes("dubina")?"1":e.includes("dolni_vitkovice")||e.includes("ostravar_arena")?"2":"1"}const xl="ostrava_tram_sim_save_v1",sd=1,Fx=new Set(["t3_solo","t3_pair","vario_lf","stadler_nova"]),Vx=new Set([0,1,2,5]),Hx=new Set(["day","dusk","night"]);function Xn(s){return typeof s=="object"&&s!==null&&!Array.isArray(s)}function se(s){return typeof s=="number"&&Number.isFinite(s)}function Io(s){return Array.isArray(s)&&s.every(t=>typeof t=="string")}function Gx(s){return!Xn(s)||typeof s.name!="string"||!se(s.level)||!se(s.capacity)?null:{name:s.name,level:Math.max(1,Math.min(2,Math.round(s.level))),capacity:Math.max(5,Math.round(s.capacity))}}function Wx(s){return!Xn(s)||typeof s.id!="string"||typeof s.name!="string"||!Fx.has(s.modelId)||s.lineId!==null&&typeof s.lineId!="string"||!se(s.routeStopIndex)||s.direction!==1&&s.direction!==-1||!se(s.progressOnLeg)||!se(s.passengersOnBoard)||!se(s.dwellRemainingMin)||!se(s.x)||!se(s.y)||!se(s.headingRad)||!se(s.totalPassengersCarried)?null:{id:s.id,modelId:s.modelId,name:s.name,lineId:s.lineId,routeStopIndex:Math.max(0,Math.floor(s.routeStopIndex)),direction:s.direction,progressOnLeg:Math.max(0,Math.min(1,s.progressOnLeg)),passengersOnBoard:Math.max(0,Math.round(s.passengersOnBoard)),dwellRemainingMin:Math.max(0,s.dwellRemainingMin),x:s.x,y:s.y,headingRad:s.headingRad,totalPassengersCarried:Math.max(0,Math.round(s.totalPassengersCarried))}}function Xx(s){return!Xn(s)||typeof s.id!="string"||typeof s.name!="string"||typeof s.numberLabel!="string"||typeof s.color!="string"||!Io(s.stopIds)?null:{id:s.id,name:s.name,numberLabel:s.numberLabel,color:s.color,stopIds:[...s.stopIds]}}function $x(s){return!Xn(s)||!se(s.totalRevenueCzk)||!se(s.totalExpensesCzk)||!se(s.totalPassengersCarried)||!se(s.todayRevenueCzk)||!se(s.todayExpensesCzk)||!se(s.todayPassengersCarried)||!se(s.overflowCount)?null:{totalRevenueCzk:Math.max(0,s.totalRevenueCzk),totalExpensesCzk:Math.max(0,s.totalExpensesCzk),totalPassengersCarried:Math.max(0,s.totalPassengersCarried),todayRevenueCzk:Math.max(0,s.todayRevenueCzk),todayExpensesCzk:Math.max(0,s.todayExpensesCzk),todayPassengersCarried:Math.max(0,s.todayPassengersCarried),overflowCount:Math.max(0,s.overflowCount)}}function qx(s){return s==null||!Xn(s)||typeof s.id!="string"||typeof s.title!="string"||typeof s.description!="string"||typeof s.targetStopId!="string"||!se(s.demandMultiplier)||typeof s.bonusLabel!="string"||s.phase!=="warning"&&s.phase!=="active"||!se(s.remainingMin)||!se(s.totalMin)?null:{id:s.id,title:s.title,description:s.description,targetStopId:s.targetStopId,demandMultiplier:Math.max(1,s.demandMultiplier),bonusLabel:s.bonusLabel,phase:s.phase,remainingMin:Math.max(0,s.remainingMin),totalMin:Math.max(1,s.totalMin)}}function jx(s){if(!Xn(s)||!se(s.budgetCzk)||!se(s.reputation)||!se(s.day)||!se(s.timeMinutes)||!Vx.has(s.speed)||!Io(s.builtStopIds)||!Io(s.upgradedStopIds)||!Io(s.builtTrackIds)||!Array.isArray(s.vehicles)||!Array.isArray(s.lines)||!se(s.vehicleSeq)||!se(s.lineSeq)||!se(s.eventSeq)||!se(s.nextEventCooldownMin)||typeof s.gameOver!="boolean"||s.gameOverReason!==null&&typeof s.gameOverReason!="string")return null;const t=Gx(s.depot),e=$x(s.stats);if(!t||!e)return null;const n=[];for(const r of s.vehicles){const a=Wx(r);if(!a)return null;n.push(a)}const i=[];for(const r of s.lines){const a=Xx(r);if(!a)return null;i.push(a)}let o=null;return s.activeEvent!==null&&s.activeEvent!==void 0&&(o=qx(s.activeEvent),!o)?null:{budgetCzk:Math.max(0,Math.round(s.budgetCzk)),reputation:Math.max(0,Math.min(5,s.reputation)),day:Math.max(1,Math.floor(s.day)),timeMinutes:Math.max(0,Math.min(1439.999,s.timeMinutes)),speed:s.speed,depot:t,builtStopIds:[...s.builtStopIds],upgradedStopIds:[...s.upgradedStopIds],builtTrackIds:[...s.builtTrackIds],vehicles:n,lines:i,stats:e,vehicleSeq:Math.max(0,Math.floor(s.vehicleSeq)),lineSeq:Math.max(1,Math.floor(s.lineSeq)),eventSeq:Math.max(0,Math.floor(s.eventSeq)),nextEventCooldownMin:Math.max(0,s.nextEventCooldownMin),activeEvent:o,gameOver:s.gameOver,gameOverReason:s.gameOverReason}}function Kx(s){return JSON.stringify(s)}function Yx(s){if(typeof s!="string"||s.trim().length===0)return null;let t;try{t=JSON.parse(s)}catch{return null}if(!Xn(t)||t.version!==sd||!Xn(t.settings))return null;const e=t.settings.touchMode;if(e!==null&&typeof e!="boolean")return null;const n=t.settings.timeOfDay;if(!Hx.has(n)||!se(t.settings.masterVolume)||!se(t.best3DScore))return null;let i=null;return t.dispecer!==null&&t.dispecer!==void 0&&(i=jx(t.dispecer),!i)?null:{version:sd,savedAtIso:typeof t.savedAtIso=="string"?t.savedAtIso:new Date(0).toISOString(),dispecer:i,best3DScore:Math.max(0,Math.round(t.best3DScore)),settings:{touchMode:e,timeOfDay:n,masterVolume:Math.max(0,Math.min(1,t.settings.masterVolume))}}}function Zx(s){if(!s)return null;try{return Yx(s.getItem(xl))}catch{return null}}function Jx(s,t){if(!s)return!1;try{return s.setItem(xl,Kx(t)),!0}catch{return!1}}function Qx(s){if(!s)return!1;try{return s.removeItem(xl),!0}catch{return!1}}function $r(s){var t,e;return s?{hasDispecerSave:s.dispecer!==null,budgetCzk:((t=s.dispecer)==null?void 0:t.budgetCzk)??0,day:((e=s.dispecer)==null?void 0:e.day)??1,best3DScore:s.best3DScore}:{hasDispecerSave:!1,budgetCzk:0,day:1,best3DScore:0}}const qr=1e7,jr=4.5,Kr=300,tb=25,Ge=4e5,Di=5e5,On=6e5,Yr=35,eb=1.2,ri=4e6,uo=5,od=5,We=50,Xo={x:15,y:15},nb=1.5,Mn={t3_solo:{id:"t3_solo",name:"Tatra T3 (Solo)",shortName:"T3",priceCzk:15e5,capacity:110,reliabilityPct:82,dailyCostCzk:1200,speedUnitsPerMin:1.12,requiredDepotLevel:1,liveryNote:"Ostravský DPO modro-bílo-žlutý nátěr"},t3_pair:{id:"t3_pair",name:"Tatra T3 + T3 (Souprava)",shortName:"T3+T3",priceCzk:28e5,capacity:220,reliabilityPct:80,dailyCostCzk:2400,speedUnitsPerMin:1.04,requiredDepotLevel:1,liveryNote:"Dvojice vozů T3 v DPO modro-bílo-žlutém nátěru"},vario_lf:{id:"vario_lf",name:"VarioLF",shortName:"VarioLF",priceCzk:32e5,capacity:160,reliabilityPct:88,dailyCostCzk:1800,speedUnitsPerMin:1.26,requiredDepotLevel:1,liveryNote:"Částečně nízkopodlažní modro-bílý vůz DPO"},stadler_nova:{id:"stadler_nova",name:"Stadler Tango NF2 (nOVA)",shortName:"nOVA",priceCzk:5e6,capacity:210,reliabilityPct:96,dailyCostCzk:2900,speedUnitsPerMin:1.4,requiredDepotLevel:2,liveryNote:"Moderní kloubová tramvaj DPO Ostrava"}},rd=["t3_solo","t3_pair","vario_lf","stadler_nova"],fo=[{id:"hockey_arena",title:"Hokej v Ostravar Aréně",description:"Zápas HC Vítkovice Ridera — fanoušci proudí na Arénu.",preferredStopId:"ostravar_arena",fallbackStopId:"karolina",demandMultiplier:3.5,bonusLabel:"+250 % poptávka"},{id:"concert_dolni_vitkovice",title:"Koncert v Dolních Vítkovicích",description:"Velký hudební festival pod vysokými pecemi v DOV.",preferredStopId:"dolni_vitkovice",fallbackStopId:"karolina",demandMultiplier:3.2,bonusLabel:"+220 % poptávka"},{id:"shopping_karolina",title:"Nákupní vlna v Nové Karolině",description:"Mimořádné slevy v Trojhalí a Forum Nová Karolina.",preferredStopId:"karolina",fallbackStopId:"karolina",demandMultiplier:2.8,bonusLabel:"+180 % poptávka"},{id:"trains_hlavni",title:"Příjezd dálkových vlaků (Hl. nádraží)",description:"Souběh rychlíků z Prahy a Brna na Hlavním nádraží.",preferredStopId:"hlavni_nadrazi",fallbackStopId:"hlavni_nadrazi",demandMultiplier:2.7,bonusLabel:"+170 % poptávka"},{id:"campus_poruba",title:"Studentský den VŠB-TUO Poruba",description:"Silná poptávka z kolejí směrem do centra a Poruby.",preferredStopId:"poruba",fallbackStopId:"namesti_republiky",demandMultiplier:2.9,bonusLabel:"+190 % poptávka"}];function ad(){return[{id:"hlavni_nadrazi",name:"Hlavní nádraží",district:"Přívoz",zoneType:"hub",x:8,y:14.2,landmark:"hlavni_nadrazi",built:!0,upgraded:!1,waiting:10,capacity:We,overflowTicks:0},{id:"vozovna_kriva",name:"Vozovna Křivá",district:"Přívoz • Depo",zoneType:"hub",x:11.2,y:9.6,landmark:"vozovna",built:!0,upgraded:!1,waiting:4,capacity:We,overflowTicks:0},{id:"stodolni",name:"Centrum / Stodolní",district:"Moravská Ostrava",zoneType:"center",x:13.1,y:13.5,built:!0,upgraded:!1,waiting:12,capacity:We,overflowTicks:0},{id:"namesti_republiky",name:"Náměstí Republiky",district:"Centrum • Uzel",zoneType:"hub",x:15.8,y:16.8,built:!0,upgraded:!1,waiting:14,capacity:We,overflowTicks:0},{id:"karolina",name:"Nová Karolina",district:"Karolina",zoneType:"center",x:18.6,y:11.8,landmark:"karolina",built:!0,upgraded:!1,waiting:16,capacity:We,overflowTicks:0},{id:"vystaviste",name:"Výstaviště",district:"Černá louka",zoneType:"center",x:16.6,y:7.8,built:!1,upgraded:!1,waiting:0,capacity:We,overflowTicks:0},{id:"dolni_vitkovice",name:"Dolní Vítkovice",district:"Vítkovice • DOV",zoneType:"industry",x:20.9,y:15.7,landmark:"dolni_vitkovice",built:!1,upgraded:!1,waiting:0,capacity:We,overflowTicks:0},{id:"ostravar_arena",name:"Ostravar Aréna",district:"Zábřeh • Aréna",zoneType:"industry",x:17.8,y:20.8,landmark:"ostravar_arena",built:!1,upgraded:!1,waiting:0,capacity:We,overflowTicks:0},{id:"dubina",name:"Dubina",district:"Jih • Sídliště",zoneType:"housing",x:23.1,y:18.7,landmark:"dubina",built:!1,upgraded:!1,waiting:0,capacity:We,overflowTicks:0},{id:"svinov",name:"Svinov mosty",district:"Svinov • Uzel",zoneType:"hub",x:11.6,y:20.4,built:!1,upgraded:!1,waiting:0,capacity:We,overflowTicks:0},{id:"poruba",name:"Poruba • Hlavní třída",district:"Poruba • Sídliště",zoneType:"housing",x:7,y:21.2,landmark:"poruba",built:!1,upgraded:!1,waiting:0,capacity:We,overflowTicks:0}]}function ld(){return[{id:"seg_hlavni_stodolni",fromStopId:"hlavni_nadrazi",toStopId:"stodolni",label:"Hlavní nádraží ↔ Stodolní",buildCostCzk:Ge,lengthUnits:5.1,built:!0},{id:"seg_vozovna_stodolni",fromStopId:"vozovna_kriva",toStopId:"stodolni",label:"Vozovna Křivá ↔ Stodolní",buildCostCzk:Ge,lengthUnits:4.3,built:!0},{id:"seg_stodolni_rep",fromStopId:"stodolni",toStopId:"namesti_republiky",label:"Stodolní ↔ Náměstí Republiky",buildCostCzk:Ge,lengthUnits:4.3,built:!0},{id:"seg_rep_karolina",fromStopId:"namesti_republiky",toStopId:"karolina",label:"Náměstí Republiky ↔ Nová Karolina",buildCostCzk:Ge,lengthUnits:5.7,built:!0},{id:"seg_karolina_vystaviste",fromStopId:"karolina",toStopId:"vystaviste",label:"Nová Karolina ↔ Výstaviště",buildCostCzk:Ge,lengthUnits:4.5,built:!1},{id:"seg_karolina_dov",fromStopId:"karolina",toStopId:"dolni_vitkovice",label:"Nová Karolina ↔ Dolní Vítkovice",buildCostCzk:Ge,lengthUnits:4.5,built:!1},{id:"seg_dov_arena",fromStopId:"dolni_vitkovice",toStopId:"ostravar_arena",label:"Dolní Vítkovice ↔ Ostravar Aréna",buildCostCzk:Ge,lengthUnits:6,built:!1},{id:"seg_rep_arena",fromStopId:"namesti_republiky",toStopId:"ostravar_arena",label:"Náměstí Republiky ↔ Ostravar Aréna",buildCostCzk:Ge,lengthUnits:4.5,built:!1},{id:"seg_arena_dubina",fromStopId:"ostravar_arena",toStopId:"dubina",label:"Ostravar Aréna ↔ Dubina",buildCostCzk:Ge,lengthUnits:5.7,built:!1},{id:"seg_rep_svinov",fromStopId:"namesti_republiky",toStopId:"svinov",label:"Náměstí Republiky ↔ Svinov mosty",buildCostCzk:Ge,lengthUnits:5.5,built:!1},{id:"seg_svinov_poruba",fromStopId:"svinov",toStopId:"poruba",label:"Svinov mosty ↔ Poruba",buildCostCzk:Ge,lengthUnits:4.7,built:!1}]}const Ni=[[13,.5],[16.5,4.5],[19.8,7.8],[21.8,11.2],[23.4,14.8],[25,18.6],[27.5,23.5],[30.5,29.5]],ib=[{id:"blk_privoz",name:"HLAVNÍ NÁDRAŽÍ",x:6.4,y:12.2,w:2.8,h:2.4,elevation:18,color:"#e6cf93",roofColor:"#9c5243"},{id:"blk_centrum",name:"CENTRUM",x:13,y:13.4,w:3.4,h:3.6,elevation:24,color:"#e5d4b7",roofColor:"#b85d43"},{id:"blk_karolina",name:"KAROLINA",x:17.6,y:10.6,w:2.8,h:2.6,elevation:22,color:"#cbd5e1",roofColor:"#60a5fa"},{id:"blk_dov",name:"DOLNÍ VÍTKOVICE",x:19.6,y:14.6,w:3,h:2.8,elevation:28,color:"#7a4b38",roofColor:"#5e3628"},{id:"blk_poruba",name:"PORUBA",x:5.5,y:19.6,w:3,h:2.8,elevation:19,color:"#e8dec6",roofColor:"#9f6a54"},{id:"blk_dubina",name:"DUBINA",x:21.8,y:17.4,w:2.8,h:2.8,elevation:20,color:"#ded7c8",roofColor:"#8d5b4c"},{id:"blk_svinov",name:"SVINOV",x:10.4,y:19.2,w:2.2,h:2.2,elevation:16,color:"#e0d6c2",roofColor:"#7c6f64"},{id:"blk_arena",name:"ZÁBŘEH",x:16.5,y:19.4,w:2.6,h:2.5,elevation:20,color:"#dbe2ea",roofColor:"#94a3b8"}],sb=1500,ob=600,rb=50,ab=50,lb=100,cb=500;function po(s){return typeof s!="number"||!Number.isFinite(s)||s<=0?0:Math.floor(s)}function cd(s){const t=po(s.onTimeStopsServiced),e=po(s.delayedStopsServiced),n=po(s.passengersServiced),i=po(s.violationsCount),o=typeof s.distanceDrivenMeters=="number"&&Number.isFinite(s.distanceDrivenMeters)&&s.distanceDrivenMeters>0?s.distanceDrivenMeters:0,r=t*sb,a=e*ob,l=n*rb,c=Math.floor(o/ab)*lb,d=i*cb,h=Math.max(0,r+a+l+c-d);return{onTimeBonusCzk:r,delayedStopBonusCzk:a,passengerBonusCzk:l,distanceBonusCzk:c,violationPenaltyCzk:d,totalCzk:h}}function bl(s){return`${Math.round(Number.isFinite(s)?s:0).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} Kč`}const db=.6,hb=90,dd=15,mo=35;function ub(s){const t=Math.max(0,Math.min(1,s));return t<.18?.3+.7*(t/.18):t>.82?Math.max(.26,1-.74*((t-.82)/.18)):1}function fb(s){const t=Math.max(0,Math.floor(s))%1440,e=Math.floor(t/60),n=t%60;return`${e.toString().padStart(2,"0")}:${n.toString().padStart(2,"0")}`}function hd(s){const t=(s%1440+1440)%1440;return t>=360&&t<=510?"morning":t>=930&&t<=1080?"afternoon":"none"}function pb(s,t){const n={housing:.72,hub:.88,center:.82,industry:.65}[s];return t==="morning"?s==="housing"?n*2.35:s==="hub"?n*1.95:s==="center"?n*1.45:n*1.6:t==="afternoon"?s==="center"?n*2.25:s==="industry"?n*2.15:s==="hub"?n*1.9:n*1.35:n}class mb{constructor(){w(this,"budgetCzk",qr);w(this,"reputation",jr);w(this,"day",1);w(this,"timeMinutes",Kr);w(this,"speed",1);w(this,"depot",{name:"Vozovna Křivá",level:1,capacity:uo});w(this,"stops",[]);w(this,"tracks",[]);w(this,"lines",[]);w(this,"vehicles",[]);w(this,"activeEvent",null);w(this,"nextEventCooldownMin",45);w(this,"eventSeq",0);w(this,"vehicleSeq",0);w(this,"lineSeq",1);w(this,"stats",{totalRevenueCzk:0,totalExpensesCzk:0,totalPassengersCarried:0,todayRevenueCzk:0,todayExpensesCzk:0,todayPassengersCarried:0,overflowCount:0});w(this,"gameOver",!1);w(this,"gameOverReason",null);this.reset()}reset(){this.budgetCzk=qr,this.reputation=jr,this.day=1,this.timeMinutes=Kr,this.speed=1,this.depot={name:"Vozovna Křivá",level:1,capacity:uo},this.stops=ad(),this.tracks=ld(),this.lines=[{id:"line_1",name:"Linka 1 • Hlavní nádraží – Karolina",numberLabel:"1",color:"#2dd4bf",stopIds:["hlavni_nadrazi","stodolni","namesti_republiky","karolina"]}],this.vehicles=[],this.vehicleSeq=0,this.lineSeq=1,this.activeEvent=null,this.nextEventCooldownMin=45,this.eventSeq=0,this.stats={totalRevenueCzk:0,totalExpensesCzk:0,totalPassengersCarried:0,todayRevenueCzk:0,todayExpensesCzk:0,todayPassengersCarried:0,overflowCount:0},this.gameOver=!1,this.gameOverReason=null,this.spawnVehicle("t3_solo","line_1",0,1);const t=this.spawnVehicle("t3_solo","line_1",2,1);t.dwellRemainingMin=.6}spawnVehicle(t,e,n=0,i=1){this.vehicleSeq+=1;const o=Mn[t],r=e?this.lines.find(u=>u.id===e):void 0,a=r&&r.stopIds.length>0?Math.max(0,Math.min(n,r.stopIds.length-1)):0,l=r&&r.stopIds[a]?r.stopIds[a]:"vozovna_kriva",c=this.stops.find(u=>u.id===l)??this.stops[0];let d=0;if(r&&r.stopIds.length>=2){let u=a+i;(u>=r.stopIds.length||u<0)&&(u=a-i);const f=this.stops.find(g=>g.id===r.stopIds[u]);f&&(d=Math.atan2(f.y-c.y,f.x-c.x))}const h={id:`veh_${this.vehicleSeq}`,modelId:t,name:`${o.shortName} #${100+this.vehicleSeq}`,lineId:r?r.id:null,routeStopIndex:a,direction:i,progressOnLeg:0,passengersOnBoard:0,dwellRemainingMin:.4,x:c.x,y:c.y,headingRad:d,totalPassengersCarried:0};return this.vehicles.push(h),h}setSpeed(t){this.speed=t}hasBuiltTrackBetween(t,e){return t===e?!0:this.tracks.some(n=>n.built&&(n.fromStopId===t&&n.toStopId===e||n.fromStopId===e&&n.toStopId===t))}areStopsConnected(t,e){if(t===e)return!0;const n=new Set([t]),i=[t];for(;i.length>0;){const o=i.shift();for(const r of this.tracks){if(!r.built)continue;const a=r.fromStopId===o?r.toStopId:r.toStopId===o?r.fromStopId:null;if(!(!a||n.has(a))){if(a===e)return!0;n.add(a),i.push(a)}}}return!1}buildTrack(t){if(this.gameOver)return{ok:!1,message:"Hra skončila."};const e=this.tracks.find(o=>o.id===t);if(!e)return{ok:!1,message:"Traťový úsek nenalezen."};if(e.built)return{ok:!1,message:"Tento úsek kolejí již stojí."};const n=e.buildCostCzk||Ge;if(this.budgetCzk<n)return{ok:!1,message:"Nedostatek financí pro stavbu tratě."};const i=new Set;for(const o of this.stops)o.built&&i.add(o.id);for(const o of this.tracks)o.built&&(i.add(o.fromStopId),i.add(o.toStopId));return!i.has(e.fromStopId)&&!i.has(e.toStopId)?{ok:!1,message:"Úsek musí navazovat na stávající kolejovou síť."}:(this.budgetCzk-=n,this.stats.totalExpensesCzk+=n,this.stats.todayExpensesCzk+=n,e.built=!0,{ok:!0,message:`Postavena trať ${e.label}`})}buildStop(t){if(this.gameOver)return{ok:!1,message:"Hra skončila."};const e=this.stops.find(i=>i.id===t);return e?e.built?{ok:!1,message:"Zastávka již stojí."}:this.budgetCzk<Di?{ok:!1,message:"Nedostatek financí pro stavbu zastávky."}:this.tracks.some(i=>i.built&&(i.fromStopId===e.id||i.toStopId===e.id))?(this.budgetCzk-=Di,this.stats.totalExpensesCzk+=Di,this.stats.todayExpensesCzk+=Di,e.built=!0,e.capacity=We,e.waiting=8,{ok:!0,message:`Postavena zastávka ${e.name}`}):{ok:!1,message:`Nejprve postavte koleje k zastávce ${e.name}.`}:{ok:!1,message:"Zastávka nenalezena."}}upgradeStop(t){if(this.gameOver)return{ok:!1,message:"Hra skončila."};const e=this.stops.find(n=>n.id===t);return e?e.built?e.upgraded?{ok:!1,message:"Zastávka již má moderní přístřešek."}:this.budgetCzk<On?{ok:!1,message:"Nedostatek financí pro modernizaci zastávky."}:(this.budgetCzk-=On,this.stats.totalExpensesCzk+=On,this.stats.todayExpensesCzk+=On,e.upgraded=!0,e.capacity+=Yr,{ok:!0,message:`Modernizována zastávka ${e.name} (+${Yr} kap.)`}):{ok:!1,message:"Nejprve zastávku postavte."}:{ok:!1,message:"Zastávka nenalezena."}}upgradeDepot(){return this.gameOver?{ok:!1,message:"Hra skončila."}:this.depot.level>=2?{ok:!1,message:"Vozovna Křivá již je na maximální Úrovni 2."}:this.budgetCzk<ri?{ok:!1,message:"Nedostatek financí pro vylepšení vozovny."}:(this.budgetCzk-=ri,this.stats.totalExpensesCzk+=ri,this.stats.todayExpensesCzk+=ri,this.depot.level=2,this.depot.capacity+=od,{ok:!0,message:`Vozovna Křivá vylepšena na Úroveň 2 (kapacita ${this.depot.capacity} vozů, Stadler odemčen)`})}buyTram(t,e="line_1"){var r;if(this.gameOver)return{ok:!1,message:"Hra skončila."};const n=Mn[t];if(!n)return{ok:!1,message:"Neznámý model tramvaje."};if(this.depot.level<n.requiredDepotLevel)return{ok:!1,message:`${n.name} vyžaduje Vozovnu Úroveň ${n.requiredDepotLevel}.`};if(this.vehicles.length>=this.depot.capacity)return{ok:!1,message:`Vozovna je plná (${this.vehicles.length}/${this.depot.capacity}). Vylepšete vozovnu.`};if(this.budgetCzk<n.priceCzk)return{ok:!1,message:"Nedostatek financí na nákup tramvaje."};const i=e&&this.lines.some(a=>a.id===e)?e:((r=this.lines[0])==null?void 0:r.id)??null;this.budgetCzk-=n.priceCzk,this.stats.totalExpensesCzk+=n.priceCzk,this.stats.todayExpensesCzk+=n.priceCzk;const o=this.spawnVehicle(t,i,0,1);return{ok:!0,message:`Zakoupen vůz ${n.name} (${o.name})`}}assignVehicleToLine(t,e){const n=this.vehicles.find(r=>r.id===t);if(!n)return{ok:!1,message:"Vůz nenalezen."};if(e===null)return n.lineId=null,{ok:!0,message:`Vůz ${n.name} stažen do vozovny.`};const i=this.lines.find(r=>r.id===e);if(!i||i.stopIds.length<2)return{ok:!1,message:"Linka musí obsahovat alespoň 2 zastávky."};n.lineId=i.id,n.routeStopIndex=0,n.direction=1,n.progressOnLeg=0;const o=this.stops.find(r=>r.id===i.stopIds[0]);return o&&(n.x=o.x,n.y=o.y),{ok:!0,message:`Vůz ${n.name} vypraven na Linku ${i.numberLabel}.`}}dispatchReinforcement(t){const e=this.lines.find(i=>i.id===t);if(!e)return{ok:!1,message:"Linka nenalezena."};const n=this.vehicles.find(i=>i.lineId===null);return n?this.assignVehicleToLine(n.id,e.id):this.buyTram("t3_solo",e.id)}createLine(t,e,n,i){const o=this.validateLineStops(i);if(!o.ok)return o.result;this.lineSeq+=1;const r={id:`line_${this.lineSeq}`,numberLabel:t.trim()||String(this.lineSeq),name:e.trim()||`Linka ${t||this.lineSeq}`,color:n||"#38bdf8",stopIds:[...i]};return this.lines.push(r),{ok:!0,message:`Vytvořena ${r.name}`}}updateLineStops(t,e){const n=this.lines.find(o=>o.id===t);if(!n)return{ok:!1,message:"Linka nenalezena."};const i=this.validateLineStops(e);if(!i.ok)return i.result;n.stopIds=[...e];for(const o of this.vehicles)o.lineId===n.id&&(o.routeStopIndex=Math.min(o.routeStopIndex,n.stopIds.length-1),o.progressOnLeg=0);return{ok:!0,message:`Trasa Linky ${n.numberLabel} aktualizována.`}}validateLineStops(t){if(t.length<2)return{ok:!1,result:{ok:!1,message:"Linka musí mít alespoň 2 zastávky."}};for(let e=0;e<t.length;e++){const n=this.stops.find(i=>i.id===t[e]);if(!n||!n.built)return{ok:!1,result:{ok:!1,message:`Zastávka ${(n==null?void 0:n.name)??t[e]} není postavena.`}};if(e>0&&!this.areStopsConnected(t[e-1],t[e]))return{ok:!1,result:{ok:!1,message:"Mezi zvolenými zastávkami chybí postavené koleje."}}}return{ok:!0}}triggerEventForTest(t){const e=(t?fo.find(i=>i.id===t):void 0)??fo[0],n=this.stops.find(i=>i.id===e.preferredStopId&&i.built)??this.stops.find(i=>i.id===e.fallbackStopId&&i.built)??this.stops.find(i=>i.built);return this.eventSeq+=1,this.activeEvent={id:`evt_${this.eventSeq}`,title:e.title,description:e.description,targetStopId:n.id,demandMultiplier:e.demandMultiplier,bonusLabel:e.bonusLabel,phase:"active",remainingMin:mo,totalMin:mo},n.waiting=Math.min(n.capacity+45,n.waiting+24),this.activeEvent}step(t){if(this.gameOver||this.speed===0||t<=0)return this.getSnapshot();const n=Math.min(.25,t)*db*this.speed,i=this.timeMinutes;this.timeMinutes+=n,this.timeMinutes>=1440&&(this.timeMinutes-=1440,this.day+=1,this.stats.todayRevenueCzk=0,this.stats.todayExpensesCzk=0,this.stats.todayPassengersCarried=0),this.stepEvents(n);const o=hd(i);let r=0;for(const c of this.stops){if(!c.built)continue;let d=pb(c.zoneType,o);this.activeEvent&&this.activeEvent.phase==="active"&&this.activeEvent.targetStopId===c.id&&(d*=this.activeEvent.demandMultiplier),c.waiting+=d*n,c.waiting>c.capacity?(r+=1,c.overflowTicks+=1,c.waiting=Math.min(c.capacity*1.65,c.waiting)):c.overflowTicks=0}r>0?(this.stats.overflowCount+=r,this.reputation=Math.max(0,this.reputation-.022*r*n)):this.reputation=Math.min(5,this.reputation+.004*n);const a=n/1440;let l=0;for(const c of this.vehicles){const d=Mn[c.modelId];l+=d.dailyCostCzk*a,this.stepVehicle(c,d.capacity,d.speedUnitsPerMin,n)}return l>0&&(this.budgetCzk-=l,this.stats.totalExpensesCzk+=l,this.stats.todayExpensesCzk+=l),this.reputation<1&&(this.gameOver=!0,this.gameOverReason="Reputace DPO klesla pod 1.0 ★ kvůli dlouhodobě přeplněným zastávkám.",this.speed=0),this.getSnapshot()}stepEvents(t){if(this.activeEvent){this.activeEvent.remainingMin-=t,this.activeEvent.remainingMin<=0&&(this.activeEvent.phase==="warning"?this.activeEvent={...this.activeEvent,phase:"active",remainingMin:mo,totalMin:mo}:(this.activeEvent=null,this.nextEventCooldownMin=hb));return}if(this.nextEventCooldownMin-=t,this.nextEventCooldownMin<=0){const e=this.eventSeq%fo.length,n=fo[e],i=this.stops.find(o=>o.id===n.preferredStopId&&o.built)??this.stops.find(o=>o.id===n.fallbackStopId&&o.built)??this.stops.find(o=>o.built);this.eventSeq+=1,this.activeEvent={id:`evt_${this.eventSeq}`,title:n.title,description:n.description,targetStopId:i.id,demandMultiplier:n.demandMultiplier,bonusLabel:n.bonusLabel,phase:"warning",remainingMin:dd,totalMin:dd}}}stepVehicle(t,e,n,i){if(!t.lineId)return;const o=this.lines.find(v=>v.id===t.lineId);if(!o||o.stopIds.length<2)return;if(t.dwellRemainingMin>0){t.dwellRemainingMin=Math.max(0,t.dwellRemainingMin-i);return}const r=Math.max(0,Math.min(o.stopIds.length-1,t.routeStopIndex));let a=r+t.direction;(a>=o.stopIds.length||a<0)&&(t.direction=t.direction===1?-1:1,a=r+t.direction);const l=this.stops.find(v=>v.id===o.stopIds[r]),c=this.stops.find(v=>v.id===o.stopIds[a]);if(!l||!c)return;const d=c.x-l.x,h=c.y-l.y,u=Math.max(.5,Math.hypot(d,h));t.headingRad=Math.atan2(h,d);const f=ub(t.progressOnLeg),g=n*f*i/u;if(t.progressOnLeg+=g,t.progressOnLeg>=1){t.progressOnLeg=0,t.routeStopIndex=a,t.x=c.x,t.y=c.y;const v=Math.round(t.passengersOnBoard*.48);t.passengersOnBoard=Math.max(0,t.passengersOnBoard-v);const m=Math.max(0,e-t.passengersOnBoard),p=c.upgraded?eb:1,y=Math.floor(c.waiting),b=Math.min(m,y);if(b>0){c.waiting=Math.max(0,c.waiting-b),t.passengersOnBoard+=b,t.totalPassengersCarried+=b;const x=b*tb;this.budgetCzk+=x,this.stats.totalRevenueCzk+=x,this.stats.todayRevenueCzk+=x,this.stats.totalPassengersCarried+=b,this.stats.todayPassengersCarried+=b,this.reputation=Math.min(5,this.reputation+b*5e-4)}t.dwellRemainingMin=nb/p}else t.x=l.x+d*t.progressOnLeg,t.y=l.y+h*t.progressOnLeg}getSnapshot(){return{budgetCzk:Math.round(this.budgetCzk),reputation:Math.round(this.reputation*100)/100,day:this.day,timeMinutes:this.timeMinutes,formattedTime:fb(this.timeMinutes),speed:this.speed,rushHour:hd(this.timeMinutes),depot:{...this.depot},stops:this.stops.map(t=>({...t,waiting:Math.round(t.waiting)})),tracks:this.tracks.map(t=>({...t})),vehicles:this.vehicles.map(t=>({...t})),lines:this.lines.map(t=>({...t,stopIds:[...t.stopIds]})),activeEvent:this.activeEvent?{...this.activeEvent}:null,stats:{...this.stats},gameOver:this.gameOver,gameOverReason:this.gameOverReason}}creditTakeoverEarnings(t,e=0,n){const i=Math.max(0,Math.round(Number.isFinite(t)?t:0)),o=Math.max(0,Math.round(Number.isFinite(e)?e:0));if(this.budgetCzk+=i,this.stats.totalRevenueCzk+=i,this.stats.todayRevenueCzk+=i,o>0&&(this.stats.totalPassengersCarried+=o,this.stats.todayPassengersCarried+=o,n)){const r=this.vehicles.find(a=>a.id===n);r&&(r.totalPassengersCarried+=o)}return i>0&&(this.reputation=Math.min(5,this.reputation+Math.min(.15,i/5e4))),{ok:!0,message:`Jízda dokončena: +${bl(i)} připsáno do rozpočtu DPO`}}exportState(){return{budgetCzk:Math.round(this.budgetCzk),reputation:Math.round(this.reputation*1e3)/1e3,day:this.day,timeMinutes:this.timeMinutes,speed:this.speed,depot:{...this.depot},builtStopIds:this.stops.filter(t=>t.built).map(t=>t.id),upgradedStopIds:this.stops.filter(t=>t.upgraded).map(t=>t.id),builtTrackIds:this.tracks.filter(t=>t.built).map(t=>t.id),vehicles:this.vehicles.map(t=>({...t})),lines:this.lines.map(t=>({...t,stopIds:[...t.stopIds]})),stats:{...this.stats},vehicleSeq:this.vehicleSeq,lineSeq:this.lineSeq,eventSeq:this.eventSeq,nextEventCooldownMin:this.nextEventCooldownMin,activeEvent:this.activeEvent?{...this.activeEvent}:null,gameOver:this.gameOver,gameOverReason:this.gameOverReason}}importState(t){var m,p,y,b,x,E,M,T,C,S;if(!t||typeof t!="object")return!1;const e=ad(),n=ld(),i=new Set(t.builtStopIds??[]),o=new Set(t.upgradedStopIds??[]),r=new Set(t.builtTrackIds??[]);for(const _ of e)o.has(_.id)?(_.built=!0,_.upgraded=!0,_.capacity=We+Yr):i.has(_.id)&&(_.built=!0);for(const _ of n)r.has(_.id)&&(_.built=!0);const a=new Set(e.map(_=>_.id)),l=[];for(const _ of t.lines??[]){const R=(_.stopIds??[]).filter(L=>a.has(L));R.length>=2&&l.push({id:_.id,name:_.name,numberLabel:_.numberLabel,color:_.color,stopIds:R})}l.length===0&&l.push({id:"line_1",name:"Linka 1 • Hlavní nádraží – Karolina",numberLabel:"1",color:"#2dd4bf",stopIds:["hlavni_nadrazi","stodolni","namesti_republiky","karolina"]});const c=new Set(l.map(_=>_.id)),d=[];let h=0;for(const _ of t.vehicles??[]){if(!Mn[_.modelId])continue;const R=_.lineId&&c.has(_.lineId)?_.lineId:null,L=/^veh_(\d+)$/.exec(_.id);L&&(h=Math.max(h,Number(L[1]))),d.push({..._,lineId:R})}const f=[0,1,2,5].includes(t.speed)?t.speed:1,g=Math.max(1,Math.min(2,Math.round(((m=t.depot)==null?void 0:m.level)||1))),v=g>=2?uo+od:uo;return this.stops=e,this.tracks=n,this.lines=l,this.vehicles=d,this.budgetCzk=Number.isFinite(t.budgetCzk)?Math.max(0,Math.round(t.budgetCzk)):qr,this.reputation=Number.isFinite(t.reputation)?Math.max(0,Math.min(5,t.reputation)):jr,this.day=Number.isFinite(t.day)?Math.max(1,Math.floor(t.day)):1,this.timeMinutes=Number.isFinite(t.timeMinutes)?Math.max(0,Math.min(1439.999,t.timeMinutes)):Kr,this.speed=f,this.depot={name:((p=t.depot)==null?void 0:p.name)||"Vozovna Křivá",level:g,capacity:Math.max(v,Math.round(((y=t.depot)==null?void 0:y.capacity)||v))},this.stats={totalRevenueCzk:Math.max(0,((b=t.stats)==null?void 0:b.totalRevenueCzk)??0),totalExpensesCzk:Math.max(0,((x=t.stats)==null?void 0:x.totalExpensesCzk)??0),totalPassengersCarried:Math.max(0,((E=t.stats)==null?void 0:E.totalPassengersCarried)??0),todayRevenueCzk:Math.max(0,((M=t.stats)==null?void 0:M.todayRevenueCzk)??0),todayExpensesCzk:Math.max(0,((T=t.stats)==null?void 0:T.todayExpensesCzk)??0),todayPassengersCarried:Math.max(0,((C=t.stats)==null?void 0:C.todayPassengersCarried)??0),overflowCount:Math.max(0,((S=t.stats)==null?void 0:S.overflowCount)??0)},this.vehicleSeq=Math.max(h,Math.floor(t.vehicleSeq||0)),this.lineSeq=Math.max(l.length,Math.floor(t.lineSeq||1)),this.eventSeq=Math.max(0,Math.floor(t.eventSeq||0)),this.nextEventCooldownMin=Number.isFinite(t.nextEventCooldownMin)?Math.max(1,t.nextEventCooldownMin):45,this.activeEvent=t.activeEvent?{...t.activeEvent}:null,this.gameOver=!!t.gameOver,this.gameOverReason=t.gameOver?t.gameOverReason??null:null,!0}}function Ii(s,t){return`${s}_${t}`}function gb(s,t,e){return{cx:Math.floor(s/e),cz:Math.floor(t/e)}}function vb(s,t,e,n,i=2,o=3){const r=[];for(let l=-i;l<=i;l++)for(let c=-i;c<=i;c++){const d=s+l,h=t+c,u=Ii(d,h);e.has(u)&&!n.has(u)&&r.push({key:u,distSq:l*l+c*c})}r.sort((l,c)=>l.distSq-c.distSq);const a=[];for(const l of n){const[c,d]=l.split("_"),h=Number(c),u=Number(d);(Math.abs(h-s)>o||Math.abs(u-t)>o)&&a.push(l)}return{toLoad:r.map(l=>l.key),toUnload:a}}class xb{constructor(t="./data/osm",e={},n={}){w(this,"baseUrl");w(this,"fetcher");w(this,"callbacks");w(this,"loadRadius");w(this,"unloadRadius");w(this,"manifest",null);w(this,"networkIndex");w(this,"chunkMeta",new Map);w(this,"loadedChunks",new Map);w(this,"inflight",new Map);w(this,"lastCenterKey","");w(this,"unloadedCount",0);this.baseUrl=t.replace(/\/+$/,""),this.fetcher=n.fetcher??(i=>fetch(i)),this.callbacks=e,this.loadRadius=n.loadRadius??2,this.unloadRadius=n.unloadRadius??3}async init(){const t=await this.fetcher(`${this.baseUrl}/manifest.json`);if(!t.ok)throw new Error(`Failed to load OSM manifest: HTTP ${t.status}`);const e=await t.json();this.manifest=e,this.chunkMeta.clear();for(const n of e.chunks)this.chunkMeta.set(Ii(n.cx,n.cz),n.file);return e}getManifest(){if(!this.manifest)throw new Error("WorldChunkManager has not been initialized yet.");return this.manifest}getLoadedChunks(){return Array.from(this.loadedChunks.values())}getLoadedCount(){return this.loadedChunks.size}getUnloadedCount(){return this.unloadedCount}getLoadedRoads(){const t=new Map;for(const e of this.loadedChunks.values())for(const n of e.roads)t.set(n.id,n);return Array.from(t.values())}async loadNetworkIndex(){if(this.networkIndex!==void 0)return this.networkIndex;try{const t=await this.fetcher(`${this.baseUrl}/network.json`);if(!t.ok)return this.networkIndex=null,null;const e=await t.json();return e&&Array.isArray(e.tracks)&&Array.isArray(e.stops)?(this.networkIndex=e,e):(this.networkIndex=null,null)}catch{return this.networkIndex=null,null}}async loadAllTrackSegments(){const t=await this.loadNetworkIndex();if(t&&t.tracks.length>0)return[...t.tracks];const n=this.getManifest().chunks.filter(o=>o.tracks>0),i=[];return await Promise.all(n.map(async o=>{const r=await this.fetcher(`${this.baseUrl}/${o.file}`);if(!r.ok)return;const a=await r.json();i.push(...a.tracks)})),i}async loadRoadsNearTracks(){const t=await this.loadNetworkIndex();if(t&&Array.isArray(t.crossingRoads)&&t.crossingRoads.length>0)return[...t.crossingRoads];const e=this.getManifest(),n=e.chunks.filter(r=>r.tracks>0),i=e.chunks.filter(r=>n.some(a=>Math.abs(r.cx-a.cx)<=1&&Math.abs(r.cz-a.cz)<=1)),o=new Map;return await Promise.all(i.map(async r=>{const a=Ii(r.cx,r.cz),l=this.loadedChunks.get(a);if(l){for(const h of l.roads)o.set(h.id,h);return}const c=await this.fetcher(`${this.baseUrl}/${r.file}`);if(!c.ok)return;const d=await c.json();for(const h of d.roads)o.set(h.id,h)})),Array.from(o.values())}async loadAllStops(){const t=await this.loadNetworkIndex();if(t&&t.stops.length>0)return[...t.stops];const n=this.getManifest().chunks.filter(o=>o.stops>0),i=new Map;return await Promise.all(n.map(async o=>{const r=Ii(o.cx,o.cz),a=this.loadedChunks.get(r);if(a){for(const d of a.stops)d.name.trim()&&i.set(d.id,d);return}const l=await this.fetcher(`${this.baseUrl}/${o.file}`);if(!l.ok)return;const c=await l.json();for(const d of c.stops)d.name.trim()&&i.set(d.id,d)})),Array.from(i.values())}async loadInitialCorridorChunks(t=3){const e=this.getManifest(),n=[];for(const i of e.chunks)Math.abs(i.cx)<=t&&Math.abs(i.cz)<=t&&n.push(Ii(i.cx,i.cz));return await Promise.all(n.map(i=>this.loadChunkByKey(i))),this.getLoadedChunks()}async updatePosition(t,e){var d,h;const n=this.getManifest(),{cx:i,cz:o}=gb(t,e,n.chunkSizeMeters),r=Ii(i,o);if(r===this.lastCenterKey&&this.loadedChunks.size>0)return;this.lastCenterKey=r;const a=new Set(this.chunkMeta.keys()),l=new Set(this.loadedChunks.keys()),c=vb(i,o,a,l,this.loadRadius,this.unloadRadius);for(const u of c.toUnload)this.loadedChunks.delete(u),this.unloadedCount++,(h=(d=this.callbacks).onChunkUnloaded)==null||h.call(d,u);await Promise.all(c.toLoad.map(u=>this.loadChunkByKey(u)))}async loadChunkByKey(t){const e=this.loadedChunks.get(t);if(e)return e;const n=this.inflight.get(t);if(n)return n;const i=this.chunkMeta.get(t);if(!i)return null;const o=(async()=>{var r,a;try{const l=await this.fetcher(`${this.baseUrl}/${i}`);if(!l.ok)throw new Error(`HTTP ${l.status} loading ${i}`);const c=await l.json();return this.loadedChunks.set(t,c),(a=(r=this.callbacks).onChunkLoaded)==null||a.call(r,t,c),c}finally{this.inflight.delete(t)}})();return this.inflight.set(t,o),o}}const ud=1.35,go=2,bb=2.45,yb=1.75,_b=28,Zr=2.65,fd=.35,Sb=.55,pd=9;function Jo(s){switch(s){case"primary":return 4.2;case"secondary":return 3.5;case"tertiary":return 3;case"pedestrian":return 2.2;default:return 2.6}}function Ih(s){return s.highway!=="pedestrian"}function Qo(s,t,e){if(e.length<2)return null;let n=1/0,i=e[0][0],o=e[0][1],r=0,a=-1;for(let l=0;l<e.length-1;l++){const[c,d]=e[l],[h,u]=e[l+1],f=h-c,g=u-d,v=f*f+g*g;let m=0,p=0,y=-1;if(v>1e-10){m=Math.max(0,Math.min(1,((s-c)*f+(t-d)*g)/v));const C=Math.sqrt(v);p=f/C,y=g/C}const b=c+f*m,x=d+g*m,E=s-b,M=t-x,T=E*E+M*M;T<n&&(n=T,i=b,o=x,r=p,a=y)}return{dist:Math.sqrt(n),closestX:i,closestZ:o,tangentX:r,tangentZ:a}}function Mb(s){const t=[];for(const e of s){if(!Ih(e)||e.points.length<2)continue;let n=1/0,i=-1/0,o=1/0,r=-1/0;for(const[a,l]of e.points)a<n&&(n=a),a>i&&(i=a),l<o&&(o=l),l>r&&(r=l);t.push({road:e,halfWidth:Jo(e.highway),minX:n,maxX:i,minZ:o,maxZ:r})}return t}function wb(s,t,e){let n=1/0;for(const i of e){const o=i.halfWidth+10;if(s<i.minX-o||s>i.maxX+o||t<i.minZ-o||t>i.maxZ+o)continue;const r=Qo(s,t,i.road.points);if(!r)continue;const a=r.dist-i.halfWidth;a<n&&(n=a)}return n}function Eb(s,t,e,n=2){const i=[];for(const o of e){const r=o.halfWidth+n;if(s<o.minX-r||s>o.maxX+r||t<o.minZ-r||t>o.maxZ+r)continue;const a=Qo(s,t,o.road.points);if(a&&a.dist<=r){for(const l of i)if(Math.abs(l.tx*a.tangentX+l.tz*a.tangentZ)<.82)return!0;i.push({tx:a.tangentX,tz:a.tangentZ})}}return!1}function Tb(s,t,e){let n=1/0;for(const i of e){if(!Ih(i))continue;const o=Qo(s,t,i.points);if(!o)continue;const r=o.dist-Jo(i.highway);r<n&&(n=r)}return n}function us(s,t,e,n,i,o){const r=i-e,a=o-n,l=r*r+a*a;if(l<1e-10)return Math.hypot(s-e,t-n);const c=Math.max(0,Math.min(1,((s-e)*r+(t-n)*a)/l));return Math.hypot(s-(e+r*c),t-(n+a*c))}function md(s,t,e,n){const i=Math.max(Math.abs(s)-e,0),o=Math.max(Math.abs(t)-n,0);return Math.hypot(i,o)}function Ab(s,t,e,n,i,o){let r=0,a=1;const l=e-s,c=n-t,d=(h,u)=>{if(Math.abs(h)<1e-12)return u>=0;const f=u/h;if(h<0){if(f>a)return!1;f>r&&(r=f)}else{if(f<r)return!1;f<a&&(a=f)}return!0};return d(-l,s+i)&&d(l,i-s)&&d(-c,t+o)&&d(c,o-t)?r<=a:!1}function Cb(s,t,e,n,i,o){if(Ab(s,t,e,n,i,o))return 0;let r=Math.min(md(s,t,i,o),md(e,n,i,o));return r=Math.min(r,us(-i,-o,s,t,e,n),us(i,-o,s,t,e,n),us(-i,o,s,t,e,n),us(i,o,s,t,e,n)),r}function gd(s,t,e,n,i,o){const r=n*.5,a=i*.5,l=Math.cos(e),c=Math.sin(e),d=Math.hypot(r,a)+15;let h=1/0;for(const u of o){const f=u.points;for(let g=0;g<f.length-1;g++){const[v,m]=f[g],[p,y]=f[g+1],b=Math.min(v,p),x=Math.max(v,p),E=Math.min(m,y),M=Math.max(m,y);if(s+d<b||s-d>x||t+d<E||t-d>M)continue;const T=v-s,C=m-t,S=p-s,_=y-t,R=T*l-C*c,L=T*c+C*l,k=S*l-_*c,z=S*c+_*l,F=Cb(R,L,k,z,r,a);if(F<h&&(h=F,h===0))return 0}}return h}function Cs(s,t,e){let n=1/0;for(const i of e){const o=i.points;for(let r=0;r<o.length-1;r++){const[a,l]=o[r],[c,d]=o[r+1],h=us(s,t,a,l,c,d);h<n&&(n=h)}}return n}function Rb(s,t,e){let n=1/0,i=s,o=t,r=0,a=1;for(const l of e){const c=l.points;for(let d=0;d<c.length-1;d++){const[h,u]=c[d],[f,g]=c[d+1],v=f-h,m=g-u,p=v*v+m*m;if(p<1e-6)continue;const y=Math.max(0,Math.min(1,((s-h)*v+(t-u)*m)/p)),b=h+v*y,x=u+m*y,E=(s-b)*(s-b)+(t-x)*(t-x);if(E<n){n=E;const M=Math.sqrt(p);i=b,o=x,r=v/M,a=m/M}}}return Number.isFinite(n)?{qx:i,qz:o,tx:r,tz:a,distance:Math.sqrt(n)}:null}function Pb(s,t,e,n,i,o){const r=Math.cos(e),a=Math.sin(e);for(const l of o){const c=l.x-s,d=l.z-t;if(Math.hypot(c,d)<3.5)return!0;const u=c*r-d*a,f=c*a+d*r;if(Math.abs(u)<(n+l.width)*.5+.6&&Math.abs(f)<(i+l.length)*.5+1)return!0}return!1}function Lh(s,t){const e=[],n=[22,16,12],i=[bb,2.55,2.35,2.75,3];for(const o of s){const r=o.name.trim();if(!r)continue;const a=Rb(o.x,o.z,t);if(!a||a.distance>25)continue;const{qx:l,qz:c,tx:d,tz:h,distance:u}=a,f={nx:h,nz:-d,angle:Math.atan2(d,h)},g={nx:-h,nz:d,angle:Math.atan2(-d,-h)};let v=f,m=g;if(u>=.8)(o.x-l)*f.nx+(o.z-c)*f.nz<0&&(v=g,m=f);else{const y=Cs(l+f.nx*3.5,c+f.nz*3.5,t);Cs(l+g.nx*3.5,c+g.nz*3.5,t)>y&&(v=g,m=f)}let p=null;for(const y of n){for(const b of i){const x={x:l+v.nx*b,z:c+v.nz*b,angle:v.angle},E={x:l+m.nx*b,z:c+m.nz*b,angle:m.angle},M=gd(x.x,x.z,x.angle,go,y,t),T=gd(E.x,E.z,E.angle,go,y,t),C=M>=ud&&T<=M+.35?[{...x,clearance:M},{...E,clearance:T}]:M>=T?[{...x,clearance:M},{...E,clearance:T}]:[{...E,clearance:T},{...x,clearance:M}];for(const S of C)if(!(S.clearance<ud)&&!Pb(S.x,S.z,S.angle,go,y,e)){p={stopId:o.id,name:r,x:S.x,z:S.z,angle:S.angle,width:go,length:y,offsetFromTrack:b,minTrackClearance:S.clearance};break}if(p)break}if(p)break}p&&e.push(p)}return e}function Ib(s,t,e=[]){const n=[],i=[Zr,2.95],o=Mb(e);let r=1/0,a=-1/0,l=1/0,c=-1/0;for(const f of s)for(const[g,v]of f.points)g<r&&(r=g),g>a&&(a=g),v<l&&(l=v),v>c&&(c=v);const d=t.filter(f=>f.points.some(([g,v])=>g>=r-25&&g<=a+25&&v>=l-25&&v<=c+25)),h=o.filter(f=>f.maxX>=r-30&&f.minX<=a+30&&f.maxZ>=l-30&&f.minZ<=c+30),u=(f,g,v,m,p)=>{const y=Math.hypot(f-v,g-m);if(y>pd)return{valid:!1,trackClearance:-1,distFromTrack:y};if(n.some(E=>Math.hypot(E.x-f,E.z-g)<14))return{valid:!1,trackClearance:-1,distFromTrack:y};const x=Cs(f,g,d);if(x<yb)return{valid:!1,trackClearance:x,distFromTrack:y};if(p.length>0){if(wb(f,g,p)<fd)return{valid:!1,trackClearance:x,distFromTrack:y};if(Eb(f,g,p,1.2))return{valid:!1,trackClearance:x,distFromTrack:y}}return{valid:!0,trackClearance:x,distFromTrack:y}};for(const f of s){const g=f.points;if(g.length<2)continue;const v=[0];for(let b=0;b<g.length-1;b++){const x=Math.hypot(g[b+1][0]-g[b][0],g[b+1][1]-g[b][1]);v.push(v[b]+x)}const m=v[v.length-1];if(m<4)continue;let p=Math.min(10,m*.5),y=0;for(;p<=m-2;){for(;y<v.length-2&&v[y+1]<p;)y++;const b=v[y],E=v[y+1]-b;if(E>1e-4){const M=(p-b)/E,[T,C]=g[y],[S,_]=g[y+1],R=T+(S-T)*M,L=C+(_-C)*M,k=(S-T)/E,z=(_-C)/E,F={nx:z,nz:-k},H={nx:-z,nz:k};let X=null,G=1/0,st=-1;const Z=h.filter(it=>R>=it.minX-it.halfWidth-15&&R<=it.maxX+it.halfWidth+15&&L>=it.minZ-it.halfWidth-15&&L<=it.maxZ+it.halfWidth+15),$=(it,Mt)=>{const W=u(it,Mt,R,L,Z);if(!W.valid)return!1;if(W.distFromTrack<G-.15||Math.abs(W.distFromTrack-G)<=.15&&W.trackClearance>st){G=W.distFromTrack,st=W.trackClearance;const dt=R-it,lt=L-Mt;return X={x:it,z:Mt,angle:Math.atan2(-lt,dt),armLength:Math.hypot(dt,lt)+.35},!0}return!1};for(const it of[F,H]){let Mt=!1;for(const W of i){const ot=R+it.nx*W,dt=L+it.nz*W;if($(ot,dt)&&G<=3.1){Mt=!0;break}}if(!Mt&&Z.length>0){const W=R+it.nx*Zr,ot=L+it.nz*Zr;let dt=null;for(const lt of Z){const wt=Qo(W,ot,lt.road.points);if(!wt)continue;const kt=wt.dist-lt.halfWidth;(!dt||kt<dt.clearance)&&(dt={item:lt,closest:wt,clearance:kt})}if(dt&&dt.clearance<fd){const lt=dt.item.halfWidth,wt=dt.closest,kt=W-wt.closestX,Lt=ot-wt.closestZ,Vt=Math.hypot(kt,Lt),qt=Vt>1e-4?kt/Vt:-wt.tangentZ,Ft=Vt>1e-4?Lt/Vt:wt.tangentX;for(const D of[Sb,1.05]){const Yt=lt+D;$(wt.closestX+qt*Yt,wt.closestZ+Ft*Yt),$(wt.closestX-qt*Yt,wt.closestZ-Ft*Yt)}}for(let lt=3.5;lt<=pd;lt+=.75)$(R+it.nx*lt,L+it.nz*lt)}}X&&n.push(X)}p+=_b}}return n}function Lb(s){const t=document.createElement("canvas");t.width=192,t.height=48;const e=t.getContext("2d");e.fillStyle="#09090b",e.fillRect(0,0,192,48),e.fillStyle="#fbbf24",e.font="bold 30px system-ui, sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(`DPO ${s}`,96,25);const n=new Fo(t);return n.colorSpace=Re,n.needsUpdate=!0,n}class kb{constructor(){w(this,"group",new Jt);w(this,"carEntries",new Map);w(this,"tramEntries",new Map);w(this,"geometries",[]);w(this,"materials",[]);w(this,"textures",[]);w(this,"wheelMat");w(this,"cabinGlassMat");w(this,"headlightMat");w(this,"tailDimMat");w(this,"dpoBlueMat");w(this,"darkMaskMat");w(this,"roofMat");w(this,"sedanBodyGeom");w(this,"sedanCabinGeom");w(this,"vanBodyGeom");w(this,"busBodyGeom");w(this,"wheelGeom");w(this,"lampGeom");w(this,"tramBodyGeom");w(this,"tramWindowGeom");w(this,"tramRoofGeom");w(this,"tramBellowsGeom");w(this,"tramBuseGeom");this.group.name="ai-traffic-visuals",this.wheelMat=new At({color:1120295,roughness:.85}),this.cabinGlassMat=new At({color:1976635,roughness:.2,metalness:.55}),this.headlightMat=new At({color:16708551,emissive:16639626,emissiveIntensity:1.2}),this.tailDimMat=new At({color:10033947,emissive:8330525,emissiveIntensity:.5}),this.dpoBlueMat=new At({color:39352,roughness:.38,metalness:.22}),this.darkMaskMat=new At({color:988970,roughness:.35,metalness:.35}),this.roofMat=new At({color:14870768,roughness:.55}),this.sedanBodyGeom=new St(Xe.sedan.width,Xe.sedan.height,Xe.sedan.length),this.sedanCabinGeom=new St(1.52,.58,2.15),this.vanBodyGeom=new St(Xe.van.width,Xe.van.height,Xe.van.length),this.busBodyGeom=new St(Xe.bus.width,Xe.bus.height,Xe.bus.length),this.wheelGeom=new An(.32,.32,.2,10),this.wheelGeom.rotateZ(Math.PI/2),this.lampGeom=new St(.24,.14,.06),this.tramBodyGeom=new St(2.44,2.5,10.7),this.tramWindowGeom=new St(2.47,1.05,10.5),this.tramRoofGeom=new St(2.3,.18,10.5),this.tramBellowsGeom=new St(2.12,2.4,1.8),this.tramBuseGeom=new cn(1.15,.24),this.materials.push(this.wheelMat,this.cabinGlassMat,this.headlightMat,this.tailDimMat,this.dpoBlueMat,this.darkMaskMat,this.roofMat),this.geometries.push(this.sedanBodyGeom,this.sedanCabinGeom,this.vanBodyGeom,this.busBodyGeom,this.wheelGeom,this.lampGeom,this.tramBodyGeom,this.tramWindowGeom,this.tramRoofGeom,this.tramBellowsGeom,this.tramBuseGeom)}createCarEntry(t){const e=new Jt,n=t.kind==="bus",i=t.kind==="van",o=n?165063:t.colorHex,r=new At({color:o,roughness:.42,metalness:.22}),a=new At({color:14427686,emissive:15680580,emissiveIntensity:.5});this.materials.push(r,a);const l=Xe[t.kind],c=l.length,d=c*.5,h=l.width;if(n){const v=new ct(this.busBodyGeom,r);v.position.set(0,1.58,0),v.castShadow=!0,e.add(v);const m=new ct(new St(h+.02,1,c-.3),this.cabinGlassMat);this.geometries.push(m.geometry),m.position.set(0,2.05,0),e.add(m)}else if(i){const v=new ct(this.vanBodyGeom,r);v.position.set(0,1.12,0),v.castShadow=!0,e.add(v);const m=new ct(new St(h-.16,.72,.12),this.cabinGlassMat);this.geometries.push(m.geometry),m.position.set(0,1.48,d+.01),e.add(m)}else{const v=new ct(this.sedanBodyGeom,r);v.position.set(0,.68,0),v.castShadow=!0,e.add(v);const m=new ct(this.sedanCabinGeom,this.cabinGlassMat);m.position.set(0,1.24,t.kind==="hatchback"?-.35:-.15),m.castShadow=!0,e.add(m)}const u=n?[-3.4,3.4]:[-d*.62,d*.62],f=h*.5-.11;for(const v of u)for(const m of[-f,f]){const p=new ct(this.wheelGeom,this.wheelMat);p.position.set(m,.32,v),e.add(p)}const g=n?.85:.65;for(const v of[-h*.34,h*.34]){const m=new ct(this.lampGeom,this.headlightMat);m.position.set(v,g,d+.02),e.add(m);const p=new ct(this.lampGeom,a);p.position.set(v,g,-d-.02),e.add(p)}return this.group.add(e),{group:e,brakeLightMat:a}}createTramEntry(t){const e=new Jt,n=new Jt,i=new Jt,o=new Jt,r=new At({color:15680580,emissive:14427686,emissiveIntensity:.7});this.materials.push(r);const a=Lb(t.lineNumber);this.textures.push(a);const l=new Gn({map:a,toneMapped:!1});this.materials.push(l);const c=(h,u)=>{const f=new ct(this.tramBodyGeom,this.dpoBlueMat);f.position.set(0,1.76,0),f.castShadow=!0,h.add(f);const g=new ct(this.tramWindowGeom,this.darkMaskMat);g.position.set(0,2.22,0),h.add(g);const v=new ct(this.tramRoofGeom,this.roofMat);v.position.set(0,3.08,0),h.add(v);const m=u?1:-1;for(const y of[-.78,.78]){const b=new ct(this.lampGeom,u?this.headlightMat:r);b.position.set(y,.96,m*5.38),h.add(b)}const p=new ct(this.tramBuseGeom,l);p.position.set(0,2.86,m*5.39),u||(p.rotation.y=Math.PI),h.add(p)};c(n,!0),c(i,!1);const d=new ct(this.tramBellowsGeom,this.darkMaskMat);return d.position.set(0,1.8,0),o.add(d),e.add(n,i,o),this.group.add(e),{root:e,frontSection:n,rearSection:i,jointSection:o,brakeMat:r}}sync(t,e){for(const n of t){let i=this.carEntries.get(n.id);i||(i=this.createCarEntry(n),this.carEntries.set(n.id,i)),i.group.position.set(n.x,0,n.z),i.group.rotation.y=n.heading,i.brakeLightMat.emissiveIntensity=n.braking?2.1:.45}for(const n of e){let i=this.tramEntries.get(n.id);i||(i=this.createTramEntry(n),this.tramEntries.set(n.id,i)),i.frontSection.position.set(n.pose.frontSection.x,0,n.pose.frontSection.z),i.frontSection.rotation.y=n.pose.frontSection.heading,i.rearSection.position.set(n.pose.rearSection.x,0,n.pose.rearSection.z),i.rearSection.rotation.y=n.pose.rearSection.heading,i.jointSection.position.set(n.pose.joint.x,0,n.pose.joint.z),i.jointSection.rotation.y=n.pose.joint.heading,i.brakeMat.emissiveIntensity=n.braking?2:.65}}dispose(){for(const t of this.geometries)t.dispose();for(const t of this.materials)t.dispose();for(const t of this.textures)t.dispose();this.carEntries.clear(),this.tramEntries.clear(),this.group.clear()}}const vd={type:"change"},yl={type:"start"},kh={type:"end"},vo=new rl,xd=new Nn,Db=Math.cos(70*Ru.DEG2RAD),_e=new N,ze=2*Math.PI,ae={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Jr=1e-6;class Nb extends tp{constructor(t,e=null){super(t,e),this.state=ae.NONE,this.target=new N,this.cursor=new N,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:zi.ROTATE,MIDDLE:zi.DOLLY,RIGHT:zi.PAN},this.touches={ONE:Li.ROTATE,TWO:Li.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new N,this._lastQuaternion=new di,this._lastTargetPosition=new N,this._quat=new di().setFromUnitVectors(t.up,new N(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new gc,this._sphericalDelta=new gc,this._scale=1,this._panOffset=new N,this._rotateStart=new ft,this._rotateEnd=new ft,this._rotateDelta=new ft,this._panStart=new ft,this._panEnd=new ft,this._panDelta=new ft,this._dollyStart=new ft,this._dollyEnd=new ft,this._dollyDelta=new ft,this._dollyDirection=new N,this._mouse=new ft,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Ob.bind(this),this._onPointerDown=zb.bind(this),this._onPointerUp=Ub.bind(this),this._onContextMenu=Xb.bind(this),this._onMouseWheel=Vb.bind(this),this._onKeyDown=Hb.bind(this),this._onTouchStart=Gb.bind(this),this._onTouchMove=Wb.bind(this),this._onMouseDown=Bb.bind(this),this._onMouseMove=Fb.bind(this),this._interceptControlDown=$b.bind(this),this._interceptControlUp=qb.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(vd),this.update(),this.state=ae.NONE}update(t=null){const e=this.object.position;_e.copy(e).sub(this.target),_e.applyQuaternion(this._quat),this._spherical.setFromVector3(_e),this.autoRotate&&this.state===ae.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,i=this.maxAzimuthAngle;isFinite(n)&&isFinite(i)&&(n<-Math.PI?n+=ze:n>Math.PI&&(n-=ze),i<-Math.PI?i+=ze:i>Math.PI&&(i-=ze),n<=i?this._spherical.theta=Math.max(n,Math.min(i,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+i)/2?Math.max(n,this._spherical.theta):Math.min(i,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let o=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const r=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),o=r!=this._spherical.radius}if(_e.setFromSpherical(this._spherical),_e.applyQuaternion(this._quatInverse),e.copy(this.target).add(_e),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let r=null;if(this.object.isPerspectiveCamera){const a=_e.length();r=this._clampDistance(a*this._scale);const l=a-r;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),o=!!l}else if(this.object.isOrthographicCamera){const a=new N(this._mouse.x,this._mouse.y,0);a.unproject(this.object);const l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),o=l!==this.object.zoom;const c=new N(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),r=_e.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;r!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(r).add(this.object.position):(vo.origin.copy(this.object.position),vo.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(vo.direction))<Db?this.object.lookAt(this.target):(xd.setFromNormalAndCoplanarPoint(this.object.up,this.target),vo.intersectPlane(xd,this.target))))}else if(this.object.isOrthographicCamera){const r=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),r!==this.object.zoom&&(this.object.updateProjectionMatrix(),o=!0)}return this._scale=1,this._performCursorZoom=!1,o||this._lastPosition.distanceToSquared(this.object.position)>Jr||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Jr||this._lastTargetPosition.distanceToSquared(this.target)>Jr?(this.dispatchEvent(vd),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?ze/60*this.autoRotateSpeed*t:ze/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){_e.setFromMatrixColumn(e,0),_e.multiplyScalar(-t),this._panOffset.add(_e)}_panUp(t,e){this.screenSpacePanning===!0?_e.setFromMatrixColumn(e,1):(_e.setFromMatrixColumn(e,0),_e.crossVectors(this.object.up,_e)),_e.multiplyScalar(t),this._panOffset.add(_e)}_pan(t,e){const n=this.domElement;if(this.object.isPerspectiveCamera){const i=this.object.position;_e.copy(i).sub(this.target);let o=_e.length();o*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*o/n.clientHeight,this.object.matrix),this._panUp(2*e*o/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const n=this.domElement.getBoundingClientRect(),i=t-n.left,o=e-n.top,r=n.width,a=n.height;this._mouse.x=i/r*2-1,this._mouse.y=-(o/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(ze*this._rotateDelta.x/e.clientHeight),this._rotateUp(ze*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(ze*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-ze*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(ze*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-ze*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),i=.5*(t.pageY+e.y);this._rotateStart.set(n,i)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),i=.5*(t.pageY+e.y);this._panStart.set(n,i)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,i=t.pageY-e.y,o=Math.sqrt(n*n+i*i);this._dollyStart.set(0,o)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const n=this._getSecondPointerPosition(t),i=.5*(t.pageX+n.x),o=.5*(t.pageY+n.y);this._rotateEnd.set(i,o)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(ze*this._rotateDelta.x/e.clientHeight),this._rotateUp(ze*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),i=.5*(t.pageY+e.y);this._panEnd.set(n,i)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,i=t.pageY-e.y,o=Math.sqrt(n*n+i*i);this._dollyEnd.set(0,o),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const r=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(r,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new ft,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}}function zb(s){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(s.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(s)&&(this._addPointer(s),s.pointerType==="touch"?this._onTouchStart(s):this._onMouseDown(s)))}function Ob(s){this.enabled!==!1&&(s.pointerType==="touch"?this._onTouchMove(s):this._onMouseMove(s))}function Ub(s){switch(this._removePointer(s),this._pointers.length){case 0:this.domElement.releasePointerCapture(s.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(kh),this.state=ae.NONE;break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function Bb(s){let t;switch(s.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case zi.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(s),this.state=ae.DOLLY;break;case zi.ROTATE:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=ae.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=ae.ROTATE}break;case zi.PAN:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=ae.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=ae.PAN}break;default:this.state=ae.NONE}this.state!==ae.NONE&&this.dispatchEvent(yl)}function Fb(s){switch(this.state){case ae.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(s);break;case ae.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(s);break;case ae.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(s);break}}function Vb(s){this.enabled===!1||this.enableZoom===!1||this.state!==ae.NONE||(s.preventDefault(),this.dispatchEvent(yl),this._handleMouseWheel(this._customWheelEvent(s)),this.dispatchEvent(kh))}function Hb(s){this.enabled!==!1&&this._handleKeyDown(s)}function Gb(s){switch(this._trackPointer(s),this._pointers.length){case 1:switch(this.touches.ONE){case Li.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(s),this.state=ae.TOUCH_ROTATE;break;case Li.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(s),this.state=ae.TOUCH_PAN;break;default:this.state=ae.NONE}break;case 2:switch(this.touches.TWO){case Li.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(s),this.state=ae.TOUCH_DOLLY_PAN;break;case Li.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(s),this.state=ae.TOUCH_DOLLY_ROTATE;break;default:this.state=ae.NONE}break;default:this.state=ae.NONE}this.state!==ae.NONE&&this.dispatchEvent(yl)}function Wb(s){switch(this._trackPointer(s),this.state){case ae.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(s),this.update();break;case ae.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(s),this.update();break;case ae.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(s),this.update();break;case ae.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(s),this.update();break;default:this.state=ae.NONE}}function Xb(s){this.enabled!==!1&&s.preventDefault()}function $b(s){s.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function qb(s){s.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}class jb{constructor(t,e){w(this,"camera");w(this,"domElement");w(this,"orbit");w(this,"mode","free");w(this,"lastAnchor",new N);w(this,"initialized",!1);w(this,"cabYawOffset",0);w(this,"cabPitchOffset",0);w(this,"cabDragging",!1);w(this,"dragLastX",0);w(this,"dragLastY",0);w(this,"onPointerDown",t=>{this.mode!=="cab"||t.button!==0||(this.cabDragging=!0,this.dragLastX=t.clientX,this.dragLastY=t.clientY)});w(this,"onPointerMove",t=>{if(!this.cabDragging||this.mode!=="cab")return;const e=t.clientX-this.dragLastX,n=t.clientY-this.dragLastY;this.dragLastX=t.clientX,this.dragLastY=t.clientY,this.cabYawOffset=Math.max(-1.3,Math.min(1.3,this.cabYawOffset-e*.0045)),this.cabPitchOffset=Math.max(-.42,Math.min(.42,this.cabPitchOffset-n*.0038))});w(this,"onPointerUp",()=>{this.cabDragging=!1});w(this,"onDoubleClick",()=>{this.mode==="cab"&&(this.cabYawOffset=0,this.cabPitchOffset=0)});this.domElement=t,this.camera=new Oe(62,e,.25,2500),this.orbit=new Nb(this.camera,t),this.orbit.enableDamping=!0,this.orbit.dampingFactor=.08,this.orbit.maxPolarAngle=Math.PI*.485,this.orbit.minDistance=6,this.orbit.maxDistance=420,t.addEventListener("pointerdown",this.onPointerDown),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),t.addEventListener("dblclick",this.onDoubleClick)}getMode(){return this.mode}toggleMode(){if(this.mode=this.mode==="free"?"cab":"free",this.orbit.enabled=this.mode==="free",this.cabYawOffset=0,this.cabPitchOffset=0,this.cabDragging=!1,this.mode==="free"){const t=new N;this.camera.getWorldDirection(t),t.y=0,t.lengthSq()<1e-4&&t.set(0,0,1),t.normalize(),this.camera.position.set(this.lastAnchor.x-t.x*24+10,14,this.lastAnchor.z-t.z*24+10),this.orbit.target.copy(this.lastAnchor),this.orbit.update()}return this.mode}setAspect(t){this.camera.aspect=t,this.camera.updateProjectionMatrix()}update(t){const e=t.joint.x,n=1.8,i=t.joint.z;if(!this.initialized){this.initialized=!0,this.lastAnchor.set(e,n,i);const o=Math.sin(t.frontSection.heading),r=Math.cos(t.frontSection.heading);this.camera.position.set(e-o*22+12,13,i-r*22+12),this.orbit.target.copy(this.lastAnchor),this.orbit.update()}if(this.mode==="free"){const o=e-this.lastAnchor.x,r=i-this.lastAnchor.z;this.camera.position.x+=o,this.camera.position.z+=r,this.orbit.target.set(e,n,i),this.orbit.update()}else{const o=t.cabEye.heading+this.cabYawOffset,r=Math.cos(this.cabPitchOffset),a=Math.sin(o)*r,l=Math.sin(this.cabPitchOffset),c=Math.cos(o)*r;this.camera.position.set(t.cabEye.x,2.34,t.cabEye.z),this.camera.lookAt(t.cabEye.x+a*35,2.06+l*35,t.cabEye.z+c*35)}this.lastAnchor.set(e,n,i)}dispose(){this.domElement.removeEventListener("pointerdown",this.onPointerDown),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),this.domElement.removeEventListener("dblclick",this.onDoubleClick),this.orbit.dispose()}}const Kb=1.435,bd=Kb*.5,Yb=.68,ue={ballast:new At({color:6117199,roughness:.96,metalness:.04}),rail:new At({color:13358561,roughness:.34,metalness:.86}),sleeper:new At({color:8157296,roughness:.9,metalness:.05}),roadAsphalt:new At({color:3357253,roughness:.9,metalness:.04}),roadSidewalk:new At({color:8883606,roughness:.94,metalness:.02}),roadPedestrian:new At({color:7765125,roughness:.92,metalness:.03}),laneMarking:new At({color:14410990,roughness:.85,metalness:.02}),building:new At({vertexColors:!0,roughness:.82,metalness:.08,emissive:1973012,emissiveIntensity:0}),buildingEdge:new ih({color:1976635,transparent:!0,opacity:.28}),platform:new At({color:10265519,roughness:.85,metalness:.05}),platformEdge:new At({color:16436245,roughness:.72,metalness:.05}),shelterAccent:new At({color:39352,roughness:.4,metalness:.35}),shelterGlass:new At({color:9684477,roughness:.15,metalness:.2,transparent:!0,opacity:.45,emissive:16708551,emissiveIntensity:0}),catenaryPole:new At({color:4674921,roughness:.52,metalness:.55}),catenaryWire:new At({color:1976635,roughness:.4,metalness:.7,side:on}),streetLampBulb:new At({color:16708551,emissive:16638023,emissiveIntensity:.1,roughness:.25})};function Zb(s){const t=Math.max(0,Math.min(1,s));ue.streetLampBulb.emissiveIntensity=.1+t*3,ue.shelterGlass.emissiveIntensity=t*.42,ue.building.emissiveIntensity=t*.35}function En(s,t,e){const{points:n,halfWidth:i,bottomY:o,topY:r,offsetLateral:a=0,includeBottom:l=!1}=e;for(let c=0;c<n.length-1;c++){const[d,h]=n[c],[u,f]=n[c+1],g=u-d,v=f-h,m=Math.hypot(g,v);if(m<.05)continue;const p=-v/m,y=g/m,b=d+p*a,x=h+y*a,E=u+p*a,M=f+y*a,T=b-p*i,C=x-y*i,S=b+p*i,_=x+y*i,R=E-p*i,L=M-y*i,k=E+p*i,z=M+y*i,F=(H,X,G,st,Z,$,it,Mt,W,ot,dt,lt)=>{s.push(H,X,G,st,Z,$,it,Mt,W),t.push(ot,dt,lt,ot,dt,lt,ot,dt,lt)};F(T,r,C,k,r,z,R,r,L,0,1,0),F(T,r,C,S,r,_,k,r,z,0,1,0),l&&(F(T,o,C,R,o,L,k,o,z,0,-1,0),F(T,o,C,k,o,z,S,o,_,0,-1,0)),F(T,o,C,R,r,L,R,o,L,-p,0,-y),F(T,o,C,T,r,C,R,r,L,-p,0,-y),F(S,o,_,k,o,z,k,r,z,p,0,y),F(S,o,_,k,r,z,S,r,_,p,0,y)}}function Qr(s,t,e,n,i,o,r=10){for(let a=0;a<r;a++){const l=a/r*Math.PI*2,c=(a+1)/r*Math.PI*2,d=e+Math.cos(l)*i,h=n+Math.sin(l)*i,u=e+Math.cos(c)*i,f=n+Math.sin(c)*i;s.push(e,o,n,u,o,f,d,o,h),t.push(0,1,0,0,1,0,0,1,0)}}function $o(s,t){if(s.length===0)return null;const e=new Ie;return e.setAttribute("position",new de(s,3)),e.setAttribute("normal",new de(t,3)),e.computeBoundingSphere(),e}function Jb(s,t){if(s.length===0)return;const e=[],n=[],i=[],o=[],r=[];for(const c of s){En(e,n,{points:c.points,halfWidth:1.3,bottomY:0,topY:.08}),En(i,o,{points:c.points,halfWidth:.045,bottomY:.08,topY:.22,offsetLateral:-bd}),En(i,o,{points:c.points,halfWidth:.045,bottomY:.08,topY:.22,offsetLateral:bd});for(let d=0;d<c.points.length-1;d++){const[h,u]=c.points[d],[f,g]=c.points[d+1],v=f-h,m=g-u,p=Math.hypot(v,m);if(p<.2)continue;const y=Math.atan2(v,m),b=Math.max(1,Math.floor(p/Yb));for(let x=0;x<b;x++){const E=(x+.5)/b;r.push({x:h+v*E,z:u+m*E,angle:y})}}}const a=$o(e,n);if(a){const c=new ct(a,ue.ballast);c.receiveShadow=!0,c.name="chunk-ballast",t.add(c)}const l=$o(i,o);if(l){const c=new ct(l,ue.rail);c.castShadow=!0,c.receiveShadow=!0,c.name="chunk-rails",t.add(c)}if(r.length>0){const c=new St(2.15,.09,.22),d=new Fn(c,ue.sleeper,r.length);d.receiveShadow=!0,d.name="chunk-sleepers";const h=new pe;for(let u=0;u<r.length;u++){const f=r[u];h.position.set(f.x,.085,f.z),h.rotation.set(0,f.angle,0),h.updateMatrix(),d.setMatrixAt(u,h.matrix)}d.instanceMatrix.needsUpdate=!0,t.add(d)}}function Qb(s,t,e,n){if(s.length===0)return;const i=[],o=[];for(const m of s)En(i,o,{points:m.points,halfWidth:.025,bottomY:4.3,topY:4.35,includeBottom:!0}),En(i,o,{points:m.points,halfWidth:.018,bottomY:4.92,topY:4.96,includeBottom:!0});const r=$o(i,o);if(r){const m=new ct(r,ue.catenaryWire);m.name="chunk-catenary-wires",n.add(m)}const a=Ib(s,t,e);if(a.length===0)return;const l=new An(.085,.11,5.7,8),c=new Fn(l,ue.catenaryPole,a.length);c.castShadow=!0,c.name="chunk-catenary-poles";const d=new St(1,.06,.06),h=new Fn(d,ue.catenaryPole,a.length);h.name="chunk-catenary-arms";const u=new St(1,.04,.04),f=new Fn(u,ue.catenaryPole,a.length);f.name="chunk-catenary-struts";const g=new pe,v=new dn;for(let m=0;m<a.length;m++){const p=a[m],y=Math.cos(p.angle),b=-Math.sin(p.angle);g.position.set(p.x,2.65,p.z),g.rotation.set(0,p.angle,0),g.scale.set(1,1,1),g.updateMatrix(),c.setMatrixAt(m,g.matrix),g.position.set(p.x+y*(p.armLength*.5),4.55,p.z+b*(p.armLength*.5)),g.rotation.set(0,p.angle,0),g.scale.set(p.armLength,1,1),g.updateMatrix(),h.setMatrixAt(m,g.matrix);const x=Math.max(.5,p.armLength-.2),E=-.7,M=Math.hypot(x,E),T=Math.atan2(E,x);g.position.set(p.x+y*(x*.5),5.25+E*.5,p.z+b*(x*.5)),v.set(0,p.angle,T,"YXZ"),g.quaternion.setFromEuler(v),g.scale.set(M,1,1),g.updateMatrix(),f.setMatrixAt(m,g.matrix)}c.instanceMatrix.needsUpdate=!0,h.instanceMatrix.needsUpdate=!0,f.instanceMatrix.needsUpdate=!0,n.add(c,h,f)}function ty(s,t,e){let r=0;for(let a=0;a<e.length-1;a++){const[l,c]=e[a],[d,h]=e[a+1],u=Math.hypot(d-l,h-c);if(u<.2)continue;let f=0;for(;f<u;){const g=(r+f)%9;if(g<4){const v=Math.min(u,f+(4-g));if(v-f>=.4){const m=f/u,p=v/u;En(s,t,{points:[[l+(d-l)*m,c+(h-c)*m],[l+(d-l)*p,c+(h-c)*p]],halfWidth:.08,bottomY:.045,topY:.052})}f=v+5}else f+=9-g}r+=u}}function ey(s,t){if(s.length===0)return;const e=[],n=[],i=[],o=[],r=[],a=[],l=[],c=[];for(const h of s){const u=Jo(h.highway);if(h.highway==="pedestrian"){En(r,a,{points:h.points,halfWidth:u,bottomY:-.02,topY:.032});for(const[f,g]of h.points)Qr(r,a,f,g,u,.032,8)}else{En(i,o,{points:h.points,halfWidth:u+1.3,bottomY:-.02,topY:.022}),En(e,n,{points:h.points,halfWidth:u,bottomY:-.02,topY:.045});for(const[f,g]of h.points)Qr(i,o,f,g,u+1.3,.022,8),Qr(e,n,f,g,u,.045,10);(h.highway==="primary"||h.highway==="secondary")&&ty(l,c,h.points)}}const d=(h,u,f,g)=>{const v=$o(h,u);if(v){const m=new ct(v,f);m.receiveShadow=!0,m.name=g,t.add(m)}};d(i,o,ue.roadSidewalk,"chunk-sidewalks"),d(r,a,ue.roadPedestrian,"chunk-pedestrian"),d(e,n,ue.roadAsphalt,"chunk-roads"),d(l,c,ue.laneMarking,"chunk-road-markings")}function ny(s){const t=s.buildingType,e=s.heightMeters;if(e<6)return new Wt().setHSL(.08,.1,.44+s.id%3*.03);if(t==="industrial"||t==="warehouse"||t==="manufacture")return new Wt().setHSL(.05,.16,.34+s.id%4*.03);if(t==="commercial"||t==="retail"||t==="office"||t==="mall"||e>22)return new Wt().setHSL(.57,.22,.56+s.id%3*.04);if(e>18)return new Wt().setHSL(.08,.14,.62+s.id%4*.03);const n=[14075826,13285538,12102555,13940376,11056061];return new Wt(n[s.id%n.length])}function iy(s){let t=0;for(let e=0;e<s.length;e++){const[n,i]=s[e],[o,r]=s[(e+1)%s.length];t+=n*r-o*i}return t*.5}function sy(s,t){if(s.length===0)return;const e=[],n=[],i=[],o=[];for(const l of s){if(l.points.length<3)continue;const c=l.points.length>3&&Math.hypot(l.points[0][0]-l.points[l.points.length-1][0],l.points[0][1]-l.points[l.points.length-1][1])<.05?l.points.slice(0,-1):l.points;if(c.length<3||Math.abs(iy(c))<4)continue;const d=new dh;d.moveTo(c[0][0],-c[0][1]);for(let b=1;b<c.length;b++)d.lineTo(c[b][0],-c[b][1]);d.closePath();const h=Math.max(3,l.heightMeters),u=h+.6,f=new hl(d,{depth:u,bevelEnabled:!1,steps:1});f.rotateX(-Math.PI/2),f.translate(0,-.6,0);const g=new wf(f,24),v=g.getAttribute("position");if(v)for(let b=0;b<v.count;b++)o.push(v.getX(b),v.getY(b),v.getZ(b));g.dispose();const m=f.index?f.toNonIndexed():f,p=m.getAttribute("position"),y=m.getAttribute("normal");if(p&&y){const b=ny(l),x=b.clone().multiplyScalar(.68);for(let E=0;E<p.count;E++){const M=p.getY(E),T=y.getX(E),C=y.getY(E),S=y.getZ(E);if(e.push(p.getX(E),M,p.getZ(E)),n.push(T,C,S),C>.7)i.push(x.r,x.g,x.b);else{const R=.84+.2*Math.max(0,Math.min(1,M/h)),L=.96+.05*(T*.6+S*.8),k=R*L;i.push(Math.min(1,b.r*k),Math.min(1,b.g*k),Math.min(1,b.b*k))}}}f.dispose(),m!==f&&m.dispose()}if(e.length===0)return;const r=new Ie;r.setAttribute("position",new de(e,3)),r.setAttribute("normal",new de(n,3)),r.setAttribute("color",new de(i,3)),r.computeBoundingSphere();const a=new ct(r,ue.building);if(a.castShadow=!0,a.receiveShadow=!0,a.name="chunk-buildings",t.add(a),o.length>0){const l=new Ie;l.setAttribute("position",new de(o,3)),l.computeBoundingSphere();const c=new sh(l,ue.buildingEdge);c.name="chunk-building-edges",t.add(c)}}function oy(s,t,e){const n=Lh(s,t);for(const i of n){const o=new Jt;o.name=`stop-${i.stopId}`,o.position.set(i.x,0,i.z),o.rotation.y=i.angle;const r=new ct(new St(i.width,.43,i.length),ue.platform);r.position.set(0,.065,0),r.receiveShadow=!0,o.add(r);const a=new ct(new St(.14,.02,i.length-.2),ue.platformEdge);a.position.set(-i.width*.5+.16,.285,0),o.add(a);const l=new ct(new St(1.25,.1,4.2),ue.shelterAccent);l.position.set(.18,2.55,0),l.castShadow=!0,o.add(l);const c=new ct(new St(.07,2.25,4),ue.shelterGlass);c.position.set(.72,1.4,0),o.add(c);for(const f of[-1.9,1.9]){const g=new ct(new St(.08,2.5,.08),ue.catenaryPole);g.position.set(.72,1.35,f),o.add(g)}const d=Math.min(8.5,i.length*.42),h=new ct(new St(.14,2.8,.14),ue.shelterAccent);h.position.set(.45,1.4,d),o.add(h);const u=new ct(new St(.12,.55,.48),ue.platformEdge);u.position.set(.45,2.45,d),o.add(u),e.add(o)}}function ry(s,t,e,n){const i=[],o=new Set(["primary","secondary","tertiary"]);for(const f of s){if(!o.has(f.highway)||f.points.length<2)continue;const g=Jo(f.highway)+.85;let v=22;for(let m=0;m<f.points.length-1;m++){const[p,y]=f.points[m],[b,x]=f.points[m+1],E=b-p,M=x-y,T=Math.hypot(E,M);if(T<1)continue;const C=E/T,S=M/T,_=-S,R=C;let L=0;for(;L<T;){const k=46-v;if(L+k<=T){L+=k,v=0;const z=i.length%2===0?1:-1,F=p+C*L+_*g*z,H=y+S*L+R*g*z;!i.some(X=>Math.hypot(X.x-F,X.z-H)<28)&&Cs(F,H,t)>=2.2&&Tb(F,H,e)>=.35&&i.push({x:F,z:H,angle:Math.atan2(-_*z,-R*z)})}else{v+=T-L;break}}}}if(n.userData.lampPositions=i.map(f=>({x:f.x,z:f.z})),i.length===0)return;const r=new An(.055,.085,6.2,6),a=new St(.07,.07,1.35),l=new St(.24,.1,.45),c=new Fn(r,ue.catenaryPole,i.length),d=new Fn(a,ue.catenaryPole,i.length),h=new Fn(l,ue.streetLampBulb,i.length);c.name="chunk-streetlamp-masts",d.name="chunk-streetlamp-arms",h.name="chunk-streetlamp-bulbs";const u=new pe;i.forEach((f,g)=>{u.position.set(f.x,3,f.z),u.rotation.set(0,f.angle,0),u.scale.set(1,1,1),u.updateMatrix(),c.setMatrixAt(g,u.matrix);const v=Math.sin(f.angle),m=Math.cos(f.angle);u.position.set(f.x+v*.55,6.08,f.z+m*.55),u.updateMatrix(),d.setMatrixAt(g,u.matrix),u.position.set(f.x+v*1.1,5.98,f.z+m*1.1),u.updateMatrix(),h.setMatrixAt(g,u.matrix)}),c.instanceMatrix.needsUpdate=!0,d.instanceMatrix.needsUpdate=!0,h.instanceMatrix.needsUpdate=!0,n.add(c,d,h)}function ay(s,t,e=t.tracks,n=t.roads){const i=new Jt;return i.name=`chunk-${s}`,ey(t.roads,i),Jb(t.tracks,i),Qb(t.tracks,e,n,i),ry(t.roads,e,n,i),oy(t.stops,e,i),sy(t.buildings,i),i}function yd(s){s.traverse(t=>{(t instanceof ct||t instanceof Fn||t instanceof sh)&&t.geometry.dispose()})}const ly=.28;class cy{constructor(t=48){w(this,"group",new Jt);w(this,"headGeo",new Vo(.115,10,8));w(this,"hairGeo",new Vo(.122,10,6,0,Math.PI*2,0,Math.PI*.56));w(this,"torsoGeo",new St(.32,.52,.2));w(this,"limbGeo",new St(.095,.44,.1));w(this,"armGeo",new St(.085,.42,.09));w(this,"shadowGeo",new ws(.24,12));w(this,"pool",[]);this.group.name="pedestrians-layer",this.shadowGeo.rotateX(-Math.PI*.5);for(let e=0;e<t;e++){const n=this.createRig();n.root.visible=!1,this.pool.push(n),this.group.add(n.root)}}createRig(){const t=new Jt,e=new Jt;t.add(e);const n=new At({color:2450411,roughness:.78,metalness:.05,transparent:!0,opacity:1}),i=new At({color:1976635,roughness:.85,metalness:.02,transparent:!0,opacity:1}),o=new At({color:15845286,roughness:.75,metalness:.02,transparent:!0,opacity:1}),r=new At({color:3877410,roughness:.85,transparent:!0,opacity:1}),a=new Gn({color:988970,transparent:!0,opacity:.26,depthWrite:!1}),l=new ct(this.shadowGeo,a);l.position.y=.012,t.add(l);const c=new Jt;c.position.set(-.085,.72,0);const d=new ct(this.limbGeo,i);d.position.y=-.22,d.castShadow=!0,c.add(d),e.add(c);const h=new Jt;h.position.set(.085,.72,0);const u=new ct(this.limbGeo,i);u.position.y=-.22,u.castShadow=!0,h.add(u),e.add(h);const f=new ct(this.torsoGeo,n);f.position.y=.98,f.castShadow=!0,e.add(f);const g=new Jt;g.position.set(-.215,1.2,0);const v=new ct(this.armGeo,n);v.position.y=-.2,v.castShadow=!0,g.add(v),e.add(g);const m=new Jt;m.position.set(.215,1.2,0);const p=new ct(this.armGeo,n);p.position.y=-.2,p.castShadow=!0,m.add(p),e.add(m);const y=new ct(this.headGeo,o);y.position.y=1.38,y.castShadow=!0,e.add(y);const b=new ct(this.hairGeo,r);return b.position.y=1.39,e.add(b),{root:t,bodyGroup:e,torsoMat:n,pantsMat:i,skinMat:o,hairMat:r,shadowMat:a,leftArmPivot:g,rightArmPivot:m,leftLegPivot:c,rightLegPivot:h}}acquireRig(t){for(;t>=this.pool.length;){const e=this.createRig();e.root.visible=!1,this.pool.push(e),this.group.add(e.root)}return this.pool[t]}sync(t,e){for(let n=0;n<t.length;n++){const i=t[n],o=this.acquireRig(n);o.root.visible=!0,o.root.position.set(i.x,ly,i.z),o.root.rotation.y=i.yaw,o.root.scale.setScalar(i.heightScale),o.torsoMat.color.setHex(i.coatColor),o.pantsMat.color.setHex(i.pantsColor);const r=Math.max(0,Math.min(1,i.opacity));if(o.torsoMat.opacity=r,o.pantsMat.opacity=r,o.skinMat.opacity=r,o.hairMat.opacity=r,o.shadowMat.opacity=.26*r,i.state==="walking_to_door"&&i.delayRemainingSec<=0||i.state==="alighting"||i.state==="leaving"){const l=Math.sin(i.walkPhase)*.58;o.leftLegPivot.rotation.x=l,o.rightLegPivot.rotation.x=-l,o.leftArmPivot.rotation.x=-l*.72,o.rightArmPivot.rotation.x=l*.72,o.bodyGroup.position.y=Math.abs(Math.cos(i.walkPhase))*.032}else{const l=Math.sin(e*1.4+i.walkPhase)*.035;o.leftLegPivot.rotation.x=0,o.rightLegPivot.rotation.x=0,o.leftArmPivot.rotation.x=l,o.rightArmPivot.rotation.x=-l,o.bodyGroup.position.y=Math.sin(e*1.8+i.walkPhase)*.008}}for(let n=t.length;n<this.pool.length;n++)this.pool[n].root.visible=!1}dispose(){this.headGeo.dispose(),this.hairGeo.dispose(),this.torsoGeo.dispose(),this.limbGeo.dispose(),this.armGeo.dispose(),this.shadowGeo.dispose();for(const t of this.pool)t.torsoMat.dispose(),t.pantsMat.dispose(),t.skinMat.dispose(),t.hairMat.dispose(),t.shadowMat.dispose();this.group.clear()}}const _d="tsw-hud-styles",Ka=44,Lo=2*Math.PI*Ka,Sd=Lo*.75,dy=80,Md=[...wh].sort((s,t)=>t.index-s.index);function hy(){if(typeof document>"u"||document.getElementById(_d))return;const s=document.createElement("style");s.id=_d,s.textContent=`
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
  `,document.head.appendChild(s)}class uy{constructor(t,e){w(this,"root");w(this,"takeoverBarEl");w(this,"takeoverStatusTextEl");w(this,"returnToDispecerBtn");w(this,"lineLabelEl");w(this,"nextStopEl");w(this,"deviationBadgeEl");w(this,"switchTopBtn");w(this,"contextStripEl");w(this,"ctxStopEl");w(this,"stopCycleMsgEl");w(this,"boardingBarWrapEl");w(this,"boardingBarFillEl");w(this,"ctxUpcomingEl");w(this,"ctxViolationEl");w(this,"ctxNavEl");w(this,"ctxHintEl");w(this,"leverThumbEl");w(this,"notchRowEls",new Map);w(this,"leverCaptionEl");w(this,"speedArcEl");w(this,"speedEl");w(this,"speedLimitEl");w(this,"speedLimitTagEl");w(this,"upcomingLimitEl");w(this,"doorsBtn");w(this,"tramFooterEl");w(this,"cockyTlEl");w(this,"cockyTcEl");w(this,"cockyTrEl");w(this,"cockyBcEl");w(this,"signalTextEl");w(this,"signalSubEl");w(this,"comfortEl");w(this,"scoreEl");w(this,"passengersEl");w(this,"helpPopoverEl");w(this,"helpToggleBtn");w(this,"shortcutsEl");w(this,"modeFreeBtn");w(this,"modeNavBtn");w(this,"navPanelEl");w(this,"destSelectEl");w(this,"bellBtn");w(this,"switchBtn");w(this,"doorsHelpBtn");w(this,"camBtn");w(this,"mapBtn");w(this,"timeBtn");w(this,"lightsBtn");w(this,"metaStatusEl");w(this,"menuBtn");w(this,"touchToggleBtn");w(this,"touchDrivePadEl");w(this,"touchActionPadEl");w(this,"touchNotchEl");w(this,"touchStepUpBtn");w(this,"touchNeutralBtn");w(this,"touchStepDownBtn");w(this,"touchStopBtn");w(this,"touchDoorsBtn");w(this,"touchSwitchBtn");w(this,"touchBellBtn");w(this,"touchCamBtn");w(this,"callbacks");w(this,"keyBindings",{...Ch});w(this,"helpOpen",!1);w(this,"touchMode",!1);this.callbacks=e,hy(),this.root=document.createElement("div"),this.root.className="tsw-hud-root";const n=Md.map(a=>{const l=a.index===0?"0":a.code,c=a.index===0?"(Výběh)":`(${a.percent>0?`+${a.percent}`:a.percent} %)`;return`<div class="tsw-notch-row" data-notch="${a.index}"><span>${l}</span><span style="opacity:0.78;font-size:9.5px;">${c}</span></div>`}).join("");this.root.innerHTML=`
      <!-- 1. TOP CENTER BUSE STRIP + CONTEXT -->
      <div class="tsw-top-wrap">
        <div class="tsw-glass" data-role="dispecer-takeover-bar" style="display:none;align-items:center;gap:10px;padding:6px 12px;border-radius:999px;border:1px solid rgba(56,189,248,0.55);background:rgba(12,24,42,0.88);pointer-events:auto;">
          <span data-role="takeover-status-text" style="font-size:12px;font-weight:800;color:#e0f2fe;letter-spacing:0.01em;white-space:nowrap;">Režim Dispečer • Výdělek: +0 Kč</span>
          <button type="button" data-role="return-to-dispecer-btn" style="cursor:pointer;padding:4px 10px;border-radius:999px;border:1px solid rgba(45,212,191,0.65);background:rgba(13,148,136,0.34);color:#99f6e4;font-size:11.5px;font-weight:800;white-space:nowrap;">Zpět do Dispečera</button>
        </div>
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
                  cx="60" cy="54" r="${Ka}"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.2)"
                  stroke-width="8"
                  stroke-linecap="round"
                  stroke-dasharray="${Sd.toFixed(2)} ${Lo.toFixed(2)}"
                  transform="rotate(135 60 54)"
                />
                <circle
                  data-role="speed-arc"
                  cx="60" cy="54" r="${Ka}"
                  fill="none"
                  stroke="#2dd4bf"
                  stroke-width="8"
                  stroke-linecap="round"
                  stroke-dasharray="0 ${Lo.toFixed(2)}"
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
          <div class="tsw-tram-footer" data-role="tram-footer">DPO OSTRAVA • Stadler Tango NF2</div>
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
    `,t.appendChild(this.root),this.takeoverBarEl=this.root.querySelector('[data-role="dispecer-takeover-bar"]'),this.takeoverStatusTextEl=this.root.querySelector('[data-role="takeover-status-text"]'),this.returnToDispecerBtn=this.root.querySelector('[data-role="return-to-dispecer-btn"]'),this.lineLabelEl=this.root.querySelector('[data-role="line-label"]'),this.nextStopEl=this.root.querySelector('[data-role="next-stop"]'),this.deviationBadgeEl=this.root.querySelector('[data-role="deviation"]'),this.switchTopBtn=this.root.querySelector('[data-role="switch-top-btn"]'),this.contextStripEl=this.root.querySelector('[data-role="context-strip"]'),this.ctxStopEl=this.root.querySelector('[data-role="ctx-stop"]'),this.stopCycleMsgEl=this.root.querySelector('[data-role="stop-cycle-msg"]'),this.boardingBarWrapEl=this.root.querySelector('[data-role="boarding-wrap"]'),this.boardingBarFillEl=this.root.querySelector('[data-role="boarding-fill"]'),this.ctxUpcomingEl=this.root.querySelector('[data-role="ctx-upcoming"]'),this.ctxViolationEl=this.root.querySelector('[data-role="ctx-violation"]'),this.ctxNavEl=this.root.querySelector('[data-role="ctx-nav"]'),this.ctxHintEl=this.root.querySelector('[data-role="ctx-hint"]'),this.leverThumbEl=this.root.querySelector('[data-role="lever-thumb"]'),this.leverCaptionEl=this.root.querySelector('[data-role="lever-caption"]');for(const a of Md){const l=this.root.querySelector(`[data-notch="${a.index}"]`);l&&this.notchRowEls.set(a.index,l)}this.speedArcEl=this.root.querySelector('[data-role="speed-arc"]'),this.speedEl=this.root.querySelector('[data-role="speed"]'),this.speedLimitEl=this.root.querySelector('[data-role="speed-limit"]'),this.speedLimitTagEl=this.root.querySelector('[data-role="speed-limit-tag"]'),this.upcomingLimitEl=this.root.querySelector('[data-role="upcoming-limit"]'),this.doorsBtn=this.root.querySelector('[data-role="doors-btn"]'),this.tramFooterEl=this.root.querySelector('[data-role="tram-footer"]'),this.cockyTlEl=this.root.querySelector('[data-role="cocky-tl"]'),this.cockyTcEl=this.root.querySelector('[data-role="cocky-tc"]'),this.cockyTrEl=this.root.querySelector('[data-role="cocky-tr"]'),this.cockyBcEl=this.root.querySelector('[data-role="cocky-bc"]'),this.signalTextEl=this.root.querySelector('[data-role="signal-text"]'),this.signalSubEl=this.root.querySelector('[data-role="signal-sub"]'),this.comfortEl=this.root.querySelector('[data-role="comfort"]'),this.scoreEl=this.root.querySelector('[data-role="score"]'),this.passengersEl=this.root.querySelector('[data-role="passengers"]'),this.helpPopoverEl=this.root.querySelector('[data-role="help-popover"]'),this.helpToggleBtn=this.root.querySelector('[data-role="help-toggle-btn"]'),this.shortcutsEl=this.root.querySelector('[data-role="hud-shortcuts"]'),this.modeFreeBtn=this.root.querySelector('[data-role="mode-free"]'),this.modeNavBtn=this.root.querySelector('[data-role="mode-nav"]'),this.navPanelEl=this.root.querySelector('[data-role="nav-panel"]'),this.destSelectEl=this.root.querySelector('[data-role="dest-select"]'),this.bellBtn=this.root.querySelector('[data-role="bell-btn"]'),this.switchBtn=this.root.querySelector('[data-role="switch-btn"]'),this.doorsHelpBtn=this.root.querySelector('[data-role="doors-help-btn"]'),this.camBtn=this.root.querySelector('[data-role="cam-btn"]'),this.mapBtn=this.root.querySelector('[data-role="map-btn"]'),this.timeBtn=this.root.querySelector('[data-role="time-btn"]'),this.lightsBtn=this.root.querySelector('[data-role="lights-btn"]'),this.metaStatusEl=this.root.querySelector('[data-role="meta-status"]'),this.menuBtn=this.root.querySelector('[data-role="menu-btn"]'),this.touchToggleBtn=this.root.querySelector('[data-role="touch-toggle-btn"]'),this.touchDrivePadEl=this.root.querySelector('[data-role="touch-drive-pad"]'),this.touchActionPadEl=this.root.querySelector('[data-role="touch-action-pad"]'),this.touchNotchEl=this.root.querySelector('[data-role="touch-notch-badge"]'),this.touchStepUpBtn=this.root.querySelector('[data-touch-btn="step-up"]'),this.touchNeutralBtn=this.root.querySelector('[data-touch-btn="neutral"]'),this.touchStepDownBtn=this.root.querySelector('[data-touch-btn="step-down"]'),this.touchStopBtn=this.root.querySelector('[data-touch-btn="stop"]'),this.touchDoorsBtn=this.root.querySelector('[data-touch-btn="doors"]'),this.touchSwitchBtn=this.root.querySelector('[data-touch-btn="switch"]'),this.touchBellBtn=this.root.querySelector('[data-touch-btn="bell"]'),this.touchCamBtn=this.root.querySelector('[data-touch-btn="camera"]');const i=typeof window<"u"&&("ontouchstart"in window||typeof navigator<"u"&&navigator.maxTouchPoints>0);this.setTouchMode(i),this.returnToDispecerBtn.addEventListener("click",()=>{var a,l;(l=(a=this.callbacks).onReturnToDispecer)==null||l.call(a)}),this.touchToggleBtn.addEventListener("click",()=>{var a,l;this.setTouchMode(!this.touchMode),(l=(a=this.callbacks).onTouchModeChange)==null||l.call(a,this.touchMode)}),this.touchStepUpBtn.addEventListener("click",e.onControllerStepUp),this.touchNeutralBtn.addEventListener("click",e.onControllerNeutral),this.touchStepDownBtn.addEventListener("click",e.onControllerStepDown),this.touchDoorsBtn.addEventListener("click",e.onToggleDoors),this.touchSwitchBtn.addEventListener("click",e.onToggleSwitch),this.touchBellBtn.addEventListener("click",e.onRingBell),this.touchCamBtn.addEventListener("click",e.onToggleCamera);const o=a=>{a.preventDefault(),e.onEmergencyBrakeChange(!0)},r=()=>{e.onEmergencyBrakeChange(!1)};this.touchStopBtn.addEventListener("pointerdown",o),this.touchStopBtn.addEventListener("pointerup",r),this.touchStopBtn.addEventListener("pointercancel",r),this.touchStopBtn.addEventListener("pointerleave",r),this.setKeyBindings(this.keyBindings),this.helpToggleBtn.addEventListener("click",()=>{this.helpOpen=!this.helpOpen,this.helpPopoverEl.style.display=this.helpOpen?"flex":"none"}),this.switchTopBtn.addEventListener("click",e.onToggleSwitch),this.doorsBtn.addEventListener("click",e.onToggleDoors),this.camBtn.addEventListener("click",e.onToggleCamera),this.doorsHelpBtn.addEventListener("click",e.onToggleDoors),this.switchBtn.addEventListener("click",e.onToggleSwitch),this.bellBtn.addEventListener("click",e.onRingBell),this.menuBtn.addEventListener("click",e.onOpenMenu),this.mapBtn.addEventListener("click",e.onToggleMinimap),this.timeBtn.addEventListener("click",e.onCycleTimeOfDay),this.lightsBtn.addEventListener("click",e.onCycleHeadlights),this.modeFreeBtn.addEventListener("click",()=>e.onDriveModeChange("free")),this.modeNavBtn.addEventListener("click",()=>e.onDriveModeChange("navigation")),this.destSelectEl.addEventListener("change",()=>{e.onSelectDestination(this.destSelectEl.value),this.destSelectEl.blur()})}setKeyBindings(t){this.keyBindings={...t};const e=n=>rn(this.keyBindings[n]);this.shortcutsEl.innerHTML=[`<span><b>${e("controllerUp")}</b> krok +</span>`,`<span><b>${e("controllerDown")}</b> krok −</span>`,`<span><b>${e("controllerNeutral")}</b> výběh 0</span>`,`<span><b>${e("emergencyBrake")}</b> mag. brzda</span>`,`<span><b>${e("toggleDoors")}</b> dveře</span>`,`<span><b>${e("toggleSwitch")}</b> výhybka</span>`,`<span><b>${e("ringBell")}</b> zvonek</span>`,`<span><b>${e("toggleCamera")}</b> kamera</span>`,`<span><b>${e("toggleMinimap")}</b> mapa</span>`,`<span><b>${e("cycleTimeOfDay")}</b> den/noc</span>`,`<span><b>${e("cycleHeadlights")}</b> světla</span>`].join(""),this.bellBtn.textContent=`Zvonek (${e("ringBell")})`,this.switchBtn.textContent=`Výhybka (${e("toggleSwitch")})`,this.doorsHelpBtn.textContent=`Dveře (${e("toggleDoors")})`,this.camBtn.textContent=`Kamera (${e("toggleCamera")})`,this.switchTopBtn.title=`Přehodit výhybku (${e("toggleSwitch")})`,this.doorsBtn.title=`Otevřít/zavřít dveře (${e("toggleDoors")})`}setDestinations(t,e){this.destSelectEl.innerHTML="";for(const n of t){const i=document.createElement("option");i.value=n,i.textContent=n,e&&n===e&&(i.selected=!0),this.destSelectEl.appendChild(i)}}update(t){var p;(p=t.dispecerTakeover)!=null&&p.active?(this.takeoverBarEl.style.display="inline-flex",this.takeoverStatusTextEl.textContent=`Režim Dispečer • Výdělek: +${bl(t.dispecerTakeover.earningsCzk)}`):this.takeoverBarEl.style.display="none",t.tramDisplayName&&(this.tramFooterEl.textContent=`DPO OSTRAVA • ${t.tramDisplayName}`),this.lineLabelEl.textContent=t.driveMode==="free"?"VOLNÁ JÍZDA":t.lineLabel.replace(/\s*•\s*/g," → ").toUpperCase();const e=t.nextScheduledStopName??t.stopName,n=t.nextScheduledStopName?t.nextScheduledStopDistanceMeters:t.stopDistanceMeters;this.nextStopEl.textContent=n!=null?`${e} (${n} m)`:e;const i=Jv(t.scheduleDeviationSec);if(this.deviationBadgeEl.textContent=i.displayText,this.deviationBadgeEl.style.color=i.color,t.upcomingSwitch){const y=t.upcomingSwitch,b=Ho(y.direction),x=ml(y.direction).toUpperCase();if(y.locked)this.switchTopBtn.textContent=`Výhybka ${b} ${x} 🔒`,this.switchTopBtn.style.borderColor="rgba(239, 68, 68, 0.7)",this.switchTopBtn.style.color="#fecaca";else{this.switchTopBtn.textContent=`Výhybka ${b} ${x}`;const E=y.direction==="straight";this.switchTopBtn.style.borderColor=E?"rgba(45, 212, 191, 0.45)":"rgba(245, 158, 11, 0.65)",this.switchTopBtn.style.color=E?"#e2e8f0":"#fde68a"}}else this.switchTopBtn.textContent="Výhybka —",this.switchTopBtn.style.borderColor="rgba(148, 163, 184, 0.28)",this.switchTopBtn.style.color="#94a3b8";let o=!1;if(t.stopCyclePhase!=="driving"&&t.stopCycleMessage)if(o=!0,this.ctxStopEl.style.display="inline-flex",this.stopCycleMsgEl.textContent=t.stopCycleMessage,this.stopCycleMsgEl.style.color=t.stopCyclePhase==="ready_to_close"?"#86efac":t.stopCyclePhase==="boarding"||t.stopCyclePhase==="in_zone_ready"?"#fde68a":"#e2e8f0",t.stopCyclePhase==="boarding"&&t.boardingTotalSec>0){const y=Math.max(0,Math.min(100,(1-t.boardingRemainingSec/t.boardingTotalSec)*100));this.boardingBarWrapEl.style.display="block",this.boardingBarFillEl.style.width=`${y.toFixed(1)}%`}else this.boardingBarWrapEl.style.display="none";else this.ctxStopEl.style.display="none";if(t.upcomingSpeedLimit){o=!0;const y=t.upcomingSpeedLimit,b=y.reason==="switch"?"výhybka":"oblouk";this.ctxUpcomingEl.style.display="inline-block",this.ctxUpcomingEl.textContent=`↓ ${y.limitKmh} km/h za ${y.distanceMeters} m (${b})`}else this.ctxUpcomingEl.style.display="none";t.lastViolationText?(o=!0,this.ctxViolationEl.style.display="inline-block",this.ctxViolationEl.textContent=`⚠ ${t.lastViolationText}`):t.overspeed?(o=!0,this.ctxViolationEl.style.display="inline-block",this.ctxViolationEl.textContent=`⚠ Překročení rychlosti (${Math.round(t.speedKmh)} / ${t.speedLimitKmh} km/h)`):this.ctxViolationEl.style.display="none",t.driveMode==="navigation"&&t.navigationInstruction?(o=!0,this.ctxNavEl.style.display="inline-block",this.ctxNavEl.textContent=t.navigationInstruction,this.ctxNavEl.style.color=t.navigationAligned?"#99f6e4":"#fde68a"):this.ctxNavEl.style.display="none",t.hintText?(o=!0,this.ctxHintEl.style.display="inline-block",this.ctxHintEl.textContent=t.hintText):this.ctxHintEl.style.display="none",this.contextStripEl.style.display=o?"flex":"none";const a=Wa(t.controllerNotchIndex),l=t.magneticBrakeActive?-4:a.index,c=(4-l)/8*100;this.leverThumbEl.style.top=`${c.toFixed(1)}%`,this.leverThumbEl.style.background=t.magneticBrakeActive?"#ef4444":l>0?"#2dd4bf":l<0?"#fb923c":"#f8fafc";for(const[y,b]of this.notchRowEls.entries())y===l?t.magneticBrakeActive?(b.style.background="rgba(239, 68, 68, 0.25)",b.style.color="#fca5a5",b.style.fontWeight="800"):y>0?(b.style.background="rgba(45, 212, 191, 0.22)",b.style.color="#5eead4",b.style.fontWeight="800"):y<0?(b.style.background="rgba(249, 115, 22, 0.22)",b.style.color="#fdba74",b.style.fontWeight="800"):(b.style.background="rgba(248, 250, 252, 0.16)",b.style.color="#f8fafc",b.style.fontWeight="800"):(b.style.background="transparent",b.style.color="#64748b",b.style.fontWeight="500");t.magneticBrakeActive?(this.leverCaptionEl.textContent="MAG (-100 %)",this.leverCaptionEl.style.color="#fca5a5"):a.index>0?(this.leverCaptionEl.textContent=`${a.code} (+${a.percent} %)`,this.leverCaptionEl.style.color="#5eead4"):a.index<0?(this.leverCaptionEl.textContent=`${a.code} (${a.percent} %)`,this.leverCaptionEl.style.color="#fdba74"):(this.leverCaptionEl.textContent="0 (Výběh)",this.leverCaptionEl.style.color="#f8fafc");const d=Math.round(t.speedKmh);this.speedEl.textContent=String(d),this.speedEl.style.color=t.overspeed?"#fca5a5":"#f8fafc";const h=Math.max(0,Math.min(1,t.speedKmh/dy));this.speedArcEl.setAttribute("stroke-dasharray",`${(Sd*h).toFixed(2)} ${Lo.toFixed(2)}`),this.speedArcEl.setAttribute("stroke",t.overspeed?"#ef4444":"#2dd4bf"),this.speedLimitEl.textContent=String(Math.round(t.speedLimitKmh)),t.overspeed?(this.speedLimitEl.style.background="#dc2626",this.speedLimitEl.style.color="#ffffff",this.speedLimitEl.style.borderColor="#fca5a5",this.speedLimitTagEl.textContent="PŘEKROČENO",this.speedLimitTagEl.style.color="#fca5a5"):t.speedLimitGraceActive?(this.speedLimitEl.style.background="#f8fafc",this.speedLimitEl.style.color="#0f172a",this.speedLimitEl.style.borderColor="#f59e0b",this.speedLimitTagEl.textContent="Lhůta",this.speedLimitTagEl.style.color="#fcd34d"):(this.speedLimitEl.style.background="#f8fafc",this.speedLimitEl.style.color="#0f172a",this.speedLimitEl.style.borderColor="#ef4444",this.speedLimitTagEl.textContent=t.inSwitchOrCurveZone?t.speedLimitKmh<=15?"Výhybka":"Oblouk":"Limit",this.speedLimitTagEl.style.color=t.inSwitchOrCurveZone?"#fbbf24":"#94a3b8"),t.upcomingSpeedLimit?(this.upcomingLimitEl.style.display="inline-block",this.upcomingLimitEl.textContent=`↓ ${t.upcomingSpeedLimit.limitKmh}`):this.upcomingLimitEl.style.display="none",t.doorPhase==="closing"?(this.doorsBtn.textContent="ZAVÍRÁNÍ DVEŘÍ",this.doorsBtn.style.background="rgba(245, 158, 11, 0.28)",this.doorsBtn.style.borderColor="rgba(251, 191, 36, 0.75)",this.doorsBtn.style.color="#fef3c7"):t.doorsOpen?(this.doorsBtn.textContent="DVEŘE OTEVŘENY",this.doorsBtn.style.background="rgba(22, 163, 74, 0.3)",this.doorsBtn.style.borderColor="rgba(74, 222, 128, 0.75)",this.doorsBtn.style.color="#bbf7d0"):(this.doorsBtn.textContent="DVEŘE ZAVŘENY",this.doorsBtn.style.background="rgba(148, 163, 184, 0.16)",this.doorsBtn.style.borderColor="rgba(148, 163, 184, 0.35)",this.doorsBtn.style.color="#cbd5e1");const u=(y,b)=>{y.setAttribute("fill",b?"#fef9c3":"#1e293b"),y.style.filter=b?"drop-shadow(0 0 3px #fde047)":"none"};if(t.upcomingSignal){const y=t.upcomingSignal,b=y.aspect==="stop";this.signalTextEl.textContent=`Čočky (${y.distanceMeters} m)`,this.signalTextEl.style.color=b?"#fecaca":"#e2e8f0",this.signalSubEl.textContent=`${dx(y.aspect)} • ${y.intersectionName}`,u(this.cockyTlEl,y.dots.topLeft),u(this.cockyTcEl,y.dots.topCenter),u(this.cockyTrEl,y.dots.topRight),u(this.cockyBcEl,y.dots.bottomCenter)}else this.signalTextEl.textContent="Čočky",this.signalTextEl.style.color="#cbd5e1",this.signalSubEl.textContent="Volná trať",u(this.cockyTlEl,!1),u(this.cockyTcEl,!1),u(this.cockyTrEl,!1),u(this.cockyBcEl,!1);const f=Math.round(t.comfort);this.comfortEl.textContent=`${f} %`,this.comfortEl.style.color=f>=80?"#86efac":f>=50?"#fcd34d":"#fca5a5",this.passengersEl.textContent=String(t.passengerCount),this.scoreEl.textContent=t.violationsCount>0?`${t.driverScore} b. (${t.violationsCount}×)`:`${t.driverScore} b.`,this.scoreEl.style.color=t.violationsCount>0?"#fca5a5":"#2dd4bf";const g=t.driveMode==="navigation";this.modeFreeBtn.style.borderColor=g?"rgba(148, 163, 184, 0.28)":"rgba(45, 212, 191, 0.7)",this.modeFreeBtn.style.background=g?"rgba(15, 23, 42, 0.78)":"rgba(13, 148, 136, 0.35)",this.modeNavBtn.style.borderColor=g?"rgba(45, 212, 191, 0.7)":"rgba(148, 163, 184, 0.28)",this.modeNavBtn.style.background=g?"rgba(13, 148, 136, 0.35)":"rgba(15, 23, 42, 0.78)",this.navPanelEl.style.display=g?"inline-flex":"none",g&&t.navigationTarget&&this.destSelectEl.value!==t.navigationTarget&&(this.destSelectEl.value=t.navigationTarget);const v=this.keyBindings;this.mapBtn.textContent=t.minimapVisible?`Mapa ON (${rn(v.toggleMinimap)})`:`Mapa OFF (${rn(v.toggleMinimap)})`,this.timeBtn.textContent=`${bs[t.timeOfDay].label} (${rn(v.cycleTimeOfDay)})`,this.lightsBtn.textContent=`${Th(t.headlightMode)} (${rn(v.cycleHeadlights)})`;const m=t.cameraMode==="cab"?"Kabina řidiče":"Volná kamera";if(this.metaStatusEl.textContent=`${m} • Chunky: ${t.loadedChunks}`,this.touchMode){const y=Wa(t.controllerNotchIndex);this.touchNotchEl.textContent=y.index===0?"0 (Výběh)":y.code,this.touchNotchEl.style.color=y.index>0?"#4ade80":y.index<0?"#fbbf24":"#2dd4bf",this.touchStopBtn.classList.toggle("is-engaged",t.emergencyBrake);const b=this.touchDoorsBtn.querySelector('[data-role="touch-doors-sub"]');t.doorPhase==="closing"?(this.touchDoorsBtn.style.background="rgba(245, 158, 11, 0.34)",this.touchDoorsBtn.style.borderColor="rgba(251, 191, 36, 0.8)",b&&(b.textContent="Zavírání")):t.doorsOpen?(this.touchDoorsBtn.style.background="rgba(22, 163, 74, 0.38)",this.touchDoorsBtn.style.borderColor="rgba(74, 222, 128, 0.85)",b&&(b.textContent="Otevřeno")):t.stopCyclePhase==="in_zone_ready"?(this.touchDoorsBtn.style.background="rgba(14, 116, 144, 0.45)",this.touchDoorsBtn.style.borderColor="rgba(34, 211, 238, 0.85)",b&&(b.textContent="Otevřít!")):(this.touchDoorsBtn.style.background="rgba(15, 28, 42, 0.82)",this.touchDoorsBtn.style.borderColor="rgba(148, 163, 184, 0.35)",b&&(b.textContent="Zavřeno"));const x=this.touchSwitchBtn.querySelector('[data-role="touch-switch-sub"]');if(t.upcomingSwitch){const M=Ho(t.upcomingSwitch.direction);x&&(x.textContent=`${M} ${Math.round(t.upcomingSwitch.distanceMeters)}m`),this.touchSwitchBtn.style.borderColor=t.upcomingSwitch.locked?"rgba(245, 158, 11, 0.7)":"rgba(45, 212, 191, 0.7)"}else x&&(x.textContent="Žádná"),this.touchSwitchBtn.style.borderColor="rgba(148, 163, 184, 0.35)";const E=this.touchCamBtn.querySelector('[data-role="touch-cam-sub"]');E&&(E.textContent=t.cameraMode==="cab"?"Kabina":"Vnější")}}setTouchMode(t){this.touchMode=t,this.touchToggleBtn.classList.toggle("is-active",t),this.touchDrivePadEl.style.display=t?"flex":"none",this.touchActionPadEl.style.display=t?"flex":"none"}isTouchModeEnabled(){return this.touchMode}setVisible(t){this.root.style.display=t?"block":"none"}dispose(){this.root.remove()}}const _l=80,Sl=42;function yt(s,t,e){const n=s-Xo.x,i=t-Xo.y;return{x:(n-i)*(_l*.5)*e.zoom+e.width*.5+e.panX,y:(n+i)*(Sl*.5)*e.zoom+e.height*.5+e.panY}}function ti(s,t,e){const n=(s-e.width*.5-e.panX)/(_l*.5*e.zoom),i=(t-e.height*.5-e.panY)/(Sl*.5*e.zoom),o=(n+i)*.5,r=(i-n)*.5;return{wx:o+Xo.x,wy:r+Xo.y}}function Dh(s,t){const e=(s-t)*(_l*.5),n=(s+t)*(Sl*.5);return Math.atan2(n,e)}function ye(s,t,e,n,i=1){if(!(t.length<3)){s.beginPath(),s.moveTo(t[0].x,t[0].y);for(let o=1;o<t.length;o++)s.lineTo(t[o].x,t[o].y);s.closePath(),s.fillStyle=e,s.fill(),n&&(s.strokeStyle=n,s.lineWidth=i,s.lineJoin="round",s.stroke())}}function Ki(s,t,e,n,i,o,r,a,l=1){const c=i*.5,d=o*.5,h=yt(e-c,n-d,t),u=yt(e+c,n-d,t),f=yt(e+c,n+d,t),g=yt(e-c,n+d,t);ye(s,[h,u,f,g],r,a,l)}function ai(s,t,e,n,i,o,r,a){const l=i*.5,c=o*.5,d=r*t.zoom,h=a.outline??"rgba(30, 41, 59, 0.42)",u=yt(e-l,n-c,t),f=yt(e+l,n-c,t),g=yt(e+l,n+c,t),v=yt(e-l,n+c,t),m=Math.max(4,d*.34),p=Math.max(2,d*.14);ye(s,[f,{x:f.x+m,y:f.y+p},{x:g.x+m,y:g.y+p},{x:v.x+m*.5,y:v.y+p*.8},v,g],"rgba(22, 36, 20, 0.16)");const y={x:u.x,y:u.y-d},b={x:f.x,y:f.y-d},x={x:g.x,y:g.y-d},E={x:v.x,y:v.y-d};ye(s,[v,g,x,E],a.left,h,1),ye(s,[g,f,b,x],a.right,h,1),ye(s,[y,b,x,E],a.top,h,1),a.windowRows&&a.windowCols&&d>10&&(jo(s,E,x,v,g,a.windowRows,a.windowCols,a.windowColor??"#5f7b94",a.windowLitColor),jo(s,x,b,g,f,a.windowRows,a.windowCols,a.windowColor??"#4d667d",a.windowLitColor))}function qo(s,t,e,n,i,o,r,a,l){const c=i*.5,d=o*.5,h=r*t.zoom,u=a*t.zoom,f=l.outline??"rgba(30, 41, 59, 0.45)",g=yt(e-c,n-d,t),v=yt(e+c,n-d,t),m=yt(e+c,n+d,t),p=yt(e-c,n+d,t),y=Math.max(5,(h+u*.6)*.32),b=Math.max(2,(h+u*.6)*.14);ye(s,[v,{x:v.x+y,y:v.y+b},{x:m.x+y,y:m.y+b},{x:p.x+y*.45,y:p.y+b*.75},p,m],"rgba(22, 36, 20, 0.17)");const x={x:g.x,y:g.y-h},E={x:v.x,y:v.y-h},M={x:m.x,y:m.y-h},T={x:p.x,y:p.y-h};if(ye(s,[p,m,M,T],l.left,f,1),ye(s,[m,v,E,M],l.right,f,1),l.windowRows&&l.windowCols&&h>10&&(jo(s,T,M,p,m,l.windowRows,l.windowCols,l.windowColor??"#4d657c"),jo(s,M,E,m,v,l.windowRows,l.windowCols,l.windowColor??"#3e5368")),i>=o){const C=yt(e-c*.68,n,t),S=yt(e+c*.68,n,t),_={x:C.x,y:C.y-h-u},R={x:S.x,y:S.y-h-u};ye(s,[x,E,R,_],l.roofDark,f,1),ye(s,[x,_,T],l.roofLight,f,1),ye(s,[T,_,R,M],l.roofLight,f,1),ye(s,[M,R,E],l.roofDark,f,1)}else{const C=yt(e,n-d*.68,t),S=yt(e,n+d*.68,t),_={x:C.x,y:C.y-h-u},R={x:S.x,y:S.y-h-u};ye(s,[x,E,R,_],l.roofDark,f,1),ye(s,[x,_,T],l.roofLight,f,1),ye(s,[T,_,R,M],l.roofLight,f,1),ye(s,[M,R,E],l.roofDark,f,1)}}function jo(s,t,e,n,i,o,r,a,l){const h=.72/r,u=(1-.18*2)/o,f=h*.56,g=u*.58;for(let v=0;v<o;v++){const m=.18+v*u+u*.18,p=m+g;for(let y=0;y<r;y++){const b=.14+y*h+h*.2,x=b+f,E=xo(t,e,n,i,b,m),M=xo(t,e,n,i,x,m),T=xo(t,e,n,i,x,p),C=xo(t,e,n,i,b,p),S=l&&(v+y)%4===1;ye(s,[E,M,T,C],S?l:a)}}}function xo(s,t,e,n,i,o){const r=s.x+(t.x-s.x)*i,a=s.y+(t.y-s.y)*i,l=e.x+(n.x-e.x)*i,c=e.y+(n.y-e.y)*i;return{x:r+(l-r)*o,y:a+(c-a)*o}}function fy(s,t,e,n,i=0){const o=Math.max(3.5,n);s.fillStyle="rgba(25, 44, 22, 0.2)",s.beginPath(),s.ellipse(t+o*.38,e+o*.16,o*.95,o*.45,0,0,Math.PI*2),s.fill(),s.fillStyle="#6b4c35",s.fillRect(t-o*.16,e-o*.65,o*.32,o*.72);const r=i%2===0?"#4d823b":"#558b42",a=i%2===0?"#659e4d":"#6ca653",l="#82ba64";s.fillStyle=r,s.beginPath(),s.arc(t-o*.25,e-o*.95,o*.72,0,Math.PI*2),s.arc(t+o*.3,e-o*.9,o*.65,0,Math.PI*2),s.fill(),s.fillStyle=a,s.beginPath(),s.arc(t,e-o*1.18,o*.78,0,Math.PI*2),s.fill(),s.fillStyle=l,s.beginPath(),s.arc(t-o*.14,e-o*1.38,o*.46,0,Math.PI*2),s.fill(),s.strokeStyle="rgba(26, 48, 22, 0.38)",s.lineWidth=.85,s.beginPath(),s.arc(t,e-o*1.12,o*.88,0,Math.PI*2),s.stroke()}function py(s){let t=s>>>0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Ya(s,t,e,n,i,o){const r=i-e,a=o-n,l=r*r+a*a;if(l<1e-6)return Math.hypot(s-e,t-n);const c=Math.max(0,Math.min(1,((s-e)*r+(t-n)*a)/l));return Math.hypot(s-(e+c*r),t-(n+c*a))}function my(s,t,e){let n=1/0;for(let i=0;i<e.length-1;i++){const o=Ya(s,t,e[i][0],e[i][1],e[i+1][0],e[i+1][1]);o<n&&(n=o)}return n}const wd=[{left:"#ead7b7",right:"#d4be98",roofLight:"#c86446",roofDark:"#9e4730",win:"#4a6278"},{left:"#efd4c2",right:"#d8b7a2",roofLight:"#b94f3a",roofDark:"#8f3928",win:"#4a6278"},{left:"#e8dfb8",right:"#cfc496",roofLight:"#d1784f",roofDark:"#a65734",win:"#4c6175"},{left:"#e2dcd3",right:"#c7bfb4",roofLight:"#6e7b8a",roofDark:"#4f5a68",win:"#42596e"}],Ed=[{left:"#e5e7eb",right:"#cbd5e1",top:"#94a3b8",win:"#52708c"},{left:"#ebe3d5",right:"#d5cbb9",top:"#b0a695",win:"#586c7e"},{left:"#dbe4ec",right:"#bccad6",top:"#8da1b5",win:"#4b6b88"}];function gy(s,t){const e=py(2026105),n=new Map(s.map(v=>[v.id,v])),i=[];for(const v of t){const m=n.get(v.fromStopId),p=n.get(v.toStopId);m&&p&&i.push({x1:m.x,y1:m.y,x2:p.x,y2:p.y,major:!0})}const o=[[16.6,7.8,24.5,4.5,!0],[18.6,11.8,27.5,11,!0],[23.1,18.7,29.8,17.5,!0],[8,14.2,4,15.2,!0],[11.2,9.6,7.5,7.5,!1],[11.2,9.6,16.6,7.8,!1],[13.1,13.5,18.6,11.8,!1],[15.8,16.8,20.9,15.7,!1],[11.6,20.4,17.8,20.8,!0],[7,21.2,2.5,22.8,!1],[7,21.2,6.2,17,!1],[17.8,20.8,18.6,26.8,!1],[23.1,18.7,25.4,24.8,!1],[16.6,7.8,15.2,2.5,!1],[11.6,20.4,10.2,26.5,!1],[13.1,13.5,9.8,16.8,!1],[20.9,15.7,24.8,13.2,!1]];for(const[v,m,p,y,b]of o)i.push({x1:v,y1:m,x2:p,y2:y,major:b});const r=[{x1:18.4,y1:7,x2:21.5,y2:5.7},{x1:20.6,y1:11.6,x2:24,y2:11.2},{x1:23.6,y1:18.6,x2:27.2,y2:17.9}],a=[{wx:15.6,wy:13.6,w:2,d:1.7,hasFountain:!0},{wx:15.5,wy:19.3,w:1.7,d:1.4,hasFountain:!1},{wx:9.2,wy:18.2,w:1.8,d:1.5,hasFountain:!0},{wx:21.2,wy:20.8,w:1.8,d:1.5,hasFountain:!1},{wx:13.6,wy:10.4,w:1.7,d:1.3,hasFountain:!1},{wx:25.6,wy:14.5,w:2,d:1.8,hasFountain:!1}],l=[],c=[],d=(v,m,p=2.05)=>{if(v>4&&v<12&&m<13&&Math.abs((v-8)*.45+(m-12.6))<1.35)return!1;for(const y of s){const b=y.landmark?p+.55:p;if(Math.hypot(v-y.x,m-y.y)<b)return!1}for(const y of i){const b=y.major?1.18:1.05;if(Ya(v,m,y.x1,y.y1,y.x2,y.y2)<b)return!1}if(my(v,m,Ni)<1.85)return!1;for(const y of a)if(Math.abs(v-y.wx)<y.w*.58&&Math.abs(m-y.wy)<y.d*.58)return!1;for(const y of l)if(Math.hypot(v-y.wx,m-y.wy)<1.25)return!1;return!0};for(let v=1;v<=30;v+=1.65)for(let m=2.5;m<=27.5;m+=1.65){const p=v+(e()-.5)*.48,y=m+(e()-.5)*.48;if(!d(p,y))continue;const b=Math.hypot(p-14.4,y-14.8),x=Math.hypot(p-7.5,y-20.6),E=Math.hypot(p-22.8,y-18.6),M=Math.hypot(p-20.9,y-15.7);if(e()<.24){c.push({wx:p,wy:y,radius:5.5+e()*2.5,variant:Math.floor(e()*4)});continue}if(M<4)l.push({wx:p,wy:y,w:.85+e()*.35,d:.72+e()*.3,wallH:13+e()*9,roofH:5,pitched:e()>.45,leftColor:"#9c6651",rightColor:"#7c4c3a",topOrRoofLight:"#6b473b",roofDark:"#4f332a",windowColor:"#3b2e2a",windowRows:1,windowCols:3});else if(b<5.5||x>4.5&&E>4.5&&e()<.65){const C=wd[Math.floor(e()*wd.length)],S=.78+e()*.42,_=.72+e()*.38;l.push({wx:p,wy:y,w:S,d:_,wallH:b<4.5?16+e()*10:12+e()*7,roofH:6+e()*4,pitched:!0,leftColor:C.left,rightColor:C.right,topOrRoofLight:C.roofLight,roofDark:C.roofDark,windowColor:C.win,windowRows:b<4.5?2:1,windowCols:3})}else{const C=Ed[Math.floor(e()*Ed.length)],S=.85+e()*.48,_=.68+e()*.34;l.push({wx:p,wy:y,w:S,d:_,wallH:x<5||E<5?18+e()*11:12+e()*8,roofH:0,pitched:!1,leftColor:C.left,rightColor:C.right,topOrRoofLight:C.top,roofDark:C.top,windowColor:C.win,windowRows:2,windowCols:4})}}for(const v of a){const m=v.hasFountain?8:7;for(let p=0;p<m;p++){const y=v.wx+(e()-.5)*(v.w*.78),b=v.wy+(e()-.5)*(v.d*.78);v.hasFountain&&Math.hypot(y-v.wx,b-v.wy)<.38||c.push({wx:y,wy:b,radius:5.5+e()*2.5,variant:p})}}for(let v=0;v<Ni.length-1;v++){const[m,p]=Ni[v],[y,b]=Ni[v+1];for(let x=.15;x<.95;x+=.32){const E=m+(y-m)*x,M=p+(b-p)*x;for(const T of[-1,1]){const C=E+T*(1.25+e()*.35),S=M-T*(.45+e()*.25);i.every(_=>Ya(C,S,_.x1,_.y1,_.x2,_.y2)>.8)&&c.push({wx:C,wy:S,radius:5.2+e()*2.4,variant:v})}}}const u=[[[8,14.2],[13.1,13.5],[18.6,11.8],[20.9,15.7],[15.8,16.8],[13.1,13.5]],[[7,21.2],[11.6,20.4],[17.8,20.8],[23.1,18.7],[29.5,17.5],[23.1,18.7],[17.8,20.8],[11.6,20.4]],[[11.2,9.6],[16.6,7.8],[18.6,11.8],[13.1,13.5]]].map(v=>{let m=0;for(let p=0;p<v.length;p++){const y=v[p],b=v[(p+1)%v.length];m+=Math.hypot(b[0]-y[0],b[1]-y[1])}return{points:v,totalLen:m}}),f=["#eab308","#ef4444","#f8fafc","#94a3b8","#3b82f6"],g=[];for(let v=0;v<16;v++)g.push({loopIndex:v%u.length,offsetFraction:v*.19%1,speedUnitsPerSec:.68+v%3*.12,isBus:!1,color:f[v%f.length],direction:v%2===0?1:-1});for(let v=0;v<4;v++)g.push({loopIndex:v%u.length,offsetFraction:(.12+v*.27)%1,speedUnitsPerSec:.52,isBus:!0,color:"#2563eb",direction:v%2===0?1:-1});return{roads:i,parks:a,buildings:l,trees:c,loops:u,ambientVehicles:g,bridges:r}}function vy(s,t,e){const n=t.zoom;Ki(s,t,e.wx,e.wy,e.w,e.d,"#79a85d","rgba(58, 92, 42, 0.35)",1);const i=yt(e.wx,e.wy-e.d*.46,t),o=yt(e.wx,e.wy+e.d*.46,t),r=yt(e.wx-e.w*.46,e.wy,t),a=yt(e.wx+e.w*.46,e.wy,t);if(s.save(),s.strokeStyle="#d5c9af",s.lineWidth=Math.max(2,5.5*n),s.lineCap="round",s.beginPath(),s.moveTo(i.x,i.y),s.lineTo(o.x,o.y),s.moveTo(r.x,r.y),s.lineTo(a.x,a.y),s.stroke(),e.hasFountain){const l=yt(e.wx,e.wy,t);s.fillStyle="#cbd5e1",s.beginPath(),s.ellipse(l.x,l.y,11*n,6*n,0,0,Math.PI*2),s.fill(),s.fillStyle="#60a5fa",s.beginPath(),s.ellipse(l.x,l.y,8*n,4.2*n,0,0,Math.PI*2),s.fill(),s.fillStyle="#e0f2fe",s.beginPath(),s.arc(l.x,l.y-2*n,2.2*n,0,Math.PI*2),s.fill()}s.restore()}function xy(s,t,e){e.pitched?qo(s,t,e.wx,e.wy,e.w,e.d,e.wallH,e.roofH,{left:e.leftColor,right:e.rightColor,roofLight:e.topOrRoofLight,roofDark:e.roofDark,windowColor:e.windowColor,windowRows:e.windowRows,windowCols:e.windowCols}):ai(s,t,e.wx,e.wy,e.w,e.d,e.wallH,{top:e.topOrRoofLight,left:e.leftColor,right:e.rightColor,windowColor:e.windowColor,windowLitColor:"#bae6fd",windowRows:e.windowRows,windowCols:e.windowCols})}function by(s,t,e){const n=s[t.loopIndex],i=e*.001*t.speedUnitsPerSec%n.totalLen;let o=t.direction===1?(t.offsetFraction*n.totalLen+i)%n.totalLen:(t.offsetFraction*n.totalLen-i+n.totalLen*10)%n.totalLen;const r=n.points;for(let a=0;a<r.length;a++){const l=r[a],c=r[(a+1)%r.length],d=c[0]-l[0],h=c[1]-l[1],u=Math.hypot(d,h);if(o<=u||a===r.length-1){const f=u>1e-5?o/u:0,g=t.direction,v=.14,m=u>1e-5?-h/u*v*g:0,p=u>1e-5?d/u*v*g:0;return{wx:l[0]+d*f+m,wy:l[1]+h*f+p,screenAngle:Dh(d*g,h*g)}}o-=u}return{wx:r[0][0],wy:r[0][1],screenAngle:0}}function yy(s,t,e,n,i,o,r){const a=yt(e,n,t),l=t.zoom,c=(o?14:7.5)*l,d=(o?5.6:4.2)*l;s.save(),s.translate(a.x,a.y),s.rotate(i),s.fillStyle="rgba(15, 23, 42, 0.28)",s.fillRect(-c*.5+1.5*l,-d*.5+2*l,c,d),o?(s.fillStyle="#f8fafc",s.fillRect(-c*.5,-d*.5-2*l,c,d),s.fillStyle="#2563eb",s.fillRect(-c*.5,-d*.5-2*l,c,d*.42),s.fillStyle="#bae6fd",s.fillRect(c*.24,-d*.36-2*l,c*.18,d*.72),s.strokeStyle="rgba(15, 23, 42, 0.6)",s.lineWidth=.8,s.strokeRect(-c*.5,-d*.5-2*l,c,d)):(s.fillStyle=r,s.fillRect(-c*.5,-d*.5-1.5*l,c,d),s.fillStyle="#334155",s.fillRect(-c*.18,-d*.34-1.5*l,c*.42,d*.68),s.strokeStyle="rgba(15, 23, 42, 0.55)",s.lineWidth=.7,s.strokeRect(-c*.5,-d*.5-1.5*l,c,d)),s.restore()}function _y(s,t,e,n,i){const o=t.zoom;Ki(s,t,e,n,2.9,2.5,"#9d8f82","rgba(65,48,38,0.45)",1.2),qo(s,t,e-.72,n+.45,1.05,.95,16,8,{left:"#8c533e",right:"#6f402e",roofLight:"#5a3a31",roofDark:"#442b24",outline:"rgba(38, 22, 18, 0.65)",windowColor:"#3a2b27",windowRows:1,windowCols:3});const r=[[-.15,-.55,28],[.22,-.62,28],[.58,-.52,26]];for(const[d,h,u]of r)Td(s,t,e+d,n+h,8.5*o,u*o,"#804d3a","#63392a");const a=yt(e-.12,n+.02,t),l=yt(e+.56,n-.05,t);Ad(s,a.x,a.y,13*o,48*o),Ad(s,l.x,l.y,12*o,44*o),s.save(),s.strokeStyle="#5c392c",s.lineWidth=Math.max(2,4.2*o),s.lineCap="round",s.beginPath(),s.moveTo(a.x,a.y-38*o),s.lineTo(l.x,l.y-34*o),s.lineTo(l.x+20*o,l.y-16*o),s.stroke(),s.strokeStyle="#9a634e",s.lineWidth=Math.max(1,1.6*o),s.beginPath(),s.moveTo(a.x,a.y-39*o),s.lineTo(l.x,l.y-35*o),s.stroke();const c=yt(e+.92,n+.42,t);Td(s,t,e+.92,n+.42,4.5*o,42*o,"#734434","#553024");for(let d=0;d<3;d++){const h=(i*45e-5+d*.33)%1,u=c.x+h*14*o,f=c.y-44*o-h*18*o;s.fillStyle=`rgba(226, 232, 240, ${(.38*(1-h)).toFixed(2)})`,s.beginPath(),s.arc(u,f,(4+h*6)*o,0,Math.PI*2),s.fill()}s.restore()}function Td(s,t,e,n,i,o,r,a){const l=yt(e,n,t),c=i,d=o;s.fillStyle="rgba(22, 24, 20, 0.22)",s.beginPath(),s.ellipse(l.x+c*.45,l.y+c*.2,c*1.15,c*.55,0,0,Math.PI*2),s.fill();const h=s.createLinearGradient(l.x-c,0,l.x+c,0);h.addColorStop(0,r),h.addColorStop(.65,a),h.addColorStop(1,"#4a291e"),s.fillStyle=h,s.beginPath(),s.moveTo(l.x-c,l.y),s.lineTo(l.x-c,l.y-d),s.ellipse(l.x,l.y-d,c,c*.48,0,Math.PI,0,!1),s.lineTo(l.x+c,l.y),s.ellipse(l.x,l.y,c,c*.48,0,0,Math.PI,!1),s.closePath(),s.fill(),s.strokeStyle="rgba(38, 22, 18, 0.65)",s.lineWidth=1,s.stroke(),s.fillStyle="#9a614b",s.beginPath(),s.ellipse(l.x,l.y-d,c,c*.48,0,0,Math.PI*2),s.fill(),s.stroke()}function Ad(s,t,e,n,i){s.strokeStyle="#3b241d",s.lineWidth=Math.max(1.2,n*.14),s.beginPath(),s.moveTo(t-n*1.25,e),s.lineTo(t-n*1.05,e-i*.95),s.moveTo(t+n*1.25,e),s.lineTo(t+n*1.05,e-i*.95),s.moveTo(t-n*1.18,e-i*.35),s.lineTo(t+n*1.18,e-i*.35),s.moveTo(t-n*1.1,e-i*.7),s.lineTo(t+n*1.1,e-i*.7),s.stroke();const o=s.createLinearGradient(t-n,0,t+n,0);o.addColorStop(0,"#965c47"),o.addColorStop(.55,"#734231"),o.addColorStop(1,"#4a281d"),s.fillStyle=o,s.beginPath(),s.moveTo(t-n,e),s.lineTo(t-n*.78,e-i*.85),s.lineTo(t+n*.78,e-i*.85),s.lineTo(t+n,e),s.ellipse(t,e,n,n*.45,0,0,Math.PI,!1),s.closePath(),s.fill(),s.strokeStyle="rgba(35, 18, 14, 0.7)",s.lineWidth=1,s.stroke(),s.fillStyle="#5c3428",s.fillRect(t-n*.95,e-i*.92,n*1.9,n*.35),s.fillStyle="#8b5440",s.fillRect(t-n*.25,e-i*1.12,n*.5,i*.22)}function Sy(s,t,e,n){const i=t.zoom;Ki(s,t,e,n,3,2.6,"#d6d3cb","rgba(100,116,139,0.45)",1.2),ai(s,t,e+.12,n-.12,2.05,1.45,24,{top:"#dbe3eb",left:"#9db4c8",right:"#7597b8",outline:"rgba(30, 41, 59, 0.45)",windowColor:"#60a5fa",windowLitColor:"#bae6fd",windowRows:2,windowCols:5}),ai(s,t,e-.28,n+.38,1.25,.85,18,{top:"#bae6fd",left:"#7dd3fc",right:"#38bdf8",outline:"rgba(15, 23, 42, 0.45)"});const o=yt(e+.32,n+.62,t);s.fillStyle="#ef4444",s.fillRect(o.x-14*i,o.y-16*i,9*i,11*i),s.fillStyle="#facc15",s.fillRect(o.x-3*i,o.y-15*i,9*i,10*i);const r=[[-.95,.55,"#ef4444"],[-.75,.82,"#2563eb"],[-.55,.72,"#f59e0b"],[-.35,.95,"#0f172a"],[.15,.92,"#10b981"]];for(const[a,l,c]of r){const d=yt(e+a,n+l,t);s.fillStyle=c,s.beginPath(),s.arc(d.x,d.y-2.5*i,2.1*i,0,Math.PI*2),s.fill()}}function My(s,t,e,n){const i=t.zoom;Ki(s,t,e,n,2.8,2.2,"#d5d0c5","rgba(90,95,105,0.4)",1),qo(s,t,e+.45,n-.15,1.5,.75,16,8,{left:"#ead49a",right:"#d1b775",roofLight:"#64748b",roofDark:"#475569",windowColor:"#475569",windowRows:2,windowCols:4}),qo(s,t,e-.25,n+.1,1.05,.95,22,11,{left:"#f0dc9e",right:"#d8be78",roofLight:"#475569",roofDark:"#334155",windowColor:"#334155",windowRows:2,windowCols:3});const o=yt(e-.25,n+.58,t);s.fillStyle="#f8fafc",s.beginPath(),s.arc(o.x,o.y-21*i,3.6*i,0,Math.PI*2),s.fill(),s.strokeStyle="#334155",s.lineWidth=1,s.stroke(),ai(s,t,e-.35,n-1.25,1.75,.28,7.5,{top:"#cbd5e1",left:"#2563eb",right:"#1d4ed8",outline:"rgba(15, 23, 42, 0.55)",windowColor:"#bae6fd",windowRows:1,windowCols:6})}function wy(s,t,e,n){const i=t.zoom;Ki(s,t,e,n,2.9,2.5,"#cbd5e1","rgba(71,85,105,0.35)",1);const o=yt(e,n,t),r=56*i,a=29*i,l=16*i;s.fillStyle="rgba(22, 34, 24, 0.2)",s.beginPath(),s.ellipse(o.x+8*i,o.y+4*i,r*1.04,a*1.04,0,0,Math.PI*2),s.fill();const c=10,d=[],h=[];for(let f=0;f<c;f++){const g=f/c*Math.PI*2,v=o.x+Math.cos(g)*r,m=o.y+Math.sin(g)*a;d.push({x:v,y:m}),h.push({x:v*.94+o.x*.06,y:m-l})}for(let f=0;f<c;f++){const g=(f+1)%c;if(d[f].y>=o.y-2*i||d[g].y>=o.y-2*i){const v=f<c/4?"#94a3b8":"#cbd5e1";ye(s,[d[f],d[g],h[g],h[f]],v,"rgba(51,65,85,0.45)",1)}}ye(s,h,"#e2e8f0","rgba(51,65,85,0.5)",1.1);const u=h.map(f=>({x:o.x+(f.x-o.x)*.62,y:o.y-l-7*i+(f.y-(o.y-l))*.62}));ye(s,u,"#f8fafc","rgba(71,85,105,0.45)",1),s.strokeStyle="rgba(100, 116, 139, 0.45)",s.lineWidth=Math.max(.8,1.1*i);for(let f=0;f<c;f+=2)s.beginPath(),s.moveTo(h[f].x,h[f].y),s.lineTo(u[f].x,u[f].y),s.stroke()}function Ey(s,t,e,n){Ki(s,t,e,n,2.4,2,"#b9bec4","rgba(71,85,105,0.45)",1),ai(s,t,e-.15,n-.18,1.65,1.1,17,{top:"#cbd5e1",left:"#94a3b8",right:"#64748b",outline:"rgba(30, 41, 59, 0.55)"}),ai(s,t,e-.15,n-.18,1.25,.4,5,{top:"#93c5fd",left:"#60a5fa",right:"#3b82f6",outline:"rgba(30, 41, 59, 0.4)"}),ai(s,t,e+.62,n+.35,.72,.65,13,{top:"#94a3b8",left:"#e2e8f0",right:"#cbd5e1",windowColor:"#38bdf8",windowRows:2,windowCols:2})}const bo=4,Cd=26,yo=5,Rd=25;function Ty(s,t,e,n,i,o){const r=i-e,a=o-n,l=r*r+a*a;if(l<1e-6)return(s-e)**2+(t-n)**2;const c=Math.max(0,Math.min(1,((s-e)*r+(t-n)*a)/l)),d=e+c*r,h=n+c*a;return(s-d)**2+(t-h)**2}function Pd(s,t,e=6){return!(s.x+s.w+e<t.x||t.x+t.w+e<s.x||s.y+s.h+e<t.y||t.y+t.h+e<s.y)}function He(s,t,e,n,i,o){s.beginPath(),s.roundRect(t,e,n,i,o)}class Ay{constructor(t,e){w(this,"canvas");w(this,"ctx");w(this,"cam",{panX:85,panY:12,zoom:1,width:1280,height:720});w(this,"cameraInitialized",!1);w(this,"hoverHit",null);w(this,"selectedVehicleId",null);w(this,"latestSnapshot",null);w(this,"activeTool","inspect");w(this,"cityLayout",null);w(this,"activePointers",new Map);w(this,"dragging",!1);w(this,"dragMoved",!1);w(this,"wasPinching",!1);w(this,"activePointerType","mouse");w(this,"dragStartX",0);w(this,"dragStartY",0);w(this,"dragOriginPanX",0);w(this,"dragOriginPanY",0);w(this,"pinchStartDist",0);w(this,"pinchStartZoom",1);w(this,"pinchStartWorld",{wx:15,wy:15});w(this,"onClickHit");w(this,"handlePointerDown",t=>{var e,n;this.activePointers.set(t.pointerId,{x:t.clientX,y:t.clientY}),this.activePointerType=t.pointerType;try{(n=(e=this.canvas).setPointerCapture)==null||n.call(e,t.pointerId)}catch{}if(this.activePointers.size===1)this.dragging=!0,this.dragMoved=!1,this.wasPinching=!1,this.dragStartX=t.clientX,this.dragStartY=t.clientY,this.dragOriginPanX=this.cam.panX,this.dragOriginPanY=this.cam.panY,this.activeTool==="inspect"&&(this.canvas.style.cursor="grabbing");else if(this.activePointers.size>=2){this.dragging=!1,this.dragMoved=!0,this.wasPinching=!0;const i=Array.from(this.activePointers.values()),o=this.canvas.getBoundingClientRect(),r=(i[0].x+i[1].x)*.5-o.left,a=(i[0].y+i[1].y)*.5-o.top;this.pinchStartDist=Math.max(10,Math.hypot(i[1].x-i[0].x,i[1].y-i[0].y)),this.pinchStartZoom=this.cam.zoom,this.pinchStartWorld=ti(r,a,this.cam)}});w(this,"handlePointerMove",t=>{this.activePointers.has(t.pointerId)&&this.activePointers.set(t.pointerId,{x:t.clientX,y:t.clientY});const e=this.canvas.getBoundingClientRect();if(this.activePointers.size>=2){const o=Array.from(this.activePointers.values()),r=(o[0].x+o[1].x)*.5-e.left,a=(o[0].y+o[1].y)*.5-e.top,c=Math.hypot(o[1].x-o[0].x,o[1].y-o[0].y)/Math.max(10,this.pinchStartDist);this.cam.zoom=Math.max(.55,Math.min(2,this.pinchStartZoom*c));const d=yt(this.pinchStartWorld.wx,this.pinchStartWorld.wy,this.cam);this.cam.panX=Math.max(-1100,Math.min(1100,this.cam.panX+(r-d.x))),this.cam.panY=Math.max(-800,Math.min(800,this.cam.panY+(a-d.y)));return}if(this.dragging){const o=t.clientX-this.dragStartX,r=t.clientY-this.dragStartY,a=this.activePointerType==="touch"?10:5;Math.hypot(o,r)>a&&(this.dragMoved=!0),this.cam.panX=Math.max(-1100,Math.min(1100,this.dragOriginPanX+o)),this.cam.panY=Math.max(-800,Math.min(800,this.dragOriginPanY+r));return}const n=t.clientX-e.left,i=t.clientY-e.top;this.hoverHit=this.pickHit(n,i),this.hoverHit?this.canvas.style.cursor="pointer":this.canvas.style.cursor=this.activeTool==="inspect"?"grab":"crosshair"});w(this,"handlePointerUp",t=>{if(!(!this.activePointers.delete(t.pointerId)&&!this.dragging)){if(this.activePointers.size===1){const n=Array.from(this.activePointers.values())[0];this.dragging=!0,this.dragMoved=!0,this.dragStartX=n.x,this.dragStartY=n.y,this.dragOriginPanX=this.cam.panX,this.dragOriginPanY=this.cam.panY;return}if(this.dragging=!1,this.canvas.style.cursor=this.activeTool==="inspect"?"grab":"crosshair",t.type==="pointerup"&&!this.dragMoved&&!this.wasPinching){const n=this.canvas.getBoundingClientRect();if(t.clientX>=n.left&&t.clientX<=n.right&&t.clientY>=n.top&&t.clientY<=n.bottom){const i=this.pickHit(t.clientX-n.left,t.clientY-n.top);this.onClickHit(i)}}this.wasPinching=!1}});w(this,"handleWheel",t=>{t.preventDefault();const e=this.canvas.getBoundingClientRect(),n=t.clientX-e.left,i=t.clientY-e.top,o=ti(n,i,this.cam),r=t.deltaY<0?1.1:.91;this.cam.zoom=Math.max(.55,Math.min(2,this.cam.zoom*r));const a=yt(o.wx,o.wy,this.cam);this.cam.panX=Math.max(-1100,Math.min(1100,this.cam.panX+(n-a.x))),this.cam.panY=Math.max(-800,Math.min(800,this.cam.panY+(i-a.y)))});this.canvas=t;const n=t.getContext("2d");if(!n)throw new Error("2D canvas context unavailable for Dispečer map.");this.ctx=n,this.onClickHit=e,this.canvas.style.touchAction="none",this.canvas.addEventListener("pointerdown",this.handlePointerDown),this.canvas.addEventListener("pointermove",this.handlePointerMove),window.addEventListener("pointerup",this.handlePointerUp),window.addEventListener("pointercancel",this.handlePointerUp),this.canvas.addEventListener("wheel",this.handleWheel,{passive:!1})}setTool(t){this.activeTool=t,this.canvas.style.cursor=t==="inspect"?"grab":"crosshair"}setSelectedVehicleId(t){this.selectedVehicleId=t}resize(t,e){const n=Math.max(1,t),i=Math.max(1,e),o=Math.min(window.devicePixelRatio||1,2);this.canvas.width=Math.floor(n*o),this.canvas.height=Math.floor(i*o),this.ctx.setTransform(o,0,0,o,0,0),this.cam.width=n,this.cam.height=i,!this.cameraInitialized&&n>100&&i>100&&(this.autoFitCamera(),this.cameraInitialized=!0)}autoFitCamera(){const t=Math.min((this.cam.width-180)/980,(this.cam.height-200)/500);this.cam.zoom=Math.max(.72,Math.min(1.16,t)),this.cam.panX=76*this.cam.zoom,this.cam.panY=-34*this.cam.zoom}centerOnWorld(t,e){const n=yt(t,e,{...this.cam,panX:0,panY:0}),i=this.cam.width*.5-n.x,o=this.cam.height*.5-n.y;this.cam.panX=Math.max(-1100,Math.min(1100,i)),this.cam.panY=Math.max(-800,Math.min(800,o))}zoomBy(t){const e=this.cam.width*.5,n=this.cam.height*.5,i=ti(e,n,this.cam);this.cam.zoom=Math.max(.55,Math.min(2,this.cam.zoom*t));const o=yt(i.wx,i.wy,this.cam);this.cam.panX=Math.max(-1100,Math.min(1100,this.cam.panX+(e-o.x))),this.cam.panY=Math.max(-800,Math.min(800,this.cam.panY+(n-o.y)))}pickHit(t,e){const n=this.latestSnapshot;if(!n)return null;if(this.activeTool==="build_track"){const r=this.findNearestTrack(n,t,e,!0);if(r)return r}if(this.activeTool==="inspect"){const r=this.findNearestVehicle(n,t,e);if(r)return r}let i=null;const o=26*Math.max(.85,this.cam.zoom*.95);for(const r of n.stops){const a=yt(r.x,r.y,this.cam),l=(t-a.x)**2+(e-a.y)**2;l<=o*o&&(!i||l<i.distSq)&&(i={id:r.id,distSq:l})}return i?{kind:"stop",id:i.id}:this.findNearestTrack(n,t,e,!1)}findNearestVehicle(t,e,n){const i=this.cam.zoom,o=Math.max(24,28*i),r=o*o;let a=null;for(const l of t.vehicles){if(l.lineId===null)continue;const c=yt(l.x,l.y,this.cam),d=(e-c.x)**2+(n-(c.y-3*i))**2,h=(e-c.x)**2+(n-(c.y-19*i))**2,u=Math.min(d,h);u<=r&&(!a||u<a.distSq)&&(a={id:l.id,distSq:u,screenX:c.x,screenY:c.y})}return a?{kind:"vehicle",id:a.id,screenX:a.screenX,screenY:a.screenY}:null}findNearestTrack(t,e,n,i){const o=new Map(t.stops.map(l=>[l.id,l]));let r=null;const a=324;for(const l of t.tracks){if(i&&l.built)continue;const c=o.get(l.fromStopId),d=o.get(l.toStopId);if(!c||!d)continue;const h=yt(c.x,c.y,this.cam),u=yt(d.x,d.y,this.cam),f=Ty(e,n,h.x,h.y,u.x,u.y);f<=a&&(!r||f<r.distSq)&&(r={id:l.id,distSq:f})}return r?{kind:"track",id:r.id}:null}render(t,e){this.latestSnapshot=t,this.cityLayout||(this.cityLayout=gy(t.stops,t.tracks));const n=this.ctx,{width:i,height:o}=this.cam;n.clearRect(0,0,i,o),this.drawDaytimeGround(n);for(const c of this.cityLayout.parks)vy(n,this.cam,c);this.drawRiver(n,e),this.drawRoadsAndBridges(n);const r=t.stops.find(c=>c.id==="hlavni_nadrazi");r&&this.drawRailwayCorridor(n,r.x,r.y);const a=new Map(t.stops.map(c=>[c.id,c]));for(const c of t.tracks)c.built||this.drawUnbuiltTrack(n,c,a,e);this.drawBuiltTracksAndJunctions(n,t.tracks,a);const l=[];for(const c of this.cityLayout.buildings)l.push({sortKey:c.wx+c.wy,draw:()=>xy(n,this.cam,c)});for(const c of this.cityLayout.trees)l.push({sortKey:c.wx+c.wy,draw:()=>{const d=yt(c.wx,c.wy,this.cam);fy(n,d.x,d.y,c.radius*this.cam.zoom,c.variant)}});for(const c of t.stops)l.push({sortKey:c.x+c.y-.15,draw:()=>this.drawStopPlatformAndLandmark(n,c,t,e)});for(const c of this.cityLayout.ambientVehicles){const d=by(this.cityLayout.loops,c,e);l.push({sortKey:d.wx+d.wy+.05,draw:()=>yy(n,this.cam,d.wx,d.wy,d.screenAngle,c.isBus,c.color)})}for(const c of t.vehicles)l.push({sortKey:c.x+c.y+.25,draw:()=>this.drawIsoTram(n,c,t,e)});l.sort((c,d)=>c.sortKey-d.sortKey);for(const c of l)c.draw();this.drawCollisionFreeLabels(n,t,e)}drawDaytimeGround(t){const{width:e,height:n}=this.cam,i=t.createLinearGradient(0,0,e,n);i.addColorStop(0,"#8cb76e"),i.addColorStop(.55,"#84b066"),i.addColorStop(1,"#7ea862"),t.fillStyle=i,t.fillRect(0,0,e,n),t.save(),t.strokeStyle="rgba(255, 255, 255, 0.045)",t.lineWidth=1;for(let o=-6;o<=36;o+=2){const r=yt(o,-6,this.cam),a=yt(o,36,this.cam);t.beginPath(),t.moveTo(r.x,r.y),t.lineTo(a.x,a.y),t.stroke();const l=yt(-6,o,this.cam),c=yt(36,o,this.cam);t.beginPath(),t.moveTo(l.x,l.y),t.lineTo(c.x,c.y),t.stroke()}t.restore()}drawRiver(t,e){const n=Ni.map(([r,a])=>yt(r,a,this.cam)),i=this.cam.zoom;t.save(),t.lineCap="round",t.lineJoin="round";const o=()=>{t.beginPath(),t.moveTo(n[0].x,n[0].y);for(let r=1;r<n.length-1;r++){const a=(n[r].x+n[r+1].x)*.5,l=(n[r].y+n[r+1].y)*.5;t.quadraticCurveTo(n[r].x,n[r].y,a,l)}t.lineTo(n[n.length-1].x,n[n.length-1].y)};o(),t.strokeStyle="#9ea7ad",t.lineWidth=48*i,t.stroke(),o(),t.strokeStyle="#4283a1",t.lineWidth=40*i,t.stroke(),o(),t.strokeStyle="#5aa8c9",t.lineWidth=35*i,t.stroke(),o(),t.strokeStyle="rgba(186, 230, 253, 0.35)",t.lineWidth=8*i,t.setLineDash([18*i,22*i]),t.lineDashOffset=-(e*.015)%40,t.stroke(),t.setLineDash([]),t.restore()}drawRoadsAndBridges(t){if(!this.cityLayout)return;const e=this.cam.zoom;t.save(),t.lineCap="round",t.lineJoin="round";for(const n of this.cityLayout.roads){const i=yt(n.x1,n.y1,this.cam),o=yt(n.x2,n.y2,this.cam);t.strokeStyle="#c4c9ce",t.lineWidth=(n.major?26:18)*e,t.beginPath(),t.moveTo(i.x,i.y),t.lineTo(o.x,o.y),t.stroke()}for(const n of this.cityLayout.roads){const i=yt(n.x1,n.y1,this.cam),o=yt(n.x2,n.y2,this.cam);t.strokeStyle="#6e7780",t.lineWidth=(n.major?20:13)*e,t.beginPath(),t.moveTo(i.x,i.y),t.lineTo(o.x,o.y),t.stroke()}t.strokeStyle="rgba(248, 250, 252, 0.68)",t.lineWidth=Math.max(1,1.4*e),t.setLineDash([7*e,8*e]);for(const n of this.cityLayout.roads){const i=yt(n.x1,n.y1,this.cam),o=yt(n.x2,n.y2,this.cam);t.beginPath(),t.moveTo(i.x,i.y),t.lineTo(o.x,o.y),t.stroke()}t.setLineDash([]);for(const n of this.cityLayout.bridges){const i=yt(n.x1,n.y1,this.cam),o=yt(n.x2,n.y2,this.cam),r=o.x-i.x,a=o.y-i.y,l=Math.max(1,Math.hypot(r,a)),c=-a/l*13*e,d=r/l*13*e;t.strokeStyle="#e2e8f0",t.lineWidth=Math.max(2,3.2*e),t.beginPath(),t.moveTo(i.x+c,i.y+d),t.lineTo(o.x+c,o.y+d),t.moveTo(i.x-c,i.y-d),t.lineTo(o.x-c,o.y-d),t.stroke()}t.restore()}drawRailwayCorridor(t,e,n){const i=this.cam.zoom,o=[-1.05,-1.35,-1.65];t.save();const r=yt(e-4.2,n-1.35,this.cam),a=yt(e+3.8,n-1.35,this.cam);t.strokeStyle="#9c9488",t.lineWidth=28*i,t.lineCap="butt",t.beginPath(),t.moveTo(r.x,r.y),t.lineTo(a.x,a.y),t.stroke();for(const l of o){const c=yt(e-4.2,n+l,this.cam),d=yt(e+3.8,n+l,this.cam);t.strokeStyle="#6b5344",t.lineWidth=4.5*i,t.setLineDash([2*i,4.5*i]),t.beginPath(),t.moveTo(c.x,c.y),t.lineTo(d.x,d.y),t.stroke(),t.setLineDash([]),t.strokeStyle="#cbd5e1",t.lineWidth=Math.max(1,1.4*i),t.beginPath(),t.moveTo(c.x,c.y-1.4*i),t.lineTo(d.x,d.y-1.4*i),t.moveTo(c.x,c.y+1.4*i),t.lineTo(d.x,d.y+1.4*i),t.stroke()}t.restore()}drawUnbuiltTrack(t,e,n,i){var u;const o=n.get(e.fromStopId),r=n.get(e.toStopId);if(!o||!r)return;const a=yt(o.x,o.y,this.cam),l=yt(r.x,r.y,this.cam),c=this.cam.zoom,d=((u=this.hoverHit)==null?void 0:u.kind)==="track"&&this.hoverHit.id===e.id,h=this.activeTool==="build_track";t.save(),t.lineCap="round",t.strokeStyle=d?"#facc15":h?"rgba(56, 189, 248, 0.85)":"rgba(15, 118, 110, 0.32)",t.lineWidth=(d?6:h?4.5:3)*c,t.setLineDash([8*c,7*c]),t.lineDashOffset=-(i*.025)%30,t.beginPath(),t.moveTo(a.x,a.y),t.lineTo(l.x,l.y),t.stroke(),t.setLineDash([]),t.restore()}drawBuiltTracksAndJunctions(t,e,n){const i=this.cam.zoom,o=e.filter(a=>a.built);t.save(),t.lineCap="round",t.lineJoin="round";const r=(a,l,c)=>{if(c==="bed")t.strokeStyle="rgba(20, 184, 166, 0.36)",t.lineWidth=14*i,t.beginPath(),t.moveTo(a.x,a.y),t.lineTo(l.x,l.y),t.stroke();else if(c==="groove")t.strokeStyle="#0f766e",t.lineWidth=8.5*i,t.beginPath(),t.moveTo(a.x,a.y),t.lineTo(l.x,l.y),t.stroke();else{const d=l.x-a.x,h=l.y-a.y,u=Math.max(1,Math.hypot(d,h)),f=-h/u*2.1*i,g=d/u*2.1*i;t.strokeStyle="#67e8f9",t.lineWidth=Math.max(1.2,1.8*i),t.beginPath(),t.moveTo(a.x+f,a.y+g),t.lineTo(l.x+f,l.y+g),t.moveTo(a.x-f,a.y-g),t.lineTo(l.x-f,l.y-g),t.stroke()}};for(const a of["bed","groove","rails"])for(const l of o){const c=n.get(l.fromStopId),d=n.get(l.toStopId);!c||!d||r(yt(c.x,c.y,this.cam),yt(d.x,d.y,this.cam),a)}for(const a of n.values()){const l=[];for(const h of o)if(h.fromStopId===a.id){const u=n.get(h.toStopId);u&&l.push(yt(u.x,u.y,this.cam))}else if(h.toStopId===a.id){const u=n.get(h.fromStopId);u&&l.push(yt(u.x,u.y,this.cam))}if(l.length<2)continue;const c=yt(a.x,a.y,this.cam),d=26*i;for(let h=0;h<l.length;h++)for(let u=h+1;u<l.length;u++){const f=l[h],g=l[u],v=Math.max(1,Math.hypot(f.x-c.x,f.y-c.y)),m=Math.max(1,Math.hypot(g.x-c.x,g.y-c.y)),p={x:c.x+(f.x-c.x)/v*d,y:c.y+(f.y-c.y)/v*d},y={x:c.x+(g.x-c.x)/m*d,y:c.y+(g.y-c.y)/m*d};t.strokeStyle="#22d3ee",t.lineWidth=Math.max(1.5,2.2*i),t.beginPath(),t.moveTo(p.x,p.y),t.quadraticCurveTo(c.x,c.y,y.x,y.y),t.stroke()}}t.restore()}drawStopPlatformAndLandmark(t,e,n,i){var u;e.landmark==="dolni_vitkovice"?_y(t,this.cam,e.x+.55,e.y-.65,i):e.landmark==="karolina"?Sy(t,this.cam,e.x+.75,e.y-.75):e.landmark==="hlavni_nadrazi"?My(t,this.cam,e.x-.35,e.y-.95):e.landmark==="ostravar_arena"?wy(t,this.cam,e.x-.55,e.y+.55):e.landmark==="vozovna"&&Ey(t,this.cam,e.x-.45,e.y-.85);const o=yt(e.x,e.y,this.cam),r=this.cam.zoom,a=((u=this.hoverHit)==null?void 0:u.kind)==="stop"&&this.hoverHit.id===e.id,l=e.built&&e.waiting>e.capacity,c=n.activeEvent&&n.activeEvent.targetStopId===e.id;if(t.save(),c){const f=.5+.5*Math.sin(i*.007);t.strokeStyle=n.activeEvent.phase==="warning"?`rgba(250, 204, 21, ${(.45+f*.45).toFixed(2)})`:`rgba(249, 115, 22, ${(.55+f*.45).toFixed(2)})`,t.lineWidth=3*r,t.beginPath(),t.ellipse(o.x,o.y,(19+f*7)*r,(11+f*4)*r,0,0,Math.PI*2),t.stroke()}const d=(a?13:10)*r,h=(a?7.5:5.8)*r;if(t.fillStyle=e.built?l?"#ef4444":e.upgraded?"#2563eb":"#0f766e":"rgba(15, 23, 42, 0.65)",t.beginPath(),t.ellipse(o.x,o.y,d,h,0,0,Math.PI*2),t.fill(),t.strokeStyle=a?"#fde047":e.built?"#f8fafc":"#94a3b8",t.lineWidth=(a?2.4:1.7)*r,e.built||t.setLineDash([3*r,3*r]),t.stroke(),t.setLineDash([]),e.built&&e.upgraded&&(t.fillStyle="rgba(186, 230, 253, 0.85)",t.strokeStyle="#1e3a8a",t.lineWidth=1,t.fillRect(o.x-8*r,o.y-13*r,16*r,4.5*r),t.strokeRect(o.x-8*r,o.y-13*r,16*r,4.5*r)),e.built&&e.waiting>=.5){const f=Math.min(28,Math.max(2,Math.round(e.waiting*.45))),g=["#ef4444","#2563eb","#f59e0b","#10b981","#8b5cf6","#ec4899","#334155"],v=Math.min(8,Math.max(3,Math.ceil(f/3)));for(let m=0;m<f;m++){const p=Math.floor(m/v),y=m%v,b=o.x+(-18+y*5.2+p%2*2.2)*r,x=o.y+(9+p*4.1)*r+Math.sin(i*.004+m*1.3)*.6*r,E=g[(m+e.id.length)%g.length];this.drawIsoMiniPedestrian(t,b,x,r,E,.96)}}t.restore()}drawIsoMiniPedestrian(t,e,n,i,o,r){const a=Math.max(.75,i);t.save(),t.globalAlpha=r,t.fillStyle="rgba(15, 23, 42, 0.28)",t.beginPath(),t.ellipse(e+.8*a,n+.5*a,2.2*a,1.1*a,0,0,Math.PI*2),t.fill(),t.fillStyle=o,t.fillRect(e-1.3*a,n-4.2*a,2.6*a,3.8*a),t.fillStyle="#fde68a",t.beginPath(),t.arc(e,n-5.3*a,1.35*a,0,Math.PI*2),t.fill(),t.strokeStyle="rgba(15, 23, 42, 0.65)",t.lineWidth=.6,t.stroke(),t.restore()}drawIsoTram(t,e,n,i){var m;const o=yt(e.x,e.y,this.cam),r=this.cam.zoom,a=n.lines.find(p=>p.id===e.lineId),l=Dh(Math.cos(e.headingRad),Math.sin(e.headingRad));t.save();const c=e.id===this.selectedVehicleId,d=((m=this.hoverHit)==null?void 0:m.kind)==="vehicle"&&this.hoverHit.id===e.id;if((c||d)&&(t.strokeStyle=c?"#facc15":"rgba(56, 189, 248, 0.9)",t.lineWidth=(c?2.6:1.8)*r,t.beginPath(),t.ellipse(o.x,o.y,19*r,11*r,0,0,Math.PI*2),t.stroke()),e.dwellRemainingMin>.01){const p=.5+.5*Math.sin(i*.01);t.strokeStyle=`rgba(34, 211, 238, ${(.35+p*.45).toFixed(2)})`,t.lineWidth=2*r,t.beginPath(),t.ellipse(o.x,o.y,16*r,9*r,0,0,Math.PI*2),t.stroke();const y=["#f59e0b","#ef4444","#10b981","#3b82f6"],b=-Math.sin(l),x=Math.cos(l),E=Math.cos(l),M=Math.sin(l);for(let T=0;T<4;T++){const C=(i*85e-5+T*.25)%1,S=(1-C)*18*r+5*r,_=(T-1.5)*6*r,R=o.x+b*S+E*_,L=o.y+x*S+M*_,k=C<.15?C/.15:C>.82?(1-C)/.18:1;this.drawIsoMiniPedestrian(t,R,L,r*1.05,y[T],k)}for(let T=0;T<3;T++){const C=(i*75e-5+T*.33+.12)%1,S=C*20*r+5*r,_=(T-1)*7.5*r,R=o.x-b*S+E*_,L=o.y-x*S+M*_,k=C<.12?C/.12:C>.72?(1-C)/.28:1;this.drawIsoMiniPedestrian(t,R,L,r*1.05,y[(T+2)%4],k)}}t.translate(o.x,o.y-2*r),t.rotate(l),e.modelId==="t3_pair"?(this.drawSingleTramCar(t,-13*r,0,21*r,8.2*r,"t3",r),this.drawSingleTramCar(t,11*r,0,21*r,8.2*r,"t3",r)):e.modelId==="stadler_nova"?(this.drawSingleTramCar(t,-11.5*r,0,21*r,8.6*r,"nova",r),t.fillStyle="#0f172a",t.fillRect(-2.5*r,-3.5*r,5*r,7*r),this.drawSingleTramCar(t,11.5*r,0,21*r,8.6*r,"nova",r)):e.modelId==="vario_lf"?this.drawSingleTramCar(t,0,0,27*r,8.5*r,"vario",r):this.drawSingleTramCar(t,0,0,23*r,8.2*r,"t3",r),t.restore();const h=(a==null?void 0:a.numberLabel)??"D",u=(a==null?void 0:a.color)??"#475569",f=o.x,g=o.y-19*r,v=Math.max(15,16*r);t.save(),t.fillStyle="rgba(15, 23, 42, 0.35)",He(t,f-v*.5+1,g-v*.5+2,v,v,4),t.fill(),t.fillStyle=u,He(t,f-v*.5,g-v*.5,v,v,4),t.fill(),t.strokeStyle="#ffffff",t.lineWidth=1.4,t.stroke(),t.fillStyle="#ffffff",t.font=`800 ${Math.round(Math.max(10,11*r))}px "Inter","Segoe UI",sans-serif`,t.textAlign="center",t.textBaseline="middle",t.fillText(h,f,g+.5),t.restore()}drawSingleTramCar(t,e,n,i,o,r,a){const l=e-i*.5,c=n-o*.5;t.fillStyle="rgba(15, 23, 42, 0.32)",He(t,l+1.5*a,c+2.8*a,i,o,2.5*a),t.fill();const d=r==="nova"?"#06b6d4":"#f8fafc",h=r==="nova"?"#0f172a":r==="vario"?"#0284c7":"#2563eb",u=r==="nova"?"#1e293b":r==="vario"?"#bae6fd":"#e2e8f0";t.fillStyle=d,He(t,l,c,i,o,2.5*a),t.fill(),t.fillStyle=h,t.fillRect(l+1*a,c+o*.55,i-2*a,o*.42),r==="t3"&&(t.fillStyle="#facc15",t.fillRect(l+1.5*a,c+o*.46,i-3*a,o*.14)),t.fillStyle=u,He(t,l+2*a,c+1.1*a,i-4*a,o*.46,1.5*a),t.fill(),t.fillStyle="#0f172a";const f=4,g=(i-7*a)/f;for(let p=0;p<f;p++)t.fillRect(l+3.2*a+p*g,c+o*.2,g*.7,o*.25);t.fillStyle="#38bdf8",t.fillRect(l+i-2.6*a,c+o*.18,1.8*a,o*.64),t.strokeStyle="rgba(15, 23, 42, 0.78)",t.lineWidth=Math.max(1,1.1*a),He(t,l,c,i,o,2.5*a),t.stroke();const v=e,m=n-o*.1;t.strokeStyle="#f59e0b",t.lineWidth=Math.max(.9,1.1*a),t.beginPath(),t.moveTo(v-3*a,m),t.lineTo(v,m-2.3*a),t.lineTo(v+3*a,m),t.lineTo(v,m+2.3*a),t.closePath(),t.stroke()}drawCollisionFreeLabels(t,e,n){var u,f,g;const{width:i,height:o}=this.cam,r=[{x:0,y:0,w:330,h:175},{x:Math.max(0,i-375),y:0,w:375,h:145},{x:i*.5-325,y:Math.max(0,o-102),w:650,h:102},{x:Math.max(0,i-255),y:Math.max(0,o-214),w:255,h:214}],a=(v,m,p,y,b)=>{for(const[M,T]of b){const C=Math.max(12,Math.min(i-p-12,v-p*.5+M)),S=Math.max(12,Math.min(o-y-12,m-y+T)),_={x:C,y:S,w:p,h:y};if(r.every(R=>!Pd(_,R,8)))return r.push(_),{x:C,y:S}}for(let M=34;M<=180;M+=26)for(let T=0;T<12;T++){const C=T/12*Math.PI*2-Math.PI*.5,S=Math.max(12,Math.min(i-p-12,v-p*.5+Math.cos(C)*M)),_=Math.max(12,Math.min(o-y-12,m-y*.5+Math.sin(C)*M)),R={x:S,y:_,w:p,h:y};if(r.every(L=>!Pd(R,L,6)))return r.push(R),{x:S,y:_}}const x=Math.max(12,Math.min(i-p-12,v-p*.5)),E=Math.max(12,Math.min(o-y-12,m-y-36));return r.push({x,y:E,w:p,h:y}),{x,y:E}},l=[[0,-36],[0,-64],[-64,-34],[64,-34],[0,44],[88,10],[-88,10],[0,-92],[96,-58],[-96,-58]],c=[...e.stops].filter(v=>v.built).sort((v,m)=>{const p=v.waiting>v.capacity?1:0;return(m.waiting>m.capacity?1:0)-p});for(const v of c){const m=yt(v.x,v.y,this.cam);if(m.x<-80||m.x>i+80||m.y<-60||m.y>o+60)continue;const p=v.waiting>v.capacity,y=((u=this.hoverHit)==null?void 0:u.kind)==="stop"&&this.hoverHit.id===v.id;t.font=p?'800 10.5px "Inter","Segoe UI",sans-serif':'700 10.5px "Inter","Segoe UI",sans-serif';const b=p?`${v.name}: ${Math.round(v.waiting)}/${v.capacity}`:v.name,x=Math.max(p?160:144,Math.ceil(t.measureText(b).width+22)),E=p?44:34,M=a(m.x,m.y,x,E,l);this.drawStopOccupancyBubble(t,v,m,M,x,E,p,y,n)}const d=ib.filter(v=>["blk_privoz","blk_centrum","blk_karolina","blk_dov","blk_poruba","blk_dubina"].includes(v.id));t.font='800 11px "Inter","Segoe UI",sans-serif';for(const v of d){const m=yt(v.x,v.y,this.cam);if(m.x<-100||m.x>i+100||m.y<-60||m.y>o+60)continue;const p=Math.ceil(t.measureText(v.name).width+20),y=22,b=a(m.x,m.y,p,y,[[0,32],[0,-24],[58,22],[-58,22],[0,58],[0,-52]]);t.save(),t.fillStyle="rgba(15, 23, 42, 0.32)",He(t,b.x+1,b.y+2,p,y,5),t.fill(),t.fillStyle="rgba(20, 46, 78, 0.94)",He(t,b.x,b.y,p,y,5),t.fill(),t.strokeStyle="rgba(125, 211, 252, 0.72)",t.lineWidth=1.2,t.stroke(),t.fillStyle="#f8fafc",t.font='800 11px "Inter","Segoe UI",sans-serif',t.textAlign="center",t.textBaseline="middle",t.fillText(v.name,b.x+p*.5,b.y+y*.5+.5),t.restore()}for(const v of e.stops){if(v.built)continue;const m=yt(v.x,v.y,this.cam);if(m.x<-80||m.x>i+80||m.y<-60||m.y>o+60)continue;const p=((f=this.hoverHit)==null?void 0:f.kind)==="stop"&&this.hoverHit.id===v.id,y=p||this.activeTool==="build_stop",b=y?`+ ${v.name} (${Math.round(Di/1e3)} tis.)`:v.name;t.font='700 10.5px "Inter","Segoe UI",sans-serif';const x=Math.ceil(t.measureText(b).width+16),E=21,M=a(m.x,m.y,x,E,[[0,-24],[-38,-28],[0,30],[48,-22],[-48,-22]]);t.save(),t.fillStyle=y?"rgba(15, 23, 42, 0.88)":"rgba(248, 250, 252, 0.88)",He(t,M.x,M.y,x,E,6),t.fill(),t.strokeStyle=p?"#fde047":y?"#38bdf8":"rgba(100, 116, 139, 0.55)",t.lineWidth=1.1,t.stroke(),t.fillStyle=y?"#f8fafc":"#334155",t.textAlign="center",t.textBaseline="middle",t.fillText(b,M.x+x*.5,M.y+E*.5),t.restore()}const h=new Map(e.stops.map(v=>[v.id,v]));for(const v of e.tracks){if(v.built)continue;const m=((g=this.hoverHit)==null?void 0:g.kind)==="track"&&this.hoverHit.id===v.id;if(!m&&this.activeTool!=="build_track")continue;const p=h.get(v.fromStopId),y=h.get(v.toStopId);if(!p||!y)continue;const b=yt(p.x,p.y,this.cam),x=yt(y.x,y.y,this.cam),E=(b.x+x.x)*.5,M=(b.y+x.y)*.5,T=`+ Trať (${Math.round(Ge/1e3)} tis. Kč)`;t.font='700 10.5px "Inter","Segoe UI",sans-serif';const C=Math.ceil(t.measureText(T).width+16),S=21,_=a(E,M,C,S,[[0,10],[0,-18],[45,0],[-45,0],[0,32]]);t.save(),t.fillStyle=m?"rgba(146, 64, 14, 0.95)":"rgba(15, 23, 42, 0.88)",He(t,_.x,_.y,C,S,6),t.fill(),t.strokeStyle=m?"#fde047":"#38bdf8",t.lineWidth=1.2,t.stroke(),t.fillStyle="#f8fafc",t.textAlign="center",t.textBaseline="middle",t.fillText(T,_.x+C*.5,_.y+S*.5),t.restore()}}drawStopOccupancyBubble(t,e,n,i,o,r,a,l,c){const d=Math.round(e.waiting),h=Math.min(1,e.waiting/Math.max(1,e.capacity));t.save();const u=i.x+o*.5,f=i.y+r*.5;if(t.strokeStyle=a?"rgba(220, 38, 38, 0.75)":"rgba(30, 41, 59, 0.45)",t.lineWidth=1.3,t.beginPath(),t.moveTo(u,f),t.lineTo(n.x,n.y),t.stroke(),t.fillStyle="rgba(15, 23, 42, 0.25)",He(t,i.x+1.5,i.y+2.5,o,r,8),t.fill(),t.fillStyle=a?"#fff1f2":"#f8fafc",He(t,i.x,i.y,o,r,8),t.fill(),t.strokeStyle=l?"#eab308":a?"#ef4444":"rgba(100, 116, 139, 0.55)",t.lineWidth=a||l?1.8:1.1,t.stroke(),a){const g=.75+.25*Math.sin(c*.01);t.fillStyle=`rgba(220, 38, 38, ${g.toFixed(2)})`,t.font='800 10.5px "Inter","Segoe UI",sans-serif',t.textAlign="left",t.textBaseline="top",t.fillText(`${e.name}: ${d}/${e.capacity}`,i.x+8,i.y+5),t.fillStyle="#dc2626",t.font='900 10.5px "Inter","Segoe UI",sans-serif',t.fillText("⚠ [PŘEPLNĚNO!]",i.x+8,i.y+18),this.drawSegmentedBar(t,i.x+8,i.y+33,o-16,5,1)}else{t.fillStyle="#0f172a",t.font='700 10.5px "Inter","Segoe UI",sans-serif',t.textAlign="left",t.textBaseline="top",t.fillText(e.name,i.x+8,i.y+4);const g=i.x+10,v=i.y+20;t.fillStyle="#334155";for(let p=0;p<3;p++){const y=g+p*5;t.beginPath(),t.arc(y,v,1.7,0,Math.PI*2),t.fill(),t.fillRect(y-1.5,v+2,3,4.5)}const m=Math.max(66,o-82);this.drawSegmentedBar(t,i.x+28,i.y+20,m,7,h),t.fillStyle="#475569",t.font='700 9.5px "Inter","Segoe UI",sans-serif',t.textAlign="right",t.fillText(`${d}/${e.capacity}`,i.x+o-7,i.y+18.5)}if(l&&this.activeTool==="build_stop"&&!e.upgraded){const g=`+ Přístřešek (${Math.round(On/1e3)} tis.)`;t.fillStyle="#1e3a8a",He(t,i.x+4,i.y-18,o-8,16,4),t.fill(),t.fillStyle="#e0f2fe",t.font='700 9.5px "Inter","Segoe UI",sans-serif',t.textAlign="center",t.textBaseline="middle",t.fillText(g,i.x+o*.5,i.y-10)}t.restore()}drawSegmentedBar(t,e,n,i,o,r){const c=(i-10.5)/8,d=Math.ceil(r*8);for(let h=0;h<8;h++){let u="#cbd5e1";h<d&&(h<3?u="#22c55e":h<5?u="#eab308":h<7?u="#f97316":u="#ef4444"),t.fillStyle=u,t.fillRect(e+h*(c+1.5),n,c,o)}}renderMinimap(t,e,n){const i=t.getContext("2d");if(!i)return;const o=t.clientWidth||176,r=t.clientHeight||126,a=Math.min(window.devicePixelRatio||1,2),l=Math.floor(o*a),c=Math.floor(r*a);(t.width!==l||t.height!==c)&&(t.width=l,t.height=c),i.setTransform(a,0,0,a,0,0),i.fillStyle="#0c1c2b",i.fillRect(0,0,o,r);const d=o*.5,h=r*.5;i.strokeStyle="rgba(45, 212, 191, 0.16)",i.lineWidth=1;for(const x of[20,40,62,86])i.beginPath(),i.arc(d,h,x,0,Math.PI*2),i.stroke();i.beginPath(),i.moveTo(0,h),i.lineTo(o,h),i.moveTo(d,0),i.lineTo(d,r),i.stroke();const u=(x,E)=>({x:(x-bo)/(Cd-bo)*o,y:(E-yo)/(Rd-yo)*r});i.strokeStyle="rgba(56, 189, 248, 0.38)",i.lineWidth=4,i.beginPath(),Ni.forEach(([x,E],M)=>{const T=u(x,E);M===0?i.moveTo(T.x,T.y):i.lineTo(T.x,T.y)}),i.stroke();const f=new Map(e.stops.map(x=>[x.id,x]));for(const x of e.tracks){const E=f.get(x.fromStopId),M=f.get(x.toStopId);if(!E||!M)continue;const T=u(E.x,E.y),C=u(M.x,M.y);i.strokeStyle=x.built?"#22d3ee":"rgba(148, 163, 184, 0.25)",i.lineWidth=x.built?2.1:1,i.beginPath(),i.moveTo(T.x,T.y),i.lineTo(C.x,C.y),i.stroke()}const g=.5+.5*Math.sin(n*.01);for(const x of e.stops){const E=u(x.x,x.y),M=x.built&&x.waiting>x.capacity;i.fillStyle=M?"#ef4444":x.built?"#5eead4":"rgba(148, 163, 184, 0.5)",i.beginPath(),i.arc(E.x,E.y,M?3.2+g:x.built?2.6:1.7,0,Math.PI*2),i.fill()}for(const x of e.vehicles){const E=u(x.x,x.y);i.fillStyle="#fde047",i.beginPath(),i.arc(E.x,E.y,2.5,0,Math.PI*2),i.fill()}const v=ti(0,0,this.cam),m=ti(this.cam.width,0,this.cam),p=ti(this.cam.width,this.cam.height,this.cam),y=ti(0,this.cam.height,this.cam),b=[v,m,p,y].map(x=>u(x.wx,x.wy));i.strokeStyle="rgba(248, 250, 252, 0.52)",i.lineWidth=1,i.beginPath(),i.moveTo(b[0].x,b[0].y);for(let x=1;x<b.length;x++)i.lineTo(b[x].x,b[x].y);i.closePath(),i.stroke()}minimapPointToWorld(t,e,n,i){const o=Math.max(0,Math.min(1,t/Math.max(1,n))),r=Math.max(0,Math.min(1,e/Math.max(1,i)));return{wx:bo+o*(Cd-bo),wy:yo+r*(Rd-yo)}}dispose(){this.canvas.removeEventListener("pointerdown",this.handlePointerDown),this.canvas.removeEventListener("pointermove",this.handlePointerMove),window.removeEventListener("pointerup",this.handlePointerUp),window.removeEventListener("pointercancel",this.handlePointerUp),this.canvas.removeEventListener("wheel",this.handleWheel)}}const Cy={t3_solo:"./assets/shop/t3-solo.png",t3_pair:"./assets/shop/t3-souprava.png",vario_lf:"./assets/shop/variolf.png",stadler_nova:"./assets/shop/stadler-nova.png",depot_lv2:"./assets/shop/vozovna-lv2.png",modern_stop:"./assets/shop/zastavka-modern.png"};function ta(s,t){return`
    <div class="dpo-shop-visual">
      <img src="${Cy[s]}" alt="${t}" loading="eager" decoding="async" />
    </div>
  `}function $e(s){return`${Math.round(s).toLocaleString("cs-CZ").replace(/\u00a0/g," ")} Kč`}function Ry(){if(typeof document>"u"||document.getElementById("dpo-shop-aaa-styles"))return;const s=document.createElement("style");s.id="dpo-shop-aaa-styles",s.textContent=`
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
  `,document.head.appendChild(s)}class Py{constructor(t,e){w(this,"backdrop");w(this,"budgetEl");w(this,"depotMetaEl");w(this,"bodyEl");w(this,"fleetFooterEl");w(this,"tabButtons",new Map);w(this,"callbacks");w(this,"visible",!1);w(this,"activeTab","trams");w(this,"targetLineForPurchase","line_1");w(this,"editingLineId","line_1");w(this,"latestSnapshot",null);w(this,"lastBodySignature","");this.callbacks=e,Ry(),this.backdrop=document.createElement("div"),this.backdrop.dataset.role="dispecer-shop-modal",this.backdrop.style.cssText=["position:fixed","inset:0","z-index:260","display:none","align-items:center","justify-content:center","padding:16px","box-sizing:border-box","background:rgba(4,10,18,0.72)","backdrop-filter:blur(12px)",'font-family:"Inter","Segoe UI",system-ui,sans-serif',"color:#f8fafc"].join(";"),this.backdrop.innerHTML=`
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
    `,t.appendChild(this.backdrop),this.budgetEl=this.backdrop.querySelector('[data-role="shop-budget"]'),this.depotMetaEl=this.backdrop.querySelector('[data-role="shop-depot-meta"]'),this.bodyEl=this.backdrop.querySelector('[data-role="shop-body"]'),this.fleetFooterEl=this.backdrop.querySelector('[data-role="shop-fleet-footer"]');const n=["trams","depot","stops","lines"];for(const i of n){const o=this.backdrop.querySelector(`[data-shop-tab="${i}"]`);this.tabButtons.set(i,o),o.addEventListener("click",()=>{this.activeTab=i,this.render()})}this.backdrop.querySelector('[data-role="shop-close"]').addEventListener("click",()=>{this.callbacks.onClose()})}isVisible(){return this.visible}open(t,e){this.activeTab=t,this.latestSnapshot=e,this.visible=!0,this.backdrop.style.display="flex",this.render()}close(){this.visible=!1,this.backdrop.style.display="none"}computeBodySignature(t){const e=[t.budgetCzk>=4e5?1:0,t.budgetCzk>=5e5?1:0,t.budgetCzk>=6e5?1:0,t.budgetCzk>=15e5?1:0,t.budgetCzk>=28e5?1:0,t.budgetCzk>=32e5?1:0,t.budgetCzk>=4e6?1:0,t.budgetCzk>=5e6?1:0].join(""),n=t.tracks.filter(r=>r.built).length,i=t.stops.filter(r=>r.built).length,o=t.stops.filter(r=>r.upgraded).length;return`${this.activeTab}|${t.depot.level}|${t.vehicles.length}|${n}|${i}|${o}|${t.lines.length}|${e}`}updateSnapshot(t){if(this.latestSnapshot=t,this.visible&&(this.renderHeaderAndFooter(t),this.activeTab!=="lines")){const e=this.computeBodySignature(t);e!==this.lastBodySignature&&(this.lastBodySignature=e,this.renderBody(t))}}render(){if(this.latestSnapshot){for(const[t,e]of this.tabButtons.entries()){const n=t===this.activeTab;e.classList.toggle("is-active",n)}this.renderHeaderAndFooter(this.latestSnapshot),this.lastBodySignature=this.computeBodySignature(this.latestSnapshot),this.renderBody(this.latestSnapshot)}}renderHeaderAndFooter(t){this.budgetEl.textContent=`ROZPOČET: ${$e(t.budgetCzk)}`,this.budgetEl.style.color=t.budgetCzk>=1e6?"#4ade80":"#facc15",this.depotMetaEl.textContent=`${t.depot.name.toUpperCase()} (Úroveň ${t.depot.level} • Kapacita: ${t.vehicles.length}/${t.depot.capacity} vozů)`;const e=new Map;for(const i of t.vehicles)e.set(i.modelId,(e.get(i.modelId)??0)+1);const n=[];for(const i of rd){const o=e.get(i)??0;o>0&&n.push(`${o}× ${Mn[i].shortName}`)}this.fleetFooterEl.textContent=`${n.join(", ")||"Žádné vozy"} • Celkem ${t.vehicles.length}/${t.depot.capacity} vozů`}renderBody(t){this.activeTab==="trams"?this.renderTramsTab(t):this.activeTab==="depot"?this.renderDepotTab(t):this.activeTab==="stops"?this.renderStopsTab(t):this.renderLinesTab(t)}renderTramsTab(t){var l,c;const e=t.lines.map(d=>`<option value="${d.id}" ${d.id===this.targetLineForPurchase?"selected":""}>Linka ${d.numberLabel} (${d.stopIds.length} zast.)</option>`).join(""),n=rd.map(d=>{const h=Mn[d],u=t.depot.level<h.requiredDepotLevel,f=t.vehicles.length>=t.depot.capacity,g=t.budgetCzk>=h.priceCzk,v=u||f||!g,m=u?`KOUPIT (Vyžaduje Vozovnu úr. ${h.requiredDepotLevel})`:f?"Vozovna plná":"KOUPIT";return`
        <div class="dpo-shop-card ${u?"is-locked":""}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="font-size:0.98rem;font-weight:800;color:#f8fafc;">${h.name}</div>
            ${u?'<span style="font-size:0.66rem;padding:2px 8px;border-radius:999px;background:rgba(245,158,11,0.2);border:1px solid rgba(245,158,11,0.45);color:#fde68a;font-weight:700;white-space:nowrap;">Zamčeno</span>':""}
          </div>
          ${ta(d,h.name)}
          <div style="font-size:0.74rem;color:#cbd5e1;line-height:1.35;">
            Kapacita: <b>${h.capacity}</b> cestujících • Spolehlivost: <b>${h.reliabilityPct}%</b> • Provoz: <b>${$e(h.dailyCostCzk)}/den</b>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid rgba(140,175,205,0.16);">
            <div style="font-size:1rem;font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">${$e(h.priceCzk)}</div>
            <button type="button" class="dpo-btn-buy" data-buy-tram="${d}" ${v?"disabled":""}>${m}</button>
          </div>
        </div>
      `}).join(""),i=t.depot.level>=2,o=t.budgetCzk>=ri,r=t.stops.find(d=>d.built&&!d.upgraded);this.bodyEl.innerHTML=`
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
          ${ta("depot_lv2","Vozovna Křivá Úroveň 2")}
          <div style="font-size:0.74rem;color:#cbd5e1;line-height:1.35;">+5 slotů pro vozy • Odemyká Stadler • Rychlejší údržba</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid rgba(140,175,205,0.16);">
            <div style="font-size:1rem;font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">${$e(ri)}</div>
            <button type="button" class="dpo-btn-upgrade" data-role="shop-upgrade-depot" ${i||!o?"disabled":""}>${i?"VYLEPŠENO (Úr. 2)":"VYLEPŠIT"}</button>
          </div>
        </div>
        <div class="dpo-shop-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="font-size:0.98rem;font-weight:800;color:#f8fafc;">Moderní zastávka s přístřeškem</div>
          </div>
          ${ta("modern_stop","Moderní zastávka s přístřeškem")}
          <div style="font-size:0.74rem;color:#cbd5e1;line-height:1.35;">Kapacita: +35 cestujících • Nástup +20% (${r?`cíl: ${r.name}`:"všechny modernizovány"})</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid rgba(140,175,205,0.16);">
            <div style="font-size:1rem;font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">${$e(On)}</div>
            <button type="button" class="dpo-btn-buy" data-role="shop-quick-stop-upgrade" ${!r||t.budgetCzk<On?"disabled":""}>${r?"KOUPIT":"HOTOVO"}</button>
          </div>
        </div>
      </div>
    `;const a=this.bodyEl.querySelector('[data-role="shop-target-line"]');a==null||a.addEventListener("change",()=>{this.targetLineForPurchase=a.value}),this.bodyEl.querySelectorAll("[data-buy-tram]").forEach(d=>{d.addEventListener("click",()=>{const h=d.dataset.buyTram,u=this.callbacks.onBuyTram(h,this.targetLineForPurchase);this.callbacks.onNotify(u),this.render()})}),(l=this.bodyEl.querySelector('[data-role="shop-upgrade-depot"]'))==null||l.addEventListener("click",()=>{const d=this.callbacks.onUpgradeDepot();this.callbacks.onNotify(d),this.render()}),(c=this.bodyEl.querySelector('[data-role="shop-quick-stop-upgrade"]'))==null||c.addEventListener("click",()=>{if(!r)return;const d=this.callbacks.onUpgradeStop(r.id);this.callbacks.onNotify(d),this.render()})}renderDepotTab(t){var i;const e=t.depot.level>=2,n=t.tracks.map(o=>{const r=o.built?'<span style="color:#4ade80;font-weight:700;">Postaveno</span>':`<button type="button" data-build-track="${o.id}" style="padding:5px 11px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-size:0.75rem;font-weight:700;cursor:pointer;">Postavit (${$e(o.buildCostCzk)})</button>`;return`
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
          ${e?"Vozovna Úroveň 2 aktivní":`Vylepšit (${$e(ri)})`}
        </button>
      </div>
      <div style="font-size:0.85rem;font-weight:800;color:#e2e8f0;margin-bottom:8px;">Stavitelné tramvajové koridory Ostrava</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:9px;">
        ${n}
      </div>
    `,(i=this.bodyEl.querySelector('[data-role="depot-upgrade-btn"]'))==null||i.addEventListener("click",()=>{this.callbacks.onNotify(this.callbacks.onUpgradeDepot()),this.render()}),this.bodyEl.querySelectorAll("[data-build-track]").forEach(o=>{o.addEventListener("click",()=>{const r=this.callbacks.onBuildTrack(o.dataset.buildTrack);this.callbacks.onNotify(r),this.render()})})}renderStopsTab(t){const e=t.stops.map(n=>{let i="";return n.built?n.upgraded?i='<span style="font-size:0.76rem;color:#38bdf8;font-weight:700;">★ Modernizováno</span>':i=`<button type="button" data-upgrade-stop="${n.id}" style="padding:6px 12px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-size:0.76rem;font-weight:700;cursor:pointer;">Přístřešek (${$e(On)})</button>`:i=`<button type="button" data-build-stop="${n.id}" style="padding:6px 12px;border-radius:7px;border:none;background:#0284c7;color:#fff;font-size:0.76rem;font-weight:700;cursor:pointer;">Postavit (${$e(Di)})</button>`,`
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
    `,this.bodyEl.querySelectorAll("[data-build-stop]").forEach(n=>{n.addEventListener("click",()=>{this.callbacks.onNotify(this.callbacks.onBuildStop(n.dataset.buildStop)),this.render()})}),this.bodyEl.querySelectorAll("[data-upgrade-stop]").forEach(n=>{n.addEventListener("click",()=>{this.callbacks.onNotify(this.callbacks.onUpgradeStop(n.dataset.upgradeStop)),this.render()})})}renderLinesTab(t){var a,l;const e=t.lines.find(c=>c.id===this.editingLineId)??t.lines[0];e&&(this.editingLineId=e.id);const n=t.lines.map(c=>{const d=t.vehicles.filter(u=>u.lineId===c.id).length,h=c.stopIds.map(u=>{var f;return((f=t.stops.find(g=>g.id===u))==null?void 0:f.name)??u}).join(" ↔ ");return`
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
            `}).join(""):"",r=t.vehicles.map(c=>{const d=Mn[c.modelId],h=['<option value="">Vozovna (odstaveno)</option>',...t.lines.map(u=>`<option value="${u.id}" ${c.lineId===u.id?"selected":""}>Linka ${u.numberLabel}</option>`)].join("");return`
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
    `,this.bodyEl.querySelectorAll("[data-edit-line]").forEach(c=>{c.addEventListener("click",()=>{this.editingLineId=c.dataset.editLine,this.render()})}),this.bodyEl.querySelectorAll("[data-reinforce-line]").forEach(c=>{c.addEventListener("click",()=>{const d=this.callbacks.onDispatchReinforcement(c.dataset.reinforceLine);this.callbacks.onNotify(d),this.render()})}),(a=this.bodyEl.querySelector('[data-role="save-line-stops"]'))==null||a.addEventListener("click",()=>{if(!e)return;const c=Array.from(this.bodyEl.querySelectorAll("[data-line-stop]:checked")).map(h=>h.dataset.lineStop),d=this.callbacks.onUpdateLineStops(e.id,c);this.callbacks.onNotify(d),this.render()}),(l=this.bodyEl.querySelector('[data-role="create-line-btn"]'))==null||l.addEventListener("click",()=>{const c=this.bodyEl.querySelector('[data-role="new-line-num"]'),d=(c==null?void 0:c.value.trim())||String(t.lines.length+1),h=["#38bdf8","#f59e0b","#a855f7","#ec4899","#2dd4bf"],u=h[t.lines.length%h.length],f=i.slice(0,2).map(v=>v.id),g=this.callbacks.onCreateLine(d,`Linka ${d} • DPO Ostrava`,u,f);this.callbacks.onNotify(g),this.render()}),this.bodyEl.querySelectorAll("[data-assign-veh]").forEach(c=>{c.addEventListener("change",()=>{const d=c.dataset.assignVeh,h=c.value||null,u=this.callbacks.onAssignVehicle(d,h);this.callbacks.onNotify(u),this.render()})})}dispose(){this.backdrop.remove()}}class Iy{constructor(t,e){w(this,"root");w(this,"canvas");w(this,"minimapCanvas");w(this,"renderer");w(this,"engine",new mb);w(this,"shopModal");w(this,"callbacks");w(this,"minimapDragging",!1);w(this,"budgetEl");w(this,"reputationEl");w(this,"timeEl");w(this,"rushEl");w(this,"eventBannerEl");w(this,"toastEl");w(this,"statsModalEl");w(this,"gameOverEl");w(this,"vehicleCardEl");w(this,"resetConfirmEl");w(this,"toolButtons",new Map);w(this,"speedButtons",new Map);w(this,"activeTool","inspect");w(this,"toastUntilMs",0);w(this,"visible",!1);w(this,"statsOpen",!1);w(this,"resetConfirmOpen",!1);w(this,"selectedVehicleId",null);w(this,"onWindowPointerUp",()=>{this.minimapDragging=!1});this.callbacks=e,this.root=document.createElement("div"),this.root.dataset.role="dispecer-screen",this.root.style.cssText=["position:fixed","inset:0","z-index:210","display:none","background:#85b066",'font-family:"Inter","Segoe UI",system-ui,sans-serif',"color:#f8fafc","user-select:none"].join(";"),this.root.innerHTML=`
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
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
          <button type="button" data-role="disp-to-3d" style="padding:7px 12px;border-radius:9px;border:1px solid rgba(45,212,191,0.55);background:rgba(17,33,54,0.9);color:#5eead4;font-size:0.78rem;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(15,23,42,0.28);">3D Simulátor</button>
          <button type="button" data-role="disp-reset-progress" style="padding:7px 12px;border-radius:9px;border:1px solid rgba(248,113,113,0.48);background:rgba(69,10,10,0.75);color:#fecaca;font-size:0.78rem;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(15,23,42,0.28);">Nová hra</button>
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

      <!-- Floating Vehicle Inspection & 3D Takeover Card -->
      <div data-role="disp-vehicle-card" style="position:fixed;display:none;width:270px;padding:12px 14px;border-radius:13px;background:rgba(15,23,42,0.94);border:1px solid rgba(56,189,248,0.6);backdrop-filter:blur(12px);box-shadow:0 16px 38px rgba(2,6,23,0.62);z-index:240;pointer-events:auto;"></div>

      <!-- Stats popover -->
      <div data-role="disp-stats-modal" style="position:fixed;inset:0;z-index:255;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);backdrop-filter:blur(8px);padding:16px;"></div>

      <!-- Reset progress confirmation modal -->
      <div data-role="disp-reset-confirm" style="position:fixed;inset:0;z-index:265;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.78);backdrop-filter:blur(8px);padding:16px;">
        <div style="width:min(420px,92vw);padding:20px;border-radius:14px;background:#0f172a;border:1px solid rgba(248,113,113,0.55);box-shadow:0 20px 50px rgba(0,0,0,0.7);">
          <h3 style="margin:0 0 8px;font-size:1rem;font-weight:800;color:#f8fafc;">Nová hra / Reset postupu</h3>
          <p style="margin:0 0 16px;font-size:0.82rem;line-height:1.45;color:#cbd5e1;">Opravdu chcete smazat uložený postup a začít novou hru?</p>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" data-role="disp-reset-cancel" style="padding:8px 14px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.85);color:#e2e8f0;font-weight:700;cursor:pointer;">Zrušit</button>
            <button type="button" data-role="disp-reset-confirm-btn" style="padding:8px 14px;border-radius:8px;border:none;background:#dc2626;color:#ffffff;font-weight:800;cursor:pointer;">Ano, resetovat</button>
          </div>
        </div>
      </div>

      <!-- Game Over modal -->
      <div data-role="disp-gameover" style="position:fixed;inset:0;z-index:270;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.86);backdrop-filter:blur(10px);padding:16px;"></div>
    `,t.appendChild(this.root),this.canvas=this.root.querySelector('[data-role="dispecer-canvas"]'),this.minimapCanvas=this.root.querySelector('[data-role="disp-minimap"]'),this.budgetEl=this.root.querySelector('[data-role="disp-budget"]'),this.reputationEl=this.root.querySelector('[data-role="disp-reputation"]'),this.timeEl=this.root.querySelector('[data-role="disp-time"]'),this.rushEl=this.root.querySelector('[data-role="disp-rush"]'),this.eventBannerEl=this.root.querySelector('[data-role="disp-event-banner"]'),this.toastEl=this.root.querySelector('[data-role="disp-toast"]'),this.statsModalEl=this.root.querySelector('[data-role="disp-stats-modal"]'),this.gameOverEl=this.root.querySelector('[data-role="disp-gameover"]'),this.vehicleCardEl=this.root.querySelector('[data-role="disp-vehicle-card"]'),this.resetConfirmEl=this.root.querySelector('[data-role="disp-reset-confirm"]'),this.renderer=new Ay(this.canvas,i=>this.handleMapHit(i));const n=i=>(i.ok&&this.callbacks.onProgressChanged(),i);this.shopModal=new Py(this.root,{onBuyTram:(i,o)=>n(this.engine.buyTram(i,o)),onUpgradeDepot:()=>n(this.engine.upgradeDepot()),onBuildTrack:i=>n(this.engine.buildTrack(i)),onBuildStop:i=>n(this.engine.buildStop(i)),onUpgradeStop:i=>n(this.engine.upgradeStop(i)),onCreateLine:(i,o,r,a)=>n(this.engine.createLine(i,o,r,a)),onUpdateLineStops:(i,o)=>n(this.engine.updateLineStops(i,o)),onAssignVehicle:(i,o)=>n(this.engine.assignVehicleToLine(i,o)),onDispatchReinforcement:i=>n(this.engine.dispatchReinforcement(i)),onNotify:i=>this.showToast(i),onClose:()=>this.shopModal.close()}),this.wireControls()}wireControls(){const t=this.root.querySelector('[data-tool-btn="build_track"]'),e=this.root.querySelector('[data-tool-btn="build_stop"]');this.toolButtons.set("build_track",t),this.toolButtons.set("build_stop",e),t.addEventListener("click",()=>{this.setTool(this.activeTool==="build_track"?"inspect":"build_track")}),e.addEventListener("click",()=>{this.setTool(this.activeTool==="build_stop"?"inspect":"build_stop")}),this.root.querySelector('[data-action-btn="depot"]').addEventListener("click",()=>this.openShop("depot")),this.root.querySelector('[data-action-btn="shop"]').addEventListener("click",()=>this.openShop("trams")),this.root.querySelector('[data-action-btn="lines"]').addEventListener("click",()=>this.openShop("lines")),this.root.querySelector('[data-action-btn="stats"]').addEventListener("click",()=>this.toggleStats(!0));const n=o=>{const r=this.minimapCanvas.getBoundingClientRect(),a=this.renderer.minimapPointToWorld(o.clientX-r.left,o.clientY-r.top,r.width,r.height);this.renderer.centerOnWorld(a.wx,a.wy)};this.minimapCanvas.addEventListener("pointerdown",o=>{this.minimapDragging=!0,n(o)}),this.minimapCanvas.addEventListener("pointermove",o=>{this.minimapDragging&&n(o)}),window.addEventListener("pointerup",this.onWindowPointerUp),this.root.querySelector('[data-role="disp-menu"]').addEventListener("click",()=>this.callbacks.onOpenMenu()),this.root.querySelector('[data-role="disp-to-3d"]').addEventListener("click",()=>this.callbacks.onSwitchTo3D()),this.root.querySelector('[data-role="disp-reset-progress"]').addEventListener("click",()=>this.toggleResetConfirm(!0)),this.root.querySelector('[data-role="disp-reset-cancel"]').addEventListener("click",()=>this.toggleResetConfirm(!1)),this.root.querySelector('[data-role="disp-reset-confirm-btn"]').addEventListener("click",()=>{this.toggleResetConfirm(!1),this.callbacks.onResetProgress()}),this.root.querySelector('[data-zoom-btn="in"]').addEventListener("click",()=>this.renderer.zoomBy(1.2)),this.root.querySelector('[data-zoom-btn="out"]').addEventListener("click",()=>this.renderer.zoomBy(.84));const i=[0,1,2,5];for(const o of i){const r=this.root.querySelector(`[data-speed-btn="${o}"]`);this.speedButtons.set(o,r),r.addEventListener("click",()=>{this.engine.setSpeed(o),this.refreshButtonStyles()})}this.styleActionButtons(),this.setTool("inspect"),this.refreshButtonStyles()}styleActionButtons(){const t=["display:flex","flex-direction:column","align-items:center","justify-content:center","gap:2px","min-width:86px","padding:7px 9px","border-radius:9px","font-size:0.68rem","font-weight:800","letter-spacing:0.02em","cursor:pointer","border:1px solid rgba(148,163,184,0.32)","background:rgba(30,48,74,0.88)","color:#e2e8f0"].join(";");this.root.querySelectorAll("[data-action-btn]").forEach(e=>{e.style.cssText=t})}setTool(t){this.activeTool=t,this.renderer.setTool(t),t!=="inspect"&&this.closeVehicleCard(),this.refreshButtonStyles()}refreshButtonStyles(){const t=this.engine.getSnapshot();for(const[e,n]of this.toolButtons.entries()){const i=e===this.activeTool;n.style.cssText=["display:flex","flex-direction:column","align-items:center","justify-content:center","gap:2px","min-width:86px","padding:7px 9px","border-radius:9px","font-size:0.68rem","font-weight:800","letter-spacing:0.02em","cursor:pointer",i?"border:1px solid rgba(250,204,21,0.9);background:rgba(202,138,4,0.52);color:#fef08a":"border:1px solid rgba(148,163,184,0.32);background:rgba(30,48,74,0.88);color:#e2e8f0"].join(";")}for(const[e,n]of this.speedButtons.entries()){const i=t.speed===e;n.style.cssText=["padding:5px 9px","border-radius:7px","font-size:0.75rem","font-weight:800","cursor:pointer",i?"border:1px solid rgba(56,189,248,0.9);background:rgba(14,116,144,0.75);color:#ffffff":"border:1px solid rgba(148,163,184,0.25);background:rgba(30,48,74,0.75);color:#cbd5e1"].join(";")}}handleMapHit(t){if(!t){this.closeVehicleCard();return}const e=this.engine.getSnapshot();if(t.kind==="vehicle"){const n=e.vehicles.find(i=>i.id===t.id);n&&this.openVehicleCard(n,e,t.screenX,t.screenY);return}if(this.closeVehicleCard(),t.kind==="track"){const n=e.tracks.find(i=>i.id===t.id);if(n&&!n.built){const i=this.engine.buildTrack(n.id);i.ok&&this.callbacks.onProgressChanged(),this.showToast(i)}return}if(t.kind==="stop"){const n=e.stops.find(i=>i.id===t.id);if(!n)return;if(n.built)if(this.activeTool==="build_stop"&&!n.upgraded){const i=this.engine.upgradeStop(n.id);i.ok&&this.callbacks.onProgressChanged(),this.showToast(i)}else this.openShop("stops");else{const i=this.engine.buildStop(n.id);i.ok&&this.callbacks.onProgressChanged(),this.showToast(i)}}}openVehicleCard(t,e,n,i){var g,v;this.selectedVehicleId=t.id,this.renderer.setSelectedVehicleId(t.id);const o=Wo(t.modelId),r=Mn[t.modelId],a=e.lines.find(m=>m.id===t.lineId)??null,l=(r==null?void 0:r.capacity)??o.capacity,c=Math.max(0,Math.min(100,Math.round(t.passengersOnBoard/Math.max(1,l)*100)));this.vehicleCardEl.innerHTML=`
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px;">
        <div style="min-width:0;">
          <div style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;font-weight:800;">${o.displayName}</div>
          <div style="font-size:0.92rem;font-weight:800;color:#f8fafc;">${t.name}</div>
        </div>
        <button type="button" data-role="vc-close" aria-label="Zavřít kartu vozu" style="padding:2px 8px;border-radius:6px;border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.85);color:#cbd5e1;font-size:0.78rem;font-weight:700;cursor:pointer;">✕</button>
      </div>
      <div style="display:flex;align-items:center;gap:7px;padding:6px 9px;border-radius:8px;background:rgba(2,6,23,0.58);border:1px solid rgba(148,163,184,0.22);margin-bottom:9px;font-size:0.77rem;">
        <span style="display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 6px;border-radius:5px;background:${(a==null?void 0:a.color)??"#475569"};color:#ffffff;font-weight:800;">${(a==null?void 0:a.numberLabel)??"—"}</span>
        <span style="color:#e2e8f0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${(a==null?void 0:a.name)??"Ve vozovně"}</span>
      </div>
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:#cbd5e1;margin-bottom:4px;">
          <span>Obsazenost cestujícími</span>
          <b data-role="vc-occupancy-text" style="color:#f8fafc;font-variant-numeric:tabular-nums;">${t.passengersOnBoard} / ${l} (${c} %)</b>
        </div>
        <div style="height:6px;border-radius:999px;background:rgba(30,41,59,0.9);overflow:hidden;">
          <div data-role="vc-occupancy-bar" style="height:100%;width:${c}%;background:linear-gradient(90deg,#38bdf8,#2dd4bf);transition:width 0.15s ease;"></div>
        </div>
      </div>
      <button type="button" data-role="disp-takeover-3d" style="width:100%;padding:9px 12px;border-radius:9px;border:none;background:linear-gradient(135deg,#0284c7,#0ea5e9);color:#ffffff;font-size:0.82rem;font-weight:800;cursor:pointer;box-shadow:0 6px 18px rgba(2,132,199,0.38);">
        Převzít řízení (3D)
      </button>
    `;const d=window.innerWidth||1280,h=window.innerHeight||720,u=Math.max(16,Math.min(d-286,Math.round(n+18))),f=Math.max(76,Math.min(h-245,Math.round(i-90)));this.vehicleCardEl.style.left=`${u}px`,this.vehicleCardEl.style.top=`${f}px`,this.vehicleCardEl.style.display="block",(g=this.vehicleCardEl.querySelector('[data-role="vc-close"]'))==null||g.addEventListener("click",()=>this.closeVehicleCard()),(v=this.vehicleCardEl.querySelector('[data-role="disp-takeover-3d"]'))==null||v.addEventListener("click",()=>{const m=this.engine.getSnapshot(),p=m.vehicles.find(b=>b.id===t.id)??t,y=m.lines.find(b=>b.id===p.lineId)??a;this.closeVehicleCard(),this.callbacks.onTakeoverVehicle({vehicleId:p.id,vehicleName:p.name,modelId:p.modelId,lineId:p.lineId,lineNumber:(y==null?void 0:y.numberLabel)??"1",lineName:(y==null?void 0:y.name)??"Linka 1",lineStopIds:(y==null?void 0:y.stopIds)??["hlavni_nadrazi","stodolni","namesti_republiky","karolina"],direction:p.direction,passengersOnBoard:p.passengersOnBoard})})}updateOpenVehicleCard(t){var a;if(!this.selectedVehicleId||this.vehicleCardEl.style.display==="none")return;const e=t.vehicles.find(l=>l.id===this.selectedVehicleId);if(!e){this.closeVehicleCard();return}const n=((a=Mn[e.modelId])==null?void 0:a.capacity)??110,i=Math.max(0,Math.min(100,Math.round(e.passengersOnBoard/Math.max(1,n)*100))),o=this.vehicleCardEl.querySelector('[data-role="vc-occupancy-text"]'),r=this.vehicleCardEl.querySelector('[data-role="vc-occupancy-bar"]');o&&(o.textContent=`${e.passengersOnBoard} / ${n} (${i} %)`),r&&(r.style.width=`${i}%`)}closeVehicleCard(){this.selectedVehicleId=null,this.renderer.setSelectedVehicleId(null),this.vehicleCardEl.style.display="none"}toggleResetConfirm(t){this.resetConfirmOpen=t,this.resetConfirmEl.style.display=t?"flex":"none"}showToast(t,e=2800){this.toastEl.textContent=t.message,this.toastEl.style.borderColor=t.ok?"rgba(45,212,191,0.7)":"rgba(248,113,113,0.75)",this.toastEl.style.color=t.ok?"#f8fafc":"#fecaca",this.toastEl.style.display="block",this.toastUntilMs=performance.now()+e}openShop(t){this.shopModal.open(t,this.engine.getSnapshot())}isShopOpen(){return this.shopModal.isVisible()}closeModalsOnEscape(){return this.resetConfirmOpen?(this.toggleResetConfirm(!1),!0):this.shopModal.isVisible()?(this.shopModal.close(),!0):this.statsOpen?(this.toggleStats(!1),!0):this.selectedVehicleId?(this.closeVehicleCard(),!0):!1}toggleStats(t){var i;if(this.statsOpen=t,!t){this.statsModalEl.style.display="none";return}const e=this.engine.getSnapshot(),n=e.stats.todayRevenueCzk-e.stats.todayExpensesCzk;this.statsModalEl.innerHTML=`
      <div style="width:min(520px,94vw);padding:18px 20px;border-radius:14px;background:#0f172a;border:1px solid rgba(56,189,248,0.4);box-shadow:0 20px 50px rgba(0,0,0,0.65);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <h3 style="margin:0;font-size:1rem;font-weight:800;">Statistiky provozu DPO • Den ${e.day}</h3>
          <button type="button" data-role="stats-close" style="padding:5px 10px;border-radius:7px;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.85);color:#f8fafc;cursor:pointer;">Zavřít</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;font-size:0.82rem;">
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Dnešní jízdné:<br/><b style="color:#4ade80;">${$e(e.stats.todayRevenueCzk)}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Dnešní výdaje:<br/><b style="color:#f87171;">${$e(e.stats.todayExpensesCzk)}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Dnešní bilance:<br/><b style="color:${n>=0?"#4ade80":"#f87171"};">${$e(n)}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Přepravení cestující:<br/><b style="color:#38bdf8;">${e.stats.totalPassengersCarried}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Postavené zastávky:<br/><b>${e.stops.filter(o=>o.built).length} / ${e.stops.length}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Vozový park:<br/><b>${e.vehicles.length} / ${e.depot.capacity} vozů</b></div>
        </div>
      </div>
    `,this.statsModalEl.style.display="flex",(i=this.statsModalEl.querySelector('[data-role="stats-close"]'))==null||i.addEventListener("click",()=>this.toggleStats(!1))}setVisible(t){this.visible=t,this.root.style.display=t?"block":"none",t&&(this.resize(),this.refreshButtonStyles())}isVisible(){return this.visible}resize(){if(!this.visible)return;const t=this.root.getBoundingClientRect();this.renderer.resize(t.width||window.innerWidth,t.height||window.innerHeight)}stepAndRender(t,e,n){var o;if(!this.visible)return;const i=n?this.engine.getSnapshot():this.engine.step(t);if(e>this.toastUntilMs&&(this.toastEl.style.display="none"),this.budgetEl.textContent=$e(i.budgetCzk),this.budgetEl.style.color=i.budgetCzk>=1e6?"#4ade80":"#facc15",this.reputationEl.textContent=`${i.reputation.toFixed(1)} / 5.0 ★`,this.reputationEl.style.color=i.reputation>=3.5?"#4ade80":i.reputation>=2?"#facc15":"#f87171",this.timeEl.textContent=`Den ${i.day} • ${i.formattedTime}`,i.rushHour==="morning"?(this.rushEl.textContent="Ranní špička (06:00–08:30)",this.rushEl.style.background="rgba(234,88,12,0.35)",this.rushEl.style.color="#fed7aa"):i.rushHour==="afternoon"?(this.rushEl.textContent="Odpolední špička (15:30–18:00)",this.rushEl.style.background="rgba(234,88,12,0.35)",this.rushEl.style.color="#fed7aa"):(this.rushEl.textContent="Běžný provoz",this.rushEl.style.background="rgba(30,41,59,0.85)",this.rushEl.style.color="#94a3b8"),i.activeEvent){const r=((o=i.stops.find(l=>l.id===i.activeEvent.targetStopId))==null?void 0:o.name)??i.activeEvent.targetStopId,a=i.activeEvent.phase==="warning";this.eventBannerEl.style.display="block",this.eventBannerEl.style.background=a?"rgba(113,63,18,0.9)":"rgba(124,45,18,0.92)",this.eventBannerEl.innerHTML=`
        <div style="font-weight:800;color:${a?"#fde68a":"#fed7aa"};">${a?"BLÍŽÍCÍ SE AKCE":"AKTIVNÍ EVENT"} • ${i.activeEvent.title}</div>
        <div style="color:#f8fafc;margin-top:2px;">${r} (${i.activeEvent.bonusLabel}) • Zbývá ${Math.ceil(i.activeEvent.remainingMin)} min</div>
      `}else this.eventBannerEl.style.display="none";i.gameOver?this.renderGameOver(i):this.gameOverEl.style.display="none",this.shopModal.updateSnapshot(i),this.updateOpenVehicleCard(i),this.renderer.render(i,e),this.renderer.renderMinimap(this.minimapCanvas,i,e)}renderGameOver(t){var e;this.gameOverEl.style.display!=="flex"&&(this.gameOverEl.innerHTML=`
      <div style="width:min(460px,92vw);padding:22px;border-radius:14px;background:#0f172a;border:1px solid rgba(248,113,113,0.6);text-align:center;">
        <h2 style="margin:0 0 8px;color:#f87171;">KONEC SMĚNY DISPEČERA</h2>
        <p style="margin:0 0 14px;font-size:0.84rem;color:#cbd5e1;">${t.gameOverReason??"Reputace klesla pod limit."}</p>
        <div style="font-size:0.8rem;color:#94a3b8;margin-bottom:16px;">
          Přepraveno celkem: <b style="color:#f8fafc;">${t.stats.totalPassengersCarried} cestujících</b> • Den ${t.day}
        </div>
        <button type="button" data-role="disp-restart" style="padding:9px 18px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:800;cursor:pointer;">Začít novou hru</button>
      </div>
    `,this.gameOverEl.style.display="flex",(e=this.gameOverEl.querySelector('[data-role="disp-restart"]'))==null||e.addEventListener("click",()=>{this.callbacks.onResetProgress()}))}getSnapshot(){return this.engine.getSnapshot()}exportState(){return this.engine.exportState()}importState(t){const e=this.engine.importState(t);return e&&(this.closeVehicleCard(),this.refreshButtonStyles()),e}resetGame(){this.engine.reset(),this.closeVehicleCard(),this.toggleResetConfirm(!1),this.toggleStats(!1),this.shopModal.close(),this.gameOverEl.style.display="none",this.refreshButtonStyles()}creditTakeoverEarnings(t,e,n){const i=this.engine.creditTakeoverEarnings(t,e,n);return this.showToast(i,4500),this.callbacks.onProgressChanged(),i}dispose(){window.removeEventListener("pointerup",this.onWindowPointerUp),this.shopModal.dispose(),this.renderer.dispose(),this.root.remove()}}function _o(s,t,e){const n=(i,o,r)=>`<circle cx="${i}" cy="${o}" r="5.5" fill="${r?"#fef08a":"#1e293b"}" ${r?'stroke="#fde047" stroke-width="1"':""}/>`;return`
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
  `}function So(s,t){return`
    <div style="display:flex;flex-direction:column;align-items:center;gap:3px;">
      <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
        <circle cx="23" cy="23" r="19" fill="#f8fafc" stroke="#ef4444" stroke-width="4.5"/>
        <text x="23" y="24.5" text-anchor="middle" dominant-baseline="middle" font-family="system-ui,sans-serif" font-size="15" font-weight="900" fill="#0f172a">${s}</text>
      </svg>
      <span style="font-size:0.68rem;color:#cbd5e1;text-align:center;">${t}</span>
    </div>
  `}class Ly{constructor(t,e,n){w(this,"backdrop");w(this,"tabButtons",new Map);w(this,"tabPanels",new Map);w(this,"lineCardsEl");w(this,"stopsListEl");w(this,"dirForwardBtn");w(this,"dirReverseBtn");w(this,"modeNavBtn");w(this,"modeFreeBtn");w(this,"timeButtons",new Map);w(this,"startBtn");w(this,"startDispecerBtn");w(this,"dispecerSaveBadgeEl");w(this,"resetProgressBtn");w(this,"bestScoreBadgeEl");w(this,"resetConfirmModalEl");w(this,"resumeBtn");w(this,"keybindRowsEl");w(this,"keybindNoticeEl");w(this,"resetKeybindsBtn");w(this,"volumeSliderEl");w(this,"volumePctEl");w(this,"testBellBtn");w(this,"callbacks");w(this,"activeTab","modes");w(this,"selectedLineId","2");w(this,"selectedDirection","forward");w(this,"selectedDriveMode","navigation");w(this,"selectedTime");w(this,"keyBindings");w(this,"listeningAction",null);w(this,"visible",!0);w(this,"hasStartedOnce",!1);w(this,"savedProgress");w(this,"handleCaptureKeyDown",t=>{if(!this.visible||!this.listeningAction)return;t.preventDefault(),t.stopPropagation();const e=this.listeningAction;if(this.listeningAction=null,t.code==="Escape"){this.showKeybindNotice("Změna klávesy zrušena."),this.renderControlsTab();return}const n=Cx(this.keyBindings,e,t.code);this.keyBindings=n.bindings,Ph(this.keyBindings,this.getStorage());const i=Vn.find(o=>o.id===e);if(n.swappedWith){const o=Vn.find(r=>r.id===n.swappedWith);this.showKeybindNotice(`Klávesa ${rn(t.code)} přiřazena akci „${(i==null?void 0:i.label)??e}“ (prohozena s „${(o==null?void 0:o.label)??n.swappedWith}“).`)}else this.showKeybindNotice(`Klávesa ${rn(t.code)} uložena pro „${(i==null?void 0:i.label)??e}“.`);this.renderControlsTab(),this.callbacks.onKeyBindingsChange({...this.keyBindings})});this.callbacks=n,this.keyBindings={...e.keyBindings},this.selectedTime=e.timeOfDay??"day",this.savedProgress=e.savedProgress??{hasDispecerSave:!1,budgetCzk:0,day:1,best3DScore:0},this.backdrop=document.createElement("div"),this.backdrop.setAttribute("data-role","main-menu"),this.backdrop.style.cssText=["position:fixed","inset:0","z-index:260","display:flex","align-items:center","justify-content:center","padding:16px","background:rgba(2,6,23,0.78)","backdrop-filter:blur(10px)","font-family:system-ui,-apple-system,sans-serif","color:#f8fafc","box-sizing:border-box"].join(";"),this.backdrop.innerHTML=`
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
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span data-role="menu-best-score" style="display:none;padding:3px 8px;border-radius:999px;font-size:0.68rem;font-weight:700;background:rgba(250,204,21,0.18);border:1px solid rgba(250,204,21,0.45);color:#fde047;"></span>
                    <span style="padding:3px 9px;border-radius:999px;font-size:0.7rem;font-weight:700;background:rgba(34,197,94,0.2);border:1px solid rgba(74,222,128,0.5);color:#86efac;">Hratelné</span>
                  </div>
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
                  <span data-role="dispecer-save-badge" style="padding:3px 8px;border-radius:999px;font-size:0.68rem;font-weight:700;background:rgba(16,185,129,0.2);border:1px solid rgba(52,211,153,0.5);color:#6ee7b7;white-space:nowrap;">Nový režim</span>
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
                <div style="margin-top:auto;display:flex;flex-direction:column;gap:7px;">
                  <button type="button" data-role="menu-start-dispecer" style="padding:10px 14px;border-radius:9px;border:none;font-size:0.84rem;font-weight:800;background:linear-gradient(135deg,#0284c7,#2563eb);color:#ffffff;cursor:pointer;box-shadow:0 6px 18px rgba(2,132,199,0.35);">
                    Spustit Dispečer DPO
                  </button>
                  <button type="button" data-role="menu-reset-progress" style="padding:7px 12px;border-radius:8px;border:1px solid rgba(248,113,113,0.45);background:rgba(127,29,29,0.28);color:#fecaca;font-size:0.76rem;font-weight:700;cursor:pointer;">
                    Nová hra / Reset postupu
                  </button>
                </div>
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
                  ${_o({tl:!0,tc:!1,tr:!0,bc:!1},"Stůj (čekejte)","#ef4444")}
                  ${_o({tl:!1,tc:!0,tr:!1,bc:!0},"Jízda přímo","#22c55e")}
                  ${_o({tl:!0,tc:!1,tr:!1,bc:!0},"Jízda vlevo","#22c55e")}
                  ${_o({tl:!1,tc:!1,tr:!0,bc:!0},"Jízda vpravo","#22c55e")}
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
                  ${So("15","Výhybka")}
                </div>
                <p style="margin:0;font-size:0.74rem;line-height:1.45;color:#cbd5e1;">
                  Výhybku před tramvají přehazujete klávesou <b>G</b> (lze přebindovat). Jakmile na výhybku najede podvozek, automaticky se <b>uzamkne (🔒)</b>. Přes výhybku jezděte max. <b>15 km/h</b>.
                </p>
              </div>

              <!-- Card 3: Speed limits, stepped controller, stop cycle -->
              <div style="padding:12px 14px;border-radius:11px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.22);">
                <div style="font-size:0.84rem;font-weight:800;color:#86efac;margin-bottom:8px;">3. Limity, stupňový řadič a zastávky</div>
                <div style="display:flex;align-items:center;justify-content:space-around;gap:8px;padding:8px;border-radius:8px;background:rgba(15,23,42,0.8);border:1px solid rgba(148,163,184,0.18);margin-bottom:8px;">
                  ${So("50","Rovinka")}
                  ${So("30","Oblouk <70 m")}
                  ${So("15","Smyčka <30 m")}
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

      <div data-role="menu-reset-confirm" style="position:fixed;inset:0;z-index:280;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.8);backdrop-filter:blur(6px);padding:16px;">
        <div style="width:min(420px,92vw);padding:20px;border-radius:14px;background:#0f172a;border:1px solid rgba(248,113,113,0.55);box-shadow:0 20px 50px rgba(0,0,0,0.72);">
          <h3 style="margin:0 0 8px;font-size:1rem;font-weight:800;color:#f8fafc;">Nová hra / Reset postupu</h3>
          <p style="margin:0 0 16px;font-size:0.82rem;line-height:1.45;color:#cbd5e1;">Opravdu chcete smazat uložený postup a začít novou hru?</p>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" data-role="menu-reset-cancel" style="padding:8px 14px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.85);color:#e2e8f0;font-weight:700;cursor:pointer;">Zrušit</button>
            <button type="button" data-role="menu-reset-confirm-btn" style="padding:8px 14px;border-radius:8px;border:none;background:#dc2626;color:#ffffff;font-weight:800;cursor:pointer;">Ano, resetovat</button>
          </div>
        </div>
      </div>
    `,t.appendChild(this.backdrop);for(const i of["modes","controls","tutorial","settings"]){const o=this.backdrop.querySelector(`[data-menu-tab="${i}"]`),r=this.backdrop.querySelector(`[data-menu-panel="${i}"]`);this.tabButtons.set(i,o),this.tabPanels.set(i,r),o.addEventListener("click",()=>this.setActiveTab(i))}this.lineCardsEl=this.backdrop.querySelector('[data-role="line-cards"]'),this.stopsListEl=this.backdrop.querySelector('[data-role="stops-list"]'),this.dirForwardBtn=this.backdrop.querySelector('[data-role="dir-forward"]'),this.dirReverseBtn=this.backdrop.querySelector('[data-role="dir-reverse"]'),this.modeNavBtn=this.backdrop.querySelector('[data-role="mode-nav"]'),this.modeFreeBtn=this.backdrop.querySelector('[data-role="mode-free"]'),this.startBtn=this.backdrop.querySelector('[data-role="menu-start"]'),this.startDispecerBtn=this.backdrop.querySelector('[data-role="menu-start-dispecer"]'),this.dispecerSaveBadgeEl=this.backdrop.querySelector('[data-role="dispecer-save-badge"]'),this.resetProgressBtn=this.backdrop.querySelector('[data-role="menu-reset-progress"]'),this.bestScoreBadgeEl=this.backdrop.querySelector('[data-role="menu-best-score"]'),this.resetConfirmModalEl=this.backdrop.querySelector('[data-role="menu-reset-confirm"]'),this.resumeBtn=this.backdrop.querySelector('[data-role="menu-resume"]'),this.keybindRowsEl=this.backdrop.querySelector('[data-role="keybind-rows"]'),this.keybindNoticeEl=this.backdrop.querySelector('[data-role="keybind-notice"]'),this.resetKeybindsBtn=this.backdrop.querySelector('[data-role="reset-keybinds"]'),this.volumeSliderEl=this.backdrop.querySelector('[data-role="volume-slider"]'),this.volumePctEl=this.backdrop.querySelector('[data-role="volume-pct"]'),this.testBellBtn=this.backdrop.querySelector('[data-role="test-bell-btn"]');for(const i of["day","dusk","night"]){const o=this.backdrop.querySelector(`[data-time="${i}"]`);this.timeButtons.set(i,o),o.addEventListener("click",()=>{this.selectedTime=i,this.renderModesTab(),this.callbacks.onSelectTimeOfDay(i)})}this.dirForwardBtn.addEventListener("click",()=>{this.selectedDirection="forward",this.renderModesTab()}),this.dirReverseBtn.addEventListener("click",()=>{this.selectedDirection="reverse",this.renderModesTab()}),this.modeNavBtn.addEventListener("click",()=>{this.selectedDriveMode="navigation",this.renderModesTab()}),this.modeFreeBtn.addEventListener("click",()=>{this.selectedDriveMode="free",this.renderModesTab()}),this.startBtn.addEventListener("click",()=>{this.hasStartedOnce=!0,this.setVisible(!1),this.callbacks.onStartShift({lineId:this.selectedLineId,direction:this.selectedDirection,timeOfDay:this.selectedTime,driveMode:this.selectedDriveMode})}),this.startDispecerBtn.addEventListener("click",()=>{this.hasStartedOnce=!0,this.setVisible(!1),this.callbacks.onStartDispecer()}),this.resetProgressBtn.addEventListener("click",()=>{this.resetConfirmModalEl.style.display="flex"}),this.backdrop.querySelector('[data-role="menu-reset-cancel"]').addEventListener("click",()=>{this.resetConfirmModalEl.style.display="none"}),this.backdrop.querySelector('[data-role="menu-reset-confirm-btn"]').addEventListener("click",()=>{this.resetConfirmModalEl.style.display="none",this.callbacks.onResetProgress()}),this.resumeBtn.addEventListener("click",()=>{this.setVisible(!1),this.callbacks.onResume()}),this.resetKeybindsBtn.addEventListener("click",()=>{this.listeningAction=null,this.keyBindings=Px(this.getStorage()),this.showKeybindNotice("Výchozí rozložení kláves bylo obnoveno."),this.renderControlsTab(),this.callbacks.onKeyBindingsChange({...this.keyBindings})}),this.volumeSliderEl.addEventListener("input",()=>{const i=Math.max(0,Math.min(100,Number(this.volumeSliderEl.value)||0));this.volumePctEl.textContent=`${i} %`,this.callbacks.onVolumeChange(i/100)}),this.testBellBtn.addEventListener("click",()=>{this.callbacks.onTestBell()}),window.addEventListener("keydown",this.handleCaptureKeyDown,!0),this.setActiveTab("modes"),this.renderModesTab(),this.renderSavedProgress(),this.renderControlsTab()}getStorage(){try{return typeof window<"u"?window.localStorage:null}catch{return null}}showKeybindNotice(t){this.keybindNoticeEl.style.display="block",this.keybindNoticeEl.textContent=t}isVisible(){return this.visible}isListeningForKey(){return this.visible&&this.listeningAction!==null}setVisible(t){this.visible=t,t||(this.listeningAction=null,this.renderControlsTab()),this.backdrop.style.display=t?"flex":"none",this.resumeBtn.style.display=this.hasStartedOnce?"inline-block":"none"}setActiveTab(t){this.activeTab=t,t!=="controls"&&(this.listeningAction=null,this.renderControlsTab());for(const[e,n]of this.tabButtons.entries()){const i=e===this.activeTab;n.style.border=i?"1px solid rgba(56,189,248,0.8)":"1px solid rgba(148,163,184,0.28)",n.style.background=i?"rgba(14,116,144,0.45)":"rgba(30,41,59,0.65)",n.style.color=i?"#ffffff":"#cbd5e1"}for(const[e,n]of this.tabPanels.entries())n.style.display=e===this.activeTab?"block":"none"}setTimeOfDay(t){this.selectedTime=t,this.renderModesTab()}markStarted(){this.hasStartedOnce=!0,this.resumeBtn.style.display="inline-block"}setSavedProgress(t){this.savedProgress=t,this.renderSavedProgress()}renderSavedProgress(){if(this.savedProgress.hasDispecerSave){const t=bl(this.savedProgress.budgetCzk);this.dispecerSaveBadgeEl.textContent=`Pokračovat (Rozpočet ${t})`,this.dispecerSaveBadgeEl.style.background="rgba(14,116,144,0.38)",this.dispecerSaveBadgeEl.style.borderColor="rgba(56,189,248,0.65)",this.dispecerSaveBadgeEl.style.color="#bae6fd",this.startDispecerBtn.textContent=`Pokračovat (Rozpočet ${t})`}else this.dispecerSaveBadgeEl.textContent="Nový režim",this.dispecerSaveBadgeEl.style.background="rgba(16,185,129,0.2)",this.dispecerSaveBadgeEl.style.borderColor="rgba(52,211,153,0.5)",this.dispecerSaveBadgeEl.style.color="#6ee7b7",this.startDispecerBtn.textContent="Spustit Dispečer DPO";this.savedProgress.best3DScore>0?(this.bestScoreBadgeEl.style.display="inline-block",this.bestScoreBadgeEl.textContent=`Nejlepší skóre: ${this.savedProgress.best3DScore} b.`):this.bestScoreBadgeEl.style.display="none"}renderModesTab(){this.lineCardsEl.innerHTML="";for(const i of xs){const o=i.id===this.selectedLineId,r=document.createElement("button");r.type="button",r.setAttribute("data-line-id",i.id),r.style.cssText=["cursor:pointer","text-align:left","padding:9px 11px","border-radius:9px",`border:1px solid ${o?"rgba(56,189,248,0.85)":"rgba(148,163,184,0.24)"}`,`background:${o?"rgba(14,116,144,0.34)":"rgba(15,23,42,0.75)"}`,"color:#f8fafc","display:flex","align-items:center","gap:9px"].join(";"),r.innerHTML=`
        <span style="width:30px;height:30px;border-radius:8px;background:${i.badgeColor};display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:0.95rem;color:#ffffff;flex-shrink:0;">${i.number}</span>
        <span style="min-width:0;">
          <div style="font-size:0.8rem;font-weight:700;color:#f8fafc;">Linka ${i.number}</div>
          <div style="font-size:0.7rem;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${i.reverseDestination} ↔ ${i.forwardDestination}</div>
        </span>
      `,r.addEventListener("click",()=>{this.selectedLineId=i.id,this.renderModesTab()}),this.lineCardsEl.appendChild(r)}const t=xs.find(i=>i.id===this.selectedLineId)??xs[1];this.dirForwardBtn.textContent=`→ ${t.forwardDestination}`,this.dirReverseBtn.textContent=`← ${t.reverseDestination}`;const e=(i,o,r="rgba(56,189,248,0.78)",a="rgba(14,116,144,0.45)",l="#ffffff")=>{i.style.border=`1px solid ${o?r:"rgba(148,163,184,0.3)"}`,i.style.background=o?a:"rgba(30,41,59,0.7)",i.style.color=o?l:"#cbd5e1"};e(this.dirForwardBtn,this.selectedDirection==="forward"),e(this.dirReverseBtn,this.selectedDirection==="reverse"),e(this.modeNavBtn,this.selectedDriveMode==="navigation","rgba(52,211,153,0.75)","rgba(16,185,129,0.32)","#ecfdf5"),e(this.modeFreeBtn,this.selectedDriveMode==="free");for(const[i,o]of this.timeButtons.entries()){const r=i===this.selectedTime;o.textContent=bs[i].label,e(o,r,"rgba(250,204,21,0.85)","rgba(202,138,4,0.34)","#fef08a")}const n=this.selectedDirection==="forward"?t.stopNames:[...t.stopNames].reverse();this.stopsListEl.innerHTML=n.map((i,o)=>{const a=o===0||o===n.length-1?"background:rgba(56,189,248,0.22);border:1px solid rgba(56,189,248,0.45);color:#e0f2fe;font-weight:700;":"background:rgba(30,41,59,0.75);border:1px solid rgba(148,163,184,0.22);color:#cbd5e1;",l=o<n.length-1?'<span style="color:#64748b;">›</span>':"";return`<span style="padding:2px 6px;border-radius:6px;${a}">${i}</span>${l}`}).join(" ")}renderControlsTab(){this.keybindRowsEl.innerHTML="";for(const t of Vn){const e=this.listeningAction===t.id,n=document.createElement("div");n.style.cssText=["display:flex","align-items:center","justify-content:space-between","gap:10px","padding:8px 11px","border-radius:9px","background:rgba(2,6,23,0.62)",`border:1px solid ${e?"rgba(250,204,21,0.8)":"rgba(148,163,184,0.22)"}`].join(";");const i=document.createElement("div");i.style.cssText="min-width:0;",i.innerHTML=`
        <div style="font-size:0.8rem;font-weight:700;color:#f8fafc;">${t.label}</div>
        <div style="font-size:0.69rem;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t.description}</div>
      `;const o=document.createElement("button");o.type="button",o.setAttribute("data-keybind-action",t.id),o.style.cssText=["cursor:pointer","padding:5px 11px","border-radius:7px","font-size:0.76rem","font-weight:800","white-space:nowrap","flex-shrink:0",`border:1px solid ${e?"rgba(250,204,21,0.9)":"rgba(56,189,248,0.5)"}`,`background:${e?"rgba(202,138,4,0.35)":"rgba(14,116,144,0.32)"}`,`color:${e?"#fef08a":"#e0f2fe"}`].join(";"),o.textContent=e?"Stiskni novou klávesu…":rn(this.keyBindings[t.id]),o.addEventListener("click",()=>{this.listeningAction=this.listeningAction===t.id?null:t.id,this.renderControlsTab()}),n.appendChild(i),n.appendChild(o),this.keybindRowsEl.appendChild(n)}}dispose(){window.removeEventListener("keydown",this.handleCaptureKeyDown,!0),this.backdrop.remove()}}const Id="tsw-minimap-styles";function ky(){if(typeof document>"u"||document.getElementById(Id))return;const s=document.createElement("style");s.id=Id,s.textContent=`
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
  `,document.head.appendChild(s)}class Dy{constructor(t){w(this,"wrapper");w(this,"canvas");w(this,"ctx");w(this,"cssSizePx",212);w(this,"rangeMeters",185);w(this,"visible",!0);ky(),this.wrapper=document.createElement("div"),this.wrapper.setAttribute("data-role","minimap-box"),this.wrapper.className="tsw-radar-wrap",this.canvas=document.createElement("canvas"),this.canvas.className="tsw-radar-canvas";const e=typeof window<"u"?Math.min(2,window.devicePixelRatio||1):1;this.canvas.width=Math.round(this.cssSizePx*e),this.canvas.height=Math.round(this.cssSizePx*e),this.ctx=this.canvas.getContext("2d"),this.ctx.setTransform(e,0,0,e,0,0);const n=document.createElement("div");n.className="tsw-radar-badge",n.textContent="DPO OSTRAVA",this.wrapper.appendChild(this.canvas),this.wrapper.appendChild(n),t.appendChild(this.wrapper)}isVisible(){return this.visible}toggle(){return this.visible=!this.visible,this.wrapper.style.display=this.visible?"block":"none",this.visible}setVisible(t){this.visible=t,this.wrapper.style.display=t?"block":"none"}update(t){if(!this.visible)return;const e=this.ctx,n=this.cssSizePx,i=n*.5,{playerX:o,playerZ:r,playerHeading:a,network:l,routeEdgeIds:c}=t;e.clearRect(0,0,n,n),e.save(),e.beginPath(),e.arc(i,i,i-1,0,Math.PI*2),e.clip(),e.fillStyle="#07101c",e.fillRect(0,0,n,n),e.strokeStyle="rgba(148, 163, 184, 0.08)",e.lineWidth=1,e.beginPath(),e.moveTo(i,6),e.lineTo(i,n-6),e.moveTo(6,i),e.lineTo(n-6,i),e.stroke();const d=i/this.rangeMeters,h=75*d,u=150*d;e.strokeStyle="rgba(45, 212, 191, 0.16)",e.lineWidth=1;for(const m of[h,u])e.beginPath(),e.arc(i,i,m,0,Math.PI*2),e.stroke();e.fillStyle="rgba(148, 163, 184, 0.72)",e.font="600 9px system-ui, sans-serif",e.textAlign="center",e.fillText("150 m",i,i-u+11),e.textAlign="left";const f=(m,p)=>wx(m,p,o,r,a,this.rangeMeters,n,!0),g=m=>{const p=this.rangeMeters+90;e.beginPath();const y=l.getEdges();for(const b of y){const x=c?c.has(b.id):!1;if(m!==x)continue;const E=b.points[0],M=b.points[b.points.length-1],T=(E.x+M.x)*.5,C=(E.z+M.z)*.5;if(Math.abs(T-o)>p+b.length*.5||Math.abs(C-r)>p+b.length*.5)continue;for(let _=0;_<b.points.length;_+=2){const R=b.points[_],L=f(R.x,R.z);_===0?e.moveTo(L.px,L.py):e.lineTo(L.px,L.py)}const S=f(M.x,M.z);e.lineTo(S.px,S.py)}e.stroke()};e.strokeStyle="rgba(100, 116, 139, 0.55)",e.lineWidth=1.8,g(!1),c&&c.size>0&&(e.strokeStyle="#2dd4bf",e.lineWidth=3,g(!0));for(const m of l.getSwitches()){if(Math.hypot(m.x-o,m.z-r)>this.rangeMeters)continue;const p=f(m.x,m.z);if(!p.inBounds)continue;const y=m.branches[m.activeBranchIndex]??m.branches[0],b=m.id===t.lockedSwitchId;e.fillStyle=b?"#ef4444":y.direction==="straight"?"#38bdf8":"#f59e0b",e.beginPath(),e.arc(p.px,p.py,3.2,0,Math.PI*2),e.fill();const x={x:m.x+y.outTangent.x*13,z:m.z+y.outTangent.z*13},E=f(x.x,x.z);e.strokeStyle=b?"#fca5a5":"#fde047",e.lineWidth=1.6,e.beginPath(),e.moveTo(p.px,p.py),e.lineTo(E.px,E.py),e.stroke()}for(const m of t.intersections){if(Math.hypot(m.x-o,m.z-r)>this.rangeMeters)continue;const p=f(m.x,m.z);p.inBounds&&(e.fillStyle=m.tramAspect==="stop"?"#f87171":"#4ade80",e.fillRect(p.px-2,p.py-2,4,4))}const v=new Set;e.font="600 9.5px system-ui, sans-serif";for(const m of t.stops){const p=Math.hypot(m.x-o,m.z-r);if(p>this.rangeMeters-10||v.has(m.name))continue;v.add(m.name);const y=f(m.x,m.z);Math.hypot(y.px-i,y.py-i)>i-14||(e.fillStyle="#f8fafc",e.strokeStyle="#0f172a",e.lineWidth=1.5,e.beginPath(),e.arc(y.px,y.py,3.2,0,Math.PI*2),e.fill(),e.stroke(),p<165&&(e.fillStyle="rgba(241, 245, 249, 0.92)",e.fillText(m.name.slice(0,14),y.px+5,y.py+3)))}for(const m of t.aiTrams){if(Math.hypot(m.pose.joint.x-o,m.pose.joint.z-r)>this.rangeMeters-8)continue;const p=f(m.pose.joint.x,m.pose.joint.z);Math.hypot(p.px-i,p.py-i)>i-8||(e.fillStyle="#38bdf8",e.strokeStyle="#ffffff",e.lineWidth=1.2,e.beginPath(),e.arc(p.px,p.py,4.6,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#ffffff",e.font="bold 7.5px system-ui, sans-serif",e.textAlign="center",e.fillText(m.lineNumber,p.px,p.py+2.6),e.textAlign="left")}e.save(),e.translate(i,i),e.fillStyle="#2dd4bf",e.strokeStyle="#042f2e",e.lineWidth=1.6,e.beginPath(),e.moveTo(0,-9),e.lineTo(6,7),e.lineTo(0,4),e.lineTo(-6,7),e.closePath(),e.fill(),e.stroke(),e.restore(),e.restore()}dispose(){this.wrapper.remove()}}function Ny(s,t){const e=document.createElement("canvas");e.width=256,e.height=256;const n=e.getContext("2d");n.fillStyle="#090d16",n.fillRect(0,0,256,256),n.strokeStyle=t?"#ef4444":s==="straight"?"#38bdf8":"#f59e0b",n.lineWidth=t?16:10,n.strokeRect(10,10,236,236),n.save(),n.translate(128,132),s==="left"?n.rotate(-Math.PI/4):s==="right"&&n.rotate(Math.PI/4);const i=s==="straight"?"#fef9c3":"#fbbf24";n.shadowColor=s==="straight"?"#fde047":"#f59e0b",n.shadowBlur=22,n.fillStyle=i,n.strokeStyle=i,n.lineCap="round",n.lineJoin="round",n.lineWidth=26,n.beginPath(),n.moveTo(0,74),n.lineTo(0,-44),n.stroke(),n.beginPath(),n.moveTo(0,-82),n.lineTo(-50,-24),n.lineTo(50,-24),n.closePath(),n.fill(),n.restore(),t&&(n.fillStyle="#ef4444",n.beginPath(),n.arc(216,40,16,0,Math.PI*2),n.fill());const o=new Fo(e);return o.colorSpace=Re,o.needsUpdate=!0,o}class zy{constructor(t,e){w(this,"group",new Jt);w(this,"entries",[]);w(this,"textures",new Map);w(this,"sharedMaterials",[]);w(this,"sharedGeometries",[]);w(this,"perSwitchMaterials",[]);this.group.name="switch-visuals";for(const y of["straight","left","right"])for(const b of[!1,!0])this.textures.set(`${y}:${b}`,Ny(y,b));const n=new St(1.9,.035,4.4),i=new St(.08,.165,4.3),o=new St(1.4,.055,.14),r=new St(.46,.22,.68),a=new An(.055,.072,3.85,8),l=new St(1.02,1.02,.28),c=new St(1.06,.07,.36),d=new cn(.88,.88),h=new cn(.56,.56);this.sharedGeometries.push(n,i,o,r,a,l,c,d,h);const u=new At({color:3359061,roughness:.72,metalness:.45}),f=new At({color:14870768,roughness:.25,metalness:.88}),g=new At({color:16436245,roughness:.45,metalness:.3}),v=new At({color:16096779,roughness:.5,metalness:.25}),m=new At({color:1976635,roughness:.65,metalness:.35}),p=new At({color:4674921,roughness:.55,metalness:.6});this.sharedMaterials.push(u,f,g,v,m,p);for(const y of t.getSwitches()){const b=new Jt;b.name=y.id;const x=Math.atan2(y.stemTravelDir.x,y.stemTravelDir.z),E={x:-y.stemTravelDir.z,z:y.stemTravelDir.x},M=new ct(n,u);M.position.set(y.x+y.stemTravelDir.x*2.1,.085,y.z+y.stemTravelDir.z*2.1),M.rotation.y=x,M.receiveShadow=!0,b.add(M);const T=new ct(r,v);T.position.set(y.x+y.stemTravelDir.x*.65+E.x*1.55,.13,y.z+y.stemTravelDir.z*.65+E.z*1.55),T.rotation.y=x,T.castShadow=!0,b.add(T);const C=new Jt;C.position.set(y.x,0,y.z);const S=new ct(i,f);S.position.set(-.675,.175,2.15);const _=new ct(i,f);_.position.set(.675,.175,2.15);const R=new ct(o,g);R.position.set(0,.125,.45),C.add(S,_,R),b.add(C);const L=this.findSignalPosition(y,E,e),k=new ct(a,p);k.position.set(L.x,1.85,L.z),k.castShadow=!0,b.add(k);const z=new Jt;z.position.set(L.x,3.6,L.z),z.rotation.y=Math.atan2(-y.stemTravelDir.x,-y.stemTravelDir.z);const F=new ct(l,m);F.castShadow=!0,z.add(F);const H=new ct(c,m);H.position.set(0,.51,.12),z.add(H);const X=y.branches[y.activeBranchIndex]??y.branches[0],G=this.getTexture(X.direction,!1),st=new Gn({map:G,toneMapped:!1}),Z=new Gn({map:G,toneMapped:!1});this.perSwitchMaterials.push(st,Z);const $=new ct(d,st);$.position.set(0,0,.146),z.add($);const it=new ct(h,Z);it.position.set(0,0,-.146),it.rotation.y=Math.PI,z.add(it),b.add(z),this.group.add(b);const Mt={sw:y,bladePivot:C,frontScreenMat:st,backScreenMat:Z,lastBranchIndex:-1,lastLocked:!1};this.applySwitchVisual(Mt,!1),this.entries.push(Mt)}}findSignalPosition(t,e,n){const i=[{back:3.5,side:2.75},{back:3.5,side:3.4},{back:3.5,side:-2.75},{back:3.5,side:-3.4},{back:5,side:4.2}];let o={x:t.x-t.stemTravelDir.x*3.5+e.x*2.75,z:t.z-t.stemTravelDir.z*3.5+e.z*2.75},r=-1;for(const a of i){const l=t.x-t.stemTravelDir.x*a.back+e.x*a.side,c=t.z-t.stemTravelDir.z*a.back+e.z*a.side,d=Cs(l,c,n);if(d>=1.7)return{x:l,z:c};d>r&&(r=d,o={x:l,z:c})}return o}getTexture(t,e){return this.textures.get(`${t}:${e}`)}applySwitchVisual(t,e){const n=t.sw,i=n.branches[n.activeBranchIndex]??n.branches[0],o=i.bladePoints,r=o[o.length-1]??{x:n.x+i.outTangent.x*4,z:n.z+i.outTangent.z*4},a=r.x-n.x,l=r.z-n.z,c=Math.hypot(a,l)>.1?Math.atan2(a,l):Math.atan2(i.outTangent.x,i.outTangent.z);t.bladePivot.rotation.y=c;const d=this.getTexture(i.direction,e);t.frontScreenMat.map=d,t.frontScreenMat.needsUpdate=!0,t.backScreenMat.map=d,t.backScreenMat.needsUpdate=!0,t.lastBranchIndex=n.activeBranchIndex,t.lastLocked=e}sync(t){for(const e of this.entries){const n=e.sw.id===t;(e.lastBranchIndex!==e.sw.activeBranchIndex||e.lastLocked!==n)&&this.applySwitchVisual(e,n)}}dispose(){for(const t of this.sharedGeometries)t.dispose();for(const t of this.sharedMaterials)t.dispose();for(const t of this.perSwitchMaterials)t.dispose();for(const t of this.textures.values())t.dispose();this.textures.clear()}}class Oy{constructor(t){w(this,"group",new Jt);w(this,"entries",[]);w(this,"geometries",[]);w(this,"materials",[]);w(this,"dotOnMat");w(this,"dotOffMat");w(this,"redOnMat");w(this,"redOffMat");w(this,"amberOnMat");w(this,"amberOffMat");w(this,"greenOnMat");w(this,"greenOffMat");this.group.name="traffic-signal-visuals";const e=new At({color:3359061,roughness:.55,metalness:.45}),n=new At({color:14870768,roughness:.55,metalness:.1}),i=new At({color:988970,roughness:.65,metalness:.25}),o=new At({color:16317180,roughness:.85,metalness:.02});this.dotOnMat=new At({color:16777215,emissive:16710888,emissiveIntensity:2.2,roughness:.2}),this.dotOffMat=new At({color:1976635,roughness:.6}),this.redOnMat=new At({color:15680580,emissive:14427686,emissiveIntensity:2}),this.redOffMat=new At({color:3870483,roughness:.6}),this.amberOnMat=new At({color:16096779,emissive:14251782,emissiveIntensity:2}),this.amberOffMat=new At({color:3876360,roughness:.6}),this.greenOnMat=new At({color:2278750,emissive:1483594,emissiveIntensity:2}),this.greenOffMat=new At({color:667160,roughness:.6}),this.materials.push(e,n,i,o,this.dotOnMat,this.dotOffMat,this.redOnMat,this.redOffMat,this.amberOnMat,this.amberOffMat,this.greenOnMat,this.greenOffMat);const r=new An(.055,.07,4.1,8),a=new An(.062,.062,.45,8),l=new St(.76,.64,.22),c=new St(.8,.05,.28),d=new ws(.082,14),h=new St(2.2,.02,.26),u=new St(.38,.98,.24),f=new ws(.11,14);this.geometries.push(r,a,l,c,d,h,u,f);for(const g of t.getIntersections()){const v=new Jt;v.name=g.id;const m=[],p=[],y=[],b=[],x=[],E=[],M=[];for(const T of g.tramApproaches){const C=new ct(h,o);C.position.set(T.x,.03,T.z),C.rotation.y=T.heading,v.add(C);const S=new ct(r,e);S.position.set(T.poleX,2.05,T.poleZ),S.castShadow=!0,v.add(S);const _=new ct(a,n);_.position.set(T.poleX,1.5,T.poleZ),v.add(_);const R=new Jt;R.position.set(T.poleX,3.85,T.poleZ),R.rotation.y=Math.atan2(-T.forwardX,-T.forwardZ);const L=new ct(l,i);L.castShadow=!0,R.add(L);const k=new ct(c,i);k.position.set(0,.34,.08),R.add(k);const z=(F,H)=>{const X=new ct(d,this.dotOffMat);return X.position.set(F,H,.115),R.add(X),X};m.push(z(-.21,.13)),p.push(z(0,.13)),y.push(z(.21,.13)),b.push(z(0,-.14)),v.add(R)}for(const T of g.roadApproaches.slice(0,4)){const C=new ct(r,e);C.position.set(T.poleX,2.05,T.poleZ),C.castShadow=!0,v.add(C);const S=new Jt;S.position.set(T.poleX,3.75,T.poleZ),S.rotation.y=Math.atan2(-T.travelDirX,-T.travelDirZ);const _=new ct(u,i);_.castShadow=!0,S.add(_);const R=(L,k)=>{const z=new ct(f,k);return z.position.set(0,L,.125),S.add(z),z};x.push(R(.29,this.redOffMat)),E.push(R(0,this.amberOffMat)),M.push(R(-.29,this.greenOffMat)),v.add(S)}this.group.add(v),this.entries.push({intersection:g,group:v,tlMeshes:m,tcMeshes:p,trMeshes:y,bcMeshes:b,redMeshes:x,amberMeshes:E,greenMeshes:M,lastTramAspect:null,lastRoadAspect:null})}}sync(t,e){for(const i of this.entries){const o=i.intersection,r=o.x-e.x,a=o.z-e.z,l=r*r+a*a<=313600;if(i.group.visible=l,!!l){if(i.lastTramAspect!==o.tramAspect){i.lastTramAspect=o.tramAspect;const c=vl(o.tramAspect);for(const d of i.tlMeshes)d.material=c.topLeft?this.dotOnMat:this.dotOffMat;for(const d of i.tcMeshes)d.material=c.topCenter?this.dotOnMat:this.dotOffMat;for(const d of i.trMeshes)d.material=c.topRight?this.dotOnMat:this.dotOffMat;for(const d of i.bcMeshes)d.material=c.bottomCenter?this.dotOnMat:this.dotOffMat}if(i.lastRoadAspect!==o.roadAspect){i.lastRoadAspect=o.roadAspect;const c=o.roadAspect==="red"||o.roadAspect==="red_amber",d=o.roadAspect==="amber"||o.roadAspect==="red_amber",h=o.roadAspect==="green";for(const u of i.redMeshes)u.material=c?this.redOnMat:this.redOffMat;for(const u of i.amberMeshes)u.material=d?this.amberOnMat:this.amberOffMat;for(const u of i.greenMeshes)u.material=h?this.greenOnMat:this.greenOffMat}}}}dispose(){for(const t of this.geometries)t.dispose();for(const t of this.materials)t.dispose();this.group.clear()}}class Uy{constructor(){w(this,"root",new Jt);w(this,"frontSection",new Jt);w(this,"rearSection",new Jt);w(this,"jointSection",new Jt);w(this,"frontWindshield");w(this,"doorLeaves",[]);w(this,"doorSignalLedMat");w(this,"bodyMat");w(this,"upperBodyMat");w(this,"roofMat");w(this,"maskMat");w(this,"stripeMat");w(this,"accentStripeMeshes",[]);w(this,"doorOpenProgress",0);w(this,"doorBlinkTimer",0);w(this,"buseCanvas");w(this,"buseCtx");w(this,"buseTexture");w(this,"buseMat");w(this,"cabDashCanvas");w(this,"cabDashCtx");w(this,"cabDashTexture");w(this,"cabDashMesh",null);w(this,"lastDashDrawMs",0);w(this,"headlightMat");w(this,"spotLight");w(this,"spotTarget",new pe);w(this,"beamCones",[]);w(this,"beamMat");w(this,"interiorLights",[]);w(this,"interiorGlowMat");w(this,"headlightMode","low");w(this,"nightFactor",0);this.root.name="stadler-tango-nf2";const t=new At({color:39352,roughness:.35,metalness:.25}),e=new At({color:39352,roughness:.35,metalness:.25}),n=new At({color:1120295,roughness:.28,metalness:.45}),i=new At({color:14870768,roughness:.55,metalness:.15}),o=new At({color:16436245,roughness:.38,metalness:.15});this.bodyMat=t,this.upperBodyMat=e,this.roofMat=i,this.maskMat=n,this.stripeMat=o;const r=new At({color:988970,roughness:.12,metalness:.6,transparent:!0,opacity:.62});this.interiorGlowMat=new At({color:988970,emissive:16708551,emissiveIntensity:0,roughness:.22,metalness:.35});const a=new At({color:2042167,roughness:.75,metalness:.5});this.headlightMat=new At({color:16708551,emissive:16707722,emissiveIntensity:1.6});const l=new At({color:15680580,emissive:14427686,emissiveIntensity:1.1}),c=new At({color:3359061,roughness:.34,metalness:.58}),d=new At({color:1976635,roughness:.32,metalness:.45}),h=new At({color:725794,roughness:.08,metalness:.72,transparent:!0,opacity:.78}),u=new At({color:725280,roughness:.86,metalness:.1}),f=new At({color:6583435,roughness:.55,metalness:.45}),g=new At({color:16436245,roughness:.42,metalness:.15});this.doorSignalLedMat=new At({color:1976635,emissive:0,emissiveIntensity:0,roughness:.3}),this.buseCanvas=document.createElement("canvas"),this.buseCanvas.width=512,this.buseCanvas.height=96,this.buseCtx=this.buseCanvas.getContext("2d"),this.buseTexture=new Fo(this.buseCanvas),this.buseTexture.colorSpace=Re,this.buseMat=new At({map:this.buseTexture,emissive:16777215,emissiveMap:this.buseTexture,emissiveIntensity:1.25,roughness:.3}),this.cabDashCanvas=document.createElement("canvas"),this.cabDashCanvas.width=384,this.cabDashCanvas.height=160,this.cabDashCtx=this.cabDashCanvas.getContext("2d"),this.cabDashTexture=new Fo(this.cabDashCanvas),this.cabDashTexture.colorSpace=Re,this.beamMat=new Gn({color:16710083,transparent:!0,opacity:0,depthWrite:!1,side:on}),this.spotLight=new Kf(16776171,0,95,Math.PI*.2,.48,1.3),this.spotLight.position.set(0,1.15,6.2),this.spotTarget.position.set(0,.2,36);const v=b=>{const x=new Jt,E=10.8,M=2.46,T=new ct(new St(1.78,2.02,E-.04),u);T.position.set(0,1.56,0),x.add(T);const C=new ct(new St(M,.08,E),t);C.position.set(0,.545,0),C.castShadow=!0,C.receiveShadow=!0,x.add(C);const S=new ct(new St(M,.51,E),e);S.position.set(0,2.8,0),S.castShadow=!0,x.add(S);for(const Z of[-1,1]){const $=new ct(new St(.03,.16,E-.08),o);$.position.set(Z*(M*.5+.015),1.05,0),$.visible=!1,x.add($),this.accentStripeMeshes.push($)}const _=new ct(new St(M+.03,.24,E-.15),this.interiorGlowMat);_.position.set(0,2.67,0),x.add(_);const R=[{zCenter:-4.225,len:2.35},{zCenter:-.1,len:3.3},{zCenter:4.125,len:2.55}];for(const Z of R){const $=new ct(new St(M,1.98,Z.len),t);$.position.set(0,1.56,Z.zCenter),$.castShadow=!0,$.receiveShadow=!0,x.add($);const it=new ct(new St(M+.03,.86,Math.max(.2,Z.len-.08)),this.interiorGlowMat);it.position.set(0,2.13,Z.zCenter),x.add(it)}const L=new ct(new St(M-.12,.18,E-.1),i);L.position.set(0,3.12,0),L.castShadow=!0,x.add(L);const k=new ct(new St(1.5,.28,2.6),i);k.position.set(0,3.32,b?-1.2:1.2),x.add(k);const z=new mh(16708551,0,14,1.6);z.position.set(0,2.65,0),x.add(z),this.interiorLights.push(z);for(const Z of[-3.1,3.1]){const $=new ct(new St(1.9,.42,2.1),a);$.position.set(0,.43,Z),x.add($)}const F=b?1:-1,H=new ct(new St(M-.08,1.18,1.1),t);H.position.set(0,1.12,F*(E*.5+.45)),H.castShadow=!0,x.add(H);const X=new ct(new St(M-.14,1.32,.9),r);if(X.position.set(0,2.42,F*(E*.5+.25)),X.rotation.x=F*-.18,x.add(X),b){for(const Mt of[-1.08,1.08]){const W=new ct(new St(.11,1.35,.14),n);W.position.set(Mt,2.38,E*.5+.42),W.rotation.x=-.18,x.add(W)}const Z=new ct(new St(1.72,.22,.36),n);Z.position.set(0,1.88,E*.5+.42),x.add(Z);const $=new Gn({map:this.cabDashTexture,toneMapped:!1}),it=new ct(new cn(.66,.25),$);it.position.set(0,2.02,E*.5+.36),it.rotation.order="YXZ",it.rotation.y=Math.PI,it.rotation.x=-.52,x.add(it),this.cabDashMesh=it;for(const Mt of[-1,1]){const W=new ct(new cn(1.45,.24),this.buseMat);W.position.set(Mt*(M*.5+.024),2.75,.35),W.rotation.y=Mt*(Math.PI*.5),x.add(W)}}const G=new ct(new cn(1.42,.26),this.buseMat);G.position.set(0,2.95,F*(E*.5+.61)),b||(G.rotation.y=Math.PI),x.add(G);const st=b?this.headlightMat:l;for(const Z of[-.82,.82]){const $=new ct(new St(.28,.14,.08),st);if($.position.set(Z,.96,F*(E*.5+1)),x.add($),b){const it=new dl(2.4,24,14,1,!0);it.translate(0,-12,0),it.rotateX(Math.PI/2);const Mt=new ct(it,this.beamMat);Mt.position.set(Z,.96,E*.5+1.05),x.add(Mt),this.beamCones.push(Mt)}}for(const Z of[-1,1]){const $=Z*(M*.5-.012);for(const it of[-2.4,2.2]){const Mt=new ct(new St(.36,.04,1.26),f);Mt.position.set(Z*1.05,.59,it),x.add(Mt);const W=new ct(new St(.045,.032,1.26),g);W.position.set(Z*1.21,.602,it),x.add(W);const ot=new ct(new St(.22,.11,1.24),d);ot.position.set(Z*.96,.66,it),x.add(ot);const dt=new ct(new St(.035,1.84,.035),g);dt.position.set(Z*.94,1.54,it),x.add(dt);const lt=new ct(new St(.03,.045,.34),this.doorSignalLedMat);lt.position.set(Z*(M*.5+.015),2.58,it),x.add(lt);for(const wt of[-1,1]){const kt=new Jt,Lt=it+wt*.325;kt.position.set($,1.55,Lt);const Vt=new ct(new St(.034,.52,.63),d);Vt.position.set(0,-.71,0),kt.add(Vt);const qt=new ct(new St(.034,.12,.63),c);qt.position.set(0,.91,0),kt.add(qt);for(const D of[-.282,.282]){const Yt=new ct(new St(.034,1.32,.065),c);Yt.position.set(0,.19,D),kt.add(Yt)}const Ft=new ct(new St(.02,1.32,.5),h);Ft.position.set(0,.19,0),kt.add(Ft),x.add(kt),this.doorLeaves.push({group:kt,baseX:$,baseZ:Lt,side:Z,leafDir:wt})}}}if(b){const Z=new ct(new St(1.1,.12,1.2),a);Z.position.set(0,3.28,2.4),x.add(Z);const $=new ct(new St(.1,.95,1.4),a);$.position.set(0,3.78,2.4),$.rotation.x=.22,x.add($);const it=new ct(new St(1.45,.06,.18),a);it.position.set(0,4.25,2.4),x.add(it)}return{section:x,windshield:X}},m=v(!0),p=v(!1);this.frontSection=m.section,this.rearSection=p.section,this.frontWindshield=m.windshield,this.frontSection.add(this.spotLight),this.frontSection.add(this.spotTarget),this.spotLight.target=this.spotTarget;const y=new ct(new St(2.15,2.45,1.8),n);y.position.set(0,1.82,0),y.castShadow=!0,this.jointSection.add(y),this.root.add(this.frontSection,this.rearSection,this.jointSection),this.setBuseDisplay("2","Výškovice"),this.updateCabInstruments({speedKmh:0,speedLimitKmh:50,overspeed:!1,doorPhase:"closed",controller:0,magneticBrakeActive:!1,upcomingSignal:null},!0),this.applyLighting()}setBuseDisplay(t,e){const n=this.buseCtx;n.fillStyle="#09090b",n.fillRect(0,0,512,96),n.fillStyle="#18181b",n.fillRect(6,6,98,84),n.strokeStyle="#d97706",n.lineWidth=3,n.strokeRect(6,6,98,84),n.fillStyle="#fbbf24",n.font="900 54px system-ui, sans-serif",n.textAlign="center",n.textBaseline="middle",n.fillText(t,55,50),n.fillStyle="#fde047";const i=e.toUpperCase();n.font=i.length>16?"bold 30px system-ui, sans-serif":"bold 36px system-ui, sans-serif",n.textAlign="left",n.fillText(i.slice(0,22),120,50,380),this.buseTexture.needsUpdate=!0}updateCabInstruments(t,e=!1){var c;const n=performance.now();if(!e&&n-this.lastDashDrawMs<65)return;this.lastDashDrawMs=n;const i=this.cabDashCtx;i.fillStyle="#070b14",i.fillRect(0,0,384,160),i.strokeStyle="#1e293b",i.lineWidth=4,i.strokeRect(2,2,380,156),i.fillStyle=t.overspeed?"#f87171":"#38bdf8",i.font="bold 54px system-ui, sans-serif",i.textAlign="left",i.textBaseline="alphabetic",i.fillText(String(Math.round(t.speedKmh)).padStart(2,"0"),18,66),i.fillStyle="#94a3b8",i.font="bold 16px system-ui, sans-serif",i.fillText("km/h",92,66),i.beginPath(),i.arc(178,46,22,0,Math.PI*2),i.fillStyle=t.overspeed?"#dc2626":"#f8fafc",i.fill(),i.lineWidth=4,i.strokeStyle="#ef4444",i.stroke(),i.fillStyle=t.overspeed?"#ffffff":"#0f172a",i.font="bold 18px system-ui, sans-serif",i.textAlign="center",i.textBaseline="middle",i.fillText(String(Math.round(t.speedLimitKmh)),178,47);const o=t.doorPhase==="closed";i.fillStyle=o?"#16a34a":t.doorPhase==="closing"?"#f59e0b":"#ef4444",i.fillRect(18,90,118,30),i.fillStyle="#ffffff",i.font="bold 14px system-ui, sans-serif",i.fillText(o?"DVEŘE OK":t.doorPhase==="closing"?"ZAVÍRÁNÍ":"OTEVŘENO",77,105);const r=Math.round(t.controller*100);i.fillStyle=t.magneticBrakeActive?"#ef4444":r>0?"#38bdf8":r<0?"#fbbf24":"#94a3b8",i.font="bold 15px system-ui, sans-serif",i.textAlign="left",i.fillText(t.magneticBrakeActive?"MAG BRZDA":`ŘADIČ ${r>=0?"+":""}${r}%`,18,142),i.fillStyle="#0f172a",i.fillRect(250,18,114,124),i.strokeStyle=((c=t.upcomingSignal)==null?void 0:c.aspect)==="stop"?"#ef4444":"#334155",i.lineWidth=3,i.strokeRect(250,18,114,124);const a=t.upcomingSignal?vl(t.upcomingSignal.aspect):null,l=(d,h,u)=>{i.beginPath(),i.arc(d,h,10,0,Math.PI*2),i.fillStyle=u?"#fef08a":"#1e293b",i.fill()};l(275,52,!!(a!=null&&a.topLeft)),l(307,52,!!(a!=null&&a.topCenter)),l(339,52,!!(a!=null&&a.topRight)),l(307,94,!!(a!=null&&a.bottomCenter)),i.fillStyle="#94a3b8",i.font="bold 12px system-ui, sans-serif",i.textAlign="center",i.fillText(t.upcomingSignal?`${t.upcomingSignal.distanceMeters} m`:"TRAŤ",307,128),this.cabDashTexture.needsUpdate=!0}setHeadlightMode(t){this.headlightMode=t,this.applyLighting()}setNightLightingFactor(t){this.nightFactor=Math.max(0,Math.min(1,t)),this.applyLighting()}applyLighting(){const t=this.headlightMode,e=this.nightFactor;t==="off"?(this.headlightMat.emissiveIntensity=.15,this.spotLight.intensity=0,this.beamMat.opacity=0):t==="low"?(this.headlightMat.emissiveIntensity=1.6+e*1,this.spotLight.intensity=45*(.2+e*.9),this.spotLight.distance=75,this.spotLight.angle=Math.PI*.2,this.spotTarget.position.set(0,.1,28),this.beamMat.opacity=.04+e*.11):(this.headlightMat.emissiveIntensity=2.6+e*1.2,this.spotLight.intensity=110*(.35+e*1),this.spotLight.distance=140,this.spotLight.angle=Math.PI*.26,this.spotTarget.position.set(0,.35,58),this.beamMat.opacity=.07+e*.18);for(const n of this.beamCones)n.visible=t!=="off"&&e>.1;this.buseMat.emissiveIntensity=1.15+e*1.1,this.interiorGlowMat.emissiveIntensity=e*.55;for(const n of this.interiorLights)n.intensity=e*4.5}updateFromPose(t){this.frontSection.position.set(t.frontSection.x,0,t.frontSection.z),this.frontSection.rotation.y=t.frontSection.heading,this.rearSection.position.set(t.rearSection.x,0,t.rearSection.z),this.rearSection.rotation.y=t.rearSection.heading,this.jointSection.position.set(t.joint.x,0,t.joint.z),this.jointSection.rotation.y=t.joint.heading}setCabViewVisibility(t){this.frontWindshield.visible=!t,this.cabDashMesh&&(this.cabDashMesh.visible=!0)}updateDoors(t,e,n=!1){const i=e==="open"?1:0,o=.6;if(n)this.doorOpenProgress=i;else{const d=Math.max(0,t)/o,h=i-this.doorOpenProgress;Math.abs(h)<=d?this.doorOpenProgress=i:this.doorOpenProgress+=Math.sign(h)*d}if(this.doorBlinkTimer+=Math.max(0,t),e==="closing"){const d=Math.floor(this.doorBlinkTimer*6)%2===0;this.doorSignalLedMat.color.setHex(16096779),this.doorSignalLedMat.emissive.setHex(16096779),this.doorSignalLedMat.emissiveIntensity=d?1.5:.15}else e==="open"||this.doorOpenProgress>.02?(this.doorSignalLedMat.color.setHex(16710083),this.doorSignalLedMat.emissive.setHex(16708551),this.doorSignalLedMat.emissiveIntensity=.85):(this.doorSignalLedMat.color.setHex(1976635),this.doorSignalLedMat.emissive.setHex(0),this.doorSignalLedMat.emissiveIntensity=0);const r=this.doorOpenProgress,a=r*r*(3-2*r),l=Math.min(1,a*3)*.055,c=a*.58;for(const d of this.doorLeaves)d.group.position.x=d.baseX+d.side*l,d.group.position.z=d.baseZ+d.leafDir*c}setDoorsOpen(t){this.updateDoors(0,t?"open":"closed",!0)}setTramProfile(t){const e=Wo(t),{livery:n}=e;this.bodyMat.color.setHex(n.bodyHex),this.upperBodyMat.color.setHex(n.upperHex),this.roofMat.color.setHex(n.roofHex),this.maskMat.color.setHex(n.maskHex),this.stripeMat.color.setHex(n.stripeHex);for(const i of this.accentStripeMeshes)i.visible=n.showAccentStripe}}class By{constructor(t){w(this,"renderer");w(this,"scene");w(this,"worldGroup",new Jt);w(this,"chunkGroups",new Map);w(this,"groundMesh");w(this,"hemiLight");w(this,"sunLight");w(this,"streetPointLights",[]);w(this,"tram");w(this,"cameraController");w(this,"hud");w(this,"mainMenu");w(this,"dispecerScreen");w(this,"minimap");w(this,"chunkManager");w(this,"audio",new Uv);w(this,"timetable",new Qv);w(this,"trackNetwork");w(this,"switchVisuals",null);w(this,"signalManager",null);w(this,"signalVisuals",null);w(this,"aiTraffic",null);w(this,"aiTrafficVisuals",null);w(this,"pedestrianSim",new Ox);w(this,"pedestrianVisuals",null);w(this,"prevNosePos",null);w(this,"allTracks",[]);w(this,"allRoads",[]);w(this,"stops",[]);w(this,"reachableStops",[]);w(this,"driveMode","free");w(this,"selectedDestinationName",null);w(this,"activeLineNumber","2");w(this,"activeBuseDestination","Výškovice");w(this,"timeOfDay","day");w(this,"headlightMode","low");w(this,"tramState");w(this,"lastPose",null);w(this,"lastDoorPhase","closed");w(this,"controllerNotchIndex",0);w(this,"reverseArmed",!1);w(this,"keyBindings");w(this,"hasStartedShift",!1);w(this,"activeGameMode","3d");w(this,"minimapBeforeDispecer",!0);w(this,"activeTramProfile",Wo("stadler_nova"));w(this,"takeoverSession",null);w(this,"best3DScore",0);w(this,"savedTouchMode",null);w(this,"hasSavedDispecerProgress",!1);w(this,"lastAutosaveMs",0);w(this,"networkReadyResolve",null);w(this,"networkReadyPromise",new Promise(t=>{this.networkReadyResolve=t}));w(this,"statusHint","");w(this,"statusHintUntilMs",0);w(this,"controls",{emergencyBrake:!1});w(this,"rafId",0);w(this,"lastTimeMs",0);w(this,"disposed",!1);w(this,"onWindowBlur",()=>{this.controls.emergencyBrake=!1});w(this,"onBeforeUnload",()=>{(this.hasStartedShift||this.hasSavedDispecerProgress)&&this.persistSave()});w(this,"onFirstGesture",()=>{this.audio.unlock()});w(this,"onResize",()=>{const t=window.innerWidth,e=Math.max(1,window.innerHeight);this.renderer.setSize(t,e),this.cameraController.setAspect(t/e),this.dispecerScreen.resize()});w(this,"onKeyDown",t=>{if(this.audio.unlock(),this.mainMenu.isListeningForKey())return;if(t.code==="Escape"){if(!t.repeat){if(this.activeGameMode==="dispecer"&&this.dispecerScreen.closeModalsOnEscape())return;this.toggleMenu()}return}if(this.mainMenu.isVisible()||this.activeGameMode==="dispecer")return;const e=t.target instanceof HTMLElement?t.target:null;if(e&&(e.tagName==="INPUT"||e.tagName==="TEXTAREA"||e.tagName==="SELECT"))return;const n=this.keyBindings,i=t.code===n.controllerUp||t.code==="ArrowUp"&&this.isFallbackCodeUnbound("ArrowUp"),o=t.code===n.controllerDown||t.code==="ArrowDown"&&this.isFallbackCodeUnbound("ArrowDown"),r=t.code===n.controllerNeutral||t.code==="KeyX"&&this.isFallbackCodeUnbound("KeyX");if(i){t.preventDefault(),t.repeat||this.stepControllerUp();return}if(o){t.preventDefault(),t.repeat||this.stepControllerDown();return}if(r){t.repeat||this.setControllerNeutral();return}if(t.code===n.emergencyBrake){t.preventDefault(),this.setEmergencyBrake(!0);return}t.repeat||(t.code===n.toggleCamera?(t.preventDefault(),this.toggleCamera()):t.code===n.toggleDoors?(t.preventDefault(),this.toggleDoors()):t.code===n.toggleSwitch?(t.preventDefault(),this.toggleNextSwitch()):t.code===n.ringBell?(t.preventDefault(),this.ringBell()):t.code===n.toggleMinimap?(t.preventDefault(),this.toggleMinimap()):t.code===n.cycleTimeOfDay?(t.preventDefault(),this.cycleTimeOfDay()):t.code===n.cycleHeadlights&&(t.preventDefault(),this.cycleHeadlights()))});w(this,"onKeyUp",t=>{t.code===this.keyBindings.emergencyBrake&&(this.controls.emergencyBrake=!1)});w(this,"loop",t=>{var R,L,k,z,F,H,X,G,st;if(this.disposed)return;this.rafId=requestAnimationFrame(this.loop);const e=(t-this.lastTimeMs)/1e3;this.lastTimeMs=t;const n=this.mainMenu.isVisible();if(this.activeGameMode==="dispecer"){this.audio.update({dt:.016,speedMs:0,controller:0,braking:!1,magneticBrake:!1,inSwitchZone:!1}),this.dispecerScreen.stepAndRender(e,t,n),t-this.lastAutosaveMs>=3e4&&(this.hasStartedShift||this.hasSavedDispecerProgress)&&(this.lastAutosaveMs=t,this.persistSave());return}const i=n?0:e,o=this.lastDoorPhase!=="closed";o&&(this.controllerNotchIndex>0&&(this.controllerNotchIndex=0),this.reverseArmed=!1),this.tramState.speed>.15&&this.controllerNotchIndex<0&&(this.reverseArmed=!1);const r=Wa(this.controllerNotchIndex),a={accelerate:!1,brakeOrReverse:!1,emergencyBrake:this.controls.emergencyBrake,targetController:r.value,allowReverse:this.reverseArmed,doorsOpen:o,passengerCount:this.tramState.passengerCount};t>this.statusHintUntilMs&&(this.statusHint=""),this.tramState=this.trackNetwork.stepTram(this.tramState,a,i,this.activeTramProfile.physicsOverrides);const l=this.trackNetwork.computeArticulatedPose(this.tramState.position,this.lastPose);if(this.lastPose=l,this.tram.updateFromPose(l),this.cameraController.update(l),this.takeoverSession&&i>0&&(this.takeoverSession.lastPos&&(this.takeoverSession.distanceDrivenMeters+=Math.hypot(l.joint.x-this.takeoverSession.lastPos.x,l.joint.z-this.takeoverSession.lastPos.z)),this.takeoverSession.lastPos={x:l.joint.x,z:l.joint.z}),this.signalManager){this.signalManager.step(i,this.trackNetwork.getSwitches());const Z={x:l.cabEye.x,z:l.cabEye.z};if(this.prevNosePos){const $=this.signalManager.checkRedLightViolation(this.prevNosePos,Z,this.tramState.speed);$&&(this.timetable.recordViolation($.pointsPenalty,$.reason),this.audio.playDoorWarning(),this.setTemporaryHint(`Přestupek: ${$.reason} (-${$.pointsPenalty} b.)`,3800))}this.prevNosePos=Z,(R=this.signalVisuals)==null||R.sync(this.signalManager,l.joint)}this.aiTraffic&&this.signalManager&&(this.aiTraffic.step(i,l,this.signalManager),(L=this.aiTrafficVisuals)==null||L.sync(this.aiTraffic.getCars(),this.aiTraffic.getTrams()));const c=this.trackNetwork.getOrderedActiveRouteStops(this.tramState.position,this.stops),d=this.timetable.step(i,l.joint,this.tramState.speed,c,this.tramState.overspeed,this.tramState.comfort,rn(this.keyBindings.toggleDoors));d.doorPhase!==this.lastDoorPhase&&(this.lastDoorPhase=d.doorPhase),this.tram.updateDoors(i,d.doorPhase);const h=this.pedestrianSim.step(i,{tramPos:l.joint,tramNosePos:l.cabEye,tramSpeedMs:this.tramState.speed,doorsOpen:d.doorPhase==="open",activeStopId:d.activeStopId,pose:l}),u=h.boardedDelta-h.alightedDelta;h.boardedDelta>0&&this.timetable.recordBoardedPassengers(h.boardedDelta);const f=u!==0?this.timetable.applyLivePassengerDelta(u):d.passengerCount;(k=this.pedestrianVisuals)==null||k.sync(this.pedestrianSim.getActiveAgents(),t*.001),this.tramState={...this.tramState,passengerCount:f};const g=this.trackNetwork.findUpcomingSwitch(this.tramState.position);(z=this.switchVisuals)==null||z.sync(g!=null&&g.locked?g.switchId:null),n?this.audio.update({dt:.016,speedMs:0,controller:0,braking:!1,magneticBrake:!1,inSwitchZone:!1}):this.audio.update({dt:i,speedMs:this.tramState.speed,controller:this.tramState.controller,braking:this.tramState.braking,magneticBrake:this.tramState.magneticBrakeActive,inSwitchZone:this.tramState.inSwitchOrCurveZone});const v=bs[this.timeOfDay];this.groundMesh.position.set(l.joint.x,-.02,l.joint.z),this.sunLight.position.set(l.joint.x+v.sunOffset[0],v.sunOffset[1],l.joint.z+v.sunOffset[2]),this.sunLight.target.position.set(l.joint.x,0,l.joint.z),this.sunLight.target.updateMatrixWorld(),this.updateStreetPointLights(l.joint.x,l.joint.z,v.nightFactor),this.chunkManager.updatePosition(l.joint.x,l.joint.z);const m=Math.abs(this.tramState.speed)*3.6,p=Mh(l.joint.x,l.joint.z,this.stops),y=(p==null?void 0:p.name)??"Náměstí Republiky",b=this.trackNetwork.computeStopAnnouncement(this.tramState.position,this.tramState.speed,this.stops,d.doorsOpen);let x="",E=!0;if(this.driveMode==="navigation"&&this.selectedDestinationName){const Z=this.reachableStops.find($=>$.name===this.selectedDestinationName);if(Z){const $=this.trackNetwork.computeRouteGuidance(this.tramState.position,Z);x=$.instructionText,E=$.alreadyAligned}}const M=this.cameraController.getMode(),T=this.chunkManager.getLoadedCount(),C=this.signalManager?this.signalManager.findUpcomingTramSignal(this.tramState.position,this.trackNetwork):null;this.tram.updateCabInstruments({speedKmh:m,speedLimitKmh:this.tramState.speedLimitKmh,overspeed:this.tramState.overspeed,doorPhase:d.doorPhase,controller:this.tramState.controller,magneticBrakeActive:this.tramState.magneticBrakeActive,upcomingSignal:C}),this.minimap.update({playerX:l.joint.x,playerZ:l.joint.z,playerHeading:l.frontSection.heading,network:this.trackNetwork,stops:this.stops,intersections:((F=this.signalManager)==null?void 0:F.getIntersections())??[],aiTrams:((H=this.aiTraffic)==null?void 0:H.getTrams())??[],lockedSwitchId:g!=null&&g.locked?g.switchId:null,routeEdgeIds:this.trackNetwork.getRouteEdgeIdsAhead(this.tramState.position,400)}),Math.round(d.driverScore)>this.best3DScore&&(this.best3DScore=Math.round(d.driverScore)),t-this.lastAutosaveMs>=3e4&&(this.hasStartedShift||this.hasSavedDispecerProgress)&&(this.lastAutosaveMs=t,this.persistSave());const S=this.takeoverSession?cd({onTimeStopsServiced:d.onTimeStopsServiced,delayedStopsServiced:d.delayedStopsServiced,passengersServiced:d.totalPassengersServiced,violationsCount:d.violationsCount,distanceDrivenMeters:this.takeoverSession.distanceDrivenMeters}).totalCzk:0;this.hud.update({speedKmh:m,speedLimitKmh:this.tramState.speedLimitKmh,overspeed:this.tramState.overspeed,inSwitchOrCurveZone:this.tramState.inSwitchOrCurveZone,upcomingSpeedLimit:this.tramState.upcomingSpeedLimit,speedLimitGraceActive:this.tramState.speedLimitGraceRemainingSec>0,controller:this.tramState.controller,controllerNotchIndex:this.controllerNotchIndex,reversing:this.tramState.speed<-.05||this.reverseArmed,magneticBrakeActive:this.tramState.magneticBrakeActive,comfort:this.tramState.comfort,passengerCount:f,driverScore:d.driverScore,lineLabel:d.lineLabel,doorPhase:d.doorPhase,doorsOpen:d.doorsOpen,stopCyclePhase:d.stopCyclePhase,boardingRemainingSec:d.boardingRemainingSec,boardingTotalSec:d.boardingTotalSec,scheduleDeviationSec:d.scheduleDeviationSec,formattedDeviation:d.formattedDeviation,nextScheduledStopName:d.nextScheduledStopName,nextScheduledStopDistanceMeters:d.nextScheduledStopDistanceMeters,stopCycleMessage:d.stopCycleMessage,stopName:y,stopDistanceMeters:(p==null?void 0:p.distanceMeters)??null,cameraMode:M,throttle:this.tramState.throttle,emergencyBrake:this.tramState.emergencyBrake,loadedChunks:T,announcementText:b.announcementText,atStop:b.atStop,hintText:this.statusHint,upcomingSwitch:g,upcomingSignal:C,violationsCount:d.violationsCount,lastViolationText:d.lastViolationText,driveMode:this.driveMode,navigationTarget:this.selectedDestinationName,navigationInstruction:x,navigationAligned:E,timeOfDay:this.timeOfDay,headlightMode:this.headlightMode,minimapVisible:this.minimap.isVisible(),tramDisplayName:this.activeTramProfile.displayName,dispecerTakeover:this.takeoverSession?{active:!0,earningsCzk:S,vehicleLabel:this.takeoverSession.vehicleName}:null});const _=this.trackNetwork.getEdges().reduce((Z,$)=>Z+$.length,0);window.__TRAM_SIM__={speedKmh:Math.round(m*10)/10,speedLimitKmh:this.tramState.speedLimitKmh,overspeed:this.tramState.overspeed,controller:Math.round(this.tramState.controller*100)/100,controllerNotchIndex:this.controllerNotchIndex,controllerNotchCode:r.code,comfort:Math.round(this.tramState.comfort),passengerCount:f,driverScore:d.driverScore,stopCyclePhase:d.stopCyclePhase,formattedDeviation:d.formattedDeviation,nextScheduledStopName:d.nextScheduledStopName,nextScheduledStopDistanceMeters:d.nextScheduledStopDistanceMeters,stopName:y,cameraMode:M,loadedChunks:T,trackLengthMeters:Math.round(_),doorsOpen:d.doorsOpen,announcementText:b.announcementText,switchCount:this.trackNetwork.getSwitches().length,nearestSwitch:g?{id:g.switchId,distanceMeters:g.distanceMeters,direction:g.direction,branchIndex:g.activeBranchIndex,locked:g.locked}:null,upcomingSignal:C,violationsCount:d.violationsCount,intersectionCount:((X=this.signalManager)==null?void 0:X.getIntersections().length)??0,aiCarCount:((G=this.aiTraffic)==null?void 0:G.getCars().length)??0,aiTramCount:((st=this.aiTraffic)==null?void 0:st.getTrams().length)??0,pedestriansCount:this.pedestrianSim.getActiveAgents().length,driveMode:this.driveMode,navigationTarget:this.selectedDestinationName,navigationInstruction:x,activeLine:this.activeLineNumber,buseText:`${this.activeLineNumber} ${this.activeBuseDestination}`,timeOfDay:this.timeOfDay,headlightMode:this.headlightMode,minimapVisible:this.minimap.isVisible(),menuOpen:n},this.renderer.render(this.scene,this.cameraController.camera)});this.renderer=new Ov({antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=kd,this.renderer.toneMapping=Nd,this.renderer.toneMappingExposure=1.05,t.appendChild(this.renderer.domElement),this.scene=new of,this.scene.background=new Wt(10208482),this.scene.fog=new Oo(10208482,280,1150),this.hemiLight=new qf(15660799,4674921,.95),this.scene.add(this.hemiLight),this.sunLight=new Jf(16775144,1.55),this.sunLight.position.set(160,240,120),this.sunLight.castShadow=!0,this.sunLight.shadow.mapSize.set(2048,2048),this.sunLight.shadow.camera.near=20,this.sunLight.shadow.camera.far=700;const e=180;this.sunLight.shadow.camera.left=-e,this.sunLight.shadow.camera.right=e,this.sunLight.shadow.camera.top=e,this.sunLight.shadow.camera.bottom=-e,this.scene.add(this.sunLight),this.scene.add(this.sunLight.target);for(let o=0;o<4;o++){const r=new mh(16767370,0,34,1.7);this.scene.add(r),this.streetPointLights.push(r)}this.groundMesh=new ct(new cn(5e3,5e3),new At({color:5398603,roughness:.98,metalness:0})),this.groundMesh.rotation.x=-Math.PI/2,this.groundMesh.position.y=-.02,this.groundMesh.receiveShadow=!0,this.scene.add(this.groundMesh),this.scene.add(this.worldGroup),this.tram=new Uy,this.scene.add(this.tram.root),this.cameraController=new jb(this.renderer.domElement,window.innerWidth/Math.max(1,window.innerHeight));const n=this.getSafeLocalStorage(),i=Zx(n);i&&(this.best3DScore=i.best3DScore,this.timeOfDay=i.settings.timeOfDay,this.audio.setMasterVolume(i.settings.masterVolume),this.savedTouchMode=i.settings.touchMode),this.keyBindings=Rx(n),this.hud=new uy(t,{onToggleCamera:()=>this.toggleCamera(),onToggleDoors:()=>this.toggleDoors(),onToggleSwitch:()=>this.toggleNextSwitch(),onRingBell:()=>this.ringBell(),onDriveModeChange:o=>this.setDriveMode(o),onSelectDestination:o=>this.selectDestination(o),onOpenMenu:()=>this.toggleMenu(),onToggleMinimap:()=>this.toggleMinimap(),onCycleTimeOfDay:()=>this.cycleTimeOfDay(),onCycleHeadlights:()=>this.cycleHeadlights(),onControllerStepUp:()=>{this.audio.unlock(),this.stepControllerUp()},onControllerStepDown:()=>{this.audio.unlock(),this.stepControllerDown()},onControllerNeutral:()=>{this.audio.unlock(),this.setControllerNeutral()},onEmergencyBrakeChange:o=>{this.audio.unlock(),this.setEmergencyBrake(o)},onReturnToDispecer:()=>this.returnFromTakeoverToDispecer(),onTouchModeChange:o=>{this.savedTouchMode=o,this.persistSave()}}),this.hud.setKeyBindings(this.keyBindings),this.savedTouchMode!==null&&this.hud.setTouchMode(this.savedTouchMode),this.minimap=new Dy(t),this.dispecerScreen=new Iy(t,{onOpenMenu:()=>this.toggleMenu(),onSwitchTo3D:()=>this.exitDispecerMode(),onTakeoverVehicle:o=>void this.startTakeoverShift(o),onProgressChanged:()=>{this.hasSavedDispecerProgress=!0,this.persistSave(!0)},onResetProgress:()=>this.handleResetProgress()}),i!=null&&i.dispecer&&(this.hasSavedDispecerProgress=this.dispecerScreen.importState(i.dispecer)),this.mainMenu=new Ly(t,{keyBindings:this.keyBindings,volume01:this.audio.getMasterVolume(),timeOfDay:this.timeOfDay,savedProgress:$r(i)},{onStartShift:o=>{this.takeoverSession=null,this.applyTramProfile("stadler_nova"),this.exitDispecerMode(),this.startLineShift(o)},onStartDispecer:()=>{this.hasSavedDispecerProgress=!0,this.enterDispecerMode(),this.persistSave(!0)},onResume:()=>this.setTemporaryHint("Směna pokračuje",1e3),onSelectTimeOfDay:o=>{this.applyTimeOfDay(o),this.persistSave()},onKeyBindingsChange:o=>{this.keyBindings={...o},this.hud.setKeyBindings(this.keyBindings)},onVolumeChange:o=>{this.audio.setMasterVolume(o),this.persistSave()},onTestBell:()=>{this.audio.unlock(),this.audio.playBell()},onResetProgress:()=>this.handleResetProgress()}),this.chunkManager=new xb("./data/osm",{onChunkLoaded:(o,r)=>this.handleChunkLoaded(o,r),onChunkUnloaded:o=>this.handleChunkUnloaded(o)},{loadRadius:1,unloadRadius:2}),window.addEventListener("resize",this.onResize),window.addEventListener("keydown",this.onKeyDown),window.addEventListener("keyup",this.onKeyUp),window.addEventListener("blur",this.onWindowBlur),window.addEventListener("pointerdown",this.onFirstGesture),window.addEventListener("beforeunload",this.onBeforeUnload)}async start(){var u;const t=await this.chunkManager.init(),[e,n,i]=await Promise.all([this.chunkManager.loadAllTrackSegments(),this.chunkManager.loadRoadsNearTracks(),this.chunkManager.loadAllStops()]);this.stops=i.length>0?i:t.stopsSummary,this.allTracks=e,this.allRoads=n;const o=e.length>0?e:[{id:-1,nodeIds:[-1,-2],points:[[0,-200],[0,200]]}];this.trackNetwork=gl.fromRawTracks(o),(u=this.networkReadyResolve)==null||u.call(this);const r=this.trackNetwork.findInitialSpawnPosition({x:205,z:-222},48);this.tramState=jc(r,28);const a=this.trackNetwork.getOrderedActiveRouteStops(r,this.stops);this.timetable.initializeSchedule(a),this.switchVisuals=new zy(this.trackNetwork,this.allTracks),this.scene.add(this.switchVisuals.group),this.signalManager=Go.fromNetworkAndRoads(this.trackNetwork,this.allRoads,this.stops),this.signalVisuals=new Oy(this.signalManager),this.scene.add(this.signalVisuals.group),this.lastPose=null;const l=this.trackNetwork.computeArticulatedPose(this.tramState.position,null);this.lastPose=l,this.prevNosePos={x:l.cabEye.x,z:l.cabEye.z},this.aiTraffic=new yx(this.trackNetwork,this.allRoads,l.joint,{targetCarCount:28,targetTramCount:4}),this.aiTrafficVisuals=new kb,this.scene.add(this.aiTrafficVisuals.group),this.aiTrafficVisuals.sync(this.aiTraffic.getCars(),this.aiTraffic.getTrams());const c=Lh(this.stops,this.allTracks);this.pedestrianSim.registerPlatforms(c),this.pedestrianVisuals=new cy,this.scene.add(this.pedestrianVisuals.group),this.pedestrianSim.step(.016,{tramPos:l.joint,tramNosePos:l.cabEye,tramSpeedMs:0,doorsOpen:!1,activeStopId:null,pose:l}).activeCount>=0&&this.pedestrianVisuals.sync(this.pedestrianSim.getActiveAgents(),0),this.reachableStops=this.trackNetwork.getReachableStops(r,this.stops);const h=this.reachableStops.find(f=>f.name==="Hlavní nádraží")??this.reachableStops[0]??null;this.selectedDestinationName=h?h.name:null,this.hud.setDestinations(this.reachableStops.map(f=>f.name),this.selectedDestinationName),this.tram.setBuseDisplay(this.activeLineNumber,this.activeBuseDestination),this.tram.setHeadlightMode(this.headlightMode),this.applyTimeOfDay(this.timeOfDay),this.tram.updateFromPose(l),this.cameraController.update(l),await this.chunkManager.updatePosition(l.joint.x,l.joint.z),this.lastTimeMs=performance.now(),this.loop(this.lastTimeMs)}getSafeLocalStorage(){try{return typeof window<"u"?window.localStorage:null}catch{return null}}async startLineShift(t,e=24){if(this.audio.unlock(),!this.trackNetwork)return;const n=Mx(t.lineId,t.direction,this.trackNetwork,this.stops);this.activeLineNumber=n.lineNumber,this.activeBuseDestination=n.buseDestination,this.tramState=jc(n.spawnPosition,e),this.controllerNotchIndex=0,this.reverseArmed=!1,this.controls.emergencyBrake=!1,this.lastDoorPhase="closed",this.tram.setDoorsOpen(!1),this.tram.setBuseDisplay(n.lineNumber,n.buseDestination);const i=this.trackNetwork.getOrderedActiveRouteStops(n.spawnPosition,this.stops,4500),o=i.length>0?i:n.orderedRouteStops;if(this.timetable.resetShift(n.lineLabel,o,e),this.driveMode=t.driveMode,this.reachableStops=this.trackNetwork.getReachableStops(n.spawnPosition,this.stops),n.targetStop){const a=this.reachableStops.find(l=>l.name===n.targetStop.name);this.selectedDestinationName=(a==null?void 0:a.name)??n.targetStop.name}this.hud.setDestinations(this.reachableStops.map(a=>a.name),this.selectedDestinationName),this.lastPose=null;const r=this.trackNetwork.computeArticulatedPose(this.tramState.position,null);this.lastPose=r,this.prevNosePos={x:r.cabEye.x,z:r.cabEye.z},this.tram.updateFromPose(r),this.cameraController.update(r),this.applyTimeOfDay(t.timeOfDay),this.hasStartedShift=!0,this.mainMenu.markStarted(),await this.chunkManager.updatePosition(r.joint.x,r.joint.z),this.syncAiRoads(),this.setTemporaryHint(`Zahájena směna: Linka ${n.lineNumber} → ${n.destinationName}`,3e3)}applyTramProfile(t){this.activeTramProfile=Wo(t),this.tram.setTramProfile(t)}async startTakeoverShift(t){this.trackNetwork||await this.networkReadyPromise,this.hasSavedDispecerProgress=!0,this.applyTramProfile(t.modelId);const e=Bx({numberLabel:t.lineNumber,stopIds:[...t.lineStopIds]}),n=t.direction===-1?"reverse":"forward",i=Math.max(8,Math.min(this.activeTramProfile.capacity,t.passengersOnBoard||24));this.takeoverSession={vehicleId:t.vehicleId,vehicleName:t.vehicleName,modelId:t.modelId,lineLabel:t.lineName,distanceDrivenMeters:0,lastPos:null},this.exitDispecerMode(),await this.startLineShift({lineId:e,direction:n,timeOfDay:this.timeOfDay,driveMode:"navigation"},i),this.setTemporaryHint(`Převzato řízení: ${this.activeTramProfile.displayName} (${t.vehicleName}) • Linka ${t.lineNumber}`,3600),this.persistSave(!0)}returnFromTakeoverToDispecer(){if(!this.takeoverSession){this.enterDispecerMode();return}const t=this.timetable.getSnapshot(),e=cd({onTimeStopsServiced:t.onTimeStopsServiced,delayedStopsServiced:t.delayedStopsServiced,passengersServiced:t.totalPassengersServiced,violationsCount:t.violationsCount,distanceDrivenMeters:this.takeoverSession.distanceDrivenMeters});this.best3DScore=Math.max(this.best3DScore,Math.round(t.driverScore));const n=this.takeoverSession;this.takeoverSession=null,this.enterDispecerMode(),this.dispecerScreen.creditTakeoverEarnings(e.totalCzk,t.totalPassengersServiced,n.vehicleId)}persistSave(t=this.hasSavedDispecerProgress){const e={version:1,savedAtIso:new Date().toISOString(),dispecer:t?this.dispecerScreen.exportState():null,best3DScore:this.best3DScore,settings:{touchMode:this.savedTouchMode,timeOfDay:this.timeOfDay,masterVolume:this.audio.getMasterVolume()}};Jx(this.getSafeLocalStorage(),e),this.mainMenu.setSavedProgress($r(e))}handleResetProgress(){Qx(this.getSafeLocalStorage()),this.best3DScore=0,this.hasSavedDispecerProgress=!1,this.takeoverSession=null,this.dispecerScreen.resetGame(),this.mainMenu.setSavedProgress($r(null))}enterDispecerMode(){this.audio.unlock(),this.activeGameMode!=="dispecer"&&(this.minimapBeforeDispecer=this.minimap.isVisible()),this.activeGameMode="dispecer",this.hasStartedShift=!0,this.mainMenu.markStarted(),this.controls.emergencyBrake=!1,this.hud.setVisible(!1),this.minimap.setVisible(!1),this.dispecerScreen.setVisible(!0)}exitDispecerMode(){this.activeGameMode!=="3d"&&(this.activeGameMode="3d",this.dispecerScreen.setVisible(!1),this.hud.setVisible(!0),this.minimap.setVisible(this.minimapBeforeDispecer))}toggleMenu(){if(this.audio.unlock(),this.mainMenu.isVisible()&&!this.hasStartedShift)return;const t=!this.mainMenu.isVisible();t&&this.persistSave(),this.mainMenu.setVisible(t),this.controls.emergencyBrake=!1}toggleMinimap(){this.audio.unlock();const t=this.minimap.toggle();this.setTemporaryHint(t?"Minimapa zapnuta (M)":"Minimapa skryta (M)",1200)}cycleTimeOfDay(){this.audio.unlock();const t=Ex(this.timeOfDay);this.applyTimeOfDay(t),this.persistSave(),this.setTemporaryHint(`Denní doba: ${bs[t].label}`,1500)}applyTimeOfDay(t){this.timeOfDay=t,this.mainMenu.setTimeOfDay(t);const e=bs[t];this.scene.background=new Wt(e.skyHex),this.scene.fog=new Oo(e.fogHex,e.fogNear,e.fogFar),this.hemiLight.color.setHex(e.hemiSkyHex),this.hemiLight.groundColor.setHex(e.hemiGroundHex),this.hemiLight.intensity=e.hemiIntensity,this.sunLight.color.setHex(e.sunHex),this.sunLight.intensity=e.sunIntensity,this.renderer.toneMappingExposure=e.exposure,Zb(e.nightFactor),this.tram.setNightLightingFactor(e.nightFactor)}cycleHeadlights(){this.audio.unlock(),this.headlightMode=Tx(this.headlightMode),this.tram.setHeadlightMode(this.headlightMode),this.setTemporaryHint(`Světla tramvaje: ${Th(this.headlightMode)}`,1400)}updateStreetPointLights(t,e,n){if(n<=.1){for(const r of this.streetPointLights)r.intensity=0;return}const i=[];for(const r of this.chunkGroups.values()){const a=r.userData.lampPositions;if(a)for(const l of a){const c=l.x-t,d=l.z-e,h=c*c+d*d;h<16900&&i.push({x:l.x,z:l.z,distSq:h})}}i.sort((r,a)=>r.distSq-a.distSq);const o=20*n;for(let r=0;r<this.streetPointLights.length;r++){const a=this.streetPointLights[r],l=i[r];l?(a.position.set(l.x,5.7,l.z),a.intensity=o):a.intensity=0}}filterNearChunk(t,e,n=160){const i=e.cx*e.chunkSize-n,o=(e.cx+1)*e.chunkSize+n,r=e.cz*e.chunkSize-n,a=(e.cz+1)*e.chunkSize+n;return t.filter(l=>l.points.some(([c,d])=>c>=i&&c<=o&&d>=r&&d<=a))}syncAiRoads(){if(!this.aiTraffic||!this.tramState)return;const t=this.trackNetwork.computeArticulatedPose(this.tramState.position,this.lastPose),e=this.chunkManager.getLoadedRoads(),n=e.length>0?e:this.allRoads;this.aiTraffic.setActiveRoads(n,t.joint)}handleChunkLoaded(t,e){if(this.chunkGroups.has(t)||this.disposed)return;const n=this.filterNearChunk(this.allTracks,e,160),i=this.filterNearChunk(e.roads.length>0?[...e.roads,...this.allRoads]:this.allRoads,e,160),o=ay(t,e,n,i);this.chunkGroups.set(t,o),this.worldGroup.add(o),this.syncAiRoads()}handleChunkUnloaded(t){const e=this.chunkGroups.get(t);e&&(this.worldGroup.remove(e),yd(e),this.chunkGroups.delete(t),this.syncAiRoads())}toggleCamera(){this.audio.unlock();const t=this.cameraController.toggleMode();this.tram.setCabViewVisibility(t==="cab")}ringBell(){this.audio.unlock(),this.audio.playBell(),this.setTemporaryHint("Zvonek tramvaje",900)}toggleDoors(){this.audio.unlock();const t=this.timetable.requestToggleDoors(this.tramState.speed);if(!t.ok){this.setTemporaryHint(t.message,2400);return}t.event==="opened"?(this.tram.setDoorsOpen(!0),this.setTemporaryHint(t.message,2200)):t.event==="closing_started"&&(this.audio.playDoorWarning(),this.setTemporaryHint(t.message,1500))}toggleNextSwitch(){var i;if(this.audio.unlock(),!this.trackNetwork||!this.tramState)return;const t=this.trackNetwork.toggleNextSwitch(this.tramState.position);if(t.reason==="occupied"){this.setTemporaryHint("Výhybka zablokována – podvozek tramvaje stojí na výhybce",2500);return}if(t.reason==="none_ahead"){this.setTemporaryHint("Žádná výhybka do 150 m před tramvají",2200);return}const e=this.trackNetwork.findUpcomingSwitch(this.tramState.position);(i=this.switchVisuals)==null||i.sync(e!=null&&e.locked?e.switchId:null);const n=this.trackNetwork.getOrderedActiveRouteStops(this.tramState.position,this.stops);if(this.timetable.syncRouteStops(n),t.newDirection){const o=Ho(t.newDirection),r=ml(t.newDirection);this.setTemporaryHint(`Výhybka přehozena: ${o} ${r}`,1600)}}setDriveMode(t){if(this.audio.unlock(),this.driveMode=t,t==="navigation"&&this.trackNetwork&&this.tramState){if(this.reachableStops=this.trackNetwork.getReachableStops(this.tramState.position,this.stops),!this.selectedDestinationName||!this.reachableStops.some(e=>e.name===this.selectedDestinationName)){const e=this.reachableStops.find(n=>n.name==="Hlavní nádraží")??this.reachableStops[0]??null;this.selectedDestinationName=e?e.name:null}this.hud.setDestinations(this.reachableStops.map(e=>e.name),this.selectedDestinationName)}}selectDestination(t){this.selectedDestinationName=t}setTemporaryHint(t,e){this.statusHint=t,this.statusHintUntilMs=performance.now()+e}stepControllerUp(){if(this.lastDoorPhase!=="closed"){this.setTemporaryHint(`Zavřete dveře (${rn(this.keyBindings.toggleDoors)}) před odjezdem`,1800);return}this.controllerNotchIndex=Ur(this.controllerNotchIndex,"step_up"),this.controllerNotchIndex>=0&&(this.reverseArmed=!1)}stepControllerDown(){if(this.lastDoorPhase!=="closed"){this.setTemporaryHint(`Zavřete dveře (${rn(this.keyBindings.toggleDoors)}) před odjezdem`,1800);return}this.controllerNotchIndex=Ur(this.controllerNotchIndex,"step_down"),this.controllerNotchIndex<0&&Math.abs(this.tramState.speed)<=.15&&(this.reverseArmed=!0)}setControllerNeutral(){this.controllerNotchIndex=Ur(this.controllerNotchIndex,"coast_neutral"),this.reverseArmed=!1}setEmergencyBrake(t){this.controls.emergencyBrake=t,t&&(this.controllerNotchIndex=0,this.reverseArmed=!1)}isFallbackCodeUnbound(t){return!Object.values(this.keyBindings).includes(t)}dispose(){var t,e,n,i;this.disposed=!0,cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this.onResize),window.removeEventListener("keydown",this.onKeyDown),window.removeEventListener("keyup",this.onKeyUp),window.removeEventListener("blur",this.onWindowBlur),window.removeEventListener("pointerdown",this.onFirstGesture),window.removeEventListener("beforeunload",this.onBeforeUnload),this.audio.dispose(),this.cameraController.dispose(),this.hud.dispose(),this.dispecerScreen.dispose(),this.minimap.dispose(),this.mainMenu.dispose(),(t=this.switchVisuals)==null||t.dispose(),(e=this.signalVisuals)==null||e.dispose(),(n=this.aiTrafficVisuals)==null||n.dispose(),(i=this.pedestrianVisuals)==null||i.dispose();for(const o of this.chunkGroups.values())yd(o);this.chunkGroups.clear(),this.renderer.dispose()}}const Ml=document.querySelector("#app");if(!Ml)throw new Error("Root element #app not found.");const Fy=new By(Ml);Fy.start().catch(s=>{console.error("Failed to start Ostrava Tram Simulator:",s),Ml.innerHTML=`
    <main style="display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center;color:#fca5a5;">
      <div>
        <h1 style="margin:0 0 8px;">Chyba spuštění simulátoru</h1>
        <p style="margin:0;opacity:0.85;">${s instanceof Error?s.message:String(s)}</p>
      </div>
    </main>
  `});
