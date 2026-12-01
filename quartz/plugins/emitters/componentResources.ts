import { createHash } from "crypto"
import { FullSlug, joinSegments } from "../../util/path"
import { QuartzEmitterPlugin } from "../types"

// @ts-ignore
import spaRouterScript from "../../components/scripts/spa.inline"
// @ts-ignore
import popoverScript from "../../components/scripts/popover.inline"
// @ts-ignore
import excalidrawScript from "../../components/scripts/excalidraw.inline"
// @ts-ignore
import musicScript from "../../components/scripts/music.inline"
import baseStyles from "../../styles/base.scss"
import customStyles from "../../styles/custom.scss"
import popoverStyle from "../../components/styles/popover.scss"
import { BuildCtx } from "../../util/ctx"
import { QuartzComponent } from "../../components/types"
import { normalizeResource } from "../../util/resources"
import { componentRegistry } from "../../components/registry"
import {
  googleFontHref,
  googleFontSubsetHref,
  joinStyles,
  processGoogleFonts,
} from "../../util/theme"
import { Features, transform } from "lightningcss"
import { transform as transpile } from "esbuild"
import { write } from "./helpers"

function hashContent(content: string | Buffer): string {
  return createHash("sha256").update(content).digest("hex").slice(0, 8)
}

function replaceOnce(src: string, target: string, replacement: string, label: string): string {
  if (!src.includes(target)) {
    console.warn(`[PerfOpt] Target not found for ${label}; keeping original segment.`)
    return src
  }
  return src.replace(target, replacement)
}

function optimizeSearchScript(script: string): string {
  if (
    !script.includes("async function bi(){return await fetchData}") ||
    !script.includes("async function Mn(){Ai(),await Ti(),await wi(),Li()}")
  ) {
    return script
  }
  let out = script
  out = replaceOnce(
    out,
    "async function bi(){return await fetchData}",
    "async function bi(){return await (window.__fetchFullContentIndex?window.__fetchFullContentIndex():fetchData)}",
    "search:bi",
  )
  out = replaceOnce(
    out,
    "var Rt=!1;async function Ti(){Rt||(Z=await bi(),await ki(),Rt=!0)}",
    "var Rt=!1,_tp=null;async function Ti(){if(Rt)return;_tp||(_tp=(async()=>{Z=await bi(),await ki(),Rt=!0})());await _tp}",
    "search:Ti",
  )
  out = replaceOnce(
    out,
    "async function Mn(){Ai(),await Ti(),await wi(),Li()}",
    "async function Mn(){Ai(),await wi(),Li()}",
    "search:Mn",
  )
  out = replaceOnce(out, "W=_=>{je=_,", "W=_=>{Ti(),je=_,", "search:open")
  out = replaceOnce(
    out,
    "nt=async _=>{let E=_.target.value;",
    "nt=async _=>{await Ti();let E=_.target.value;",
    "search:input",
  )
  return out
}

function optimizeGraphScript(script: string): string {
  if (
    !script.includes("resolution:window.devicePixelRatio*4") ||
    !script.includes("requestAnimationFrame(ce)")
  ) {
    return script
  }
  let out = script
  out = out.replaceAll(
    "resolution:window.devicePixelRatio*4",
    "resolution:Math.min(window.devicePixelRatio||1,1.75)",
  )
  out = replaceOnce(
    out,
    'await Z.init({width:R,height:O,antialias:!0,backgroundAlpha:0,resolution:window.devicePixelRatio||1,autoDensity:!0,eventMode:"static"}),d.appendChild(Z.canvas);',
    'await Z.init({width:R,height:O,antialias:window.innerWidth>800,backgroundAlpha:0,resolution:Math.min(window.devicePixelRatio||1,1.5),autoDensity:!0,powerPreference:"low-power",autoStart:!1,sharedTicker:!1,eventMode:"static"});if(Z.ticker){Z.ticker.autoStart=!1;Z.ticker.stop()}if(o.Ticker&&o.Ticker.shared){o.Ticker.shared.autoStart=!1;o.Ticker.shared.stop()}if(o.Ticker&&o.Ticker.system){o.Ticker.system.autoStart=!1;o.Ticker.system.stop()}d.appendChild(Z.canvas);',
    "graph:Z.init",
  )
  out = replaceOnce(
    out,
    "var au=a.forceSimulation(nu)",
    'var _deg=new Map;for(var _k=0;_k<H.length;_k++){var _s=typeof H[_k].source==="object"?H[_k].source.id:H[_k].source,_t=typeof H[_k].target==="object"?H[_k].target.id:H[_k].target;_deg.set(_s,(_deg.get(_s)||0)+1);_deg.set(_t,(_deg.get(_t)||0)+1);}var au=a.forceSimulation(nu)',
    "graph:degreeMap",
  )
  out = replaceOnce(
    out,
    "var au=a.forceSimulation(nu)",
    "var au=a.forceSimulation(nu).alphaDecay(0.05)",
    "graph:alphaDecay",
  )
  const oldDegLoop =
    "for(var l=0,F=0;F<H.length;F++)(H[F].source.id===i.id||H[F].target.id===i.id)&&l++;return 2+Math.sqrt(l)"
  if (out.includes(oldDegLoop)) {
    out = out.replaceAll(oldDegLoop, "return 2+Math.sqrt(_deg.get(i.id)||0)")
  }
  out = replaceOnce(
    out,
    'for(var k=0;k<H.length;k++){var W=H[k],U=new o.Graphics;U.eventMode="none",re.addChild(U),z.push({simulationData:W,gfx:U,color:te,alpha:1,active:!1})}',
    'var _lg=new o.Graphics;_lg.eventMode="none";re.addChild(_lg);for(var k=0;k<H.length;k++){var W=H[k];z.push({simulationData:W,color:te,alpha:1,active:!1})}',
    "graph:batchLinks",
  )
  out = replaceOnce(
    out,
    "function Au(){Ke(),Ve(),qe()}",
    'var _dirty=!0,_rafId=0,_inView=!0,_kick;function Au(){Ke(),Ve(),qe(),_dirty=!0,typeof _kick==="function"&&_kick()}',
    "graph:Au",
  )
  out = replaceOnce(
    out,
    "A.indexOf(j)===-1&&(j.alpha=F)}",
    'A.indexOf(j)===-1&&(j.alpha=F);_dirty=!0;typeof _kick==="function"&&_kick()}',
    "graph:zoom",
  )
  out = replaceOnce(
    out,
    "Eu=!0,_u=i.subject.id},Ye=function(i){var l=(i.x-P.x)/P.k-R/2,F=(i.y-P.y)/P.k-O/2;i.subject.fx=l-i.subject.__dragOffset.x,i.subject.fy=F-i.subject.__dragOffset.y},Ze=function(i){if(i.active||au.alphaTarget(0),i.subject.fx=null,i.subject.fy=null,Eu=!1,Wu(null),Au()",
    'Eu=!0,_u=i.subject.id,_dirty=!0,typeof _kick==="function"&&_kick()},Ye=function(i){var l=(i.x-P.x)/P.k-R/2,F=(i.y-P.y)/P.k-O/2;i.subject.fx=l-i.subject.__dragOffset.x,i.subject.fy=F-i.subject.__dragOffset.y;_dirty=!0,typeof _kick==="function"&&_kick()},Ze=function(i){if(i.active||au.alphaTarget(0),i.subject.fx=null,i.subject.fy=null,Eu=!1,Wu(null),Au()',
    "graph:drag",
  )
  out = replaceOnce(
    out,
    'var se=!1;function ce(){if(!se){for(var i=0;i<L.length;i++){var l=L[i],F=l.simulationData.x,A=l.simulationData.y;F!=null&&A!=null&&(l.gfx.position.set(F+R/2,A+O/2),l.label&&l.label.position.set(F+R/2,A+O/2))}for(var i=0;i<z.length;i++){var v=z[i],j=v.simulationData,N=j.source.x,K=j.source.y,gu=j.target.x,Fe=j.target.y;N!=null&&K!=null&&gu!=null&&Fe!=null&&(v.gfx.clear(),v.gfx.moveTo(N+R/2,K+O/2),v.gfx.lineTo(gu+R/2,Fe+O/2),v.gfx.stroke({alpha:v.alpha,width:1,color:v.color}))}requestAnimationFrame(ce)}}return au.on("tick",function(){}),au.restart(),Au(),ce(),function(){se=!0,au.stop();try{Z.destroy(!0)}catch{}}}',
    'var se=!1,_io=null;function _vis(){if(document.hidden){au.stop()}else if(!se&&_inView){if(au.alpha()>0.008)au.restart();_dirty=!0;_kick()}}_kick=function(){if(se||!_inView||document.hidden||_rafId)return;_rafId=requestAnimationFrame(ce)};function ce(){_rafId=0;if(se||!_inView||document.hidden)return;for(var i=0;i<L.length;i++){var l=L[i],F=l.simulationData.x,A=l.simulationData.y;F!=null&&A!=null&&(l.gfx.position.set(F+R/2,A+O/2),l.label&&l.label.position.set(F+R/2,A+O/2))}_lg.clear();var _hasAct=!1;for(var i=0;i<z.length;i++){var v=z[i],j=v.simulationData,N=j.source.x,K=j.source.y,gu=j.target.x,Fe=j.target.y;if(N!=null&&K!=null&&gu!=null&&Fe!=null){if(v.active){_hasAct=!0;continue}_lg.moveTo(N+R/2,K+O/2);_lg.lineTo(gu+R/2,Fe+O/2)}}_lg.stroke({alpha:_u!==null?0.2:1,width:1,color:te});if(_hasAct){for(var i=0;i<z.length;i++){var v=z[i];if(!v.active)continue;var j=v.simulationData,N=j.source.x,K=j.source.y,gu=j.target.x,Fe=j.target.y;if(N!=null&&K!=null&&gu!=null&&Fe!=null){_lg.moveTo(N+R/2,K+O/2);_lg.lineTo(gu+R/2,Fe+O/2)}}_lg.stroke({alpha:1,width:1.25,color:ee})}Z.render();_dirty=!1;if(au.alpha()>0.008||Eu){_kick()}}if(typeof IntersectionObserver!=="undefined"){_io=new IntersectionObserver(function(es){_inView=es[0]?es[0].isIntersecting:!0;if(_inView&&!se){if(au.alpha()>0.008)au.restart();_dirty=!0;_kick()}},{threshold:0.01});_io.observe(d)}document.addEventListener("visibilitychange",_vis);return au.on("tick",function(){_dirty=!0;_kick()}),au.restart(),Au(),ce(),function(){se=!0;if(_rafId)cancelAnimationFrame(_rafId);_rafId=0;if(_io)_io.disconnect();document.removeEventListener("visibilitychange",_vis);au.stop();try{Z.destroy(!0)}catch{}}}',
    "graph:idleLoop",
  )
  out = replaceOnce(
    out,
    'for(var g=document.querySelectorAll(".graph-container"),m=0;m<g.length;m++)(function(q){',
    'for(var g=document.querySelectorAll(".graph-container"),m=0;m<g.length;m++)(function(q){if(window.innerWidth<=800&&q.closest(".home-graph-canvas-wrapper")&&!q.closest(".home-graph-canvas-wrapper").classList.contains("is-interactive"))return;',
    "graph:mobileLazy",
  )
  out = replaceOnce(
    out,
    'document.addEventListener("nav",T)',
    'document.addEventListener("nav",T),document.addEventListener("graph:mount-local",function(){uu()})',
    "graph:mountListener",
  )
  return out
}

type ComponentResources = {
  css: string[]
  beforeDOMLoaded: string[]
  afterDOMLoaded: string[]
  componentCssStrings: Set<string>
}

function getComponentResources(ctx: BuildCtx): ComponentResources {
  const allComponents: Set<QuartzComponent> = new Set()

  for (const emitter of ctx.cfg.plugins.emitters) {
    const components = emitter.getQuartzComponents?.(ctx) ?? []
    for (const component of components) {
      allComponents.add(component)
    }
  }

  for (const component of componentRegistry.getAllComponents()) {
    allComponents.add(component)
  }

  const componentResources = {
    css: new Set<string>(),
    beforeDOMLoaded: new Set<string>(),
    afterDOMLoaded: new Set<string>(),
  }

  for (const component of allComponents) {
    const { css, beforeDOMLoaded, afterDOMLoaded } = component
    for (const c of normalizeResource(css)) componentResources.css.add(c)
    for (const b of normalizeResource(beforeDOMLoaded)) componentResources.beforeDOMLoaded.add(b)
    for (const a of normalizeResource(afterDOMLoaded)) componentResources.afterDOMLoaded.add(a)
  }

  return {
    css: [...componentResources.css],
    beforeDOMLoaded: [...componentResources.beforeDOMLoaded],
    afterDOMLoaded: [...componentResources.afterDOMLoaded],
    componentCssStrings: new Set(componentResources.css),
  }
}

async function joinScripts(scripts: string[]): Promise<string> {
  // wrap with iife to prevent scope collision
  const script = scripts.map((script) => `(function () {${script}})();`).join("\n")

  // minify with esbuild
  const res = await transpile(script, {
    minify: true,
  })

  return res.code
}

function addGlobalPageResources(ctx: BuildCtx, componentResources: ComponentResources) {
  const cfg = ctx.cfg.configuration

  // Default to dark theme on initial visit if not explicitly chosen
  const defaultDarkInitScript = `
    try {
      const currentTheme = localStorage.getItem("theme");
      if (!currentTheme) {
        localStorage.setItem("theme", "dark");
        document.documentElement.setAttribute("saved-theme", "dark");
      } else {
        document.documentElement.setAttribute("saved-theme", currentTheme);
      }
    } catch (e) {}
  `
  componentResources.beforeDOMLoaded.unshift(defaultDarkInitScript)

  // popovers
  if (cfg.enablePopovers) {
    componentResources.afterDOMLoaded.push(popoverScript)
    componentResources.css.push(popoverStyle)
  }

  // excalidraw viewer
  componentResources.afterDOMLoaded.push(excalidrawScript)

  // background music player
  componentResources.afterDOMLoaded.push(musicScript)

  if (cfg.analytics?.provider === "google") {
    const tagId = cfg.analytics.tagId
    componentResources.afterDOMLoaded.push(`
      const gtagScript = document.createElement('script');
      gtagScript.src = 'https://www.googletagmanager.com/gtag/js?id=${tagId}';
      gtagScript.defer = true;
      gtagScript.onload = () => {
        window.dataLayer = window.dataLayer || [];
        function gtag() {
          dataLayer.push(arguments);
        }
        gtag('js', new Date());
        gtag('config', '${tagId}', { send_page_view: false });
        gtag('event', 'page_view', { page_title: document.title, page_location: location.href });
        document.addEventListener('nav', () => {
          gtag('event', 'page_view', { page_title: document.title, page_location: location.href });
        });
      };
      
      document.head.appendChild(gtagScript);
    `)
  } else if (cfg.analytics?.provider === "plausible") {
    const plausibleHost = cfg.analytics.host ?? "https://plausible.io"
    componentResources.afterDOMLoaded.push(`
      const plausibleScript = document.createElement('script');
      plausibleScript.src = '${plausibleHost}/js/script.manual.js';
      plausibleScript.setAttribute('data-domain', location.hostname);
      plausibleScript.defer = true;
      plausibleScript.onload = () => {
        window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
        plausible('pageview');
        document.addEventListener('nav', () => {
          plausible('pageview');
        });
      };

      document.head.appendChild(plausibleScript);
    `)
  } else if (cfg.analytics?.provider === "umami") {
    componentResources.afterDOMLoaded.push(`
      const umamiScript = document.createElement("script");
      umamiScript.src = "${cfg.analytics.host ?? "https://analytics.umami.is"}/script.js";
      umamiScript.setAttribute("data-website-id", "${cfg.analytics.websiteId}");
      umamiScript.setAttribute("data-auto-track", "true");
      umamiScript.defer = true;

      document.head.appendChild(umamiScript);
    `)
  } else if (cfg.analytics?.provider === "goatcounter") {
    componentResources.afterDOMLoaded.push(`
      const goatcounterScriptPre = document.createElement('script');
      goatcounterScriptPre.textContent = \`
        window.goatcounter = { no_onload: true };
      \`;
      document.head.appendChild(goatcounterScriptPre);

      const endpoint = "https://${cfg.analytics.websiteId}.${cfg.analytics.host ?? "goatcounter.com"}/count";
      const goatcounterScript = document.createElement('script');
      goatcounterScript.src = "${cfg.analytics.scriptSrc ?? "https://gc.zgo.at/count.js"}";
      goatcounterScript.defer = true;
      goatcounterScript.setAttribute('data-goatcounter', endpoint);
      goatcounterScript.onload = () => {
        window.goatcounter.endpoint = endpoint;
        goatcounter.count({ path: location.pathname });
        document.addEventListener('nav', () => {
          goatcounter.count({ path: location.pathname });
        });
      };

      document.head.appendChild(goatcounterScript);
    `)
  } else if (cfg.analytics?.provider === "posthog") {
    componentResources.afterDOMLoaded.push(`
      const posthogScript = document.createElement("script");
      posthogScript.innerHTML= \`!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.async=!0,p.src=s.api_host+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures getActiveMatchingSurveys getSurveys onSessionId".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
      posthog.init('${cfg.analytics.apiKey}', {
        api_host: '${cfg.analytics.host ?? "https://app.posthog.com"}',
        capture_pageview: false,
      });
      document.addEventListener('nav', () => {
        posthog.capture('$pageview', { path: location.pathname });
      })\`

      document.head.appendChild(posthogScript);
    `)
  } else if (cfg.analytics?.provider === "tinylytics") {
    const siteId = cfg.analytics.siteId
    componentResources.afterDOMLoaded.push(`
      const tinylyticsScript = document.createElement('script');
      tinylyticsScript.src = 'https://tinylytics.app/embed/${siteId}.js?spa';
      tinylyticsScript.defer = true;
      tinylyticsScript.onload = () => {
        window.tinylytics.triggerUpdate();
        document.addEventListener('nav', () => {
          window.tinylytics.triggerUpdate();
        });
      };
      
      document.head.appendChild(tinylyticsScript);
    `)
  } else if (cfg.analytics?.provider === "cabin") {
    componentResources.afterDOMLoaded.push(`
      const cabinScript = document.createElement("script")
      cabinScript.src = "${cfg.analytics.host ?? "https://scripts.withcabin.com"}/hello.js"
      cabinScript.defer = true
      document.head.appendChild(cabinScript)
    `)
  } else if (cfg.analytics?.provider === "clarity") {
    componentResources.afterDOMLoaded.push(`
      const clarityScript = document.createElement("script")
      clarityScript.innerHTML= \`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.defer=1;t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "${cfg.analytics.projectId}");\`
      document.head.appendChild(clarityScript)
    `)
  } else if (cfg.analytics?.provider === "matomo") {
    componentResources.afterDOMLoaded.push(`
      const matomoScript = document.createElement("script");
      matomoScript.innerHTML = \`
      let _paq = window._paq = window._paq || [];

      // Track SPA navigation
      // https://developer.matomo.org/guides/spa-tracking
      document.addEventListener("nav", () => {
        _paq.push(['setCustomUrl', location.pathname]);
        _paq.push(['setDocumentTitle', document.title]);
        _paq.push(['trackPageView']);
      });

      _paq.push(['trackPageView']);
      _paq.push(['enableLinkTracking']);
      (function() {
        const u="//${cfg.analytics.host}/";
        _paq.push(['setTrackerUrl', u+'matomo.php']);
        _paq.push(['setSiteId', ${cfg.analytics.siteId}]);
        const d=document, g=d.createElement('script'), s=d.getElementsByTagName
('script')[0];
        g.type='text/javascript'; g.async=true; g.src=u+'matomo.js'; s.parentNode.insertBefore(g,s);
      })();
      \`
      document.head.appendChild(matomoScript);
    `)
  } else if (cfg.analytics?.provider === "vercel") {
    /**
     * script from {@link https://vercel.com/docs/analytics/quickstart?framework=html#add-the-script-tag-to-your-site|Vercel Docs}
     */
    componentResources.beforeDOMLoaded.push(`
      window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    `)
    componentResources.afterDOMLoaded.push(`
      const vercelInsightsScript = document.createElement("script")
      vercelInsightsScript.src = "/_vercel/insights/script.js"
      vercelInsightsScript.defer = true
      document.head.appendChild(vercelInsightsScript)
    `)
  } else if (cfg.analytics?.provider === "rybbit") {
    componentResources.afterDOMLoaded.push(`
      const rybbitScript = document.createElement("script");
      rybbitScript.src = "${cfg.analytics.host ?? "https://app.rybbit.io"}/api/script.js";
      rybbitScript.setAttribute("data-site-id", "${cfg.analytics.siteId}");
      rybbitScript.async = true;
      rybbitScript.defer = true;

      document.head.appendChild(rybbitScript);
    `)
  }

  if (cfg.enableSPA) {
    componentResources.afterDOMLoaded.push(spaRouterScript)
  } else {
    componentResources.afterDOMLoaded.push(`
      window.spaNavigate = (url, _) => window.location.assign(url)
      window.addCleanup = () => {}
      const event = new CustomEvent("nav", { detail: { url: document.body.dataset.slug } })
      document.dispatchEvent(event)
    `)
  }
}

// This emitter should not update the `resources` parameter. If it does, partial
// rebuilds may not work as expected.
export const ComponentResources: QuartzEmitterPlugin = () => {
  return {
    name: "ComponentResources",
    async *emit(ctx, content, resources) {
      const cfg = ctx.cfg.configuration
      // Emit compact metadata index (~115 KB) for initial Explorer & Graph boot without full-text payload
      const metaIndex: Record<
        string,
        {
          slug: string
          filePath: string
          title: string
          links: string[]
          tags: string[]
          content: string
          description: string
        }
      > = {}
      for (const [_tree, file] of content) {
        const slug = file.data.slug
        if (!slug) continue
        const fm = (file.data.frontmatter ?? {}) as Record<string, any>
        metaIndex[slug] = {
          slug,
          filePath: (file.data.relativePath ?? "") as string,
          title: (fm.title ?? "") as string,
          links: (file.data.links ?? []) as string[],
          tags: (file.data.tags ?? []) as string[],
          content: "",
          description: (file.data.description ?? "") as string,
        }
      }
      yield write({
        ctx,
        slug: joinSegments("static", "metaIndex") as FullSlug,
        ext: ".json",
        content: JSON.stringify(metaIndex),
      })
      // component specific scripts and styles
      const componentResources = getComponentResources(ctx)
      let googleFontsStyleSheet = ""
      if (cfg.theme.fontOrigin === "local") {
        // let the user do it themselves in css
      } else if (cfg.theme.fontOrigin === "googleFonts" && !cfg.theme.cdnCaching) {
        // when cdnCaching is true, we link to google fonts in Head.tsx
        const theme = ctx.cfg.configuration.theme
        const response = await fetch(googleFontHref(theme))
        googleFontsStyleSheet = await response.text()

        if (theme.typography.title) {
          const title = ctx.cfg.configuration.pageTitle
          const response = await fetch(googleFontSubsetHref(theme, title))
          googleFontsStyleSheet += `\n${await response.text()}`
        }

        if (!cfg.baseUrl) {
          throw new Error(
            "baseUrl must be defined when using Google Fonts without cfg.theme.cdnCaching",
          )
        }

        const { processedStylesheet, fontFiles } = await processGoogleFonts(
          googleFontsStyleSheet,
          cfg.baseUrl,
        )
        googleFontsStyleSheet = processedStylesheet

        // Download and save font files
        for (const fontFile of fontFiles) {
          const res = await fetch(fontFile.url)
          if (!res.ok) {
            throw new Error(`Failed to fetch font ${fontFile.filename}`)
          }

          const buf = await res.arrayBuffer()
          yield write({
            ctx,
            slug: joinSegments("static", "fonts", fontFile.filename) as FullSlug,
            ext: `.${fontFile.extension}`,
            content: Buffer.from(buf),
          })
        }
      }

      // important that this goes *after* component scripts
      // as the "nav" event gets triggered here and we should make sure
      // that everyone else had the chance to register a listener for it
      addGlobalPageResources(ctx, componentResources)

      const useHashing = !ctx.argv.serve

      // Separate global CSS (added by addGlobalPageResources, e.g. popover CSS)
      // from component CSS. Global CSS was pushed onto componentResources.css
      // AFTER getComponentResources() returned, so it's not in componentCssStrings.
      const globalCss = componentResources.css.filter(
        (c) => !componentResources.componentCssStrings.has(c),
      )

      // Core CSS: merge base + component CSS + inline plugin CSS into 1 file before customStyles
      const quartzBase = joinStyles(
        ctx.cfg.configuration.theme,
        googleFontsStyleSheet,
        ...globalCss,
        baseStyles,
      )
      const componentCssAll = [...componentResources.componentCssStrings].join("\n")
      const extractedInlineResources = new Map<string, string>()
      const inlinePluginCssList: string[] = []
      for (const cssResource of resources.css) {
        if (!(cssResource.inline ?? false)) continue
        inlinePluginCssList.push(cssResource.content)
        extractedInlineResources.set(cssResource.content, "__MERGED__")
      }
      const stylesheet = `@layer quartz-base {\n${quartzBase}\n${componentCssAll}\n${inlinePluginCssList.join("\n")}\n}\n${customStyles}`

      const prescript = await joinScripts(componentResources.beforeDOMLoaded)
      const optimizedAfterScripts = componentResources.afterDOMLoaded.map((s) =>
        optimizeGraphScript(optimizeSearchScript(s)),
      )
      const postscript = await joinScripts(optimizedAfterScripts)

      const lightningTargets = {
        safari: (15 << 16) | (6 << 8), // 15.6
        ios_saf: (15 << 16) | (6 << 8), // 15.6
        edge: 115 << 16,
        firefox: 102 << 16,
        chrome: 109 << 16,
      }

      const cssContent = transform({
        filename: "index.css",
        code: Buffer.from(stylesheet),
        minify: true,
        targets: lightningTargets,
        include: Features.MediaQueries,
      }).code.toString()

      ctx.componentCssMap = new Map()

      for (const jsResource of resources.js) {
        if (jsResource.contentType !== "inline") continue

        const minified = await joinScripts([jsResource.script])
        const hash = hashContent(minified)
        const loadTimePrefix = jsResource.loadTime === "beforeDOMReady" ? "before" : "after"
        const slug = `static/resource-${loadTimePrefix}-${hash}`
        const filename = `${slug}.js`
        extractedInlineResources.set(jsResource.script, filename)

        yield write({
          ctx,
          slug: slug as FullSlug,
          ext: ".js",
          content: minified,
        })
      }

      ctx.extractedInlineResources = extractedInlineResources

      const cssHash = useHashing ? hashContent(cssContent) : null
      const prescriptHash = useHashing ? hashContent(prescript) : null
      const postscriptHash = useHashing ? hashContent(postscript) : null

      const cssSlug = cssHash ? `index-${cssHash}` : "index"
      const prescriptSlug = prescriptHash ? `prescript-${prescriptHash}` : "prescript"
      const postscriptSlug = postscriptHash ? `postscript-${postscriptHash}` : "postscript"

      ctx.hashedResourceNames = {
        "index.css": `${cssSlug}.css`,
        "prescript.js": `${prescriptSlug}.js`,
        "postscript.js": `${postscriptSlug}.js`,
      }

      yield write({
        ctx,
        slug: cssSlug as FullSlug,
        ext: ".css",
        content: cssContent,
      })

      yield write({
        ctx,
        slug: prescriptSlug as FullSlug,
        ext: ".js",
        content: prescript,
      })

      yield write({
        ctx,
        slug: postscriptSlug as FullSlug,
        ext: ".js",
        content: postscript,
      })
    },
    async *partialEmit() {},
  }
}
