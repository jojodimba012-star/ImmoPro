import React, { useState } from 'react';
import { ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { CONGO_CITIES } from '../../data/seedData';
import type { Apartment, Property, PropertyType } from '../../types';
import { generateId } from '../../utils/format';
import { PropertyVisual } from '../BrandAssets';

interface PropertiesManagerProps {
  properties: Property[];
  apartments: Apartment[];
  onAddProperty: (property: Property) => void;
  onDeleteProperty: (propertyId: string) => void;
}

const PROPERTY_TYPES: PropertyType[] = ['Immeuble', 'Maison normale', 'Villa', 'Studio'];

export const PropertiesManager: React.FC<PropertiesManagerProps> = ({
  properties,
  apartments,
  onAddProperty,
  onDeleteProperty,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [type, setType] = useState<PropertyType>('Immeuble');
  const [name, setName] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('Brazzaville');
  const [floors, setFloors] = useState(1);
  const [apartmentsCount, setApartmentsCount] = useState(2);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setErrorMsg('Image trop volumineuse (maximum 2,5 Mo).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
        setErrorMsg('');
      }
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setType('Immeuble');
    setName('');
    setNeighborhood('');
    setCity('Brazzaville');
    setFloors(1);
    setApartmentsCount(2);
    setPhotoDataUrl(undefined);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !neighborhood.trim()) {
      setErrorMsg('Veuillez renseigner le nom et le quartier.');
      return;
    }
    onAddProperty({
      id: generateId('prop'),
      type,
      name: name.trim(),
      neighborhood: neighborhood.trim(),
      city,
      floors: Math.max(0, Number(floors) || 0),
      apartmentsCount: Math.max(1, Number(apartmentsCount) || 1),
      photoDataUrl,
    });
    resetForm();
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
            Patrimoine immobilier · {properties.length} bien{properties.length > 1 ? 's' : ''}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
            Mes Propriétés
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6B0F1A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Ajouter une propriété
        </button>
      </div>

      {/* Grid of properties */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {properties.map((prop) => {
          const propApts = apartments.filter((a) => a.propertyId === prop.id);
          const occupied = propApts.filter((a) => a.status === 'Occupé').length;
          const free = propApts.filter((a) => a.status === 'Libre').length;

          return (
            <article
              key={prop.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#EAE3E4] bg-white dark:border-[#561A22] dark:bg-[#3D0F16]"
            >
              <PropertyVisual
                type={prop.type}
                name={prop.name}
                photoDataUrl={prop.photoDataUrl}
                className="h-44 w-full"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="text-xs text-[#B8964A] dark:text-[#D4BE8A] font-medium">
                  {prop.type} · {prop.city}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-[#241719] dark:text-white">
                  {prop.name}
                </h2>
                <p className="mt-0.5 text-sm text-[#635054] dark:text-[#E8DADD]">
                  Quartier {prop.neighborhood}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EAE3E4] pt-4 text-xs tabular-nums dark:border-[#561A22]">
                  <div>
                    <span className="text-[#635054] dark:text-[#E8DADD]">Étages</span>
                    <p className="mt-0.5 font-semibold text-[#241719] dark:text-white">
                      {prop.floors === 0 ? 'Plain-pied' : `${prop.floors} étage${prop.floors > 1 ? 's' : ''}`}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#635054] dark:text-[#E8DADD]">Appartements</span>
                    <p className="mt-0.5 font-semibold text-[#241719] dark:text-white">
                      {propApts.length} ({occupied} occ. / {free} lib.)
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-end border-t border-[#EAE3E4] pt-3 dark:border-[#561A22]">
                  {confirmDeleteId === prop.id ? (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#B91C1C] dark:text-[#FCA5A5]">Supprimer ?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteProperty(prop.id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded bg-[#B91C1C] px-2.5 py-1 font-semibold text-white cursor-pointer"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded border border-[#EAE3E4] px-2.5 py-1 text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD] cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(prop.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#635054] transition-colors hover:text-[#B91C1C] dark:text-[#E8DADD] dark:hover:text-[#FCA5A5] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Supprimer
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add Property Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/60 p-4">
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-property-title"
          >
            <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
              <h2 id="add-property-title" className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                Ajouter une propriété
              </h2>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                  Type de bien
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as PropertyType)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm text-[#241719] focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                  Nom de la propriété
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Résidence La Corniche"
                  className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Quartier
                  </label>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Ex: Poto-Poto, Mpila..."
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Ville
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    {CONGO_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Nombre d&apos;étages
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={floors}
                    onChange={(e) => setFloors(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Nombre d&apos;appartements
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={apartmentsCount}
                    onChange={(e) => setApartmentsCount(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                  Photo (optionnel)
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#D4BE8A] bg-[#FAF9F7] px-4 py-4 text-xs font-medium text-[#6B0F1A] transition-colors hover:bg-[#FBF2F3] dark:bg-[#2A0A0E] dark:text-[#D4BE8A] dark:hover:bg-[#4E141D]">
                  <ImagePlus className="h-4 w-4" />
                  <span>{photoDataUrl ? 'Changer la photo sélectionnée' : 'Importer une photo depuis votre appareil'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
                {photoDataUrl && (
                  <img
                    src={photoDataUrl}
                    alt="Aperçu"
                    className="mt-3 h-28 w-full rounded-lg object-cover border border-[#EAE3E4] dark:border-[#561A22]"
                  />
                )}
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">{errorMsg}</p>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowForm(false);
                  }}
                  className="rounded-lg border border-[#EAE3E4] px-4 py-2.5 text-sm font-medium text-[#635054] hover:bg-[#FAF9F7] dark:border-[#561A22] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#6B0F1A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
