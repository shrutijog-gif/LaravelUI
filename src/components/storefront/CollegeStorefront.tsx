import React, { useState, useEffect } from 'react';
import { getStoredNewsNotices } from '../modules/website/news/NewsNoticesAdmin';
import { 
  GraduationCap, 
  Calendar, 
  FileText, 
  Award, 
  Users, 
  ChevronRight, 
  Download, 
  ArrowUpRight, 
  Quote, 
  MapPin, 
  Mail, 
  Phone, 
  CheckCircle2, 
  Sparkles,
  Building2,
  Globe,
  Home,
  ChevronLeft
} from 'lucide-react';
import { getActiveTenant, CollegeTenant, collegeTenantsList, setActiveTenantId } from '../../data/tenantData';
import { TimetableBlock } from './blocks/TimetableBlock';
import { DynamicModuleBlock } from './blocks/DynamicModuleBlock';
import { PublicNaacViewer } from './PublicNaacViewer';
import { getStoredWebPages, getStoredPagePuckData } from '../../data/mockPageData';
import { getTenantTemplateData, TenantTemplateData } from '../../data/tenantTemplateStorage';
import { config, getDynamicPuckConfig } from '../../puck.config';
import { Render } from '@measured/puck';

interface CollegeStorefrontProps {
  onToggleViewMode?: () => void;
}

export const CollegeStorefront: React.FC<CollegeStorefrontProps> = ({ onToggleViewMode }) => {
  const [tenant, setTenant] = useState<CollegeTenant>(getActiveTenant());
  const [templateData, setTemplateData] = useState<TenantTemplateData>(() => getTenantTemplateData());

  useEffect(() => {
    const handleTenantChange = () => {
      const active = getActiveTenant();
      setTenant(active);
      setTemplateData(getTenantTemplateData(active.id));
    };
    const handleTemplateChange = (e: any) => {
      const active = getActiveTenant();
      setTemplateData(getTenantTemplateData(active.id));
    };
    window.addEventListener('tenant-changed', handleTenantChange);
    window.addEventListener('tenant-template-updated', handleTemplateChange);
    window.addEventListener('storage', handleTenantChange);
    return () => {
      window.removeEventListener('tenant-changed', handleTenantChange);
      window.removeEventListener('tenant-template-updated', handleTemplateChange);
      window.removeEventListener('storage', handleTenantChange);
    };
  }, []);

  // Check if a specific page is requested via URL query e.g. ?page=about-college OR direct pathname /about-college
  const urlParams = new URLSearchParams(window.location.search);
  const querySlug = urlParams.get('page');
  const pathSlug = typeof window !== 'undefined' && window.location.pathname && window.location.pathname !== '/'
    ? window.location.pathname.replace(/^\/+|\/+$/g, '')
    : null;
  const activePageSlug = querySlug || pathSlug;

  const storedPages = getStoredWebPages();
  const isHomePage = !activePageSlug || activePageSlug === 'home' || activePageSlug === 'p-home';
  const activePage = !isHomePage ? storedPages.find(p => 
    p.slug === activePageSlug || 
    p.name.toLowerCase().replace(/\s+/g, '-') === activePageSlug ||
    p.id === activePageSlug
  ) : storedPages.find(p => p.id === 'p-home' || p.slug === 'home');

  const [homePuckData, setHomePuckData] = useState(() => getStoredPagePuckData('p-home', 'Home'));

  useEffect(() => {
    const handleHomePuckUpdate = () => {
      setHomePuckData(getStoredPagePuckData('p-home', 'Home'));
    };
    window.addEventListener('home-puck-updated', handleHomePuckUpdate);
    window.addEventListener('storage', handleHomePuckUpdate);
    return () => {
      window.removeEventListener('home-puck-updated', handleHomePuckUpdate);
      window.removeEventListener('storage', handleHomePuckUpdate);
    };
  }, []);

  const dynamicPuckData = isHomePage 
    ? homePuckData 
    : (activePage ? getStoredPagePuckData(activePage.id, activePage.name) : null);
  const dynamicConfig = getDynamicPuckConfig ? getDynamicPuckConfig() : config;

  return (
    <div className="min-h-screen bg-white text-gray-800 font-sans flex flex-col justify-between">
      <div>
        
        {/* Injected Tenant Global CSS */}
        {templateData.customCss && (
          <style dangerouslySetInnerHTML={{ __html: templateData.customCss }} />
        )}

        {/* 1. Tenant Custom Header or Default Header */}
        {(activePage ? activePage.showHeader !== false : true) && (
          templateData.headerHtml ? (
            <div 
              className="w-full"
              dangerouslySetInnerHTML={{ __html: templateData.headerHtml }} 
            />
          ) : (
            <>
              {/* Fallback Static Header */}
              <div 
                className="text-white text-xs py-2 px-4 sm:px-8 border-b border-black/10 transition-colors sticky top-0 z-50 shadow-md"
                style={{ backgroundColor: tenant.primaryColor }}
              >
                <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-6 text-white/90">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Phone className="w-3.5 h-3.5 text-amber-400" />
                      <a href="tel:+911123456789" className="hover:underline">+91 (011) 2345 6789</a>
                    </span>
                    <span className="hidden md:flex items-center gap-1.5 font-medium">
                      <Mail className="w-3.5 h-3.5 text-amber-400" />
                      <span>admissions@{tenant.id}.edu.in</span>
                    </span>
                    <span className="hidden lg:flex items-center gap-1 text-white/80 font-semibold bg-white/10 px-2.5 py-0.5 rounded-full border border-white/20">
                      <Award className="w-3.5 h-3.5 text-amber-300" />
                      <span>NAAC Accredited Grade A++ Institution</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-3 py-1 rounded-lg border border-white/20 transition-all">
                      <Building2 className="w-3.5 h-3.5 text-amber-300" />
                      <select
                        value={tenant.id}
                        onChange={(e) => setActiveTenantId(e.target.value)}
                        className="bg-transparent text-xs font-bold text-white cursor-pointer outline-none border-none p-0 pr-2"
                      >
                        {collegeTenantsList.map(t => (
                          <option key={t.id} value={t.id} className="text-gray-900 font-semibold">
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {onToggleViewMode && (
                      <button
                        onClick={onToggleViewMode}
                        className="flex items-center gap-1.5 text-xs text-white hover:text-amber-200 transition-colors cursor-pointer bg-black/25 hover:bg-black/40 px-3 py-1 rounded-lg border border-white/20 shadow-2xs font-semibold"
                        title="Return to Admin Dashboard"
                      >
                        <Globe className="w-3.5 h-3.5 text-amber-300" />
                        <span>Return to <strong>Admin Dashboard</strong></span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Main College Branding Navbar */}
              <nav className="bg-white border-b border-gray-200 sticky top-9 z-40 shadow-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between">
                  <a href="?mode=storefront" className="flex items-center gap-3.5 no-underline">
                    <div 
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tenant.badgeGradient} p-2 flex items-center justify-center text-white shadow-md`}
                    >
                      {(tenant.logoType === 'elite-crest' || tenant.logoType === 'lady-irwin') && (
                        <GraduationCap className="w-7 h-7 text-white" />
                      )}
                      {(tenant.logoType === 'elite-tech' || tenant.logoType === 'university-crest') && (
                        <Building2 className="w-7 h-7 text-white" />
                      )}
                      {(tenant.logoType === 'elite-agri' || tenant.logoType === 'kvk-leaf') && (
                        <Sparkles className="w-7 h-7 text-white" />
                      )}
                    </div>
                    <div>
                      <h1 className="text-lg sm:text-xl font-black text-gray-900 leading-tight tracking-tight">
                        {tenant.name}
                      </h1>
                      <p className="text-xs text-gray-500 font-medium">
                        {tenant.subtitle}
                      </p>
                    </div>
                  </a>

                  <div className="hidden lg:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-gray-700">
                    <a href="?mode=storefront" className="hover:text-amber-600 transition-colors">Home</a>
                    <a href="#timetables-section" className="hover:text-amber-600 transition-colors">Timetables</a>
                    <a href="#principal-message" className="hover:text-amber-600 transition-colors">Leadership</a>
                    <a href="#alumni-section" className="hover:text-amber-600 transition-colors">Alumni</a>
                    <a href="#notices-section" className="hover:text-amber-600 transition-colors">Notices</a>
                    <a href="?mode=storefront&page=careers" className="hover:text-amber-600 transition-colors">Careers</a>
                    <a href="?mode=storefront&page=nirf-showcase" className="hover:text-amber-600 transition-colors">NIRF</a>
                    <a href="?mode=storefront&page=naac" className="hover:text-amber-600 transition-colors text-blue-700 font-extrabold">NAAC</a>
                    <a 
                      href="#admissions" 
                      className="px-4 py-2 rounded-xl text-white font-extrabold shadow-sm transition-all hover:shadow-md"
                      style={{ backgroundColor: tenant.primaryColor }}
                    >
                      Admissions 2026-27
                    </a>
                  </div>
                </div>
              </nav>
            </>
          )
        )}

        {/* Dynamic Specific Web Page View or Home Page */}
        {activePageSlug === 'naac' || activePageSlug === 'aqar' ? (
          <div>
            {/* NAAC Hero Breadcrumb Banner matching 7.png */}
            <div
              className="relative py-12 px-4 sm:px-8 text-white overflow-hidden shadow-inner"
              style={{
                backgroundImage: `linear-gradient(110deg, #0f2748 0%, #0f2748 45%, rgba(15, 39, 72, 0.7) 100%), url('https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1920&auto=format&fit=crop')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="relative max-w-6xl mx-auto flex flex-col gap-1.5">
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                  NAAC — SSR & AQAR
                </h1>
                <div className="flex items-center gap-2 text-xs text-white/90 font-medium">
                  <a href="?mode=storefront" className="underline hover:text-amber-300">
                    Home
                  </a>
                </div>
              </div>
            </div>

            <div className="px-4 sm:px-8 py-8 bg-gray-50/40 min-h-[520px]">
              <PublicNaacViewer />
            </div>
          </div>
        ) : isHomePage ? (
          <div className="w-full">
            {(() => {
              const puckData = dynamicPuckData || homePuckData;
              const allContent = Array.isArray(puckData?.content) ? puckData.content : [];
              const heroOnly = { ...puckData, content: allContent.slice(0, 1) };
              return <Render config={dynamicConfig} data={heroOnly} />;
            })()}

            {/* Live Principal's Message + News & Notices Section (Right after Hero) */}
            <section id="notices-section" className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row gap-5 items-center h-full">
                  <div className="w-full sm:w-44 shrink-0 bg-[#0f2748] rounded-2xl p-5 text-center text-white flex flex-col items-center justify-center gap-2">
                    <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center">
                      <GraduationCap className="w-7 h-7 text-amber-300" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Dr. Ananya Sharma</p>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                        Principal &amp; Dean
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase tracking-wider">
                      Message from Leadership
                    </span>
                    <h2 className="text-lg font-extrabold text-[#0f2748] leading-snug">
                      &ldquo;Fostering Academic Rigor, Character &amp; Global Competence&rdquo;
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Education is the empowerment to think critically, innovate fearlessly, and serve society with integrity. Our faculty members guide students through rigorous curriculum, practical projects, and holistic growth.
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
                  <div className="px-5 py-3.5 bg-[#0f2748] text-white flex items-center justify-between">
                    <h3 className="text-sm font-bold">News &amp; Notices</h3>
                    <span className="text-[11px] text-amber-300 font-semibold">Latest Updates</span>
                  </div>
                  <div className="divide-y divide-slate-100 h-60 overflow-y-auto">
                    {getStoredNewsNotices().slice(0, 8).map((item) => (
                      <div key={item.id} className="p-3.5 hover:bg-slate-50 transition-colors">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-slate-800">{item.title}</p>
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-semibold shrink-0">
                            {item.category}
                          </span>
                        </div>
                        {item.link && item.link.startsWith('#notice-pdf-') && item.description ? (
                          <button
                            type="button"
                            onClick={() => {
                              const w = window.open('', '_blank', 'width=800,height=900');
                              if (w) {
                                const formattedHtml = (item.description || '')
                                  .replace(/</g, '&lt;')
                                  .replace(/>/g, '&gt;')
                                  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
                                w.document.write(`<html><head><title>${item.title}</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:40px;line-height:1.6;color:#1e293b;white-space:pre-wrap;}</style></head><body>${formattedHtml}</body></html>`);
                                w.document.close();
                                w.focus();
                                setTimeout(() => w.print(), 250);
                              }
                            }}
                            className="text-[11px] text-blue-600 hover:underline mt-1 cursor-pointer"
                          >
                            View Notice PDF
                          </button>
                        ) : item.link ? (
                          <a
                            href={item.link}
                            target={item.targetWindow || '_blank'}
                            rel="noopener noreferrer"
                            className="text-[11px] text-blue-600 hover:underline mt-1 inline-block"
                          >
                            View Circular &rarr;
                          </a>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {(() => {
              const puckData = dynamicPuckData || homePuckData;
              const allContent = Array.isArray(puckData?.content) ? puckData.content : [];
              const restOnly = {
                ...puckData,
                content: allContent.slice(1).filter((b: any) => b?.type !== 'PrincipalMessage'),
              };
              return <Render config={dynamicConfig} data={restOnly} />;
            })()}
          </div>
        ) : activePage ? (
          <div>
            {/* Page Hero Breadcrumb Banner */}
            {(activePage.showBreadcrumb !== false) && (
              <div 
                className="relative py-12 px-4 sm:px-8 text-white overflow-hidden shadow-inner"
                style={{ backgroundColor: tenant.primaryColor }}
              >
                <div className="absolute inset-0 bg-black/40 backdrop-blur-3xs" />
                <div className="relative max-w-7xl mx-auto flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold uppercase tracking-wider">
                    <a href="?mode=storefront" className="hover:underline text-white/80 flex items-center gap-1">
                      <Home className="w-3.5 h-3.5" />
                      <span>Home</span>
                    </a>
                    <span>›</span>
                    <span className="text-amber-300 font-bold">{activePage.name}</span>
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                    {activePage.name}
                  </h1>
                  {activePage.seoTitle && (
                    <p className="text-xs text-white/80 max-w-2xl font-medium">
                      {activePage.seoTitle}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Page Content Body */}
            <div className="max-w-7xl mx-auto py-12 px-4 sm:px-8 min-h-[420px] flex items-center justify-center">
              {dynamicPuckData && dynamicPuckData.content && dynamicPuckData.content.length > 0 ? (
                <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-8 overflow-hidden">
                  <Render config={dynamicConfig} data={dynamicPuckData} />
                </div>
              ) : (
                <div className="w-full text-center py-20 flex flex-col items-center justify-center">
                  <p className="text-base sm:text-lg font-medium text-gray-700 tracking-normal">
                    Content will be displayed here...
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="w-full">
            <Render config={dynamicConfig} data={homePuckData} />
          </div>
        )}
      </div>

      {/* 7. College Footer */}
      {(activePage ? activePage.showFooter !== false : true) && (
        templateData.footerHtml ? (
          <div 
            className="w-full mt-auto"
            dangerouslySetInnerHTML={{ __html: templateData.footerHtml }} 
          />
        ) : (
          <footer className="bg-gray-900 text-white pt-12 pb-8 px-4 sm:px-8 mt-auto">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-gray-800 text-xs">
              
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-amber-400">{tenant.name}</h4>
                <p className="text-gray-400 leading-relaxed">{tenant.subtitle}</p>
                <p className="text-gray-400">NAAC Grade A++ Accredited University Campus</p>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-gray-200">Quick Links</h5>
                <ul className="space-y-1.5 text-gray-400">
                  <li><a href="?mode=storefront#hero" className="hover:text-white">Academic Calendar</a></li>
                  <li><a href="?mode=storefront#timetables-section" className="hover:text-white">Timetables &amp; Downloads</a></li>
                  <li><a href="?mode=storefront#principal-message" className="hover:text-white">Principal's Message</a></li>
                  <li><a href="?mode=storefront&page=careers" className="hover:text-white">Careers &amp; Opportunities</a></li>
                  <li><a href="?mode=storefront&page=nirf-showcase" className="hover:text-white">NIRF Disclosures</a></li>
                </ul>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-gray-200">Academics</h5>
                <ul className="space-y-1.5 text-gray-400">
                  <li><span>School of Computer Science &amp; IT</span></li>
                  <li><span>School of Home Science &amp; Nutrition</span></li>
                  <li><span>School of Agriculture &amp; Agronomy</span></li>
                  <li><span>School of Business Management</span></li>
                </ul>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-gray-200">Campus Contact</h5>
                <p className="text-gray-400">Central Administrative Block</p>
                <p className="text-gray-400">Helpline: 1800 123 4567</p>
                <p className="text-gray-400">Email: registrar@{tenant.id}.edu.in</p>
              </div>

            </div>

            <div className="max-w-7xl mx-auto pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] text-gray-500">
              <p>© 2026 {tenant.name}. Powered by College CMS SaaS Platform.</p>
              <div className="flex items-center gap-4">
                <a href="#" className="hover:text-gray-400">Privacy Policy</a>
                {onToggleViewMode && (
                  <a href="#" className="hover:text-gray-400 font-bold text-amber-400" onClick={onToggleViewMode}>
                    ⚙️ Admin Dashboard
                  </a>
                )}
              </div>
            </div>
          </footer>
        )
      )}

      {onToggleViewMode && (
        <button
          onClick={onToggleViewMode}
          className="fixed bottom-4 right-4 z-50 bg-gray-900/90 hover:bg-black text-amber-300 hover:text-white px-3.5 py-2 rounded-full shadow-lg text-xs font-bold flex items-center gap-2 border border-amber-400/40 backdrop-blur-xs transition-all"
          title="Return to CMS Admin Studio"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Admin Studio</span>
        </button>
      )}
    </div>
  );
};

export default CollegeStorefront;
