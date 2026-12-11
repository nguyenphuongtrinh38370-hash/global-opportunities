# 全球机会站 · Softr 首页备份

核对日期：2026-12-11。来源：Softr Studio 当前首页。仅备份自定义代码；此仓库不是独立部署包。

## 恢复顺序

1. 在 Softr 的 Opportunities 首页，打开 Page settings → Advanced，把两段代码各贴到对应位置。
2. 把 hero1 代码放回现有 Custom 组件。该组件依赖 Softr 运行环境；图片、首页文案及导航等设置由 Softr 单独保存。
3. 保留机会列表的块 ID `Opportunities`、首屏 `hero1` 和「已审核」公开规则。先用访客预览测试，再发布。
4. 表单、Airtable 数据和访问权限留在各自服务；这里仅保存网站原本就公开的填写入口，不包含填表结果、后台数据或密钥。

当前首屏设置：标题「找海外实习、志愿项目和国际比赛」，说明「如果你也想出去看看，希望这里能帮你找到一个出发的理由。」，按钮「浏览机会」指向 `#Opportunities`，徽标「已收录 47 个已审核机会」（恢复时以实际公开数为准）。

## Code inside `<head>`

````html
<style>
#Opportunities .horizontal-list-item .list-content { display: grid !important; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px 16px; width: 100%; }
#Opportunities .horizontal-list-item .list-content > * { box-sizing: border-box; grid-column: span 2; min-width: 0 !important; width: auto !important; max-width: 100% !important; overflow-wrap: anywhere; }
#Opportunities .horizontal-list-item .list-content > :nth-child(4), #Opportunities .horizontal-list-item .list-content > :nth-child(7) { grid-column: 1 / -1; }
#Opportunities .horizontal-list-item .list-content > :nth-child(5), #Opportunities .horizontal-list-item .list-content > :nth-child(6) { grid-column: span 3; }
#Opportunities .horizontal-list-item .list-content :is(p, a, span) { white-space: normal; overflow-wrap: anywhere; }
@media (max-width: 600px) { #Opportunities .horizontal-list-item .list-content > :nth-child(n+4) { grid-column: 1 / -1; } }
#Opportunities .provider-wrapper { padding-top: 44px !important; }
@media (max-width: 600px) { #Opportunities .provider-wrapper { padding-top: 28px !important; } }
</style>
<style>
#Opportunities .filters-top-section { display:flex; flex-direction:column; }
#Opportunities .filters-top-section > :has(input[placeholder*="搜索"]) { order:-3; }
#Opportunities .go-menu { order:-2; width:min(100% - 32px, 1120px); margin:0 auto 18px; color:#292520; }
#Opportunities .go-controls { display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin:0 0 14px; }
#Opportunities .go-controls button { min-height:40px; border:1px solid #ded7ce; border-radius:99px; background:#fff; color:#39322c; padding:6px 14px; font:inherit; cursor:pointer; }
#Opportunities .go-controls button[aria-pressed="true"], #Opportunities .go-controls button:hover { background:#f4ede4; border-color:#b7a595; }
#Opportunities .go-controls button:focus-visible, #Opportunities .go-menu a:focus-visible { outline:2px solid #b9471d; outline-offset:3px; }
#Opportunities .go-post { background:#fbf7ee; border:1px solid #e6dbca; border-radius:14px; padding:14px 18px; }
#Opportunities .go-post .go-eyebrow { margin:0 0 4px; color:#6a5b4b; font-weight:650; font-size:.82rem; }
#Opportunities .go-post h3 { font-size:1.12rem; line-height:1.35; margin:0 0 4px; }
#Opportunities .go-post p { margin:3px 0; line-height:1.55; }
#Opportunities .go-post .go-meta { color:#625649; font-size:.85rem; }
#Opportunities .go-menu a { color:#9d3a17; text-underline-offset:3px; font-weight:650; }
#Opportunities .go-picks { background:#fbf7ee; border:1px solid #e6dbca; padding:14px 18px; border-radius:14px; }
#Opportunities .go-picks p { margin:0 0 6px; }
#Opportunities .go-picks ul { margin:0; padding-inline-start:20px; }
#Opportunities .go-picks li { margin:7px 0; }
#Opportunities .go-menu [hidden] { display:none !important; }
#Opportunities.go-ready:not(.go-show-details) .filters-top-section > .container:has(button):not(:has(input[placeholder*="搜索"])) { display:none; }
#Opportunities.go-quick-mode .filters-middle-section { display:none; }
#Opportunities .horizontal-list-item .list-content { grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px 16px; }
#Opportunities .horizontal-list-item .list-content > :nth-child(n) { grid-column:span 1; }
#Opportunities .horizontal-list-item .list-content > :is(:nth-child(1),:nth-child(3),:nth-child(7)) { display:none; }
#Opportunities .horizontal-list-item .list-content > :is(:nth-child(4),:nth-child(5),:nth-child(6)) .label-wrapper > :last-child { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; }
#Opportunities .go-due { font-size:.88rem; align-self:center; color:#625649; }
@media(max-width:600px) { #Opportunities .go-controls button { min-height:44px; padding-inline:10px; } #Opportunities .go-menu { width:calc(100% - 30px); } #Opportunities .go-post, #Opportunities .go-picks { padding:12px; } }
</style>
<style>#Opportunities.go-ready:not(.go-show-details) .filters-top-section > :not(.go-menu):not(:has(input[placeholder*="搜索"])) { display:none !important; }</style>
````

## Code before `</body>`

````html
<style>
#main-content > .go-front-pick:not([hidden]){box-sizing:border-box;display:block;max-width:1080px;margin:14px auto 2px;padding:15px 20px;background:#fff6ea;border:1px solid #ead5be;border-radius:14px;color:#34312e;line-height:1.45}
#main-content > .go-front-pick[hidden]{display:none!important}
.go-front-pick .go-eyebrow{font-size:13px;letter-spacing:.06em;font-weight:700;color:#8b4625;margin:0 0 3px}
.go-front-pick h3{font-size:clamp(20px,3vw,25px);line-height:1.2;font-weight:750;margin:0 0 6px}
.go-front-pick .go-meta{font-size:14px;margin:0 0 5px;color:#514a44}
.go-front-pick a{display:inline-flex;min-height:38px;align-items:center;font-size:14px;font-weight:700;color:#8b4625;text-decoration:underline;text-underline-offset:3px}
.go-front-pick a:focus-visible{outline:2px solid #8b4625;outline-offset:3px}
@media(max-width:1140px){#main-content > .go-front-pick:not([hidden]){margin-left:16px;margin-right:16px}}

#go-join{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:1080px;margin:10px auto 0;padding:10px 16px;background:#fcfaf6;border:1px solid #e9ded2;border-radius:12px;color:#35312e}
#go-join p{margin:0;font-size:14px}#go-join div{display:flex;gap:8px;flex-wrap:wrap}#go-join a{display:inline-flex;min-height:42px;align-items:center;padding:0 13px;border:1px solid #dec6b2;border-radius:8px;background:white;color:#813b1b;font-size:14px;font-weight:700;text-decoration:none}#go-join a:focus-visible{outline:2px solid #813b1b;outline-offset:2px}@media(max-width:1140px){#go-join{margin-left:16px;margin-right:16px}}@media(max-width:620px){#go-join{align-items:flex-start;flex-direction:column}}

</style>
<script type="module">
  (()=>{const entries={fin:{id:'recTpQCm2yp8EVWx2',name:'芬兰洛维萨｜艺术驻留',info:'包住宿 · €800/月 · 可选 1–3 个月',until:'2027-01-12T00:00:00+02:00'},tok:{id:'recRF2qDU7dlX7Wdq',name:'日本东京｜UNICEF 到岗实习',info:'5,500 日元/天 · 需英日双语',until:'2026-12-13T23:55:00+09:00'},es:{id:'recAetaKYlRnuRaha',name:'西班牙瓦伦西亚｜UNICEF 数字公共产品实习',info:'全职到岗 €800/月 · 差旅和生活费自理',until:'2027-01-05T23:55:00+01:00'},sf:{id:'recsi8m6r5C0FqM0L',name:'美国旧金山｜Iterative 创业项目',info:'线下四周 · 机票食宿自付',until:'2027-01-12T00:00:00-08:00'}};const groups={'带薪':['tok','es'],'包住宿':['fin'],'短期':['fin','sf']};const path=x=>'/opportunities-details?recordId='+x.id;const future=x=>new Date(x.until).getTime()>Date.now();const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};function update(){const hero=document.getElementById('hero1'),root=document.getElementById('Opportunities'),lane=root?.querySelector('.filters-top-section'),input=lane?.querySelector('input[placeholder*="搜索"]');if(!hero||!root||!lane||!input)return;if(!document.getElementById('go-join')){const s=el('section');s.id='go-join';s.setAttribute('aria-label','机会登记');const p=el('p','有机会想分享？或者正在找机会？');const actions=el('div');for(const [label,url] of [["提供机会","https://airtable.com/appm7utlY2FzYsCDJ/pagNSKKn8K9RsBusX/form"],["寻找机会","https://airtable.com/appm7utlY2FzYsCDJ/pag3SfswHFthI33IQ/form"]]){const a=el('a',label);a.href=url;actions.append(a);}s.append(p,actions);root.before(s);}if(!lane.querySelector('.go-menu')){const unit=el('section');unit.className='go-menu';unit.setAttribute('aria-label','线下机会精选');const bar=el('div');bar.className='go-controls';unit.append(bar);const post=el('article');post.className='go-post go-front-pick';post.setAttribute('aria-label','本周精选');const eye=el('p','本周精选 · 芬兰');eye.className='go-eyebrow';const meta=el('p','洛维萨 · 至少 1 个月 · 免费住宿 · €800/月补助');meta.className='go-meta';const f=el('a','查看申请条件');f.href=path(entries.fin);post.append(eye,el('h3','芬兰海边艺术驻留'),meta,f);if(!future(entries.fin))post.hidden=true;const picks=el('div');picks.className='go-picks';picks.hidden=true;picks.setAttribute('aria-live','polite');if(!document.querySelector('.go-front-pick'))hero.after(post);unit.append(picks);const controls={};let current='';function choose(key){current=key;for(const [k,b] of Object.entries(controls))b.setAttribute('aria-pressed',String(k===key));root.classList.toggle('go-quick-mode',!!key);picks.hidden=!key;if(!key)return;const rows=groups[key].map(k=>entries[k]).filter(future);picks.replaceChildren(el('p','线下精选 · '+key+'（非全部结果）'));const list=el('ul');if(!rows.length){picks.append(el('p','这组暂无核实的开放机会，点同一按钮可回到全部。'));return;}for(const row of rows){const li=el('li'),a=el('a',row.name);a.href=path(row);li.append(a,el('span',' · '+row.info));list.append(li);}picks.append(list);}for(const key of Object.keys(groups)){const b=el('button',key);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>choose(current===key?'':key));bar.append(b);controls[key]=b;}const more=el('button','按国家／类别找');more.type='button';more.setAttribute('aria-expanded','false');more.addEventListener('click',()=>{choose('');more.setAttribute('aria-expanded',String(root.classList.toggle('go-show-details')));});bar.append(more);const searchBox=[...lane.children].find(child=>child.contains(input)); if(searchBox)searchBox.after(unit);else lane.prepend(unit);root.classList.add('go-ready');lane.addEventListener('input',e=>{if(e.target.matches('input[placeholder*="搜索"]')&&current)choose('');});}root.querySelectorAll('.horizontal-list-item .list-content').forEach(c=>{if(c.children.length!==7||c.querySelector('.go-due'))return;const fee=c.children[3]?.textContent||'';const m=fee.match(/(?:截止(?:日期|时间)?|申请至|报名至)[^。；\n\d]{0,16}(20\d{2}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}\s*月\s*\d{1,2}\s*日)/);const date=el('div',m?'截止：'+m[1]:'截止：见详情或官网');date.className='go-due';c.append(date);});}let scheduled=false;const observer=new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;update();});}});observer.observe(document.body,{subtree:true,childList:true});update();window.SOFTR_PAGE?.beforeUnload?.(()=>observer.disconnect());})();
</script>
````

## Custom block `hero1` · Version 6

````tsx

import { Button } from "@/components/ui/button";
import { useTextSetting, useNavigationSetting, useImageSetting } from "@/lib/editable-settings";
import { NavigationAction } from "@/components/navigation-action";

export default function Block() {
  const backgroundImage = useImageSetting({
    name: "background-image",
    label: "Background image",
    initialValue: {
      src: "https://assets.softr-files.com/assets/blocks/v5/vibe-coding/placeholder-backgroung-image.jpg",
    },
  });
  const title = useTextSetting({
    name: "title",
    label: "Title",
    initialValue: "Your brilliant headline goes here",
  });
  const description = useTextSetting({
    name: "description",
    label: "Description",
    initialValue: "A catchy tagline goes here",
  });
  const badgePrefix = useTextSetting({
    name: "badge-prefix",
    label: "Badge prefix",
    initialValue: "NEW",
  });
  const badgeText = useTextSetting({
    name: "badge-text",
    label: "Badge text",
    initialValue: "See our latest news →",
  });
  const badgeLink = useNavigationSetting({
    name: "badge-link",
    label: "Badge link",
    initialValue: { destination: "/", openIn: "SELF" }
  });
  const primaryButtonText = useTextSetting({
    name: "primary-button-text",
    label: "Primary button text",
    initialValue: "Sign up",
  });
  const primaryButtonLink = useNavigationSetting({
    name: "primary-button-link",
    label: "Primary button link",
    initialValue: { destination: "/", openIn: "SELF" }
  });
  const secondaryButtonText = useTextSetting({
    name: "secondary-button-text",
    label: "Secondary button text",
    initialValue: "Contact us",
  });
  const secondaryButtonLink = useNavigationSetting({
    name: "secondary-button-link",
    label: "Secondary button link",
    initialValue: { destination: "/", openIn: "SELF" }
  });
  return (
    <div className="container relative flex min-h-[300px] flex-col justify-center bg-cover bg-center bg-no-repeat px-4 py-9 md:min-h-[400px] md:py-12" style={{ backgroundImage: `radial-gradient(ellipse at center, rgba(255,248,239,0.84) 0%, rgba(255,248,239,0.65) 42%, rgba(255,248,239,0.12) 86%), url(${backgroundImage.src})` }}>
        <div className="content w-full flex flex-col items-center" >
          {/* Hero Content - Centered */}
          <div className="animate-in fade-in slide-in-from-bottom-1 animation-duration-300 ease-out fill-mode-backwards flex flex-col items-center text-center max-w-full md:max-w-5xl mx-auto ">
            {/* Badge */}
            {(badgePrefix || badgeText) && (
              <NavigationAction navigation={badgeLink} className="inline-flex items-center gap-2 px-1 py-1 pr-3 mb-3 md:mb-4 bg-card border hover:bg-accent rounded-full transition-colors group max-w-full">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" className="shrink-0" style={{ color: "#b9471d" }} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s7-6.1 7-13A7 7 0 1 0 5 9c0 6.9 7 13 7 13Z"/><circle cx="12" cy="9" r="2"/><path d="M12 5.5v.6m0 5.8v.6M8.5 9h.6m5.8 0h.6"/></svg>
                {badgePrefix && (
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-primary/5 rounded-full flex-shrink-0">
                      <div className="rounded-full bg-primary w-2 h-2 "/>
                    <span className="text-sm font-medium tracking-wide text-primary whitespace-nowrap">{badgePrefix}</span>
                  </div>
                )}
                {badgeText && (
                  <span className="text-sm text-foreground  truncate min-w-0">{badgeText}</span>
                )}
              </NavigationAction>
            )}

            {/* Main Title */}
            {title && (
              <h2 className="animate-in fade-in slide-in-from-bottom-1 animation-duration-300 delay-100 ease-out fill-mode-backwards text-3xl md:text-5xl lg:text-6xl text-foreground mb-3 leading-tight tracking-tight">
                {title}
              </h2>
            )}

            {/* Description */}
            {description && (
              <p className="animate-in fade-in slide-in-from-bottom-1 animation-duration-300 delay-200 ease-out fill-mode-backwards text-base md:text-lg text-foreground mb-5 max-w-3xl leading-relaxed">
                {description}
              </p>
            )}

            {/* CTA Buttons */}
            {(primaryButtonText || secondaryButtonText) && (
              <div className="animate-in fade-in slide-in-from-bottom-1 animation-duration-300 delay-300 ease-out fill-mode-backwards max-w-full flex flex-wrap flex-row items-center justify-center gap-3">
                {primaryButtonText && (
                  <Button 
                    className="h-11 text-base px-5"
                    asChild
                  >
                  <NavigationAction navigation={primaryButtonLink}>
                    {primaryButtonText}
                  </NavigationAction>
                  </Button>
                )}
                {secondaryButtonText && (
                  <Button 
                    variant="outline" 
                    className="h-11 text-base px-5"
                    asChild
                  >
                  <NavigationAction navigation={secondaryButtonLink}>
                    {secondaryButtonText}
                  </NavigationAction>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
  );
}
````
