import {useCallback, useEffect, useState} from 'react';
import {PageId, ProductCategory, ProductItem} from './types';
import {Navbar} from './components/Navbar';
import {Footer} from './components/Footer';
import {Toast, ToastMessage} from './components/Toast';
import {HomePage} from './pages/HomePage';
import {ProductsPage} from './pages/ProductsPage';
import {ServicesPage} from './pages/ServicesPage';
import {AboutPage} from './pages/AboutPage';
import {EnquiryPage} from './pages/EnquiryPage';
import {ContactPage} from './pages/ContactPage';

const VALID_PAGES: PageId[] = ['home', 'products', 'services', 'about', 'enquiry', 'contact'];

function getPageFromHash(): PageId {
  const hash = window.location.hash.replace('#', '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(() => getPageFromHash());
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [preselectedProducts, setPreselectedProducts] = useState<string[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(getPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (page: PageId) => {
    setCurrentPage(page);
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSelectCategory = (category: ProductCategory) => {
    setSelectedCategory(category);
    navigate('products');
  };

  const handleEnquireProduct = (product: ProductItem) => {
    setPreselectedProducts((prev) =>
      prev.includes(product.name) ? prev : [...prev, product.name],
    );
    navigate('enquiry');
  };

  const showToast = useCallback((payload: {title: string; description: string}) => {
    setToast({
      id: Date.now(),
      title: payload.title,
      description: payload.description,
    });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E] text-[#F4F4F0]">
      <Navbar currentPage={currentPage} onNavigate={navigate} />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage onNavigate={navigate} onSelectCategory={handleSelectCategory} />
        )}
        {currentPage === 'products' && (
          <ProductsPage
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onEnquireProduct={handleEnquireProduct}
          />
        )}
        {currentPage === 'services' && <ServicesPage onNavigate={navigate} />}
        {currentPage === 'about' && <AboutPage onNavigate={navigate} />}
        {currentPage === 'enquiry' && (
          <EnquiryPage
            preselectedItems={preselectedProducts}
            onClearPreselected={() => setPreselectedProducts([])}
            onNotify={showToast}
          />
        )}
        {currentPage === 'contact' && <ContactPage />}
      </main>

      <Footer onNavigate={navigate} />
      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
