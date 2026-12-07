import React, { useState } from 'react';
import { useI18n } from '../../i18n/index';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import {
  sanitizeName,
  sanitizePhone,
  sanitizeEmailLocal,
  sanitizePlate,
  verifyAddressOSM,
} from '../../utils/inputValidators';

export const NewDeliveryForm = ({ drivers, onSubmit, onCancel }) => {
  const { t } = useI18n();
  const [formData, setFormData] = useState({
    pickup_name: 'Entrepôt / Départ',
    pickup_address: '',
    recipient_name: '',
    recipient_address: '',
    recipient_phone: '',
    package_description: '',
    weight_kg: 1,
    driver_id: ''
  });
  const [addressError, setAddressError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [showAddrSuggestions, setShowAddrSuggestions] = useState(false);
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [showPickupSuggestions, setShowPickupSuggestions] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAddressError('');
    setVerifying(true);
    const result = await verifyAddressOSM(formData.recipient_address);
    setVerifying(false);
    if (!result.ok) {
      setAddressError(t('toasts.addressInvalid', 'Adresse introuvable ou invalide. Vérifiez l\'orthographe et le code postal.'));
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>{t('modals.newDelivery.driver', 'Chauffeur assigné')}</Label>
        <select
          value={formData.driver_id}
          onChange={(e) => setFormData({ ...formData, driver_id: e.target.value })}
          className="w-full h-12 bg-[#1C1C1E] border border-white/[0.08] rounded-lg px-3 text-white text-sm"
          data-testid="delivery-driver-select"
        >
          <option value="">— {t('modals.newDelivery.noDriver', 'Non assigné')} —</option>
          {(drivers || []).map(d => (
            <option key={d.id} value={d.id}>{d.name} {d.vehicle_plate ? `(${d.vehicle_plate})` : ''}</option>
          ))}
        </select>
      </div>
            {/* Point de départ / Chargement */}
      <div className="space-y-2 relative border border-emerald-500/20 bg-emerald-500/[0.02] p-3 rounded-xl">
        <div className="flex items-center justify-between">
          <Label className="text-emerald-400 font-semibold text-xs flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            1. Point de départ / Entrepôt de chargement
          </Label>
          <span className="text-[10px] text-zinc-500">{t('df.optionalDepot', "Optionnel (dépôt par défaut)")}</span>
        </div>
        <Input
          value={formData.pickup_address}
          onChange={(e) => {
            const val = e.target.value;
            setFormData({ ...formData, pickup_address: val });
            if (val.length >= 3) {
              clearTimeout(window.__pickupDebounce);
              window.__pickupDebounce = setTimeout(async () => {
                try {
                  const res = await fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(val)}&limit=5`);
                  const json = await res.json();
                  setPickupSuggestions(json.features?.map(f => f.properties.label) || []);
                  setShowPickupSuggestions(true);
                } catch(err) { setPickupSuggestions([]); }
              }, 300);
            } else {
              setPickupSuggestions([]); setShowPickupSuggestions(false);
            }
          }}
          onBlur={() => setTimeout(() => setShowPickupSuggestions(false), 200)}
          placeholder="Ex: 15 Rue de l'Industrie, 95000 Cergy (ou laisser vide pour dépôt habituel)"
          className="bg-[#1C1C1E] border-white/[0.08] text-xs"
          data-testid="delivery-pickup-address"
          autoComplete="off"
        />
        {showPickupSuggestions && pickupSuggestions.length > 0 && (
          <ul className="absolute z-50 top-full left-0 right-0 bg-[#1A1A1E] border border-emerald-500/30 rounded-lg mt-1 shadow-xl max-h-40 overflow-y-auto">
            {pickupSuggestions.map((s, idx) => (
              <li key={idx}
                className="px-3 py-2 text-xs text-white hover:bg-emerald-500/20 cursor-pointer"
                onMouseDown={() => {
                  setFormData(f => ({ ...f, pickup_address: s }));
                  setPickupSuggestions([]);
                  setShowPickupSuggestions(false);
                }}
              >{s}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Point d'arrivée / Destinataire */}
      <div className="space-y-2">
        <Label>{t('modals.newDelivery.recipientName', 'Nom du destinataire')}</Label>
        <Input
          value={formData.recipient_name}
          onChange={(e) => setFormData({ ...formData, recipient_name: sanitizeName(e.target.value) })}
          required
          placeholder={t('modals.newDelivery.recipientNamePh', 'Jean Dupont')}
          className="bg-[#1C1C1E] border-white/[0.08]"
          data-testid="delivery-recipient-name"
        />
      </div>
      <div className="space-y-2 relative">
        <Label>{t('modals.newDelivery.address', 'Adresse')}</Label>
        <Input
          value={formData.recipient_address}
          onChange={(e) => {
            const val = e.target.value;
            setFormData({ ...formData, recipient_address: val });
            if (addressError) setAddressError('');
            if (val.length >= 3) {
              clearTimeout(window.__addrDebounce);
              window.__addrDebounce = setTimeout(async () => {
                try {
                  const res = await fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(val)}&limit=6`);
                  const json = await res.json();
                  setAddressSuggestions(json.features?.map(f => f.properties.label) || []);
                  setShowAddrSuggestions(true);
                } catch(err) { setAddressSuggestions([]); }
              }, 300);
            } else {
              setAddressSuggestions([]); setShowAddrSuggestions(false);
            }
          }}
          onBlur={() => setTimeout(() => setShowAddrSuggestions(false), 200)}
          required
          placeholder={t('modals.newDelivery.addressPh', '12 Rue de la Paix, 75002 Paris')}
          className={`bg-[#1C1C1E] ${addressError ? 'border-red-500 ring-1 ring-red-500/60' : 'border-white/[0.08]'}`}
          data-testid="delivery-address"
          autoComplete="off"
        />
        {showAddrSuggestions && addressSuggestions.length > 0 && (
          <ul className="absolute z-50 top-full left-0 right-0 bg-[#1A1A1E] border border-white/[0.08] rounded-lg mt-1 shadow-xl max-h-48 overflow-y-auto">
            {addressSuggestions.map((s, idx) => (
              <li key={idx}
                className="px-3 py-2 text-sm text-white hover:bg-[#27272A] cursor-pointer"
                onMouseDown={() => {
                  setFormData(f => ({ ...f, recipient_address: s }));
                  setAddressSuggestions([]);
                  setShowAddrSuggestions(false);
                  setAddressError('');
                }}
              >{s}</li>
            ))}
          </ul>
        )}
        {addressError && <p className="text-xs text-red-400 mt-1" data-testid="delivery-address-error">{addressError}</p>}
      </div>

      <div className="space-y-2">
        <Label>{t('modals.newDelivery.recipientPhone', 'Téléphone')}</Label>
        <Input
          value={formData.recipient_phone}
          onChange={(e) => setFormData({ ...formData, recipient_phone: sanitizePhone(e.target.value) })}
          required
          inputMode="numeric"
          placeholder="+33 6 12 34 56 78"
          className="bg-[#1C1C1E] border-white/[0.08]"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>{t('modals.newDelivery.packageDesc', 'Description colis')}</Label>
          <Input
            value={formData.package_description}
            onChange={(e) => setFormData({ ...formData, package_description: e.target.value })}
            required
            className="bg-[#1C1C1E] border-white/[0.08]"
          />
        </div>
        <div className="space-y-2">
          <Label>{t('modals.newDelivery.weight', 'Poids (kg)')}</Label>
          <Input
            type="number" step="0.1" min="0.1"
            value={formData.weight_kg}
            onChange={(e) => setFormData({ ...formData, weight_kg: parseFloat(e.target.value) })}
            required
            className="bg-[#1C1C1E] border-white/[0.08]"
          />
        </div>
      </div>
      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1 border-white/[0.08]">
          {t('actions.cancel', 'Annuler')}
        </Button>
        <Button type="submit" disabled={verifying} className="flex-1 bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-50" data-testid="delivery-submit-btn">
          {verifying ? t('modals.newDelivery.verifying', 'Vérification…') : t('actions.create', 'Créer')}
        </Button>
      </div>
    </form>
  );
};

const GMAIL_DOMAIN = '@gmail.com';

export const NewDriverForm = ({ onSubmit, onCancel }) => {
  const { t } = useI18n();
  const [formData, setFormData] = useState({
    name: '',
    emailLocal: '',
    password: '',
    phone: '',
    vehicle_plate: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.emailLocal) {
      toast.error(t('toasts.emailRequired', 'Email requis'));
      return;
    }
    onSubmit({
      name: formData.name,
      email: `${formData.emailLocal}${GMAIL_DOMAIN}`,
      password: formData.password,
      phone: formData.phone,
      vehicle_plate: formData.vehicle_plate,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>{t('modals.addDriver.name', 'Nom complet')}</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: sanitizeName(e.target.value) })}
          required
          placeholder={t('modals.addDriver.namePh', 'Jean Dupont')}
          className="bg-[#1C1C1E] border-white/[0.08]"
          data-testid="driver-name-input"
        />
      </div>
      <div className="space-y-2">
        <Label>{t('modals.addDriver.email', 'Email')}</Label>
        <div className="flex items-stretch rounded-lg border border-white/[0.08] focus-within:border-[#0066FF] bg-[#1C1C1E] overflow-hidden">
          <input
            type="text"
            value={formData.emailLocal}
            onChange={(e) => setFormData({ ...formData, emailLocal: sanitizeEmailLocal(e.target.value) })}
            required
            placeholder={t('modals.addDriver.emailLocalPh', 'jeandupont')}
            className="flex-1 bg-transparent px-3 py-2 text-white text-sm outline-none"
            data-testid="driver-email-local"
          />
          <span className="px-3 flex items-center text-sm text-zinc-400 bg-[#1A1A1E] border-l border-white/[0.08] select-none" data-testid="email-suffix">
            {GMAIL_DOMAIN}
          </span>
        </div>
      </div>
      <div className="space-y-2">
        <Label>{t('modals.addDriver.password', 'Mot de passe')}</Label>
        <Input
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
          minLength={8}
          placeholder="••••••••"
          className="bg-[#1C1C1E] border-white/[0.08]"
        />
      </div>
      <div className="space-y-2">
        <Label>{t('modals.addDriver.phone', 'Téléphone')}</Label>
        <Input
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: sanitizePhone(e.target.value) })}
          inputMode="numeric"
          placeholder="0612345678"
          className="bg-[#1C1C1E] border-white/[0.08]"
          data-testid="driver-phone-input"
        />
      </div>
      <div className="space-y-2">
        <Label>{t('modals.addDriver.vehiclePlate', 'Immatriculation véhicule')}</Label>
        <Input
          value={formData.vehicle_plate}
          onChange={(e) => setFormData({ ...formData, vehicle_plate: sanitizePlate(e.target.value) })}
          placeholder="AB-123-CD"
          className="bg-[#1C1C1E] border-white/[0.08] uppercase"
          data-testid="driver-plate-input"
        />
      </div>
      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1 border-white/[0.08]">
          {t('actions.cancel', 'Annuler')}
        </Button>
        <Button type="submit" className="flex-1 bg-[#0066FF] hover:bg-[#0052CC]">
          {t('modals.addDriver.submit', 'Ajouter le chauffeur')}
        </Button>
      </div>
    </form>
  );
};

export const EditDriverForm = ({ driver, onSubmit, onCancel }) => {
  const { t } = useI18n();
  const [formData, setFormData] = useState({
    name: driver?.name || '',
    phone: driver?.phone || '',
    vehicle_plate: driver?.vehicle_plate || '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password && formData.password.trim().length > 0 && formData.password.trim().length < 6) {
      toast.error(t('modals.editDriver.pwdTooShort', 'Le nouveau mot de passe doit contenir au moins 6 caractères'));
      return;
    }
    setSaving(true);
    const payload = {
      name: formData.name,
      phone: formData.phone,
      vehicle_plate: formData.vehicle_plate,
    };
    if (formData.password && formData.password.trim()) {
      payload.password = formData.password.trim();
    }
    await onSubmit(payload);
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-3 bg-[#1A1A1E] rounded-lg">
        <p className="text-xs text-zinc-400">{t('df.emailLogin', "Email (identifiant de connexion)")}</p>
        <p className="font-mono text-sm text-zinc-300" data-testid="edit-driver-email">{driver?.email || '—'}</p>
      </div>
      <div className="space-y-2">
        <Label>{t('modals.addDriver.name', 'Nom complet')}</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: sanitizeName(e.target.value) })}
          required
          className="bg-[#1C1C1E] border-white/[0.08]"
          data-testid="edit-driver-name"
        />
      </div>
      <div className="space-y-2">
        <Label>{t('modals.editDriver.newPassword', 'Nouveau mot de passe')}</Label>
        <div className="relative">
          <Input
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder={t('modals.editDriver.passwordPh', 'Laisser vide si inchangé (min. 6 car.)')}
            minLength={6}
            className="bg-[#1C1C1E] border-white/[0.08] pr-10"
            data-testid="edit-driver-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-xs text-zinc-500">
          {t('modals.editDriver.passwordHelp', 'Optionnel. Renseignez ce champ uniquement pour modifier ou réinitialiser le mot de passe.')}
        </p>
      </div>
      <div className="space-y-2">
        <Label>{t('modals.addDriver.phone', 'Téléphone')}</Label>
        <Input
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: sanitizePhone(e.target.value) })}
          inputMode="numeric"
          className="bg-[#1C1C1E] border-white/[0.08]"
          data-testid="edit-driver-phone"
        />
      </div>
      <div className="space-y-2">
        <Label>{t('modals.addDriver.vehiclePlate', 'Immatriculation véhicule')}</Label>
        <Input
          value={formData.vehicle_plate}
          onChange={(e) => setFormData({ ...formData, vehicle_plate: sanitizePlate(e.target.value) })}
          placeholder="AB-123-CD"
          className="bg-[#1C1C1E] border-white/[0.08] uppercase"
          data-testid="edit-driver-plate"
        />
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1 border-white/[0.08]">
          {t('actions.cancel', 'Annuler')}
        </Button>
        <Button type="submit" disabled={saving} className="flex-1 bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-50" data-testid="edit-driver-submit">
          {saving ? t('actions.saving', 'Enregistrement…') : t('actions.save', 'Enregistrer')}
        </Button>
      </div>
    </form>
  );
};

export const AssignDeliveryForm = ({ trackingId, delivery, drivers, onSubmit, onCancel }) => {
  const { t } = useI18n();
  const [formData, setFormData] = useState({
    client_name: delivery?.recipient_name || '',
    address: delivery?.recipient_address || '',
    driver_id: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.driver_id) {
      toast.error(t('toasts.driverRequired', 'Veuillez sélectionner un chauffeur'));
      return;
    }
    setIsSubmitting(true);
    await onSubmit(formData);
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" data-testid="assign-delivery-form">
      <div className="p-3 bg-[#1A1A1E] rounded-lg">
        <p className="text-xs text-zinc-400">{t('modals.assignDriver.delivery', 'Livraison')}</p>
        <p className="font-mono font-semibold text-[#0066FF]">{trackingId}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="client_name">{t('modals.assignDriver.clientName', 'Nom du Client')}</Label>
        <Input
          id="client_name"
          value={formData.client_name}
          onChange={(e) => setFormData({ ...formData, client_name: sanitizeName(e.target.value) })}
          placeholder={t('modals.assignDriver.clientNamePh', 'Entrez le nom du client')}
          className="h-12 bg-[#1C1C1E] border border-white/[0.08] focus:border-[#0066FF]"
          data-testid="client-name-input"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">{t('modals.assignDriver.address', 'Adresse de Livraison')}</Label>
        <Input
          id="address"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          placeholder={t('modals.assignDriver.addressPh', "Entrez l'adresse complète")}
          className="h-12 bg-[#1C1C1E] border border-white/[0.08] focus:border-[#0066FF]"
          data-testid="address-input"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="driver">{t('modals.assignDriver.driver', 'Chauffeur')}</Label>
        <Select
          value={formData.driver_id}
          onValueChange={(value) => setFormData({ ...formData, driver_id: value })}
        >
          <SelectTrigger
            className="h-12 bg-[#1C1C1E] border border-white/[0.08] focus:border-[#0066FF]"
            data-testid="driver-select"
          >
            <SelectValue placeholder={t('modals.assignDriver.selectDriver', 'Sélectionnez un chauffeur')} />
          </SelectTrigger>
          <SelectContent className="bg-[#1A1A1E] border border-white/[0.08]">
            {drivers.length === 0 ? (
              <SelectItem value="none" disabled>{t('modals.assignDriver.noDrivers', 'Aucun chauffeur disponible')}</SelectItem>
            ) : (
              drivers.map((driver) => (
                <SelectItem
                  key={driver.id}
                  value={driver.id}
                  className="hover:bg-[#27272A] cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{driver.name}</span>
                    {driver.vehicle_plate && (
                      <span className="text-zinc-400 text-sm">({driver.vehicle_plate})</span>
                    )}
                  </div>
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1 h-12 border border-white/[0.08] hover:bg-[#1A1A1E]"
        >
          {t('actions.cancel', 'Annuler')}
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || !formData.driver_id}
          className="flex-1 h-12 bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-50"
          data-testid="confirm-assign-btn"
        >
          {isSubmitting ? t('modals.assignDriver.submitting', 'Assignation...') : t('modals.assignDriver.submit', "Confirmer l'Assignation")}
        </Button>
      </div>
    </form>
  );
};
