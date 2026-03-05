import React from 'react';
import { useSearchParams, useLoaderData } from 'react-router-dom';

// 1. Definisi Tipe Data
interface Region {
  id: number;
  name: string;
}

interface Province extends Region {}
interface Regency extends Region {
  province_id: number;
}
interface District extends Region {
  regency_id: number;
}

interface RegionData {
  provinces: Province[];
  regencies: Regency[];
  districts: District[];
}

// 2. Loader function (Bisa diletakkan di file terpisah saat mendefinisikan route)
export const regionLoader = async (): Promise<RegionData> => {
  const response = await fetch('/data/indonesia_regions.json');
  if (!response.ok) {
    throw new Error('Gagal mengambil data wilayah');
  }
  return response.json();
};

// 3. Komponen Utama FilterPage
export default function FilterPage() {
  // Mengambil data dari loader React Router
  const { provinces, regencies, districts } = useLoaderData() as RegionData;
  
  // Menggunakan URL Search Params untuk menyimpan state agar tahan refresh
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedProvinceId = searchParams.get('province');
  const selectedRegencyId = searchParams.get('regency');
  const selectedDistrictId = searchParams.get('district');

  // Filter dropdown yang bergantung pada pilihan sebelumnya
  const availableRegencies = selectedProvinceId
    ? regencies.filter((r) => r.province_id === Number(selectedProvinceId))
    : [];
  const availableDistricts = selectedRegencyId
    ? districts.filter((d) => d.regency_id === Number(selectedRegencyId))
    : [];

  // Mendapatkan nama wilayah untuk ditampilkan di Breadcrumb & Konten Utama
  const provinceName = provinces.find((p) => p.id === Number(selectedProvinceId))?.name;
  const regencyName = regencies.find((r) => r.id === Number(selectedRegencyId))?.name;
  const districtName = districts.find((d) => d.id === Number(selectedDistrictId))?.name;

  // Handler perubahan combobox
  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSearchParams((prev) => {
      if (value) prev.set('province', value);
      else prev.delete('province');
      
      // Reset pilihan anak (Kota & Kecamatan) jika provinsi berubah
      prev.delete('regency');
      prev.delete('district');
      return prev;
    });
  };

  const handleRegencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSearchParams((prev) => {
      if (value) prev.set('regency', value);
      else prev.delete('regency');
      
      // Reset pilihan anak (Kecamatan) jika kota/kabupaten berubah
      prev.delete('district');
      return prev;
    });
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSearchParams((prev) => {
      if (value) prev.set('district', value);
      else prev.delete('district');
      return prev;
    });
  };

  const handleReset = () => {
    setSearchParams({}); // Mereset semua parameter URL
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-800">
      
      {/* SIDEBAR FILTER */}
      <aside className="w-80 bg-[#FAFAFA] border-r border-gray-200 flex flex-col h-screen p-6 shadow-sm">
        {/* Header Sidebar */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
            {/* Globe Icon */}
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
            </svg>
          </div>
          <h1 className="font-bold text-lg text-slate-800">Frontend Assessment</h1>
        </div>

        <h2 className="text-xs font-bold text-gray-400 tracking-wider mb-6 uppercase">Filter Wilayah</h2>

        <div className="space-y-5">
          {/* Combobox Provinsi */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase">Provinsi</label>
            <div className="relative">
              <select
                name="province"
                value={selectedProvinceId || ''}
                onChange={handleProvinceChange}
                className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-300 rounded-lg appearance-none outline-none focus:border-blue-500 text-sm text-gray-700 shadow-sm"
              >
                <option value="">Pilih Provinsi</option>
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              {/* Custom Chevron & Icon */}
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z" /></svg>
              </div>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
              </div>
            </div>
          </div>

          {/* Combobox Kota/Kabupaten */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase">Kota/Kabupaten</label>
            <div className="relative">
              <select
                name="regency"
                value={selectedRegencyId || ''}
                onChange={handleRegencyChange}
                disabled={!selectedProvinceId} // Disable jika provinsi belum dipilih
                className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-300 rounded-lg appearance-none outline-none focus:border-blue-500 text-sm text-gray-700 shadow-sm disabled:bg-gray-100 disabled:text-gray-400"
              >
                <option value="">Pilih Kota/Kabupaten</option>
                {availableRegencies.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" /></svg>
              </div>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
              </div>
            </div>
          </div>

          {/* Combobox Kecamatan */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase">Kecamatan</label>
            <div className="relative">
              <select
                name="district"
                value={selectedDistrictId || ''}
                onChange={handleDistrictChange}
                disabled={!selectedRegencyId} // Disable jika kota belum dipilih
                className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-300 rounded-lg appearance-none outline-none focus:border-blue-500 text-sm text-gray-700 shadow-sm disabled:bg-gray-100 disabled:text-gray-400"
              >
                <option value="">Pilih Kecamatan</option>
                {availableDistricts.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" /></svg>
              </div>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Tombol Reset */}
        <div className="mt-auto">
          <button
            onClick={handleReset}
            className="w-full py-2.5 border-2 border-blue-600 text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-colors flex justify-center items-center gap-2 text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.893 7.636 2.585l2.164-2.164v6h-6l2.42-2.42A9.03 9.03 0 0 0 12 4.5C7.86 4.5 4.5 7.86 4.5 12s3.36 7.5 7.5 7.5 7.5-3.36 7.5-7.5" /></svg>
            RESET
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 bg-white flex flex-col">
        {/* Header / Breadcrumb */}
        <header className="h-16 flex items-center px-10 border-b border-gray-100">
          <div className="breadcrumb flex items-center text-sm font-semibold tracking-wide text-gray-400">
            <span>Indonesia</span>
            {provinceName && (
              <>
                <span className="mx-2">&gt;</span>
                <span className={!regencyName ? "text-blue-500" : ""}>{provinceName}</span>
              </>
            )}
            {regencyName && (
              <>
                <span className="mx-2">&gt;</span>
                <span className={!districtName ? "text-blue-500" : ""}>{regencyName}</span>
              </>
            )}
            {districtName && (
              <>
                <span className="mx-2">&gt;</span>
                <span className="text-blue-500">{districtName}</span>
              </>
            )}
          </div>
        </header>

        {/* Konten Data Terpilih (Vertikal & Centered) */}
        <div className="flex-1 flex flex-col items-center justify-center py-10 text-center gap-y-6">
          {provinceName && (
            <div className="flex flex-col items-center">
              <p className="text-xs font-bold tracking-widest text-blue-400 uppercase mb-3">Provinsi</p>
              <h2 className="text-5xl font-extrabold text-[#1a2533] tracking-tight">{provinceName}</h2>
            </div>
          )}

          {regencyName && (
            <>
              <div className="text-gray-300">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3" /></svg>
              </div>
              <div className="flex flex-col items-center">
                <p className="text-xs font-bold tracking-widest text-blue-400 uppercase mb-3">Kota / Kabupaten</p>
                <h2 className="text-5xl font-extrabold text-[#1a2533] tracking-tight">{regencyName}</h2>
              </div>
            </>
          )}

          {districtName && (
            <>
              <div className="text-gray-300">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3" /></svg>
              </div>
              <div className="flex flex-col items-center">
                <p className="text-xs font-bold tracking-widest text-blue-400 uppercase mb-3">Kecamatan</p>
                <h2 className="text-5xl font-extrabold text-[#1a2533] tracking-tight">{districtName}</h2>
              </div>
            </>
          )}

          {/* Fallback Jika Belum Memilih */}
          {!provinceName && (
            <p className="text-gray-400 text-lg">Silakan pilih wilayah melalui filter di samping.</p>
          )}
        </div>
      </main>

    </div>
  );
}