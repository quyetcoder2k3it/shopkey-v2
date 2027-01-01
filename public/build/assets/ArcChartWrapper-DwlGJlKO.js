import{d as e,u as t}from"./app-CdIgmisK.js";var g=globalThis,_=g.ShadowRoot&&(g.ShadyCSS===void 0||g.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,i=Symbol(),a=new WeakMap,o=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==i)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(_&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=a.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&a.set(t,e))}return e}toString(){return this.cssText}},s=e=>new o(typeof e==`string`?e:e+``,void 0,i),c=(e,...t)=>new o(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,i),l=(e,t)=>{if(_)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let n of t){let t=document.createElement(`style`),r=g.litNonce;r!==void 0&&t.setAttribute(`nonce`,r),t.textContent=n.cssText,e.appendChild(t)}},u=_?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return s(t)})(e):e,{is:d,defineProperty:f,getOwnPropertyDescriptor:p,getOwnPropertyNames:m,getOwnPropertySymbols:h,getPrototypeOf:ee}=Object,n=globalThis,r=n.trustedTypes,v=r?r.emptyScript:``,y=n.reactiveElementPolyfillSupport,b=(e,t)=>e,x={toAttribute(e,t){switch(t){case Boolean:e=e?v:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},te=(e,t)=>!d(e,t),ne={attribute:!0,type:String,converter:x,reflect:!1,useDefault:!1,hasChanged:te};Symbol.metadata??=Symbol(`metadata`),n.litPropertyMetadata??=new WeakMap;var S=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ne){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&f(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=p(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ne}static _$Ei(){if(this.hasOwnProperty(b(`elementProperties`)))return;let e=ee(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(b(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(b(`properties`))){let e=this.properties,t=[...m(e),...h(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(u(e))}else e!==void 0&&t.push(u(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return l(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?x:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?x:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??te)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{(e=this.shouldUpdate(t))?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};S.elementStyles=[],S.shadowRootOptions={mode:`open`},S[b(`elementProperties`)]=new Map,S[b(`finalized`)]=new Map,y?.({ReactiveElement:S}),(n.reactiveElementVersions??=[]).push(`2.1.2`);var re=globalThis,ie=e=>e,C=re.trustedTypes,ae=C?C.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,oe=`$lit$`,w=`lit$${Math.random().toFixed(9).slice(2)}$`,se=`?`+w,ce=`<${se}>`,T=document,E=()=>T.createComment(``),D=e=>e===null||typeof e!=`object`&&typeof e!=`function`,O=Array.isArray,k=`[ 	
\f\r]`,A=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,le=/-->/g,ue=/>/g,j=RegExp(`>|${k}(?:([^\\s"'>=/]+)(${k}*=${k}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,`g`),de=/'/g,et=/"/g,tt=/^(?:script|style|textarea|title)$/i,nt=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),M=nt(1),N=nt(2),P=Symbol.for(`lit-noChange`),F=Symbol.for(`lit-nothing`),rt=new WeakMap,I=T.createTreeWalker(T,129);function it(e,t){if(!O(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return ae===void 0?t:ae.createHTML(t)}var at=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=A;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,(c=o.exec(n))!==null);)u=o.lastIndex,o===A?c[1]===`!--`?o=le:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=j):(tt.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=j):o=ue:o===j?c[0]===`>`?(o=i??A,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?j:c[3]===`"`?et:de):o===et||o===de?o=j:o===le||o===ue?o=A:(o=j,i=void 0);let d=o===j&&e[t+1].startsWith(`/>`)?` `:``;a+=o===A?n+ce:l>=0?(r.push(s),n.slice(0,l)+oe+n.slice(l)+w+d):n+w+(l===-2?t:d)}return[it(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},L=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=at(t,n);if(this.el=e.createElement(l,r),I.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=I.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(oe)){let t=u[o++],n=i.getAttribute(e).split(w),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?st:r[1]===`?`?ct:r[1]===`@`?lt:B}),i.removeAttribute(e)}else e.startsWith(w)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(tt.test(i.tagName)){let e=i.textContent.split(w),t=e.length-1;if(t>0){i.textContent=C?C.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],E()),I.nextNode(),c.push({type:2,index:++a});i.append(e[t],E())}}}else if(i.nodeType===8){if(i.data===se)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(w,e+1))!==-1;)c.push({type:7,index:a}),e+=w.length-1}}a++}}static createElement(e,t){let n=T.createElement(`template`);return n.innerHTML=e,n}};function R(e,t,n=e,r){if(t===P)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=D(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e))._$AT(e,n,r),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=R(e,i._$AS(e,t.values),i,r)),t}var ot=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??T).importNode(t,!0);I.currentNode=r;let i=I.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new z(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new ut(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=I.nextNode(),a++)}return I.currentNode=T,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},z=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=F,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=R(this,e,t),D(e)?e===F||e==null||e===``?(this._$AH!==F&&this._$AR(),this._$AH=F):e!==this._$AH&&e!==P&&this._(e):e._$litType$===void 0?e.nodeType===void 0?(e=>O(e)||typeof e?.[Symbol.iterator]==`function`)(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==F&&D(this._$AH)?this._$AA.nextSibling.data=e:this.T(T.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=L.createElement(it(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new ot(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=rt.get(e.strings);return t===void 0&&rt.set(e.strings,t=new L(e)),t}k(t){O(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(E()),this.O(E()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=ie(e).nextSibling;ie(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},B=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=F,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=F}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=R(this,e,t,0),(a=!D(e)||e!==this._$AH&&e!==P)&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)(s=R(this,r[n+o],t,o))===P&&(s=this._$AH[o]),a||=!D(s)||s!==this._$AH[o],s===F?e=F:e!==F&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===F?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},st=class extends B{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===F?void 0:e}},ct=class extends B{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==F)}},lt=class extends B{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=R(this,e,t,0)??F)===P)return;let n=this._$AH,r=e===F&&n!==F||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==F&&(n===F||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ut=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){R(this,e)}};(0,re.litHtmlPolyfillSupport)?.(L,z),(re.litHtmlVersions??=[]).push(`3.3.3`);var dt=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new z(t.insertBefore(E(),e),e,void 0,n??{})}return i._$AI(e),i},V=globalThis,H=class extends S{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=dt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return P}};H._$litElement$=!0,H.finalized=!0,V.litElementHydrateSupport?.({LitElement:H}),(0,V.litElementPolyfillSupport)?.({LitElement:H}),(V.litElementVersions??=[]).push(`4.2.2`);var en=c`
    /* Generated from shared/tokens.js by scripts/generate/host-tokens.js. */
    /* Shadow-local compositions only; all public tokens inherit natively from :root. */

    /* Font role compositions: re-evaluate inherited --font-*-family / --font-*-fallback slots. */
    --font-body: var(--font-body-family, 'Isophase Sans'), var(--font-body-fallback, system-ui, sans-serif);
    --font-label: var(--font-label-family, 'Isophase Mono'), var(--font-label-fallback, ui-monospace, monospace);
    --font-mono: var(--font-mono-family, 'Isophase Mono'), var(--font-mono-fallback, ui-monospace, monospace);
    --font-quote: var(--font-quote-family, Georgia), var(--font-quote-fallback, serif);
    --font-display: var(--font-display-family, var(--font-body-family, 'Isophase Sans')), var(--font-display-fallback, var(--font-body-fallback, system-ui, sans-serif));

    /* Private mirrors: components read these, consumers override --text-*. */
    --_text-xs: var(--text-xs, 13px);
    --_text-sm: var(--text-sm, 16px);
    --_text-md: var(--text-md, 17px);
    --_text-lg: var(--text-lg, clamp(18px, 1.5vw, 20px));
    --_text-xl: var(--text-xl, clamp(22px, 2.5vw, 26px));
    --_text-2xl: var(--text-2xl, clamp(28px, 3vw, 36px));
    --_text-3xl: var(--text-3xl, clamp(36px, 5vw, 52px));

    /* Status glow (reads shadow-private --_status-rgb + inherited alpha / minimal hook) */
    --glow-status: var(--_arc-glow-status, 0 0 12px rgba(var(--_status-rgb), var(--glow-status-alpha, 0.15)));

    /* Lobes of light (read per-host --lobe-rgb / --lobe-alpha / --lobe-axis / minimal hook) */
    --lobe-line: var(--_arc-lobe-line, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1)), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0)));
    --lobe-start: var(--_arc-lobe-start, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1)), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0)));
    --lobe-end: var(--_arc-lobe-end, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1))));
    --lobe-ambient: var(--_arc-lobe-ambient, radial-gradient(var(--lobe-shape, ellipse), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 0.08)) 0%, rgba(var(--lobe-rgb, var(--border-default-rgb)), 0) var(--lobe-extent, 70%)));
`,U=new WeakMap;function tn(e=typeof document<`u`?document:null){if(!e||typeof e.createElement!=`function`||U.get(e)?.isConnected)return;let t=e.querySelector?.(`[data-arc-defaults]`);if(t){U.set(e,t);return}let n=e.head||e.documentElement;if(n)try{let t=e.createElement(`style`);t.setAttribute(`data-arc-defaults`,``),t.textContent=`@layer arc-defaults {
  :root {
    --bg-deep: rgb(3, 3, 7);
    --bg-surface: rgb(10, 10, 15);
    --bg-base: rgb(10, 10, 15);
    --bg-card: rgb(13, 13, 18);
    --bg-elevated: rgb(17, 17, 22);
    --text-primary: rgb(232, 232, 236);
    --text-secondary: rgb(150, 152, 162);
    --text-muted: rgb(142, 142, 155);
    --text-ghost: rgb(133, 133, 154);
    --border-subtle: rgb(24, 24, 30);
    --border-default: rgb(34, 34, 41);
    --border-bright: rgb(51, 51, 64);
    --accent-primary: rgb(77, 126, 247);
    --accent-secondary: rgb(148, 104, 255);
    --_brand-primary: var(--accent-primary);
    --_brand-secondary: var(--accent-secondary);
    --accent-primary-rgb: 77, 126, 247;
    --accent-secondary-rgb: 148, 104, 255;
    --text-primary-rgb: 232, 232, 236;
    --text-muted-rgb: 142, 142, 155;
    --border-default-rgb: 34, 34, 41;
    --color-error-rgb: 240, 69, 69;
    --white-rgb: 255, 255, 255;
    --black-rgb: 0, 0, 0;
    --accent-primary-subtle: rgba(var(--accent-primary-rgb), 0.06);
    --accent-primary-border: rgba(var(--accent-primary-rgb), 0.12);
    --accent-primary-glow: rgba(var(--accent-primary-rgb), 0.2);
    --accent-primary-ring: rgba(var(--accent-primary-rgb), 0.15);
    --accent-secondary-subtle: rgba(var(--accent-secondary-rgb), 0.06);
    --accent-secondary-border: rgba(var(--accent-secondary-rgb), 0.12);
    --accent-secondary-glow: rgba(var(--accent-secondary-rgb), 0.2);
    --color-success: rgb(52, 211, 153);
    --color-success-rgb: 52, 211, 153;
    --color-error: rgb(240, 69, 69);
    --color-error-subtle: rgba(var(--color-error-rgb), 0.1);
    --color-warning: rgb(245, 158, 11);
    --color-warning-rgb: 245, 158, 11;
    --color-warning-subtle: rgba(var(--color-warning-rgb), 0.1);
    --color-info: rgb(59, 130, 246);
    --color-info-rgb: 59, 130, 246;
    --color-info-subtle: rgba(var(--color-info-rgb), 0.1);
    --chart-1: #4d7ef7;
    --chart-2: #ea580c;
    --chart-3: #0d9488;
    --chart-4: #8b5cf6;
    --chart-5: #db2777;
    --chart-6: #65a30d;
    --chart-1-rgb: 77, 126, 247;
    --chart-2-rgb: 234, 88, 12;
    --chart-3-rgb: 13, 148, 136;
    --chart-4-rgb: 139, 92, 246;
    --chart-5-rgb: 219, 39, 119;
    --chart-6-rgb: 101, 163, 13;
    --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.2);
    --shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.2), 0 1px 2px rgba(0, 0, 0, 0.15);
    --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.25), 0 2px 4px rgba(0, 0, 0, 0.15);
    --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.3), 0 4px 8px rgba(0, 0, 0, 0.15);
    --shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.35), 0 8px 16px rgba(0, 0, 0, 0.15);
    --shadow-overlay: 0 8px 32px rgba(0, 0, 0, 0.4);
    --shadow-inset: inset 0 1px 3px rgba(0, 0, 0, 0.25);
    --z-base: 0;
    --z-sticky: 100;
    --z-chrome: 200;
    --z-dropdown: 1000;
    --z-tooltip: 1100;
    --z-overlay: 1200;
    --z-modal: 1300;
    --z-toast: 1400;
    --z-max: 9999;
    --breakpoint-xs: 480px;
    --breakpoint-sm: 640px;
    --breakpoint-md: 768px;
    --breakpoint-lg: 1024px;
    --breakpoint-xl: 1280px;
    --breakpoint-2xl: 1536px;
    --opacity-disabled: 0.5;
    --opacity-muted: 0.6;
    --opacity-hover: 0.8;
    --opacity-visible: 1;
    --font-body-family: 'Isophase Sans';
    --font-body-fallback: system-ui, sans-serif;
    --font-body-weight: 500;
    --font-body: var(--font-body-family), var(--font-body-fallback);
    --font-label-family: 'Isophase Mono';
    --font-label-fallback: ui-monospace, monospace;
    --font-label-weight: 600;
    --font-label: var(--font-label-family), var(--font-label-fallback);
    --font-mono-family: 'Isophase Mono';
    --font-mono-fallback: ui-monospace, monospace;
    --font-mono-weight: 400;
    --font-mono: var(--font-mono-family), var(--font-mono-fallback);
    --font-display-family: var(--font-body-family);
    --font-display-fallback: var(--font-body-fallback);
    --font-display-weight: 500;
    --font-display: var(--font-display-family), var(--font-display-fallback);
    --font-quote-family: Georgia;
    --font-quote-fallback: serif;
    --font-quote-weight: 200;
    --font-quote: var(--font-quote-family), var(--font-quote-fallback);
    --font-accent: var(--font-label);
    --text-xs: 13px;
    --text-sm: 16px;
    --text-md: 17px;
    --text-lg: clamp(18px, 1.5vw, 20px);
    --text-xl: clamp(22px, 2.5vw, 26px);
    --text-2xl: clamp(28px, 3vw, 36px);
    --text-3xl: clamp(36px, 5vw, 52px);
    --_text-xs: var(--text-xs);
    --_text-sm: var(--text-sm);
    --_text-md: var(--text-md);
    --_text-lg: var(--text-lg);
    --_text-xl: var(--text-xl);
    --_text-2xl: var(--text-2xl);
    --_text-3xl: var(--text-3xl);
    --display-xl-size: var(--text-3xl);
    --display-xl-weight: var(--font-display-weight);
    --display-xl-spacing: -1px;
    --heading-size: var(--text-xl);
    --heading-weight: var(--font-display-weight);
    --heading-lh: 1.2;
    --body-size: var(--text-md);
    --body-weight: var(--font-body-weight);
    --body-lh: 1.7;
    --wordmark-size: clamp(20px, 2.5vw, 28px);
    --wordmark-weight: var(--font-display-weight);
    --wordmark-spacing: clamp(8px, 1.2vw, 14px);
    --glyph-lh: 1;
    --ui-lh: 1.4;
    --ui-size: 14px;
    --numeral-size: clamp(24px, 3vw, 36px);
    --numeral-weight: 200;
    --label-size: var(--text-xs);
    --label-weight: var(--font-label-weight);
    --label-spacing: 1px;
    --section-title-size: var(--label-size);
    --section-title-weight: var(--label-weight);
    --section-title-spacing: var(--label-spacing);
    --ui-accent-size: 16px;
    --ui-accent-weight: var(--font-label-weight);
    --ui-accent-spacing: 0.5px;
    --code-size: 14px;
    --code-lh: 1.8;
    --label-inline-size: 12px;
    --label-inline-spacing: 0.5px;
    --field-weight: 400;
    --touch-min: 24px;
    --touch-pad: 4px;
    --space-xs: 4px;
    --space-sm: 8px;
    --space-md: 16px;
    --space-lg: 24px;
    --space-xl: 40px;
    --space-2xl: 64px;
    --space-3xl: 96px;
    --space-4xl: 128px;
    --radius-xs: 2px;
    --radius-sm: 4px;
    --radius-md: 10px;
    --radius-lg: 14px;
    --radius-xl: 20px;
    --radius-full: 9999px;
    --radius-control: 9999px;
    --corner-shape: round;
    --control-corner-shape: round;
    --_sq-br: 1;
    --_sq-ring-display: none;
    --_sq-overflow: hidden;
    --_sq-overflow-clip: clip;
    --_sq-shadow-overlay: none;
    --_sq-shadow-lg: none;
    --_sq-clip-xs: none;
    --_sq-clip-sm: none;
    --_sq-clip-md: none;
    --_sq-clip-lg: none;
    --_sq-clip-lg-in: none;
    --_sq-clip-xl: none;
    --_sq-ring-sm: none;
    --_sq-ring-md: none;
    --_sq-ring-lg: none;
    --_sq-ring-xl: none;
    --_sq-focus-filter: none;
    --_sq-ctrl-br: 1;
    --_sq-ctrl-ring-display: none;
    --_sq-ctrl-clip: none;
    --_sq-ctrl-clip-in: none;
    --_sq-ctrl-ring: none;
    --_sq-ctrl-ring-in: none;
    --transition-fast: var(--duration-fast) var(--ease-standard);
    --transition-base: var(--duration-base) var(--ease-standard);
    --transition-slow: var(--duration-slow) var(--ease-standard);
    --transition-enter: var(--duration-enter) var(--ease-out);
    --transition-exit: var(--duration-exit) var(--ease-in);
    --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
    --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
    --ease-in: cubic-bezier(0.7, 0, 0.84, 0);
    --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
    --duration-fast: 120ms;
    --duration-base: 200ms;
    --duration-slow: 400ms;
    --duration-enter: 500ms;
    --duration-exit: 300ms;
    --ease-out-expo: var(--ease-out);
    --ease-in-out: var(--ease-standard);
    --gradient-display-text: linear-gradient(135deg, var(--text-primary) 0%, var(--text-muted) 100%);
    --gradient-accent-text: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary));
    --gradient-divider: linear-gradient(90deg, rgba(var(--border-default-rgb), 0), rgb(var(--border-default-rgb)), rgba(var(--border-default-rgb), 0));
    --gradient-divider-glow: linear-gradient(90deg, rgba(var(--accent-primary-rgb),0), rgba(var(--accent-primary-rgb),0.2), rgba(var(--accent-secondary-rgb),0.12), rgba(var(--accent-secondary-rgb),0));
    --gradient-page-ambient: radial-gradient(ellipse, rgba(255, 255, 255,0.015) 0%, rgba(255, 255, 255,0) 70%);
    --gradient-sunset: linear-gradient(135deg, #ff6b6b, #ffa500, #ff4757);
    --gradient-ocean: linear-gradient(135deg, #00d2ff, #3a7bd5, #6dd5fa);
    --orb-close: #ff5f57;
    --orb-minimize: #febc2e;
    --orb-maximize: #28c840;
    --glow-white: 0 0 6px rgba(var(--text-primary-rgb),0.6), 0 0 18px rgba(var(--text-primary-rgb),0.25), 0 0 40px rgba(var(--text-primary-rgb),0.1);
    --glow-primary: 0 0 8px rgba(var(--accent-primary-rgb),0.9), 0 0 20px rgba(var(--accent-primary-rgb),0.5), 0 0 44px rgba(var(--accent-primary-rgb),0.25), 0 0 80px rgba(var(--accent-primary-rgb),0.1);
    --glow-secondary: 0 0 8px rgba(var(--accent-secondary-rgb),0.9), 0 0 20px rgba(var(--accent-secondary-rgb),0.4), 0 0 40px rgba(var(--accent-secondary-rgb),0.15);
    --lobe-line: var(--_arc-lobe-line, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1)), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0)));
    --lobe-start: var(--_arc-lobe-start, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1)), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0)));
    --lobe-end: var(--_arc-lobe-end, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1))));
    --lobe-ambient: var(--_arc-lobe-ambient, radial-gradient(var(--lobe-shape, ellipse), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 0.08)) 0%, rgba(var(--lobe-rgb, var(--border-default-rgb)), 0) var(--lobe-extent, 70%)));
    --glow-line-white: linear-gradient(90deg, rgba(var(--text-primary-rgb),0), rgba(var(--text-primary-rgb),0.35), rgba(var(--text-primary-rgb),0));
    --glow-line-blue: linear-gradient(90deg, rgba(var(--accent-primary-rgb),0), rgba(var(--accent-primary-rgb),0.7), rgba(var(--accent-primary-rgb),0));
    --glow-line-gradient: linear-gradient(90deg, rgba(var(--accent-primary-rgb),0), var(--accent-primary), var(--accent-secondary), rgba(var(--accent-secondary-rgb),0));
    --glow-xs: 0 0 6px rgba(var(--accent-primary-rgb), 0.3);
    --glow-sm: 0 0 8px rgba(var(--accent-primary-rgb), 0.3);
    --glow-md: 0 0 12px rgba(var(--accent-primary-rgb), 0.25);
    --glow-status-alpha: 0.15;
    --glow-hover: 0 0 12px rgba(var(--accent-primary-rgb), 0.15);
    --glow-card-hover: 0 0 20px rgba(var(--accent-primary-rgb),0.08), 0 0 40px rgba(var(--accent-secondary-rgb),0.04);
    --gradient-border-glow: linear-gradient(135deg, rgba(var(--accent-primary-rgb),0.15), rgba(var(--accent-secondary-rgb),0.1), rgba(var(--accent-primary-rgb),0.05));
    --gradient-ambient: radial-gradient(circle at 15% 85%, rgba(var(--accent-primary-rgb),0.04) 0%, rgba(var(--accent-primary-rgb),0) 50%), radial-gradient(circle at 85% 15%, rgba(var(--accent-secondary-rgb),0.03) 0%, rgba(var(--accent-secondary-rgb),0) 50%);
    --focus-ring: 0 0 0 1px rgba(var(--accent-primary-rgb),0.25);
    --focus-glow: 0 0 0 1px rgba(var(--accent-primary-rgb),0.2), 0 0 6px rgba(var(--accent-primary-rgb),0.35), 0 0 16px rgba(var(--accent-primary-rgb),0.2), 0 0 40px rgba(var(--accent-secondary-rgb),0.12);
    --focus-error: 0 0 0 2px var(--surface-base), 0 0 0 4px var(--color-error), 0 0 16px rgba(var(--color-error-rgb), 0.2);
    --focus-inset: inset 0 0 0 2px var(--interactive);
    --focus-thumb: 0 0 8px rgba(var(--interactive-rgb), 0.5), 0 0 20px rgba(var(--interactive-rgb), 0.25);
    --max-width: 1120px;
    --max-width-sm: 720px;
    --nav-height: 64px;
    --nav-row-inset: var(--space-sm);
    --bg-hover: rgba(255, 255, 255, 0.04);
    --overlay-backdrop: rgba(0, 0, 0, 0.6);
    --accent-text-mix: 0%;
    --on-accent: var(--surface-base);
    --interactive: var(--accent-primary);
    --interactive-rgb: var(--accent-primary-rgb);
    --interactive-hover: var(--glow-hover);
    --interactive-active: var(--glow-primary);
    --interactive-focus: var(--focus-glow);
    --interactive-focus-ring: var(--focus-ring);
    --interactive-focus-error: var(--focus-error);
    --interactive-focus-inset: var(--focus-inset);
    --interactive-focus-thumb: var(--focus-thumb);
    --interactive-muted: var(--text-ghost);
    --surface-base: var(--bg-deep);
    --surface-primary: var(--bg-surface);
    --surface-raised: var(--bg-card);
    --surface-overlay: var(--bg-elevated);
    --surface-hover: var(--bg-hover);
    --divider: var(--border-subtle);
    --divider-glow: var(--glow-line-gradient);
    --feedback-error-subtle: var(--color-error-subtle);
    --feedback-error-border: rgba(var(--color-error-rgb), 0.2);
    --feedback-error-glow: 0 0 12px rgba(var(--color-error-rgb), 0.15);
    --feedback-success-subtle: rgba(var(--color-success-rgb), 0.1);
    --feedback-success-border: rgba(var(--color-success-rgb), 0.2);
    --feedback-success-glow: 0 0 12px rgba(var(--color-success-rgb), 0.15);
    --feedback-warning-subtle: var(--color-warning-subtle);
    --feedback-warning-border: rgba(var(--color-warning-rgb), 0.2);
    --feedback-warning-glow: 0 0 12px rgba(var(--color-warning-rgb), 0.15);
    --feedback-info-subtle: var(--color-info-subtle);
    --feedback-info-border: rgba(var(--color-info-rgb), 0.2);
    --feedback-info-glow: 0 0 12px rgba(var(--color-info-rgb), 0.15);
  }

  [data-corners="round"] {
    --corner-shape: round;
    --control-corner-shape: round;
    --radius-xs: 2px;
    --radius-sm: 4px;
    --radius-md: 10px;
    --radius-lg: 14px;
    --radius-xl: 20px;
    --radius-control: 9999px;
    --_sq-br: 1;
    --_sq-ring-display: none;
    --_sq-overflow: hidden;
    --_sq-overflow-clip: clip;
    --_sq-shadow-overlay: none;
    --_sq-shadow-lg: none;
    --_sq-clip-xs: none;
    --_sq-clip-sm: none;
    --_sq-clip-md: none;
    --_sq-clip-lg: none;
    --_sq-clip-lg-in: none;
    --_sq-clip-xl: none;
    --_sq-ring-sm: none;
    --_sq-ring-md: none;
    --_sq-ring-lg: none;
    --_sq-ring-xl: none;
    --_sq-focus-filter: none;
    --_sq-ctrl-br: 1;
    --_sq-ctrl-ring-display: none;
    --_sq-ctrl-clip: none;
    --_sq-ctrl-clip-in: none;
    --_sq-ctrl-ring: none;
    --_sq-ctrl-ring-in: none;
  }

  [data-corners="rounded"] {
    --corner-shape: round;
    --control-corner-shape: round;
    --radius-xs: 2px;
    --radius-sm: 4px;
    --radius-md: 10px;
    --radius-lg: 14px;
    --radius-xl: 20px;
    --radius-control: 10px;
    --_sq-br: 1;
    --_sq-ring-display: none;
    --_sq-overflow: hidden;
    --_sq-overflow-clip: clip;
    --_sq-shadow-overlay: none;
    --_sq-shadow-lg: none;
    --_sq-clip-xs: none;
    --_sq-clip-sm: none;
    --_sq-clip-md: none;
    --_sq-clip-lg: none;
    --_sq-clip-lg-in: none;
    --_sq-clip-xl: none;
    --_sq-ring-sm: none;
    --_sq-ring-md: none;
    --_sq-ring-lg: none;
    --_sq-ring-xl: none;
    --_sq-focus-filter: none;
    --_sq-ctrl-br: 1;
    --_sq-ctrl-ring-display: none;
    --_sq-ctrl-clip: none;
    --_sq-ctrl-clip-in: none;
    --_sq-ctrl-ring: none;
    --_sq-ctrl-ring-in: none;
  }

  [data-corners="squircle"] {
    --corner-shape: superellipse(1.55);
    --control-corner-shape: superellipse(1.55);
    --radius-control: 10px;
  }

  @supports (corner-shape: superellipse(1.55)) {
    [data-corners="squircle"] {
      --radius-xs: 3px;
      --radius-sm: 5px;
      --radius-md: 12px;
      --radius-lg: 18px;
      --radius-xl: 25px;
      --radius-control: 12px;
    }
  }

  @supports (not (corner-shape: superellipse(1.55))) and (clip-path: shape(from 0 0, close)) {
    [data-corners="squircle"] {
      --radius-xs: 3px;
      --radius-sm: 5px;
      --radius-md: 12px;
      --radius-lg: 18px;
      --radius-xl: 25px;
      --radius-control: 12px;
      --_sq-br: 0;
      --_sq-ring-display: block;
      --_sq-overflow: visible;
      --_sq-overflow-clip: visible;
      --_sq-shadow-overlay: drop-shadow(0 10px 24px color-mix(in srgb, var(--overlay-backdrop) 72%, transparent));
      --_sq-shadow-lg: drop-shadow(0 16px 32px color-mix(in srgb, var(--overlay-backdrop) 52%, transparent));
      --_sq-clip-xs: shape(from min(var(--radius-xs), 50%) 0, hline to calc(100% - min(var(--radius-xs), 50%)), curve to 100% min(var(--radius-xs), 50%) with calc(100% - calc(min(var(--radius-xs), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-xs), 50%) * 0.23), vline to calc(100% - min(var(--radius-xs), 50%)), curve to calc(100% - min(var(--radius-xs), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-xs), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-xs), 50%) * 0.23)) 100%, hline to min(var(--radius-xs), 50%), curve to 0 calc(100% - min(var(--radius-xs), 50%)) with calc(min(var(--radius-xs), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-xs), 50%) * 0.23)), vline to min(var(--radius-xs), 50%), curve to min(var(--radius-xs), 50%) 0 with 0 calc(min(var(--radius-xs), 50%) * 0.23) / calc(min(var(--radius-xs), 50%) * 0.23) 0, close);
      --_sq-clip-sm: shape(from min(var(--radius-sm), 50%) 0, hline to calc(100% - min(var(--radius-sm), 50%)), curve to 100% min(var(--radius-sm), 50%) with calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-sm), 50%) * 0.23), vline to calc(100% - min(var(--radius-sm), 50%)), curve to calc(100% - min(var(--radius-sm), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) 100%, hline to min(var(--radius-sm), 50%), curve to 0 calc(100% - min(var(--radius-sm), 50%)) with calc(min(var(--radius-sm), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)), vline to min(var(--radius-sm), 50%), curve to min(var(--radius-sm), 50%) 0 with 0 calc(min(var(--radius-sm), 50%) * 0.23) / calc(min(var(--radius-sm), 50%) * 0.23) 0, close);
      --_sq-clip-md: shape(from min(var(--radius-md), 50%) 0, hline to calc(100% - min(var(--radius-md), 50%)), curve to 100% min(var(--radius-md), 50%) with calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-md), 50%) * 0.23), vline to calc(100% - min(var(--radius-md), 50%)), curve to calc(100% - min(var(--radius-md), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) 100%, hline to min(var(--radius-md), 50%), curve to 0 calc(100% - min(var(--radius-md), 50%)) with calc(min(var(--radius-md), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-md), 50%) * 0.23)), vline to min(var(--radius-md), 50%), curve to min(var(--radius-md), 50%) 0 with 0 calc(min(var(--radius-md), 50%) * 0.23) / calc(min(var(--radius-md), 50%) * 0.23) 0, close);
      --_sq-clip-lg: shape(from min(var(--radius-lg), 50%) 0, hline to calc(100% - min(var(--radius-lg), 50%)), curve to 100% min(var(--radius-lg), 50%) with calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-lg), 50%) * 0.23), vline to calc(100% - min(var(--radius-lg), 50%)), curve to calc(100% - min(var(--radius-lg), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) 100%, hline to min(var(--radius-lg), 50%), curve to 0 calc(100% - min(var(--radius-lg), 50%)) with calc(min(var(--radius-lg), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)), vline to min(var(--radius-lg), 50%), curve to min(var(--radius-lg), 50%) 0 with 0 calc(min(var(--radius-lg), 50%) * 0.23) / calc(min(var(--radius-lg), 50%) * 0.23) 0, close);
      --_sq-clip-lg-in: shape(from min(max(0px, calc(var(--radius-lg) - 1px)), 50%) 0, hline to calc(100% - min(max(0px, calc(var(--radius-lg) - 1px)), 50%)), curve to 100% min(max(0px, calc(var(--radius-lg) - 1px)), 50%) with calc(100% - calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23)) 0 / 100% calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23), vline to calc(100% - min(max(0px, calc(var(--radius-lg) - 1px)), 50%)), curve to calc(100% - min(max(0px, calc(var(--radius-lg) - 1px)), 50%)) 100% with 100% calc(100% - calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23)) / calc(100% - calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23)) 100%, hline to min(max(0px, calc(var(--radius-lg) - 1px)), 50%), curve to 0 calc(100% - min(max(0px, calc(var(--radius-lg) - 1px)), 50%)) with calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23) 100% / 0 calc(100% - calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23)), vline to min(max(0px, calc(var(--radius-lg) - 1px)), 50%), curve to min(max(0px, calc(var(--radius-lg) - 1px)), 50%) 0 with 0 calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23) / calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23) 0, close);
      --_sq-clip-xl: shape(from min(var(--radius-xl), 50%) 0, hline to calc(100% - min(var(--radius-xl), 50%)), curve to 100% min(var(--radius-xl), 50%) with calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-xl), 50%) * 0.23), vline to calc(100% - min(var(--radius-xl), 50%)), curve to calc(100% - min(var(--radius-xl), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) 100%, hline to min(var(--radius-xl), 50%), curve to 0 calc(100% - min(var(--radius-xl), 50%)) with calc(min(var(--radius-xl), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)), vline to min(var(--radius-xl), 50%), curve to min(var(--radius-xl), 50%) 0 with 0 calc(min(var(--radius-xl), 50%) * 0.23) / calc(min(var(--radius-xl), 50%) * 0.23) 0, close);
      --_sq-ring-sm: shape(evenodd from min(var(--radius-sm), 50%) 0, hline to calc(100% - min(var(--radius-sm), 50%)), curve to 100% min(var(--radius-sm), 50%) with calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-sm), 50%) * 0.23), vline to calc(100% - min(var(--radius-sm), 50%)), curve to calc(100% - min(var(--radius-sm), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) 100%, hline to min(var(--radius-sm), 50%), curve to 0 calc(100% - min(var(--radius-sm), 50%)) with calc(min(var(--radius-sm), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)), vline to min(var(--radius-sm), 50%), curve to min(var(--radius-sm), 50%) 0 with 0 calc(min(var(--radius-sm), 50%) * 0.23) / calc(min(var(--radius-sm), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
      --_sq-ring-md: shape(evenodd from min(var(--radius-md), 50%) 0, hline to calc(100% - min(var(--radius-md), 50%)), curve to 100% min(var(--radius-md), 50%) with calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-md), 50%) * 0.23), vline to calc(100% - min(var(--radius-md), 50%)), curve to calc(100% - min(var(--radius-md), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) 100%, hline to min(var(--radius-md), 50%), curve to 0 calc(100% - min(var(--radius-md), 50%)) with calc(min(var(--radius-md), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-md), 50%) * 0.23)), vline to min(var(--radius-md), 50%), curve to min(var(--radius-md), 50%) 0 with 0 calc(min(var(--radius-md), 50%) * 0.23) / calc(min(var(--radius-md), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
      --_sq-ring-lg: shape(evenodd from min(var(--radius-lg), 50%) 0, hline to calc(100% - min(var(--radius-lg), 50%)), curve to 100% min(var(--radius-lg), 50%) with calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-lg), 50%) * 0.23), vline to calc(100% - min(var(--radius-lg), 50%)), curve to calc(100% - min(var(--radius-lg), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) 100%, hline to min(var(--radius-lg), 50%), curve to 0 calc(100% - min(var(--radius-lg), 50%)) with calc(min(var(--radius-lg), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)), vline to min(var(--radius-lg), 50%), curve to min(var(--radius-lg), 50%) 0 with 0 calc(min(var(--radius-lg), 50%) * 0.23) / calc(min(var(--radius-lg), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
      --_sq-ring-xl: shape(evenodd from min(var(--radius-xl), 50%) 0, hline to calc(100% - min(var(--radius-xl), 50%)), curve to 100% min(var(--radius-xl), 50%) with calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-xl), 50%) * 0.23), vline to calc(100% - min(var(--radius-xl), 50%)), curve to calc(100% - min(var(--radius-xl), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) 100%, hline to min(var(--radius-xl), 50%), curve to 0 calc(100% - min(var(--radius-xl), 50%)) with calc(min(var(--radius-xl), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)), vline to min(var(--radius-xl), 50%), curve to min(var(--radius-xl), 50%) 0 with 0 calc(min(var(--radius-xl), 50%) * 0.23) / calc(min(var(--radius-xl), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
      --_sq-focus-filter: drop-shadow(0 0 1px var(--interactive)) drop-shadow(0 0 5px rgba(var(--interactive-rgb), 0.7));
      --_sq-ctrl-br: 0;
      --_sq-ctrl-ring-display: block;
      --_sq-ctrl-clip: shape(from min(var(--radius-control), 50%) 0, hline to calc(100% - min(var(--radius-control), 50%)), curve to 100% min(var(--radius-control), 50%) with calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-control), 50%) * 0.23), vline to calc(100% - min(var(--radius-control), 50%)), curve to calc(100% - min(var(--radius-control), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) 100%, hline to min(var(--radius-control), 50%), curve to 0 calc(100% - min(var(--radius-control), 50%)) with calc(min(var(--radius-control), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-control), 50%) * 0.23)), vline to min(var(--radius-control), 50%), curve to min(var(--radius-control), 50%) 0 with 0 calc(min(var(--radius-control), 50%) * 0.23) / calc(min(var(--radius-control), 50%) * 0.23) 0, close);
      --_sq-ctrl-clip-in: shape(from min(max(0px, calc(var(--radius-control) - 3px)), 50%) 0, hline to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)), curve to 100% min(max(0px, calc(var(--radius-control) - 3px)), 50%) with calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) 0 / 100% calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23), vline to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)), curve to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)) 100% with 100% calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) / calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) 100%, hline to min(max(0px, calc(var(--radius-control) - 3px)), 50%), curve to 0 calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)) with calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) 100% / 0 calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)), vline to min(max(0px, calc(var(--radius-control) - 3px)), 50%), curve to min(max(0px, calc(var(--radius-control) - 3px)), 50%) 0 with 0 calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) / calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) 0, close);
      --_sq-ctrl-ring: shape(evenodd from min(var(--radius-control), 50%) 0, hline to calc(100% - min(var(--radius-control), 50%)), curve to 100% min(var(--radius-control), 50%) with calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-control), 50%) * 0.23), vline to calc(100% - min(var(--radius-control), 50%)), curve to calc(100% - min(var(--radius-control), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) 100%, hline to min(var(--radius-control), 50%), curve to 0 calc(100% - min(var(--radius-control), 50%)) with calc(min(var(--radius-control), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-control), 50%) * 0.23)), vline to min(var(--radius-control), 50%), curve to min(var(--radius-control), 50%) 0 with 0 calc(min(var(--radius-control), 50%) * 0.23) / calc(min(var(--radius-control), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
      --_sq-ctrl-ring-in: shape(evenodd from min(max(0px, calc(var(--radius-control) - 3px)), 50%) 0, hline to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)), curve to 100% min(max(0px, calc(var(--radius-control) - 3px)), 50%) with calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) 0 / 100% calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23), vline to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)), curve to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)) 100% with 100% calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) / calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) 100%, hline to min(max(0px, calc(var(--radius-control) - 3px)), 50%), curve to 0 calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)) with calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) 100% / 0 calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)), vline to min(max(0px, calc(var(--radius-control) - 3px)), 50%), curve to min(max(0px, calc(var(--radius-control) - 3px)), 50%) 0 with 0 calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) / calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
    }
  }

  [data-controls="round"] {
    --radius-control: 9999px;
    --control-corner-shape: round;
    --_sq-ctrl-br: 1;
    --_sq-ctrl-ring-display: none;
    --_sq-ctrl-clip: none;
    --_sq-ctrl-clip-in: none;
    --_sq-ctrl-ring: none;
    --_sq-ctrl-ring-in: none;
  }

  @media (pointer: coarse) {
    :root {
      --touch-min: 36px;
      --touch-pad: 8px;
    }
  }
}`;let r=n.querySelector?.(`link[rel~="stylesheet"], style`);r?r.before(t):n.prepend(t),U.set(e,t)}catch{}}globalThis.__arcEnsureDefaults=tn,tn(),c`
  *, *::before, *::after {
    box-sizing: border-box;
  }
`;var nn=c`
  *, *::before, *::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    corner-shape: var(--corner-shape, round);
  }

  /* Neutralise the UA stylesheet for [popover]. PositionController promotes
     floating panels to the top layer, and the UA rules for a popover include
     a solid border, padding, a canvas background and inset:0/margin:auto,
     enough to inflate a measured panel by 14px and to paint a border no
     component asked for. :where() keeps this at zero specificity so it beats
     the UA origin but loses to every rule a component writes for itself. */
  :where([popover]) {
    border: 0;
    padding: 0;
    margin: 0;
    inset: auto;
    width: auto;
    height: auto;
    background: none;
    color: inherit;
    overflow: visible;
  }

  :host {
    corner-shape: var(--corner-shape, round);
    transition: opacity var(--transition-fast);

    ${en}
  }

  /* The hidden attribute hides, on every component. A component's own
     :host display (block, flex, inline-flex…), or higher-specificity rules
     like :host([orientation="vertical"]), outranked the UA's [hidden] and
     even plain :host([hidden]). !important guarantees [hidden] always wins. */
  :host([hidden]) {
    display: none !important;
  }

  /* Disabled via an ancestor <fieldset disabled> (no own [disabled] attribute):
     match the native FACE :disabled state without double-dimming hosts that
     already style :host([disabled]). */
  :host(:disabled:not([disabled])) {
    opacity: 0.5;
    pointer-events: none;
  }

  /* Forced Colors (Windows High Contrast): box-shadow is stripped by the UA,
     so every keyboard-focused control gets a guaranteed system Highlight outline
     even where a component suppressed outline in favour of a focus glow. */
  @media (forced-colors: active) {
    :host :focus-visible,
    :host(:focus-visible),
    ::slotted(:focus-visible) {
      outline: 2px solid Highlight !important;
      outline-offset: 2px;
    }
  }

  /* Reduced motion, once, for every component that adopts these styles.
     Includes :host itself and ::backdrop so dialogs/sheets/drawers honor it.
     0.01ms rather than "animation: none" so animationend listeners still fire.
     Components opting into gentle reduced-motion feedback (slow spinners,
     opacity-only fades) live in a later stylesheet and can override with
     !important in their own reduced-motion block. */
  @media (prefers-reduced-motion: reduce) {
    :host,
    :host *,
    :host *::before,
    :host *::after,
    :host *::backdrop {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`,W=new WeakSet;function rn(e,t,n){let r=e.constructor.elementProperties?.get(t),i=r?.attribute===!1?null:typeof r?.attribute==`string`?r.attribute:t.toLowerCase();if(i&&e.hasAttribute(i)){let t=r?.converter?.fromAttribute??r?.converter;if(typeof t==`function`)return t(e.getAttribute(i),r.type)}return q(e,n)}var an=new Set([`false`,`0`,`off`]);function G(e=!1,{negative:t=null,attribute:n,reflect:r=!0,derived:i=!1,blockedBy:a,nullable:o=!1}={}){if(o&&(e=e===!1?null:e),e&&!t)throw Error('flag(true) needs a `negative` attribute name: a true default has no presence-based markup for its false state. e.g. flag(true, { negative: "no-dots" })');return{type:Boolean,reflect:r,...n?{attribute:n}:{},converter:{fromAttribute:t=>t===null?e:!an.has(t.toLowerCase()),toAttribute:e=>e?``:null},arc:{kind:`flag`,default:e,negative:t,derived:i,blockedBy:a,nullable:o}}}function on(e,{default:t=e[0],attribute:n,reflect:r=!0,derived:i=!1}={}){if(!e?.length)throw Error(`oneOf() needs at least one value`);let a=e.every(e=>typeof e==`number`);if(!a&&e.some(e=>typeof e==`number`))throw Error(`oneOf() values must be all strings or all numbers, not a mix`);if(typeof t!=`function`&&!e.includes(t))throw Error(`oneOf() default ${JSON.stringify(t)} is not one of ${e.join(`|`)}`);return{type:a?Number:String,reflect:r,...n?{attribute:n}:{},arc:{kind:`enum`,values:[...e],default:t,derived:i,numeric:a}}}function sn({default:e=0,min:t,max:n,step:r,clamp:i=null,int:a=!1,nullable:o=!1,attribute:s,reflect:c=!1}={}){if(o&&e===0&&(e=null),i&&i!==`toRange`)throw Error(`unknown clamp mode ${i}`);if(i&&t===void 0&&n===void 0)throw Error(`clamp: "toRange" needs a min and/or a max to clamp to`);return{type:Number,reflect:c,...s?{attribute:s}:{},converter:{fromAttribute:t=>t===null||t.trim()===``?o?null:typeof e==`function`?void 0:e:Number(t)},arc:{kind:`number`,default:e,min:t,max:n,step:r,clamp:i,int:a,nullable:o}}}function cn({default:e=[],of:t,attribute:n,reflect:r=!1,derived:i=!1}={}){if(t!==void 0&&t!==Number)throw Error(`list({ of }) supports Number only. A member type that silently did nothing would be worse than not having the option: the declaration would read as a contract nothing enforces.`);let a=t===Number,o=typeof e==`function`?e:()=>Array.isArray(e)?[...e]:[];return{type:Array,reflect:r,...n?{attribute:n}:{},converter:{fromAttribute:e=>{if(e===null)return o();let t=null;try{let n=JSON.parse(e);Array.isArray(n)&&(t=n)}catch{}return t===null&&a&&(t=e.split(`,`)),t===null?o():a?K(t):t},toAttribute:e=>Array.isArray(e)?a?K(e).join(`,`):JSON.stringify(e):null},arc:{kind:`list`,default:o,derived:i,numeric:a}}}function K(e){let t=[];for(let n of e)if(typeof n==`number`)Number.isFinite(n)&&t.push(n);else if(typeof n==`string`){let e=n.trim();if(e!==``){let n=Number(e);Number.isFinite(n)&&t.push(n)}}return t}function q(e,t){return typeof t.default==`function`?t.default(e):t.default}function ln(e,t){if(t===void 0)return;if(typeof t==`number`)return Number.isFinite(t)?t:void 0;let n=typeof e[t]==`function`?e[t]():e[t];return typeof n==`number`&&Number.isFinite(n)?n:void 0}function un(e){return!!e.blockedBy||typeof e.min==`string`||typeof e.max==`string`}function dn(e,t){let n=e.elementProperties?.get(t);return n?.attribute===!1?null:typeof n?.attribute==`string`?n.attribute:t.toLowerCase()}function J(e){return e!==null&&an.has(String(e).toLowerCase())}function Y(e){let t=[];for(let[n,r]of e.elementProperties??[])r?.arc&&t.push([n,r.arc]);return t}function er(e,t){for(let n=e;n;n=Object.getPrototypeOf(n)){let e=Object.getOwnPropertyDescriptor(n,t);if(e)return e}return null}var X=Symbol(`arc.blocked`);function tr(e,t){if(e===t)return!0;try{return JSON.stringify(e)===JSON.stringify(t)}catch{return!1}}var nr=e=>class extends e{static get observedAttributes(){let e=super.observedAttributes,t=[];for(let[,n]of Y(this))n.negative&&!e.includes(n.negative)&&t.push(n.negative);return t.length?[...e,...t]:e}constructor(...e){super(...e),function(e){if(!Object.prototype.hasOwnProperty.call(e,X)){Object.defineProperty(e,X,{value:!0});for(let[t,n]of Y(e)){if(!n.blockedBy)continue;let r=er(e.prototype,t);if(!r?.set||!r?.get||r.get[X])continue;let i=e.elementProperties?.get(t),a=i?.reflect===!0?typeof i.attribute==`string`?i.attribute:i.attribute===!1?null:t.toLowerCase():null,o=function(){return r.get.call(this)};o[X]=!0,Object.defineProperty(e.prototype,t,{configurable:!0,enumerable:r.enumerable,get:o,set(e){let t=q(this,n);this[n.blockedBy]&&e!==t?a&&this.removeAttribute?.(a):r.set.call(this,e)}})}}}(this.constructor);for(let[e,t]of Y(this.constructor))this[e]===void 0&&(this[e]=q(this,t));this.addController({hostUpdate:()=>{{let e=this,t=Y(this.constructor),n=(t,n)=>{let r=e[t],i=function(e,t,n){if(t.blockedBy&&e[t.blockedBy])return q(e,t);if(t.nullable&&(n==null||n===``))return null;if(t.kind===`flag`)return typeof n==`boolean`?n:q(e,t);if(t.kind===`enum`){let r=t.numeric&&typeof n==`string`&&n.trim()!==``?Number(n):n;return t.values.includes(r)?r:q(e,t)}if(t.kind===`list`)return Array.isArray(n)?t.numeric&&!n.every(e=>typeof e==`number`&&Number.isFinite(e))?K(n):n:q(e,t);if(t.kind===`number`){if(n==null||typeof n==`boolean`||typeof n==`string`&&n.trim()===``)return q(e,t);let r=typeof n==`number`?n:Number(n);if(!Number.isFinite(r))return q(e,t);if(t.int&&(r=Math.trunc(r)),t.clamp===`toRange`){let n=ln(e,t.min),i=ln(e,t.max);n!==void 0&&(r=Math.max(n,r)),i!==void 0&&(r=Math.min(i,r))}return r}return n}(e,n,r);i!==r&&!Number.isNaN(i)&&(e[t]=i)};for(let[e,r]of t)un(r)||n(e,r);for(let[e,r]of t)un(r)&&n(e,r)}},hostUpdated:()=>{for(let[e,t]of Y(this.constructor)){if(t.kind!==`flag`)continue;let n=this.constructor.elementProperties?.get(e),r=dn(this.constructor,e);if(n?.reflect!==!1&&r&&this[e]===!1&&this.hasAttribute(r)&&this.removeAttribute(r),!t.negative)continue;let i=this[e]!==t.default,a=this.hasAttribute(t.negative);i?(!a||J(this.getAttribute(t.negative)))&&this.setAttribute(t.negative,``):a&&this.removeAttribute(t.negative)}}})}attributeChangedCallback(e,t,n){for(let[t,r]of Y(this.constructor))if(r.negative===e){let e=n!==null&&!J(n)?!r.default:r.default;this[t]===e?n!==null&&J(n)&&this.requestUpdate():this[t]=e;return}if(super.attributeChangedCallback(e,t,n),n!==null&&J(n))for(let[t,n]of Y(this.constructor))n.kind===`flag`&&this.constructor.elementProperties?.get(t)?.reflect!==!1&&dn(this.constructor,t)===e&&this[t]===!1&&this.requestUpdate()}connectedCallback(){typeof document<`u`&&this.ownerDocument&&globalThis.__arcEnsureDefaults?.(this.ownerDocument),!this.hasUpdated&&this.shadowRoot!==null&&W.add(this),super.connectedCallback()}shouldUpdate(e){if(W.has(this)){W.delete(this);let e=[];for(let[t,n]of Y(this.constructor)){if(n.kind!==`list`)continue;let r=rn(this,t,n);tr(this[t],r)||(e.push([t,r,this[t]]),this[t]=r)}e.length&&this.updateComplete.then(()=>queueMicrotask(()=>{if(this.isConnected)for(let[t,n,r]of e)this[t]===n&&(this[t]=r)}))}return super.shouldUpdate(e)}},rr=class{constructor(e,t,n,r,i){this.host=e,this._resolve=t,this._attach=n,this._detach=r,this._stale=i,this._target=null,e.addController(this)}hostConnected(){this._sync()}hostUpdated(){this._sync()}hostDisconnected(){this._release()}_sync(){if(!this.host.isConnected)return;let e=this._resolve();(e!==this._target||e&&this._stale?.())&&(this._release(),e&&(this._target=e,this._attach(e)))}_release(){this._target&&=(this._detach(this._target),null)}},ir=6,ar=6.2,Z=e=>Math.round(e*100)/100,Q=e=>{let t=Number(e);return Number.isFinite(t)?t:NaN},or=class extends nr(H){static properties={type:on([`line`,`area`,`bar`,`donut`]),series:cn(),labels:cn(),stacked:G(!1),hideLegend:G(!1,{attribute:`hide-legend`}),hideAxis:G(!1,{attribute:`hide-axis`}),height:sn({default:260,min:1,clamp:`toRange`}),valueFormat:on([`number`,`percent`,`currency`],{attribute:`value-format`,reflect:!1}),currency:{type:String},_width:{state:!0},_hover:{state:!0}};static styles=[nn,c`
      :host {
        display: block;
        width: 100%;
      }

      :host(:focus-visible) {
        outline: none;
        box-shadow: var(--interactive-focus-ring);
      }

      .chart {
        position: relative;
        width: 100%;
        border-radius: var(--radius-sm);
      }

      .chart:focus-visible {
        outline: none;
        box-shadow: var(--interactive-focus-ring);
      }

      svg {
        display: block;
        width: 100%;
      }

      .marks {
        animation: chart-enter 500ms var(--ease-out-expo);
      }

      @keyframes chart-enter {
        from { opacity: 0; }
      }

      .gridline {
        stroke: var(--border-subtle);
        stroke-width: 1;
      }

      .axis-text {
        fill: var(--text-muted);
        font-family: var(--font-body);
        font-size: var(--_text-xs);
      }

      .line {
        fill: none;
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      .area {
        opacity: 0.12;
        stroke: none;
      }

      .crosshair {
        stroke: var(--border-default);
        stroke-width: 1;
      }

      /* 2px surface ring separates overlapping hover dots */
      .dot {
        stroke: var(--surface-raised);
        stroke-width: 2;
      }

      /* 2px surface-colored stroke creates the gaps between donut segments */
      .seg {
        stroke: var(--surface-raised);
        stroke-width: 2;
        cursor: pointer;
      }

      .hit {
        fill: transparent;
        cursor: pointer;
      }

      .hit-active {
        fill: rgba(var(--text-primary-rgb), 0.04);
      }

      .tooltip {
        position: absolute;
        pointer-events: none;
        z-index: var(--z-tooltip);
        min-width: 120px;
        padding: var(--space-sm) 12px;
        background: var(--surface-overlay);
        border: 1px solid var(--border-default);
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-md);
        font-family: var(--font-body);
        font-size: var(--_text-xs);
        white-space: nowrap;
      }

      .tooltip-title {
        color: var(--text-muted);
        margin-bottom: var(--space-xs);
      }

      .tooltip-row {
        display: flex;
        align-items: center;
        gap: var(--space-sm);
      }

      .tooltip-row + .tooltip-row {
        margin-top: 2px;
      }

      .tooltip-label {
        color: var(--text-muted);
      }

      .tooltip-value {
        color: var(--text-primary);
        font-family: var(--font-mono);
        margin-inline-start: auto;
        padding-inline-start: var(--space-md);
      }

      .chip {
        width: 8px;
        height: 8px;
        border-radius: var(--radius-xs);
        flex: none;
      }

      .legend {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: var(--space-xs) var(--space-md);
        margin-top: var(--space-sm);
      }

      .legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--text-secondary);
        font-family: var(--font-body);
        font-size: var(--_text-xs);
      }

      .empty {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        color: var(--text-muted);
        font-family: var(--font-body);
        font-size: var(--_text-xs);
      }

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
        border: 0;
      }

      @media (prefers-reduced-motion: reduce) {
        .marks {
          animation: none;
        }

        :host *,
        :host *::before,
        :host *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
    `];constructor(){super(),this.currency=`USD`,this._width=0,this._hover=null,function(e,t,n){if(typeof ResizeObserver>`u`)return null;let r=function(e,t){return typeof t==`function`?()=>t(e):()=>e.shadowRoot?.querySelector(t)??null}(e,t),i=null,a=null;return new rr(e,r,e=>{a=e,(i??=new ResizeObserver(()=>{a&&n(a)})).observe(e)},e=>{i?.unobserve(e),a===e&&(a=null)})}(this,()=>this,e=>{let t=e.getBoundingClientRect().width;t&&Math.abs(t-this._width)>.5&&(this._width=t)})}_nf(e,t){if(this._nfCache??=new Map,!this._nfCache.has(e))try{this._nfCache.set(e,new Intl.NumberFormat(void 0,t))}catch{this._nfCache.set(e,new Intl.NumberFormat(void 0,{maximumFractionDigits:2}))}return this._nfCache.get(e)}_fmtValue(e){return Number.isFinite(e)?this.valueFormat===`percent`?this._nf(`pct`,{style:`percent`,maximumFractionDigits:1}).format(e):this.valueFormat===`currency`?this._nf(`cur:${this.currency}`,{style:`currency`,currency:this.currency}).format(e):this._nf(`num`,{maximumFractionDigits:2}).format(e):`—`}_fmtAxis(e){if(!Number.isFinite(e))return``;if(this.valueFormat===`percent`)return this._nf(`pct-ax`,{style:`percent`,maximumFractionDigits:1}).format(e);if(this.valueFormat===`currency`)return this._nf(`cur-ax:${this.currency}`,{style:`currency`,currency:this.currency,notation:`compact`,maximumFractionDigits:1}).format(e);let t=Math.abs(e),[n,r]=t>=1e9?[e/1e9,`B`]:t>=1e6?[e/1e6,`M`]:t>=1e3?[e/1e3,`k`]:[e,``];return`${Math.round(n*10)/10}${r}`}_labelAt(e){let t=Array.isArray(this.labels)?this.labels[e]:void 0;return t==null?`${e+1}`:String(t)}_foldSeries(){let e=Array.isArray(this.series)?this.series.filter(e=>e&&Array.isArray(e.data)):[];if(e.length<=ir)return e;let t=e.slice(0,5),n=e.slice(5),r=Math.max(0,...n.map(e=>e.data.length)),i={label:`Other (${n.length} series)`,data:Array.from({length:r},(e,t)=>n.reduce((e,n)=>e+(Q(n.data[t])||0),0))};return[...t,i]}_donutSegments(){let e=Array.isArray(this.series)?this.series.filter(e=>e&&Array.isArray(e.data)):[],t;if((t=e.length===1?e[0].data.map((e,t)=>({label:this._labelAt(t),value:Math.max(0,Q(e)||0),seriesIndex:0,index:t})):e.map((e,t)=>({label:e.label??`Series ${t+1}`,value:(e.data||[]).reduce((e,t)=>e+Math.max(0,Q(t)||0),0),seriesIndex:t,index:t}))).length>ir){let e=t.slice(5);(t=t.slice(0,5)).push({label:`Other (${e.length})`,value:e.reduce((e,t)=>e+t.value,0),seriesIndex:-1,index:5})}return t}_niceNum(e,t){if(!(e>0))return 1;let n=Math.floor(Math.log10(e)),r=e/10**n;return(t?r<1.5?1:r<3?2:r<7?5:10:r<=1?1:r<=2?2:r<=5?5:10)*10**n}_ticks(e,t){if(!Number.isFinite(e)||!Number.isFinite(t)||!(t>e))return[0,1];let n=this._niceNum(this._niceNum(t-e,!1)/4,!0);if(!(n>0)||!Number.isFinite(n))return[e,t];let r=Math.floor(e/n)*n,i=Math.ceil(t/n)*n,a=n<1?Math.min(10,Math.max(0,-Math.floor(Math.log10(n))+1)):0,o=[];for(let e=0;e<20;e++){let t=r+e*n;if(t>i+n/2)break;o.push(Number(t.toFixed(a)))}return o.length>=2?o:[r,i>r?i:r+1]}_barLayout(e,t){if(e===1){let e=Math.max(1,Math.min(t*.6,48));return{bw:e,gw:e}}let n=Math.max(1,Math.min((t*.75-2*(e-1))/e,32));return{bw:n,gw:n*e+2*(e-1)}}_barPath(e,t,n,r){let i=Math.min(4,t/2,Math.abs(r-n)),a=Z(e),o=Z(e+t);return n<=r?`M${a},${Z(r)} L${a},${Z(n+i)} Q${a},${Z(n)} ${Z(e+i)},${Z(n)} L${Z(e+t-i)},${Z(n)} Q${o},${Z(n)} ${o},${Z(n+i)} L${o},${Z(r)} Z`:`M${a},${Z(r)} L${a},${Z(n-i)} Q${a},${Z(n)} ${Z(e+i)},${Z(n)} L${Z(e+t-i)},${Z(n)} Q${o},${Z(n)} ${o},${Z(n-i)} L${o},${Z(r)} Z`}_arcPath(e,t,n,r,i,a){let o=+(a-i>Math.PI),s=(n,r)=>`${Z(e+n*Math.cos(r))},${Z(t+n*Math.sin(r))}`;return`M${s(n,i)} A${Z(n)},${Z(n)} 0 ${o} 1 ${s(n,a)} L${s(r,a)} A${Z(r)},${Z(r)} 0 ${o} 0 ${s(r,i)} Z`}_emit(e,t,n){this.dispatchEvent(new CustomEvent(`arc-mark-click`,{detail:{seriesIndex:e,index:t,value:n},bubbles:!0,composed:!0}))}_chartPoint(e){let t=this.renderRoot?.querySelector(`.chart`),n=t?t.getBoundingClientRect():{left:0,top:0};return{px:e.clientX-n.left,py:e.clientY-n.top}}_onEnterX(e,t){this._hover={kind:`x`,index:t,...this._chartPoint(e)}}_onEnterSeg(e,t,n,r){this._hover={kind:`seg`,seg:t,slot:n,frac:r,...this._chartPoint(e)}}_onMove(e){if(!this._hover)return;let t=e.currentTarget.getBoundingClientRect();this._hover={...this._hover,px:e.clientX-t.left,py:e.clientY-t.top}}_onLeave(){this._hover=null}_onColumnClick(e,t,n,r){let i=e&&e.clientX!=null?this._chartPoint(e):null,a=i?i.py:this._hover?.py??0,o=i?i.px:this._hover?.px??0,s=0;if(this.type===`bar`&&this.stacked){let e=0,i=0;for(let o=0;o<n.length;o++){let c=Math.max(0,Q(n[o].data[t])||0);if(c){if(i=o,a>=r.y(e+c)&&a<=r.y(e)){s=o,e=null;break}e+=c}}e!==null&&(s=i)}else if(this.type===`bar`){let{bw:e,gw:i}=this._barLayout(n.length,r.band),a=r.left+t*r.band+(r.band-i)/2;s=Math.max(0,Math.min(n.length-1,Math.floor((o-a)/(e+2))))}else{let e=1/0;n.forEach((n,i)=>{let o=Q(n.data[t]);if(!Number.isFinite(o))return;let c=Math.abs(r.y(o)-a);c<e&&(e=c,s=i)})}let c=Q(n[s]?.data[t]);this._emit(s,t,Number.isFinite(c)?c:null)}_emptyModel(){return{empty:!0,aria:`Empty chart, no data`,body:M`<div class="empty">No data</div>`,legendItems:[],tableHead:[],tableRows:[]}}_cartesianModel(){let e=this._foldSeries(),t=e.length?Math.max(0,...e.map(e=>e.data.length)):0;if(!e.length||t===0)return this._emptyModel();let n=this.stacked&&this.type===`bar`,r=1/0,i=-1/0;if(n){r=0;for(let n=0;n<t;n++){let t=0;for(let r of e)t+=Math.max(0,Q(r.data[n])||0);i=Math.max(i,t)}}else for(let n of e)for(let e=0;e<t;e++){let t=Q(n.data[e]);Number.isFinite(t)&&(r=Math.min(r,t),i=Math.max(i,t))}Number.isFinite(r)&&Number.isFinite(i)||(r=0,i=1),this.type!==`line`&&(r=Math.min(r,0),i=Math.max(i,0)),r===i&&(i=r+1);let a=this._ticks(r,i);r=a[0],i=a[a.length-1];let o=this._width||600,s=this.height,c=a.map(e=>this._fmtAxis(e)),l=this.hideAxis?8:Math.ceil(Math.max(...c.map(e=>e.length))*ar)+14,u=this.hideAxis?8:26,d=Math.max(1,o-l-8),f=Math.max(1,s-10-u),p=e=>10+(1-(e-r)/(i-r))*f,m=d/t,h=e=>l+(e+.5)*m,ee={y:p,band:m,left:l},g=F,_;if(!this.hideAxis){let e=Array.from({length:t},(e,t)=>this._labelAt(t)),n=Math.max(1,...e.map(e=>e.length)),r=Math.max(1,Math.ceil(t*(n*ar+12)/d));g=N`
        <g part="axis">
          ${a.map(e=>N`
            <line class="gridline" x1=${l} x2=${Z(l+d)} y1=${Z(p(e))} y2=${Z(p(e))}></line>
            <text class="axis-text" x=${l-8} y=${Z(p(e))} text-anchor="end" dominant-baseline="middle">${this._fmtAxis(e)}</text>
          `)}
          ${e.map((e,t)=>t%r?F:N`
            <text class="axis-text" x=${Z(h(t))} y=${s-8} text-anchor="middle">${e}</text>
          `)}
        </g>`}if(this.type===`bar`&&!n){let{bw:n,gw:r}=this._barLayout(e.length,m);_=e.map((e,i)=>{let a=`var(--chart-${i+1})`;return N`${Array.from({length:t},(t,o)=>{let s=Q(e.data[o]);if(!Number.isFinite(s))return F;let c=l+o*m+(m-r)/2+i*(n+2);return N`<path fill=${a} d=${this._barPath(c,n,p(s),p(0))}></path>`})}`})}else if(n){let{bw:n}=this._barLayout(1,m);_=Array.from({length:t},(t,r)=>{let i=l+r*m+(m-n)/2,a=[];for(let t=0;t<e.length;t++){let n=Math.max(0,Q(e[t].data[r])||0);n>0&&a.push({si:t,v:n})}let o=0;return N`${a.map((e,t)=>{let r=p(o+e.v),s=p(o);o+=e.v;let c=`var(--chart-${e.si+1})`;if(t===a.length-1)return N`<path fill=${c} d=${this._barPath(i,n,r,s)}></path>`;let l=Math.min(s,r+2);return N`<rect fill=${c} x=${Z(i)} y=${Z(l)} width=${Z(n)} height=${Z(Math.max(0,s-l))}></rect>`})}`})}else{let n=p(Math.max(r,Math.min(i,0)));_=e.map((e,r)=>{let i=`var(--chart-${r+1})`,a=[];for(let n=0;n<t;n++){let t=Q(e.data[n]);Number.isFinite(t)&&a.push([h(n),p(t)])}if(!a.length)return F;if(a.length===1)return N`<circle class="dot" cx=${Z(a[0][0])} cy=${Z(a[0][1])} r="3.5" fill=${i}></circle>`;let o=a.map(([e,t],n)=>`${n?`L`:`M`}${Z(e)},${Z(t)}`).join(` `);return N`${this.type===`area`?N`<path class="area" fill=${i} d=${`${o} L${Z(a[a.length-1][0])},${Z(n)} L${Z(a[0][0])},${Z(n)} Z`}></path>`:F}<path class="line" stroke=${i} d=${o}></path>`})}let v=F,y=this._hover;if(y?.kind===`x`&&y.index<t&&this.type!==`bar`){let t=Z(h(y.index));v=N`
        <line class="crosshair" x1=${t} x2=${t} y1=${10} y2=${Z(10+f)}></line>
        ${e.map((e,n)=>{let r=Q(e.data[y.index]);return Number.isFinite(r)?N`<circle class="dot" cx=${t} cy=${Z(p(r))} r="3.5" fill=${`var(--chart-${n+1})`}></circle>`:F})}`}let b=N`
      ${Array.from({length:t},(t,n)=>N`
        <rect
          class="hit ${this.type===`bar`&&y?.kind===`x`&&y.index===n?`hit-active`:``}"
          x=${Z(l+n*m)} y=${10} width=${Z(m)} height=${Z(f)}
          @pointerenter=${e=>this._onEnterX(e,n)}
          @click=${t=>this._onColumnClick(t,n,e,ee)}
        ></rect>
      `)}`;return{aria:`${n?`Stacked bar`:this.type===`area`?`Area`:this.type===`bar`?`Bar`:`Line`} chart, ${e.length} series, ${t} categories`,list:e,n:t,xc:h,midY:10+f/2,body:M`
        <svg height=${s} viewBox=${`0 0 ${o} ${s}`} aria-hidden="true">
          ${g}
          <g class="marks">${_}</g>
          ${v}
          ${b}
        </svg>`,legendItems:e.map((e,t)=>e.label??`Series ${t+1}`),tableHead:[`Category`,...e.map((e,t)=>e.label??`Series ${t+1}`)],tableRows:Array.from({length:t},(t,n)=>[this._labelAt(n),...e.map(e=>this._fmtValue(Q(e.data[n])))])}}_donutModel(){let e=this._donutSegments(),t=e.reduce((e,t)=>e+t.value,0);if(!e.length||t<=0)return this._emptyModel();let n=this._width||600,r=this.height,i=n/2,a=r/2,o=Math.max(10,Math.min(n,r)/2-8),s=o*.62,c=-Math.PI/2,l=e.map((e,n)=>{let r=e.value/t,l=c;if(c+=r*Math.PI*2,r<=0)return F;let u=Math.min(c,l+Math.PI*2-1e-4);return N`
        <path
          class="seg"
          fill=${`var(--chart-${n+1})`}
          d=${this._arcPath(i,a,o,s,l,u)}
          @pointerenter=${t=>this._onEnterSeg(t,e,n,r)}
          @click=${()=>this._emit(e.seriesIndex,e.index,e.value)}
        ></path>`});return{aria:`Donut chart, ${e.length} segments`,segs:e,total:t,cx:i,cy:a,body:M`
        <svg height=${r} viewBox=${`0 0 ${n} ${r}`} aria-hidden="true">
          <g class="marks">${l}</g>
        </svg>`,legendItems:e.map(e=>e.label),tableHead:[`Label`,`Value`,`Share`],tableRows:e.map(e=>[e.label,this._fmtValue(e.value),this._nf(`share`,{style:`percent`,maximumFractionDigits:1}).format(e.value/t)])}}_renderTooltip(e){let t=this._hover;if(!t||t.px==null)return F;let n=this._width||600,r=t.px>n*.55,i=Math.max(16,Math.min(this.height-16,t.py??0)),a=`left:${Z(t.px+(r?-12:12))}px; top:${Z(i)}px; transform: translate(${r?`-100%`:`0`}, -50%);`;return t.kind===`seg`?M`
        <div class="tooltip" part="tooltip" style=${a}>
          <div class="tooltip-title">${t.seg.label}</div>
          <div class="tooltip-row">
            <span class="chip" style=${`background: var(--chart-${t.slot+1})`}></span>
            <span class="tooltip-label">${this._nf(`share`,{style:`percent`,maximumFractionDigits:1}).format(t.frac)}</span>
            <span class="tooltip-value">${this._fmtValue(t.seg.value)}</span>
          </div>
        </div>`:t.kind!==`x`||!e.list||t.index>=e.n?F:M`
      <div class="tooltip" part="tooltip" style=${a}>
        <div class="tooltip-title">${this._labelAt(t.index)}</div>
        ${e.list.map((e,n)=>M`
          <div class="tooltip-row">
            <span class="chip" style=${`background: var(--chart-${n+1})`}></span>
            <span class="tooltip-label">${e.label??`Series ${n+1}`}</span>
            <span class="tooltip-value">${this._fmtValue(Q(e.data[t.index]))}</span>
          </div>
        `)}
      </div>`}_onKeyDown(e,t){if(t.empty)return;let n=this.type===`donut`,r=n?t.segs?.length??0:t.n??0;if(r===0)return;let i=n?this._hover?.kind===`seg`?this._hover.slot:-1:this._hover?.kind===`x`?this._hover.index:-1,a=e=>{if(n){let n=t.segs[e];if(!n)return;this._hover={kind:`seg`,seg:n,slot:e,frac:t.total>0?n.value/t.total:0,px:t.cx,py:t.cy}}else this._hover={kind:`x`,index:e,px:t.xc(e),py:t.midY}},o=typeof getComputedStyle==`function`&&getComputedStyle(this).direction===`rtl`;switch(e.key){case`ArrowRight`:{e.preventDefault();let t=o?-1:1;a(i<0?t>0?0:r-1:(i+t+r)%r);break}case`ArrowLeft`:{e.preventDefault();let t=o?1:-1;a(i<0?t>0?0:r-1:(i+t+r)%r);break}case`Home`:e.preventDefault(),a(0);break;case`End`:e.preventDefault(),a(r-1);break;case`Enter`:case` `:if(i<0)return;if(e.preventDefault(),n){let e=t.segs[i];e&&this._emit(e.seriesIndex,e.index,e.value)}else{let e=Q(t.list?.[0]?.data?.[i]);this._emit(0,i,Number.isFinite(e)?e:null)}break;case`Escape`:this._hover&&=(e.preventDefault(),null)}}_liveStatus(e){let t=this._hover;if(!t||e.empty)return``;if(t.kind===`seg`){let e=this._nf(`share`,{style:`percent`,maximumFractionDigits:1}).format(t.frac);return`${t.seg.label}: ${this._fmtValue(t.seg.value)} (${e})`}if(t.kind===`x`&&e.list&&t.index<e.n){let n=e.list.map((e,n)=>`${e.label??`Series ${n+1}`}: ${this._fmtValue(Q(e.data[t.index]))}`).join(`, `);return`${this._labelAt(t.index)} — ${n}`}return``}render(){let e=this.type===`donut`?this._donutModel():this._cartesianModel(),t=!this.hideLegend&&e.legendItems.length>=2;return M`
      <div
        class="chart"
        part="base chart"
        role="img"
        tabindex=${e.empty?`-1`:`0`}
        aria-label=${e.aria}
        style=${`height:${this.height}px`}
        @pointermove=${this._onMove}
        @pointerleave=${this._onLeave}
        @keydown=${t=>this._onKeyDown(t,e)}
        @blur=${this._onLeave}
      >
        ${e.body}
        ${e.empty?F:this._renderTooltip(e)}
      </div>
      <span class="sr-only" role="status" aria-live="polite">${this._liveStatus(e)}</span>
      ${t?M`
          <div class="legend" part="legend">
            ${e.legendItems.map((e,t)=>M`
              <span class="legend-item">
                <span class="chip" style=${`background: var(--chart-${t+1})`}></span>${e}
              </span>
            `)}
          </div>`:F}
      ${e.empty?F:M`
          <table class="sr-only">
            <caption>${e.aria}</caption>
            <thead>
              <tr>${e.tableHead.map(e=>M`<th scope="col">${e}</th>`)}</tr>
            </thead>
            <tbody>
              ${e.tableRows.map(e=>M`
                <tr>
                  ${e.map((e,t)=>t===0?M`<th scope="row">${e}</th>`:M`<td>${e}</td>`)}
                </tr>
              `)}
            </tbody>
          </table>`}
    `}};customElements.get(`arc-chart`)||customElements.define(`arc-chart`,or),or[Symbol.for(`tagName`)]=`arc-chart`;var $=e(t(),1);function sr({type:e=`bar`,series:t,labels:n,height:r=240,valueFormat:i=`number`,currency:a=`VND`,hideLegend:o=!1}){let s=$.useRef(null);return $.useEffect(()=>{let c=s.current;c&&(c.type=e,c.series=t,c.labels=n,c.height=r,c.valueFormat=i,c.currency=a,c.hideLegend=o)},[e,t,n,r,i,a,o]),$.createElement(`arc-chart`,{ref:s})}export{sr as t};