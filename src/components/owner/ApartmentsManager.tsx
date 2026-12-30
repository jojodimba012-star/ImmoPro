import React, { useRef, useState } from 'react';
import {
  Camera,
  Download,
  ImagePlus,
  Megaphone,
  MessageCircle,
  Plus,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import type { Apartment, ApartmentStatus, Property } from '../../types';
import { formatFCFA, formatFloorLabel, generateId } from '../../utils/format';
import { downloadListingPosterPng } from '../../utils/pdfGenerators';
import { BrandLogo, ModalWatermark, PropertyVisual } from '../BrandAssets';

interface ApartmentsManagerProps {
  properties: Property[];
  apartments: Apartment[];
  onAddApartment: (apt: Apartment) => void;
  onToggleStatus: (aptId: string) => void;
  onUpdatePhotos: (aptId: string, photos: string[]) => void;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Lecture impossible'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image invalide'));
      img.onload = () => {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const ApartmentsManager: React.FC<ApartmentsManagerProps> = ({
  properties,
  apartments,
  onAddApartment,
  onToggleStatus,
  onUpdatePhotos,
}) => {
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ApartmentStatus>('ALL');
  const [showForm, setShowForm] = useState(false);

  // Add form state
  const [propertyId, setPropertyId] = useState(properties[0]?.id ?? '');
  const [number, setNumber] = useState('');
  const [floor, setFloor] = useState(0);
  const [rooms, setRooms] = useState(2);
  const [rentAmount, setRentAmount] = useState(200000);
  const [status, setStatus] = useState<ApartmentStatus>('Libre');
  const [errorMsg, setErrorMsg] = useState('');

  // Photo gallery modal
  const [galleryAptId, setGalleryAptId] = useState<string | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Announcement / Listing poster modal
  const [listingAptId, setListingAptId] = useState<string | null>(null);
  const [ownerPhone, setOwnerPhone] = useState('+242 06 600 00 00');
  const [posterBusy, setPosterBusy] = useState(false);

  const galleryApt = apartments.find((a) => a.id === galleryAptId);
  const galleryProp = properties.find((p) => p.id === galleryApt?.propertyId);
  const galleryPhotos = galleryApt?.photos ?? [];

  const listingApt = apartments.find((a) => a.id === listingAptId);
  const listingProp = properties.find((p) => p.id === listingApt?.propertyId);

  const filteredProps =
    selectedPropertyId === 'ALL'
      ? properties
      : properties.filter((p) => p.id === selectedPropertyId);

  const handleUploadPhotos = async (aptId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    const target = apartments.find((a) => a.id === aptId);
    const existing = target?.photos ?? [];
    const remaining = Math.max(0, 4 - existing.length);
    if (remaining === 0) return;

    const toProcess = Array.from(files).slice(0, remaining);
    const results: string[] = [];
    for (const file of toProcess) {
      try {
        const dataUrl = await compressImageToDataUrl(file);
        results.push(dataUrl);
      } catch {
        // skip invalid file
      }
    }
    if (results.length > 0) {
      onUpdatePhotos(aptId, [...existing, ...results]);
    }
  };

  const handleRemovePhoto = (aptId: string, idx: number) => {
    const target = apartments.find((a) => a.id === aptId);
    if (!target?.photos) return;
    const next = target.photos.filter((_, i) => i !== idx);
    onUpdatePhotos(aptId, next);
    setActivePhotoIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
  };

  const handleDownloadPoster = async () => {
    if (!listingApt || !listingProp) return;
    setPosterBusy(true);
    try {
      await downloadListingPosterPng({
        apartmentNumber: listingApt.number,
        propertyName: listingProp.name,
        neighborhood: listingProp.neighborhood,
        city: listingProp.city,
        rooms: listingApt.rooms,
        rentAmount: listingApt.rentAmount,
        ownerPhone: ownerPhone.trim() || '+242 06 600 00 00',
        photoDataUrl: listingApt.photos?.[0] ?? listingProp.photoDataUrl,
      });
    } finally {
      setPosterBusy(false);
    }
  };

  const listingShareText =
    listingApt && listingProp
      ? `🏠 APPARTEMENT LIBRE - ${listingProp.name} (${listingApt.number})\n📍 ${listingProp.neighborhood}, ${listingProp.city}\n🛏️ ${listingApt.rooms} chambre${listingApt.rooms > 1 ? 's' : ''}\n💰 Loyer : ${formatFCFA(listingApt.rentAmount)} / mois\n📞 Contact propriétaire : ${ownerPhone}\n— Publié avec ImmoPro Congo`
      : '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyId || !number.trim()) {
      setErrorMsg('Veuillez choisir un immeuble et saisir le numéro.');
      return;
    }
    onAddApartment({
      id: generateId('apt'),
      propertyId,
      number: number.trim(),
      floor: Math.max(0, Number(floor) || 0),
      rooms: Math.max(1, Number(rooms) || 1),
      rentAmount: Math.max(10000, Number(rentAmount) || 0),
      status,
      photos: [],
    });
    setNumber('');
    setFloor(0);
    setRooms(2);
    setRentAmount(200000);
    setStatus('Libre');
    setErrorMsg('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
            Liste par immeuble / maison · {apartments.length} unités
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
            Mes Appartements
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setPropertyId(properties[0]?.id ?? '');
            setShowForm(true);
          }}
          disabled={properties.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6B0F1A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Ajouter un appartement
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#EAE3E4] bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#561A22] dark:bg-[#3D0F16]">
        <div className="flex items-center gap-2">
          <label htmlFor="prop-filter" className="text-xs font-medium text-[#635054] dark:text-[#E8DADD] whitespace-nowrap">
            Propriété :
          </label>
          <select
            id="prop-filter"
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="rounded-lg border border-[#EAE3E4] bg-white px-3 py-1.5 text-sm text-[#241719] focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
          >
            <option value="ALL">Toutes les propriétés</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F7] p-1 border border-[#EAE3E4] dark:border-[#561A22] dark:bg-[#2A0A0E]">
          {(['ALL', 'Occupé', 'Libre'] as const).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#6B0F1A] text-white dark:bg-[#8A1C2A]'
                    : 'text-[#635054] hover:text-[#6B0F1A] dark:text-[#E8DADD] dark:hover:text-white'
                }`}
              >
                {st === 'ALL' ? 'Tous' : st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped lists by property */}
      <div className="space-y-6">
        {filteredProps.map((prop) => {
          const list = apartments.filter(
            (a) =>
              a.propertyId === prop.id &&
              (statusFilter === 'ALL' || a.status === statusFilter)
          );
          if (list.length === 0) return null;

          return (
            <section
              key={prop.id}
              className="overflow-hidden rounded-xl border border-[#EAE3E4] bg-white dark:border-[#561A22] dark:bg-[#3D0F16]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE3E4] bg-[#FAF9F7] px-6 py-4 dark:border-[#561A22] dark:bg-[#2A0A0E]/60">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                    {prop.name}
                  </h2>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                    {prop.type} · {prop.neighborhood}, {prop.city}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#635054] dark:text-[#D4BE8A] tabular-nums">
                  {list.length} appartement{list.length > 1 ? 's' : ''}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EAE3E4] text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD]">
                      <th className="px-6 py-3">Numéro</th>
                      <th className="px-4 py-3">Photos (max 4)</th>
                      <th className="px-4 py-3">Étage</th>
                      <th className="px-4 py-3">Chambres</th>
                      <th className="px-4 py-3 text-right">Loyer</th>
                      <th className="px-4 py-3">Statut</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
                    {list.map((apt) => {
                      const isOccupied = apt.status === 'Occupé';
                      const photos = apt.photos ?? [];
                      return (
                        <tr key={apt.id} className="hover:bg-[#FAF9F7]/60 dark:hover:bg-[#2A0A0E]/40">
                          <td className="px-6 py-3.5">
                            <button
                              type="button"
                              onClick={() => {
                                setGalleryAptId(apt.id);
                                setActivePhotoIdx(0);
                              }}
                              className="font-semibold text-[#6B0F1A] hover:underline dark:text-white dark:hover:text-[#D4BE8A] cursor-pointer"
                            >
                              {apt.number}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              {photos.slice(0, 4).map((src, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => {
                                    setGalleryAptId(apt.id);
                                    setActivePhotoIdx(i);
                                  }}
                                  className="h-9 w-9 overflow-hidden rounded-md border border-[#EAE3E4] hover:border-[#6B0F1A] dark:border-[#561A22] cursor-pointer"
                                  title="Voir en grand"
                                >
                                  <img
                                    src={src}
                                    alt={`${apt.number} photo ${i + 1}`}
                                    className="h-full w-full object-cover"
                                  />
                                </button>
                              ))}
                              {photos.length < 4 && (
                                <label
                                  className="flex h-9 w-9 items-center justify-center rounded-md border border-dashed border-[#B8964A] bg-[#FAF6ED]/60 text-[#6B0F1A] hover:bg-[#FAF6ED] dark:border-[#D4BE8A]/60 dark:bg-[#2A0A0E] dark:text-[#D4BE8A] cursor-pointer"
                                  title="Ajouter photo (max 4)"
                                >
                                  <Camera className="h-3.5 w-3.5" />
                                  <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                    onChange={(e) => {
                                      void handleUploadPhotos(apt.id, e.target.files);
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-[#635054] dark:text-[#E8DADD]">
                            {formatFloorLabel(apt.floor)}
                          </td>
                          <td className="px-4 py-3.5 text-[#635054] dark:text-[#E8DADD] tabular-nums">
                            {apt.rooms} ch.
                          </td>
                          <td className="px-4 py-3.5 text-right font-semibold text-[#241719] dark:text-white tabular-nums">
                            {formatFCFA(apt.rentAmount)}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center rounded px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                                isOccupied
                                  ? 'bg-[#F0FDF4] text-[#15803D] dark:bg-[#14532D]/40 dark:text-[#4ADE80]'
                                  : 'bg-[#FBF2F3] text-[#6B0F1A] dark:bg-[#8A1C2A]/50 dark:text-[#F5D6DA]'
                              }`}
                            >
                              {isOccupied ? 'Occupé' : 'Libre - Photos disponibles'}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <div className="inline-flex items-center gap-3">
                              {!isOccupied && (
                                <button
                                  type="button"
                                  onClick={() => setListingAptId(apt.id)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#6B0F1A] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer"
                                >
                                  <Megaphone className="h-3.5 w-3.5" />
                                  Publier Annonce
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onToggleStatus(apt.id)}
                                className="text-xs font-semibold text-[#6B0F1A] underline-offset-4 hover:underline dark:text-[#D4BE8A] whitespace-nowrap cursor-pointer"
                              >
                                Passer en {isOccupied ? 'Libre' : 'Occupé'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>

      {/* Apartment Photo Gallery Modal */}
      {galleryApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
          <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-start justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                    Appartement {galleryApt.number}
                  </h2>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                    {galleryProp?.name ?? ''} · {galleryApt.rooms} chambre{galleryApt.rooms > 1 ? 's' : ''} · {formatFCFA(galleryApt.rentAmount)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGalleryAptId(null)}
                  className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5">
                {galleryPhotos.length > 0 ? (
                  <div className="relative overflow-hidden rounded-xl border border-[#EAE3E4] dark:border-[#561A22]">
                    <img
                      src={galleryPhotos[activePhotoIdx] ?? galleryPhotos[0]}
                      alt={`${galleryApt.number} grand format`}
                      className="h-72 w-full object-cover sm:h-80"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(galleryApt.id, activePhotoIdx)}
                      className="absolute top-3 right-3 rounded-lg bg-[#241719]/75 p-2 text-white hover:bg-[#B91C1C] cursor-pointer"
                      title="Supprimer cette photo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-[#B8964A] bg-[#FAF9F7] text-center dark:border-[#D4BE8A]/50 dark:bg-[#2A0A0E]">
                    <Camera className="h-8 w-8 text-[#B8964A] dark:text-[#D4BE8A]" />
                    <p className="mt-2 text-sm font-medium text-[#241719] dark:text-white">
                      Aucune photo ajoutée pour le moment
                    </p>
                    <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                      Ajoutez jusqu&apos;à 4 photos depuis votre téléphone ou ordinateur.
                    </p>
                  </div>
                )}

                {/* Thumbnail selector + upload button */}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {galleryPhotos.map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActivePhotoIdx(i)}
                      className={`h-16 w-16 overflow-hidden rounded-lg border-2 cursor-pointer ${
                        i === activePhotoIdx
                          ? 'border-[#6B0F1A] dark:border-[#D4BE8A]'
                          : 'border-transparent'
                      }`}
                    >
                      <img src={src} alt={`Miniature ${i + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}

                  {galleryPhotos.length < 4 && (
                    <>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          void handleUploadPhotos(galleryApt.id, e.target.files);
                          e.target.value = '';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex h-16 items-center gap-2 rounded-lg border border-dashed border-[#6B0F1A] bg-[#FBF2F3] px-4 text-xs font-semibold text-[#6B0F1A] hover:bg-[#F5E0E3] dark:border-[#D4BE8A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A] cursor-pointer"
                      >
                        <ImagePlus className="h-4 w-4" />
                        Ajouter ({galleryPhotos.length}/4)
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Listing Announcement Poster Modal ("Publier Annonce") */}
      {listingApt && listingProp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
          <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
                <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                  Annonce « Appartement Libre »
                </h2>
                <button
                  type="button"
                  onClick={() => setListingAptId(null)}
                  className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Luxury Poster Preview */}
              <div className="relative mt-4 overflow-hidden rounded-xl border-2 border-[#6B0F1A] bg-white p-5 text-center shadow-sm dark:border-[#D4BE8A]">
                <div className="flex justify-center">
                  <BrandLogo size="sm" />
                </div>
                <div className="mt-3 rounded bg-[#6B0F1A] py-1.5 font-display text-base font-bold tracking-wider text-white">
                  APPARTEMENT LIBRE
                </div>

                <div className="mt-3 overflow-hidden rounded-lg border border-[#B8964A]/70">
                  <PropertyVisual
                    type={listingProp.type}
                    name={listingProp.name}
                    photoDataUrl={listingApt.photos?.[0] ?? listingProp.photoDataUrl}
                    className="h-44 w-full"
                  />
                </div>

                <p className="mt-3 font-display text-3xl font-bold text-[#6B0F1A] tabular-nums">
                  {formatFCFA(listingApt.rentAmount)}
                </p>
                <p className="text-xs text-[#635054]">par mois</p>

                <div className="mx-auto my-2.5 h-[1px] w-24 bg-[#B8964A]" />

                <p className="text-sm font-bold text-[#241719]">
                  {listingProp.neighborhood}, {listingProp.city}
                </p>
                <p className="text-xs text-[#635054]">
                  {listingProp.name} · Appt {listingApt.number} · {listingApt.rooms} chambre{listingApt.rooms > 1 ? 's' : ''}
                </p>

                <div className="mt-3 rounded-lg border border-[#6B0F1A]/40 bg-[#FAF6ED] py-2 text-xs font-bold text-[#6B0F1A] tabular-nums">
                  Contact : {ownerPhone}
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                  Téléphone affiché sur l&apos;affiche
                </label>
                <input
                  type="tel"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                />
              </div>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDownloadPoster}
                  disabled={posterBusy}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#6B0F1A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] disabled:opacity-60 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  {posterBusy ? 'Création...' : "Télécharger l'affiche"}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(listingShareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#6B0F1A] bg-white px-4 py-2.5 text-xs font-semibold text-[#6B0F1A] hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(listingShareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#EAE3E4] bg-[#FAF9F7] px-3.5 py-2.5 text-xs font-semibold text-[#241719] hover:border-[#6B0F1A] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Facebook
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Apartment Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/60 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
                <h2 className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                  Nouvel appartement
                </h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Propriété
                  </label>
                  <select
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.city})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Numéro
                    </label>
                    <input
                      type="text"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="Ex: D401"
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Étage (0 = RDC)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={floor}
                      onChange={(e) => setFloor(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Nombre de chambres
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={rooms}
                      onChange={(e) => setRooms(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Loyer (FCFA)
                    </label>
                    <input
                      type="number"
                      min={10000}
                      step={5000}
                      value={rentAmount}
                      onChange={(e) => setRentAmount(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Statut initial
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(['Libre', 'Occupé'] as ApartmentStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatus(st)}
                        className={`rounded-lg border py-2 text-sm font-semibold cursor-pointer ${
                          status === st
                            ? 'border-[#6B0F1A] bg-[#6B0F1A] text-white dark:border-[#D4BE8A] dark:bg-[#8A1C2A]'
                            : 'border-[#EAE3E4] bg-white text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#E8DADD]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                {errorMsg && <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">{errorMsg}</p>}
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-lg border border-[#EAE3E4] px-4 py-2 text-sm text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD] cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#6B0F1A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                  >
                    Ajouter
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
