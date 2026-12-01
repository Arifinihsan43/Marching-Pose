import React, { useEffect, useState } from 'react';
import {
  Bell,
  ClipboardList,
  Headphones,
  ArrowLeft,
  LogOut,
  MapPin,
  PackageCheck,
  ShoppingBag,
  Settings,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { CUSTOMER_PROFILE } from '../data/customerData';
import CustomerMarketplace from './CustomerMarketplace';
import OrderHistory from './OrderHistory';
import OrderTrackingPage from './OrderTrackingPage';
import ProfilePage from './ProfilePage';

const CUSTOMER_NAVIGATION = [
  { id: 'marketplace', label: 'Marketplace Produk', icon: ShoppingBag },
  { id: 'history', label: 'Riwayat & Repeat Order', icon: ClipboardList },
  { id: 'tracking', label: 'Pelacakan Pesanan', icon: MapPin, badge: 'Aktif' },
  { id: 'profile', label: 'Pengaturan Profil', icon: Settings },
];

const getPageFromHash = () => {
  const pageId = window.location.hash.split('/')[1];
  return CUSTOMER_NAVIGATION.some((page) => page.id === pageId) ? pageId : 'history';
};

export default function CustomerDashboard({ customer = CUSTOMER_PROFILE, onBackToStore, onLogout }) {
  const [activePage, setActivePage] = useState(getPageFromHash);
  const [notice, setNotice] = useState('');
  const [profile, setProfile] = useState({
    ...CUSTOMER_PROFILE,
    ...customer,
    contactName: customer.contactName || customer.name || CUSTOMER_PROFILE.contactName,
    whatsapp: customer.whatsapp || customer.phone || CUSTOMER_PROFILE.whatsapp,
  });
  const [deliveryAddress, setDeliveryAddress] = useState(profile.address);

  useEffect(() => {
    const syncPageFromHash = () => {
      const hash = window.location.hash;
      if (hash !== '#customer' && !hash.startsWith('#customer/')) return;

      const pageId = getPageFromHash();
      if (hash !== `#customer/${pageId}`) {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}#customer/${pageId}`
        );
      }
      setActivePage(pageId);
    };

    syncPageFromHash();
    window.addEventListener('hashchange', syncPageFromHash);
    return () => window.removeEventListener('hashchange', syncPageFromHash);
  }, []);

  const navigateToPage = (pageId) => {
    setActivePage(pageId);
    const nextHash = `#customer/${pageId}`;
    if (window.location.hash !== nextHash) window.location.hash = nextHash;
  };

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3500);
  };

  const renderPage = () => {
    if (activePage === 'marketplace') {
      return (
        <CustomerMarketplace
          deliveryAddress={deliveryAddress}
          onDeliveryAddressChange={setDeliveryAddress}
        />
      );
    }

    if (activePage === 'tracking') {
      return <OrderTrackingPage />;
    }

    if (activePage === 'profile') {
      return (
        <ProfilePage
          customer={profile}
          onSave={(updatedProfile) => {
            setProfile(updatedProfile);
            setDeliveryAddress(updatedProfile.address);
            showNotice('Perubahan profil tersimpan di sesi ini.');
          }}
          onCancel={() => navigateToPage('history')}
        />
      );
    }

    return <OrderHistory onRepeatOrder={() => showNotice('Pesanan ulang siap dikonsultasikan dengan tim kami.')} />;
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] font-sans text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-5 lg:flex">
        <a href="#" className="mb-8 flex items-center gap-3 px-2">
          <img src="/logo.jpg" alt="Marching Pose" className="h-10 w-10 rounded-xl object-cover" />
          <span>
            <strong className="block text-sm font-extrabold text-navy-900">Marching Pose</strong>
            <small className="block text-[10px] font-bold uppercase tracking-wider text-gold-700">
              Drumband &amp; Kostum Yogyakarta
            </small>
          </span>
        </a>
        {onBackToStore && (
          <button
            type="button"
            onClick={onBackToStore}
            className="mb-5 flex items-center gap-2 rounded-lg px-3 py-2 text-[10px] font-bold text-slate-500 hover:bg-slate-100 hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Beranda
          </button>
        )}

        <div className="mb-6 rounded-2xl border border-slate-100 bg-slate-50 p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-extrabold text-white">
              {profile.school.slice(0, 1)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-slate-800">{profile.school}</p>
              <p className="mt-0.5 text-[10px] text-slate-500">{profile.contactName}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 border-t border-slate-200 pt-2.5 text-[10px] font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Akun sekolah terverifikasi
          </div>
        </div>

        <p className="mb-2 px-3 text-[9px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
          Menu pelanggan
        </p>
        <nav className="space-y-1">
          {CUSTOMER_NAVIGATION.map(({ id, label, icon: Icon, badge }) => (
            <button
              key={id}
              type="button"
              onClick={() => navigateToPage(id)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                activePage === id
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{label}</span>
              {badge && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[8px] font-extrabold ${
                    activePage === id ? 'bg-amber-300 text-navy-900' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl bg-[#f5f7fb] p-3">
          <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
            <Headphones className="h-4 w-4 text-gold-600" />
            Butuh bantuan?
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">
            Tim layanan pelanggan siap membantu kebutuhan pesanan Anda.
          </p>
          <a
            href="https://wa.me/6281251316106"
            target="_blank"
            rel="noreferrer"
            className="mt-3 block rounded-lg bg-navy-900 px-2.5 py-2 text-center text-[10px] font-bold text-white hover:bg-navy-800"
          >
            Hubungi via WhatsApp
          </a>
        </div>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-[10px] font-bold text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-3.5 w-3.5" /> Keluar Akun
          </button>
        )}
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-7">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <img src="/logo.jpg" alt="" className="h-8 w-8 rounded-lg object-cover lg:hidden" />
              <div>
                <p className="text-[10px] font-semibold text-slate-400">Portal Pelanggan / {profile.school}</p>
                <h1 className="truncate text-sm font-extrabold text-navy-900 sm:text-base">
                  Selamat Datang, {profile.contactName.split(' ').slice(-2).join(' ')}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              {onBackToStore && (
                <button
                  type="button"
                  onClick={onBackToStore}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-[10px] font-bold text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Beranda</span>
                </button>
              )}
              <div className="hidden items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[10px] text-slate-400 sm:flex">
                <PackageCheck className="h-3.5 w-3.5" />
                Semua pesanan Anda
              </div>
              <button
                type="button"
                aria-label="Notifikasi"
                className="relative rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
              </button>
              <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-white">
                  <UserRound className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-800">{profile.contactName}</p>
                  <p className="text-[9px] text-slate-400">Admin Sekolah</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
          {CUSTOMER_NAVIGATION.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => navigateToPage(id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-bold ${
                activePage === id ? 'bg-navy-900 text-white' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </nav>

        <main className="mx-auto max-w-[1440px] p-4 sm:p-7">{renderPage()}</main>
      </div>

      {notice && (
        <div role="status" className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-navy-900 px-4 py-3 text-xs font-semibold text-white shadow-xl">
          {notice}
        </div>
      )}
    </div>
  );
}
