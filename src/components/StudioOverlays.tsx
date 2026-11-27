import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { X, ArrowUpRight, Check, Sun, Sunset, Moon } from 'lucide-react';
import type { ArchitecturalWork, CraftService, GuildMember } from '../data/lithoData';
import { BlueprintSvg, type LightingStudyMode } from './BlueprintSvg';

interface StudioOverlaysProps {
  lang: 'en' | 'ar';
  activeService: CraftService | null;
  activeMember: GuildMember | null;
  activeWork: ArchitecturalWork | null;
  inquiryOpen: boolean;
  inquiryPreset: string;
  onCloseService: () => void;
  onCloseMember: () => void;
  onCloseWork: () => void;
  onCloseInquiry: () => void;
  onOpenInquiry: (preset?: string) => void;
}

export const StudioOverlays: React.FC<StudioOverlaysProps> = ({
  lang,
  activeService,
  activeMember,
  activeWork,
  inquiryOpen,
  inquiryPreset,
  onCloseService,
  onCloseMember,
  onCloseWork,
  onCloseInquiry,
  onOpenInquiry,
}) => {
  const isAr = lang === 'ar';
  const [lightMode, setLightMode] = useState<LightingStudyMode>('golden');
  const [projectType, setProjectType] = useState('WebGL Experience');
  const [timeline, setTimeline] = useState('1–2 Months');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [brief, setBrief] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (inquiryPreset) {
      setProjectType(inquiryPreset);
    }
  }, [inquiryPreset]);

  useEffect(() => {
    const anyOpen = Boolean(activeService || activeMember || activeWork || inquiryOpen);
    if (!anyOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseService();
        onCloseMember();
        onCloseWork();
        onCloseInquiry();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    activeService,
    activeMember,
    activeWork,
    inquiryOpen,
    onCloseService,
    onCloseMember,
    onCloseWork,
    onCloseInquiry,
  ]);

  useEffect(() => {
    if (panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { x: isAr ? -60 : 60, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.48, ease: 'power4.out' },
      );
    }
  }, [activeService, inquiryOpen, isAr]);

  useEffect(() => {
    if (modalRef.current) {
      gsap.fromTo(
        modalRef.current,
        { y: 36, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' },
      );
    }
  }, [activeMember, activeWork]);

  const handleBriefSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  const resetInquiry = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setBrief('');
    onCloseInquiry();
  };

  return (
    <>
      {/* 1. Craft Discipline Dossier Drawer */}
      {activeService && (
        <div
          className="overlay-scrim"
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? activeService.labelAr : activeService.label}
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseService();
          }}
        >
          <div ref={panelRef} className="overlay-panel">
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(244,236,226,0.16)] pb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#d9b892] mb-2">
                  {isAr ? activeService.categoryAr : activeService.category} ·{' '}
                  {isAr ? activeService.timelineAr : activeService.timeline}
                </p>
                <h3
                  className="text-3xl md:text-4xl font-semibold text-[#f4ece2]"
                  style={{ fontFamily: 'var(--font-display)', lineHeight: 1.08 }}
                >
                  {isAr ? activeService.labelAr : activeService.label}
                </h3>
              </div>
              <button
                type="button"
                data-cursor="60"
                onClick={onCloseService}
                aria-label="Close discipline details"
                className="w-11 h-11 flex items-center justify-center border border-[rgba(244,236,226,0.2)] hover:border-[#d9b892] text-[#f4ece2] transition-colors shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-base md:text-lg font-light leading-relaxed text-[#d9ccb9]">
              {isAr ? activeService.summaryAr : activeService.summary}
            </p>

            <div className="border-t border-[rgba(244,236,226,0.12)] pt-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#b9a993] mb-4">
                {isAr ? 'المخرجات الرئيسية' : 'Key Deliverables'}
              </p>
              <ul className="flex flex-col gap-3">
                {(isAr ? activeService.deliverablesAr : activeService.deliverables).map(
                  (item, idx) => (
                    <li
                      key={item}
                      className="flex items-baseline gap-3 text-sm md:text-base text-[#f4ece2] border-b border-[rgba(244,236,226,0.08)] pb-3"
                    >
                      <span
                        className="text-xs text-[#d9b892] tabular-nums"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>

            <p className="text-sm text-[#b9a993] leading-relaxed">
              {isAr ? activeService.caseNoteAr : activeService.caseNote}
            </p>

            <div className="mt-auto pt-4 flex flex-wrap gap-3">
              <button
                type="button"
                data-cursor="100"
                className="litho-btn w-full"
                onClick={() => {
                  const preset = activeService.label;
                  onCloseService();
                  onOpenInquiry(preset);
                }}
              >
                <span>{isAr ? 'اطلب هذا التخصص' : 'Commission this discipline'}</span>
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Guild Maker Profile Modal */}
      {activeMember && (
        <div
          className="overlay-scrim centered"
          role="dialog"
          aria-modal="true"
          aria-label={activeMember.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseMember();
          }}
        >
          <div ref={modalRef} className="overlay-modal max-w-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(244,236,226,0.16)] pb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#d9b892] mb-2">
                  {isAr ? activeMember.roleAr : activeMember.role} ·{' '}
                  {isAr ? activeMember.cityAr : activeMember.city} · {activeMember.years}
                </p>
                <h3
                  className="text-5xl md:text-6xl font-semibold text-[#f4ece2]"
                  style={{ fontFamily: 'var(--font-display)', lineHeight: 0.95 }}
                >
                  {activeMember.name}
                </h3>
              </div>
              <button
                type="button"
                data-cursor="60"
                onClick={onCloseMember}
                aria-label="Close maker profile"
                className="w-11 h-11 flex items-center justify-center border border-[rgba(244,236,226,0.2)] hover:border-[#d9b892] text-[#f4ece2] transition-colors shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-base md:text-lg font-light leading-relaxed text-[#d9ccb9]">
              {isAr ? activeMember.bioAr : activeMember.bio}
            </p>

            <div className="border-t border-[rgba(244,236,226,0.12)] pt-4 flex flex-col gap-1">
              <span className="text-xs uppercase tracking-[0.16em] text-[#b9a993]">
                {isAr ? 'العمل الأبرز في LITHO' : 'Signature LITHO Study'}
              </span>
              <span className="text-base font-medium text-[#f4ece2]">
                {activeMember.signatureWork}
              </span>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                data-cursor="100"
                className="litho-btn"
                onClick={() => {
                  const preset = `With ${activeMember.name} (${activeMember.role})`;
                  onCloseMember();
                  onOpenInquiry(preset);
                }}
              >
                <span>
                  {isAr ? `تواصل مع فريق ${activeMember.name}` : `Work with ${activeMember.name}`}
                </span>
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Architectural Commission Study Lightbox */}
      {activeWork && (
        <div
          className="overlay-scrim centered"
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? activeWork.titleAr : activeWork.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseWork();
          }}
        >
          <div ref={modalRef} className="overlay-modal">
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(244,236,226,0.16)] pb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#d9b892] mb-2">
                  {activeWork.index} · {isAr ? activeWork.locationAr : activeWork.location} ·{' '}
                  {activeWork.year}
                </p>
                <h3
                  className="text-4xl md:text-5xl font-semibold text-[#f4ece2]"
                  style={{ fontFamily: 'var(--font-display)', lineHeight: 1 }}
                >
                  {isAr ? activeWork.titleAr : activeWork.title}
                </h3>
              </div>
              <button
                type="button"
                data-cursor="60"
                onClick={onCloseWork}
                aria-label="Close commission study"
                className="w-11 h-11 flex items-center justify-center border border-[rgba(244,236,226,0.2)] hover:border-[#d9b892] text-[#f4ece2] transition-colors shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Interactive Solar Lighting Study Viewport */}
            <div className="border border-[rgba(244,236,226,0.16)] bg-[#0c0a07] p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs uppercase tracking-[0.16em] text-[#b9a993]">
                  {isAr ? 'محاكاة زاوية الضوء المعماري' : 'Interactive Diurnal Lighting Study'}
                </span>
                <div className="flex items-center gap-1 border border-[rgba(244,236,226,0.16)] p-1">
                  {(
                    [
                      { id: 'noon', label: isAr ? 'الظهيرة' : 'Solar Noon', icon: Sun },
                      { id: 'golden', label: isAr ? 'الساعة الذهبية' : 'Golden Hour', icon: Sunset },
                      { id: 'twilight', label: isAr ? 'الغسق' : 'Twilight', icon: Moon },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      data-cursor="60"
                      onClick={() => setLightMode(id)}
                      className={`px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        lightMode === id
                          ? 'bg-[#f4ece2] text-[#120f0b]'
                          : 'text-[#b9a993] hover:text-[#f4ece2]'
                      }`}
                    >
                      <Icon size={13} />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <BlueprintSvg type={activeWork.blueprintType} mode={lightMode} large />

              <p className="text-sm text-[#d9b892] border-t border-[rgba(244,236,226,0.1)] pt-3">
                {activeWork.lightingNotes[lightMode]}
              </p>
            </div>

            <p className="text-base font-light leading-relaxed text-[#d9ccb9]">
              {isAr ? activeWork.descriptionAr : activeWork.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[rgba(244,236,226,0.12)] pt-4 text-sm">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#b9a993] mb-1">
                  {isAr ? 'العميل' : 'Client'}
                </p>
                <p className="text-[#f4ece2]">{activeWork.client}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#b9a993] mb-1">
                  {isAr ? 'المساحة' : 'Footprint'}
                </p>
                <p className="text-[#f4ece2] tabular-nums">{activeWork.area}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#b9a993] mb-1">
                  {isAr ? 'الارتفاع / البنية' : 'Datum'}
                </p>
                <p className="text-[#f4ece2]">{activeWork.elevation}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                data-cursor="100"
                className="litho-btn"
                onClick={() => {
                  const preset = `${activeWork.typology} (${activeWork.deliverable})`;
                  onCloseWork();
                  onOpenInquiry(preset);
                }}
              >
                <span>{isAr ? 'اطلب دراسة مماثلة' : 'Commission similar study'}</span>
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Commission / Let's Talk Drawer */}
      {inquiryOpen && (
        <div
          className="overlay-scrim"
          role="dialog"
          aria-modal="true"
          aria-label="Commission a project"
          onClick={(e) => {
            if (e.target === e.currentTarget) resetInquiry();
          }}
        >
          <div ref={panelRef} className="overlay-panel">
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(244,236,226,0.16)] pb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#d9b892] mb-2">
                  {isAr ? 'استوديو LITHO · ميلانو · زيورخ · طوكيو' : 'LITHO Studio · Milan · Zurich · Tokyo'}
                </p>
                <h3
                  className="text-3xl md:text-4xl font-semibold text-[#f4ece2]"
                  style={{ fontFamily: 'var(--font-display)', lineHeight: 1.05 }}
                >
                  {isAr ? 'ابدأ مشروعاً معمارياً' : 'COMMISSION IN LIGHT'}
                </h3>
              </div>
              <button
                type="button"
                data-cursor="60"
                onClick={resetInquiry}
                aria-label="Close inquiry form"
                className="w-11 h-11 flex items-center justify-center border border-[rgba(244,236,226,0.2)] hover:border-[#d9b892] text-[#f4ece2] transition-colors shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {submitted ? (
              <div className="py-10 flex flex-col gap-6">
                <div className="w-12 h-12 border border-[#d9b892] flex items-center justify-center text-[#d9b892]">
                  <Check size={22} />
                </div>
                <div>
                  <h4
                    className="text-3xl font-semibold text-[#f4ece2] mb-2"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {isAr ? 'تم استلام ملخص المشروع' : 'BRIEF RECEIVED'}
                  </h4>
                  <p className="text-sm md:text-base text-[#d9ccb9] leading-relaxed">
                    {isAr
                      ? `شكراً ${name}. سيقوم فريقنا المعماري بمراجعة طلبك (${projectType}) والرد عليك خلال ٢٤ ساعة.`
                      : `Thank you, ${name}. Our architectural directors have logged your ${projectType} brief and will respond within 24 hours.`}
                  </p>
                </div>
                <button
                  type="button"
                  data-cursor="80"
                  onClick={resetInquiry}
                  className="litho-btn secondary self-start"
                >
                  <span>{isAr ? 'العودة إلى الموقع' : 'Return to showcase'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleBriefSubmit} className="flex flex-col gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-[0.16em] text-[#b9a993] mb-2">
                    {isAr ? 'نوع التجربة المطلوبة' : 'Discipline Focus'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      'WebGL Experience',
                      '3D Visualisation',
                      'Cinematic Film',
                      'Competition Monograph',
                    ].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        data-cursor="60"
                        onClick={() => setProjectType(opt)}
                        className={`px-3 py-2.5 text-xs font-medium border text-left transition-colors ${
                          projectType === opt
                            ? 'border-[#d9b892] bg-[rgba(217,184,146,0.12)] text-[#f4ece2]'
                            : 'border-[rgba(244,236,226,0.16)] text-[#b9a993] hover:text-[#f4ece2]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.16em] text-[#b9a993] mb-2">
                    {isAr ? 'الإطار الزمني المستهدف' : 'Target Timeline'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['3–4 Weeks', '1–2 Months', '3+ Months'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        data-cursor="60"
                        onClick={() => setTimeline(t)}
                        className={`px-3 py-2 text-xs font-medium border text-center transition-colors ${
                          timeline === t
                            ? 'border-[#d9b892] bg-[rgba(217,184,146,0.12)] text-[#f4ece2]'
                            : 'border-[rgba(244,236,226,0.16)] text-[#b9a993] hover:text-[#f4ece2]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="brief-name"
                      className="block text-xs uppercase tracking-[0.16em] text-[#b9a993] mb-2"
                    >
                      {isAr ? 'الاسم / الاستوديو' : 'Name / Studio'}
                    </label>
                    <input
                      id="brief-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isAr ? 'مثال: استوديو فالي' : 'Atelier Vale'}
                      className="litho-input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="brief-email"
                      className="block text-xs uppercase tracking-[0.16em] text-[#b9a993] mb-2"
                    >
                      {isAr ? 'البريد الإلكتروني' : 'Work Email'}
                    </label>
                    <input
                      id="brief-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="architect@studio.com"
                      className="litho-input"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="brief-notes"
                    className="block text-xs uppercase tracking-[0.16em] text-[#b9a993] mb-2"
                  >
                    {isAr ? 'نبذة عن المشروع والمخططات' : 'Architectural Brief & Scope'}
                  </label>
                  <textarea
                    id="brief-notes"
                    rows={4}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder={
                      isAr
                        ? 'الموقع، المساحة التقريبية، وموعد العرض أو الإطلاق...'
                        : 'Site location, typology, key deadlines, or competition date...'
                    }
                    className="litho-input resize-none"
                  />
                </div>

                <button type="submit" data-cursor="100" className="litho-btn w-full mt-2">
                  <span>{isAr ? 'إرسال الملخص المعماري' : 'Send Architectural Brief'}</span>
                  <ArrowUpRight size={16} />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
