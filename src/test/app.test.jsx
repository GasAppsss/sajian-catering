import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';
import { AppErrorBoundary } from '../components/ui/AppErrorBoundary.jsx';

describe('Sajian Catering 1-Screen Multi-POV Frontend', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  it('renders 1-screen Beranda showcase with realistic dish photo, WA CTA, and migrates legacy Sarasa storage without stacking other sections', () => {
    localStorage.setItem(
      'sajian_v3_config',
      JSON.stringify({
        brand: { name: 'SARASA CATERING', shortName: 'SARASA', subName: 'CATERING', tagline: 'Sarasa Catering Demo' },
        business: { whatsappNumber: '6281234567890', bankAccountNumber: '521-089-4412' },
      })
    );
    render(<App />);
    expect(screen.getAllByText(/SAJIAN/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/SARASA/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/ROYAL BUFFET/i).length).toBeGreaterThan(0);

    // 1-screen no-scroll check: Catalog & Booking are NOT stacked below Beranda initially
    expect(screen.queryByText('Katalog Paket Catering Pilihan')).not.toBeInTheDocument();
    expect(screen.queryByText('Kalkulator Estimasi Biaya & Formulir Booking')).not.toBeInTheDocument();

    // Hero displays realistic photo
    const heroImgs = screen.getAllByAltText('Royal Buffet Nusantara');
    expect(heroImgs.length).toBeGreaterThan(0);
    expect(heroImgs[0].getAttribute('src')).toContain('images/menu/royal-buffet.jpg');

    // Official WA link intact
    const waLink = screen.getByRole('link', { name: /Konsultasi via WhatsApp/i });
    expect(waLink).toHaveAttribute('href', expect.stringContaining('wa.me/628569000604'));
  });

  it('switches cleanly across all 5 single-screen tabs by clicking buttons without scrolling', async () => {
    render(<App />);

    // Tab 2: Menu Paket
    fireEvent.click(screen.getAllByRole('button', { name: /Menu Paket/i })[0]);
    expect(await screen.findByText('Katalog Paket Catering Pilihan')).toBeInTheDocument();
    expect(screen.queryByText(/#1 Paket Paling Dicintai/i)).not.toBeInTheDocument();

    // Tab 3: Additional Menu
    fireEvent.click(screen.getAllByRole('button', { name: /Additional Menu/i })[0]);
    expect(await screen.findByText('Lengkapi Jamuan dengan Pondokan Favorit')).toBeInTheDocument();
    const zuppaImg = screen.getByAltText('Zuppa Soup Creamy Puff');
    expect(zuppaImg.getAttribute('src')).toContain('images/addons/zuppa-soup.jpg');

    // Select an additional menu and proceed straight to Tab 4: Booking & Jadwal
    fireEvent.click(screen.getAllByRole('button', { name: /Tambahkan ke Pesanan/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Booking \(1 Dipilih/i }));
    expect(await screen.findByText('Kalkulator Estimasi Biaya & Formulir Booking')).toBeInTheDocument();
    expect(screen.getByText(/Zuppa Soup Creamy Puff/i)).toBeInTheDocument();

    // Tab 5: Profil & FAQ
    fireEvent.click(screen.getAllByRole('button', { name: /Profil & FAQ/i })[0]);
    expect(await screen.findByText(/Standar Mutu & Dapur/i)).toBeInTheDocument();
  });

  it('toggles mobile hamburger menu with tab links', async () => {
    render(<App />);
    const toggle = screen.getByRole('button', { name: /Buka menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: /Tutup menu/i })).toHaveAttribute('aria-expanded', 'true');
    expect((await screen.findAllByRole('button', { name: 'Menu Paket' })).length).toBeGreaterThan(1);
    fireEvent.click(screen.getByRole('button', { name: /Tutup menu/i }));
    expect(screen.getByRole('button', { name: /Buka menu/i })).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens slide-over package detail drawer from Menu Paket tab and jumps straight to Booking tab', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Menu Paket/i })[0]);
    const detailBtns = await screen.findAllByRole('button', { name: /Detail Lengkap/i });
    fireEvent.click(detailBtns[0]);
    expect(screen.getByText(/Komposisi Hidangan/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Informasi Alergen/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Pilih Paket Ini untuk Pesan/i }));
    expect(await screen.findByText('Kalkulator Estimasi Biaya & Formulir Booking')).toBeInTheDocument();
  });

  it('allows client to inspect bookings inside Portal Klien without exposing HPP', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Portal Klien/i })[0]);
    expect(await screen.findByText('Portal Pemantauan Pesanan Klien')).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/Contoh: SJC-2026-001/i), { target: { value: 'SJC-2026-001' } });
    fireEvent.change(screen.getByPlaceholderText(/0812-8890-1122/i), { target: { value: '0812-8890-1122' } });
    fireEvent.click(screen.getByRole('button', { name: /Buka Pesanan/i }));
    expect(await screen.findByText('Ibu Ratna Kusuma')).toBeInTheDocument();
    expect(screen.queryByText(/HPP/i)).not.toBeInTheDocument();
  });

  it('allows Admin to login, add an Additional Menu with photo URL, and see it live in public Additional Menu tab', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Portal Internal Tim/i }));
    expect(await screen.findByText(/Login Administrator Bisnis/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Email atau Username/i), { target: { value: 'admin@sajiancatering.id' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'Admin#2026' } });
    fireEvent.click(screen.getByRole('button', { name: /Masuk Dashboard Admin/i }));

    expect(await screen.findByRole('heading', { name: /Pusat Kendali/i })).toBeInTheDocument();
    expect(screen.queryByText('Pengaturan Sistem & Kustomisasi Pengembang')).not.toBeInTheDocument();

    // Navigate to Katalog & Margin -> Additional Menu sub-tab
    fireEvent.click(screen.getByRole('button', { name: /Katalog & Margin/i }));
    fireEvent.click(screen.getByRole('button', { name: /Additional Menu \(5\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tambah Additional Menu/i }));

    // Switch photo uploader to URL mode and enter a photo URL
    fireEvent.click(screen.getByRole('button', { name: /URL Gambar/i }));
    fireEvent.change(screen.getByLabelText(/URL Foto Asli Additional Menu/i), {
      target: { value: 'https://example.com/dimsum-live.jpg' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Contoh: Dimsum Artisan Live Steamer/i), {
      target: { value: 'Dimsum Artisan Live Steamer' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Jelaskan komposisi porsi/i), {
      target: { value: 'Aneka dimsum kukus hangat disajikan langsung dari klakat bambu.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Simpan Additional Menu/i }));

    expect(await screen.findByText('Dimsum Artisan Live Steamer')).toBeInTheDocument();

    // Switch to public Additional Menu tab via Navbar and verify live photo & title
    fireEvent.click(screen.getByRole('button', { name: /^Additional Menu$/i }));
    const addedImg = screen.getByAltText('Dimsum Artisan Live Steamer');
    expect(addedImg).toHaveAttribute('src', 'https://example.com/dimsum-live.jpg');
  });

  it('gates Kitchen dashboard behind email/password authentication and enforces role scope', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Portal Internal Tim/i }));
    fireEvent.click(await screen.findByRole('tab', { name: /Dapur/i }));

    fireEvent.change(screen.getByLabelText(/Email atau Username/i), { target: { value: 'dapur' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'SalahPassword1' } });
    fireEvent.click(screen.getByRole('button', { name: /Masuk Dashboard Dapur/i }));
    expect(await screen.findByText(/Password tidak valid/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'Dapur#2026' } });
    fireEvent.click(screen.getByRole('button', { name: /Masuk Dashboard Dapur/i }));
    expect(await screen.findByRole('heading', { name: 'Kitchen Command Center' })).toBeInTheDocument();
    expect(screen.queryByText('Pengaturan Sistem & Kustomisasi Pengembang')).not.toBeInTheDocument();
  });

  it('unlocks Developer-Only sidebar console via Ctrl+Shift+D and Developer credentials', async () => {
    render(<App />);
    fireEvent.keyDown(window, { key: 'D', ctrlKey: true, shiftKey: true });
    expect(await screen.findByText(/Login Pengembang Sistem/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Email atau Username/i), { target: { value: 'dev@sajiancatering.id' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'Dev#Sajian99' } });
    fireEvent.click(screen.getByRole('button', { name: /Masuk Dashboard Developer/i }));

    expect(await screen.findByRole('heading', { name: 'Pengaturan Sistem & Kustomisasi Pengembang' })).toBeInTheDocument();
    expect(screen.getByText('Theme & Design Token Customizer')).toBeInTheDocument();
  });

  it('allows Admin to edit Chefs & Frame Menu settings and see updated Chef live on Beranda showcase', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Portal Internal Tim/i }));
    fireEvent.change(await screen.findByLabelText(/Email atau Username/i), { target: { value: 'admin@sajiancatering.id' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'Admin#2026' } });
    fireEvent.click(screen.getByRole('button', { name: /Masuk Dashboard Admin/i }));
    expect(await screen.findByRole('heading', { name: /Pusat Kendali/i })).toBeInTheDocument();

    // Open Pengaturan Bisnis -> switch Frame Menu -> open Tim Chef -> edit first chef
    fireEvent.click(screen.getByRole('button', { name: /Pengaturan Bisnis/i }));
    fireEvent.click(await screen.findByRole('button', { name: /Editorial Arch/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tim Chef/i }));
    const editChefBtns = await screen.findAllByRole('button', { name: /Edit Chef/i });
    fireEvent.click(editChefBtns[0]);

    fireEvent.change(screen.getByLabelText(/Nama Lengkap Chef/i), {
      target: { value: 'Chef Feny Kartika' },
    });
    fireEvent.change(screen.getByLabelText(/Jabatan Chef/i), {
      target: { value: 'Grand Culinary Maestro' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Terapkan ke Daftar Chef/i }));
    fireEvent.click(screen.getByRole('button', { name: /Simpan Semua Pengaturan/i }));

    // Return to Beranda via Navbar and confirm synced Chef name & title appear live
    fireEvent.click(screen.getAllByRole('button', { name: /^Beranda$/i })[0]);
    expect(await screen.findByText('Chef Feny Kartika')).toBeInTheDocument();
    expect(screen.getByText('Grand Culinary Maestro')).toBeInTheDocument();
  });

  it('validates short WhatsApp numbers cleanly inside BookingCalculator step 3', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Booking & Jadwal/i })[0]);
    fireEvent.click(await screen.findByRole('button', { name: /3\. Data Pemesan/i }));
    fireEvent.change(await screen.findByPlaceholderText(/Contoh: Ibu Siti Rahmawati/i), {
      target: { value: 'Budi Santoso' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Contoh: 0812-3456-7890/i), {
      target: { value: '08123' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nama gedung\/jalan/i), {
      target: { value: 'Jl. Sudirman No. 10, Jakarta Pusat' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Kunci Jadwal & Buat Pesanan/i }));
    expect(screen.getByText(/Masukkan nomor WhatsApp aktif minimal 9 digit angka/i)).toBeInTheDocument();
  });

  it('switches rapidly across all 5 tabs without blank screen or empty content', () => {
    render(<App />);
    const navButtons = [
      { label: /Menu Paket/i, heading: 'Katalog Paket Catering Pilihan' },
      { label: /Additional Menu/i, heading: 'Lengkapi Jamuan dengan Pondokan Favorit' },
      { label: /Booking & Jadwal/i, heading: 'Kalkulator Estimasi Biaya & Formulir Booking' },
      { label: /Profil & FAQ/i, heading: 'Standar Mutu & Dapur' },
      { label: /Menu Paket/i, heading: 'Katalog Paket Catering Pilihan' },
      { label: /Booking & Jadwal/i, heading: 'Kalkulator Estimasi Biaya & Formulir Booking' },
      { label: /^Beranda$/i, heading: 'Pesan Paket Ini' },
    ];
    for (const step of navButtons) {
      fireEvent.click(screen.getAllByRole('button', { name: step.label })[0]);
      expect(screen.getByText(step.heading)).toBeInTheDocument();
    }
  });

  it('catches unexpected render errors inside AppErrorBoundary instead of showing a blank screen', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function BrokenChild() {
      throw new Error('Simulasi crash');
    }
    render(
      <AppErrorBoundary>
        <BrokenChild />
      </AppErrorBoundary>
    );
    expect(screen.getByText('Tampilan Perlu Dimuat Ulang')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Muat Ulang/i })).toBeInTheDocument();
    spy.mockRestore();
  });

  it('opens directly on target tab from URL hash deep-link and syncs hash + Back navigation', async () => {
    window.history.replaceState({}, '', '/#booking');
    render(<App />);
    expect(screen.getByText('Kalkulator Estimasi Biaya & Formulir Booking')).toBeInTheDocument();

    // Switching tabs updates URL hash
    fireEvent.click(screen.getAllByRole('button', { name: /Menu Paket/i })[0]);
    expect(window.location.hash).toBe('#paket');
    expect(screen.getByText('Katalog Paket Catering Pilihan')).toBeInTheDocument();

    // Simulated browser Back via popstate/hashchange restores previous tab
    window.history.replaceState({}, '', '/#additional');
    fireEvent(window, new PopStateEvent('popstate'));
    expect(await screen.findByText('Lengkapi Jamuan dengan Pondokan Favorit')).toBeInTheDocument();
  });
});
