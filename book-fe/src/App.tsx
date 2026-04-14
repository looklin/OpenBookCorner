/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import Navbar from './components/Navbar';
import HomeView from './views/HomeView';
import CommunityView from './views/CommunityView';
import BookDetailView from './views/BookDetailView';

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'community' | 'bookDetail'>('home');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const handleViewChange = (view: 'home' | 'community' | 'bookDetail', bookId?: string) => {
    setCurrentView(view);
    if (view === 'bookDetail' && bookId) {
      setSelectedBookId(bookId);
    } else {
      setSelectedBookId(null);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface transition-colors duration-300 font-sans">
      <Navbar currentView={currentView} onViewChange={handleViewChange} />
      <main className={`pb-24 ${currentView === 'home' ? '' : 'pt-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto'}`}>
        {currentView === 'home' && <HomeView onBookSelect={(id) => handleViewChange('bookDetail', id)} />}
        {currentView === 'community' && <CommunityView />}
        {currentView === 'bookDetail' && selectedBookId && <BookDetailView bookId={selectedBookId} onBack={() => handleViewChange('home')} />}
      </main>
    </div>
  );
}
