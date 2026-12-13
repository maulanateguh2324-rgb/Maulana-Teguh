import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProfileAndStructure } from './components/ProfileAndStructure';
import { CurriculumAndLevels } from './components/CurriculumAndLevels';
import { SpmbSection, SpmbTab } from './components/SpmbSection';
import { NewsSection } from './components/NewsSection';
import { ContactAndServices } from './components/ContactAndServices';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EducationLevelId } from './data/schoolData';

export default function App() {
  const [spmbTab, setSpmbTab] = useState<SpmbTab>('daftar');
  const [selectedSpmbLevel, setSelectedSpmbLevel] = useState<EducationLevelId>('sdit');

  const scrollToSpmb = (tab: SpmbTab, level?: EducationLevelId) => {
    setSpmbTab(tab);
    if (level) {
      setSelectedSpmbLevel(level);
    }
    const el = document.getElementById('spmb');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F243E]">
        <Navbar onOpenSpmb={() => scrollToSpmb('daftar')} />
        <main className="flex-1">
          <HeroSection onOpenSpmb={() => scrollToSpmb('daftar')} />
          <ProfileAndStructure />
          <CurriculumAndLevels
            onSelectLevelForSpmb={(level) => scrollToSpmb('daftar', level)}
          />
          <SpmbSection
            activeTab={spmbTab}
            onTabChange={setSpmbTab}
            preselectedLevel={selectedSpmbLevel}
          />
          <NewsSection />
          <ContactAndServices />
        </main>
        <Footer />
        <MobileBottomNav onOpenSpmb={() => scrollToSpmb('daftar')} />
      </div>
    </ErrorBoundary>
  );
}
