import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { deliveriesApi, damageReportsApi, ecoScoresApi, dashboardApi, syncApi, compressPhoto, vehicleInspectionsApi } from '../services/api';
import { firestoreGPS } from '../services/firebase';
import { Button } from '../components/ui/button';
import { 
  Truck, Package, Camera, CheckCircle, MapPin, LogOut, 
  Wifi, WifiOff, AlertTriangle, ChevronRight, Clock,
  Navigation, Leaf, Shield, RefreshCw, X, Upload, ScanLine, ClipboardCheck
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import BarcodeScanner from '../components/BarcodeScanner';
import SignatureCanvas from './SignatureCanvas';
import { VehicleInspectionModal } from './VehicleInspectionModal';
import DemoBanner from '../components/DemoBanner';
import { useI18n } from '../i18n/index';

const statusLabels = {
  pending: 'En attente',
  assigned: 'Assigné',
  in_transit: 'En cours',
  delivered: 'Livré',
  failed: 'Échoué'
};

export const DriverDashboard = () => {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const { isOnline, syncQueue, queueLength, addToQueue, processQueue } = useOfflineSync();
  const [activeTab, setActiveTab] = useState('deliveries');
  const [deliveries, setDeliveries] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showSignature, setShowSignature] = useState(false);
  const [ecoScore, setEcoScore] = useState(null);
  const [showInspection, setShowInspection] = useState(false);
  const [todayInspectionDone, setTodayInspectionDone] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        deliveriesApi.getAll(),
        dashboardApi.getStats(),
        ecoScoresApi.getAll()
      ]);

      const get = (i) => results[i].status === 'fulfilled' ? results[i].value.data : null;

      if (get(0)) setDeliveries(get(0));
      if (get(1)) setStats(get(1));
      if (get(2) && get(2).length > 0) setEcoScore(get(2)[0]);

      // Check if driver already did today's inspection
      try {
        const todayInspections = await vehicleInspectionsApi.getAll();
        const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
        const done = (todayInspections.data || []).some(insp => new Date(insp.created_at) >= todayStart);
        setTodayInspectionDone(done);
      } catch (_) {
        // ignore — non-blocking
      }

      const failed = results.filter(r => r.status === 'rejected');
      if (failed.length > 0 && !isOnline) {
        toast.error(t('dd.toastOffline', "Mode hors-ligne activé"));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  }, [isOnline]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Process sync queue when coming back online
  useEffect(() => {
    if (isOnline && queueLength > 0) {
      processQueue(async (item) => {
        if (item.type === 'delivery_update') {
          await deliveriesApi.update(item.data.tracking_id, item.data);
        } else if (item.type === 'damage_report') {
          await damageReportsApi.create(item.data);
        } else if (item.type === 'delivery_photo') {
          await deliveriesApi.uploadPhoto(item.data.tracking_id, item.data.photo_base64);
        }
      }).then((processed) => {
        if (processed > 0) {
          toast.success(`${processed} ${t('dd.toastSynced', "éléments synchronisés")}`);
          fetchData();
        }
      });
    }
  }, [isOnline, queueLength, processQueue, fetchData]);

  // Map of tracking_id → count of photos waiting in the offline queue (drives the badge on cards)
  const pendingPhotosByDelivery = React.useMemo(() => {
    const map = {};
    for (const item of syncQueue) {
      if (item.type === 'delivery_photo' && item.data?.tracking_id) {
        map[item.data.tracking_id] = (map[item.data.tracking_id] || 0) + 1;
      }
    }
    return map;
  }, [syncQueue]);

  // GPS Live Tracking — send position every 60s when there's an in_transit delivery
  useEffect(() => {
    const hasActiveDelivery = deliveries.some(d => d.status === 'in_transit');
    if (!hasActiveDelivery || !user?.id) return;

    let watchId = null;

    const sendPosition = (position) => {
      const { latitude, longitude } = position.coords;
      firestoreGPS.updatePosition(user.id, user.name || 'Chauffeur', latitude, longitude);
    };

    // Get initial position
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(sendPosition, () => {}, { enableHighAccuracy: true });

      // Watch position changes + interval fallback
      watchId = navigator.geolocation.watchPosition(sendPosition, () => {}, {
        enableHighAccuracy: true,
        maximumAge: 30000,
        timeout: 60000
      });
    }

    // Also send on a 60s interval as fallback
    const intervalId = setInterval(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(sendPosition, () => {}, { enableHighAccuracy: true });
      }
    }, 60000);

    return () => {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      clearInterval(intervalId);
      // Mark driver as offline when no active delivery
      firestoreGPS.goOffline(user.id);
    };
  }, [deliveries, user?.id, user?.name]);


  const handleStartDelivery = async (tracking_id) => {
    try {
      if (isOnline) {
        await deliveriesApi.update(tracking_id, { status: 'in_transit' });
        toast.success(t('dd.toastStarted', "Livraison démarrée !"));
        // Update local state immediately
        setDeliveries(prev => prev.map(d => 
          d.tracking_id === tracking_id ? { ...d, status: 'in_transit' } : d
        ));
      } else {
        addToQueue('delivery_update', { tracking_id, status: 'in_transit' });
        toast.info(t('dd.toastQueued', "Mise à jour en file d'attente (mode hors-ligne)"));
      }
    } catch (error) {
      console.error('Error starting delivery:', error);
      toast.error(`t('dd.toastStartError', "Erreur démarrage :") ${error.response?.data?.detail || error.message}`);
    }
  };

  const handleCompleteDelivery = async (tracking_id, signatureData) => {
    try {
      if (isOnline) {
        await deliveriesApi.update(tracking_id, { 
          status: 'delivered', 
          signature_data: signatureData 
        });
        toast.success(t('dd.toastCompleted', "Livraison terminée avec succès !"));
        // Update local state immediately
        setDeliveries(prev => prev.map(d => 
          d.tracking_id === tracking_id ? { ...d, status: 'delivered' } : d
        ));
      } else {
        addToQueue('delivery_update', { 
          tracking_id, 
          status: 'delivered',
          signature_data: signatureData
        });
        toast.info(t('dd.toastQueued', "Mise à jour en file d'attente (mode hors-ligne)"));
      }
      setShowSignature(false);
      setSelectedDelivery(null);
    } catch (error) {
      console.error('Error completing delivery:', error);
      toast.error(`t('dd.toastValidateError', "Erreur validation :") ${error.response?.data?.detail || error.message}`);
    }
  };

  const [analysisResult, setAnalysisResult] = useState(null);

  const handleDamageReport = async (tracking_id, photoBase64) => {
    try {
      const data = {
        delivery_id: tracking_id,
        photo_base64: photoBase64,
        description: t('dd.photoByDriver', "Photo prise par chauffeur")
      };
      
      if (isOnline) {
        const response = await damageReportsApi.create(data);
        const analysis = response.data.ai_analysis;
        // Show detailed result
        setAnalysisResult(analysis);
        if (analysis?.is_damaged) {
          const severityLabels = { minor: 'Faible', moderate: 'Moyenne', severe: 'Élevée' };
          toast.warning(`t('dd.toastDamage', "Dommage détecté - Sévérité:") ${severityLabels[analysis.damage_severity] || analysis.damage_severity}`);
        } else {
          toast.success(t('dd.toastGoodParcel', "Colis en bon état - Confiance:") + (analysis?.confidence || 0) + '%');
        }
      } else {
        // Offline: compress the photo (canvas 800px / q=0.7) BEFORE enqueuing so
        // localStorage (~5MB budget) doesn't fill up after a handful of shots.
        const compressed = await compressPhoto(photoBase64);
        addToQueue('damage_report', { ...data, photo_base64: compressed });
        addToQueue('delivery_photo', { tracking_id, photo_base64: compressed });
        toast.info(t('dd.toastPhotoSaved', "Photo enregistrée (sync au retour)"));
      }
      setShowCamera(false);
    } catch (error) {
      toast.error(`t('dd.toastAnalysisError', "Erreur analyse :") ${error.response?.data?.detail || error.message}`);
      setShowCamera(false);
    }
  };

  const pendingDeliveries = deliveries.filter(d => d.status === 'assigned' || d.status === 'in_transit');
  const completedDeliveries = deliveries.filter(d => d.status === 'delivered');

  return (
    <div className="min-h-screen bg-[#1C1C1E] pb-24">
      <Toaster richColors position="top-center" />
      <DemoBanner />
      
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#121214] border-b border-white/[0.08] px-4 py-3 safe-area-inset-top">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0066FF] rounded-xl flex items-center justify-center">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold">Transporter-Pro</h1>
              <p className="text-xs text-zinc-400">{user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Online Status */}
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
              isOnline ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'
            }`} data-testid="online-status">
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {isOnline ? t('dd.online', "En ligne") : t('dd.offline', "Hors-ligne") + ` (${queueLength})`}
            </div>
            <Button 
              onClick={fetchData} 
              size="icon" 
              variant="ghost"
              className="text-zinc-400"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </header>

      {/* GPS Status Indicator (CNIL & Labor Law Compliance) */}
      {deliveries.some(d => d.status === 'in_transit') ? (
        <div className="mx-4 mt-3 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between text-xs text-emerald-300 shadow-sm" data-testid="driver-gps-active">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="font-semibold">{t('dd.gpsActive', "Suivi GPS actif · Course en transit")}</span>
          </div>
          <span className="text-[10px] text-zinc-400 font-mono">{t('dd.gpsCnil', "Conforme CNIL")}</span>
        </div>
      ) : (
        <div className="mx-4 mt-3 px-3.5 py-1.5 rounded-xl bg-[#2C2C2E] border border-white/[0.08] flex items-center justify-between text-xs text-zinc-400" data-testid="driver-gps-inactive">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-zinc-500" />
            <span>{t('dd.gpsIdle', "GPS en veille (Aucune course en cours)")}</span>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono">{t('dd.privacy', "Vie privée protégée")}</span>
        </div>
      )}

      {/* Stats Bar */}
      <div className="px-4 py-4 grid grid-cols-3 gap-3">
        <div className="bg-[#121214] border border-white/[0.08] rounded-xl p-3 text-center">
          <p className="text-2xl font-bold font-mono text-[#0066FF]">{stats?.pending || 0}</p>
          <p className="text-xs text-zinc-400">{t('dd.statInTransit', "En cours")}</p>
        </div>
        <div className="bg-[#121214] border border-white/[0.08] rounded-xl p-3 text-center">
          <p className="text-2xl font-bold font-mono text-green-400">{stats?.completed_today || 0}</p>
          <p className="text-xs text-zinc-400">{t('dd.statDelivered', "Livrées")}</p>
        </div>
        <div className="bg-[#121214] border border-white/[0.08] rounded-xl p-3 text-center">
          <p className={`text-2xl font-bold font-mono ${
            (ecoScore?.score || stats?.eco_score || 0) >= 80 ? 'text-green-400' : 
            (ecoScore?.score || stats?.eco_score || 0) >= 60 ? 'text-yellow-400' : 'text-red-400'
          }`}>{ecoScore?.score || stats?.eco_score || 0}</p>
          <p className="text-xs text-zinc-400">{t('dd.statEco', "Éco-score")}</p>
        </div>
      </div>

      {/* Scanner Button */}
      <div className="px-4 py-2">
        <button
          onClick={() => setShowScanner(true)}
          className="w-full flex items-center justify-center gap-2 py-3 bg-[#121214] border border-white/[0.08] rounded-xl text-sm text-zinc-300 hover:border-[#0066FF]/30 transition-colors"
          data-testid="driver-scan-btn"
        >
          <ScanLine className="w-4 h-4 text-[#0066FF]" />
          {t('dd.scanParcel', "Scanner un colis")}
        </button>
      </div>

      {/* Scanner Modal */}
      {showScanner && (
        <BarcodeScanner
          onScan={(code) => {
            setShowScanner(false);
            toast.success(`t('dd.toastScanned', "Code scanné :") ${code}`);
          }}
          onClose={() => setShowScanner(false)}
        />
      )}

      {/* Main Content */}
      <div className="px-4 space-y-4">
        {activeTab === 'deliveries' && (
          <>
            {/* Current Deliveries */}
            <div className="space-y-3" data-testid="pending-deliveries">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#0066FF]" />
                {t('dd.deliveriesInProgress', "Livraisons en cours")} ({pendingDeliveries.length})
              </h2>
              
              {pendingDeliveries.length === 0 ? (
                <div className="bg-[#121214] border border-white/[0.08] rounded-2xl p-8 text-center">
                  <Package className="w-12 h-12 mx-auto mb-3 text-zinc-600" />
                  <p className="text-zinc-400">{t('dd.noAssigned', "Aucune livraison assignée")}</p>
                </div>
              ) : (
                pendingDeliveries.map((delivery) => (
                  <DeliveryCard
                    key={delivery.tracking_id}
                    delivery={delivery}
                    pendingPhotos={pendingPhotosByDelivery[delivery.tracking_id] || 0}
                    onStart={() => handleStartDelivery(delivery.tracking_id)}
                    onPhoto={() => { setSelectedDelivery(delivery); setShowCamera(true); }}
                    onComplete={() => { setSelectedDelivery(delivery); setShowSignature(true); }}
                  />
                ))
              )}
            </div>

            {/* Completed Deliveries */}
            {completedDeliveries.length > 0 && (
              <div className="space-y-3 pt-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  {t('dd.doneToday', "Terminées aujourd'hui")} ({completedDeliveries.length})
                </h2>
                {completedDeliveries.slice(0, 3).map((delivery) => (
                  <div 
                    key={delivery.tracking_id}
                    className="bg-[#121214] border border-white/[0.08] rounded-xl p-4 opacity-60"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono text-sm text-zinc-400">{delivery.tracking_id}</p>
                        <p className="font-medium">{delivery.recipient_name}</p>
                      </div>
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'eco' && (
          <div className="space-y-4">
            <div className="bg-[#121214] border border-white/[0.08] rounded-2xl p-6 text-center">
              <Leaf className="w-12 h-12 mx-auto mb-4 text-green-400" />
              <p className="text-6xl font-bold font-mono text-green-400 mb-2">
                {ecoScore?.score || 0}
              </p>
              <p className="text-zinc-400">{t('dd.yourEcoScore', "Votre score d'éco-conduite")}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#121214] border border-white/[0.08] rounded-xl p-4">
                <p className="text-sm text-zinc-400 mb-1">{t('dd.distance', "Distance")}</p>
                <p className="text-xl font-bold font-mono">{ecoScore?.distance_km || 0} km</p>
              </div>
              <div className="bg-[#121214] border border-white/[0.08] rounded-xl p-4">
                <p className="text-sm text-zinc-400 mb-1">{t('dd.co2', "CO2")}</p>
                <p className="text-xl font-bold font-mono">{ecoScore?.co2_kg || 0} kg</p>
              </div>
              <div className="bg-[#121214] border border-white/[0.08] rounded-xl p-4">
                <p className="text-sm text-zinc-400 mb-1">{t('dd.harshBraking', "Freinages brusques")}</p>
                <p className="text-xl font-bold font-mono text-yellow-400">{ecoScore?.harsh_braking_count || 0}</p>
              </div>
              <div className="bg-[#121214] border border-white/[0.08] rounded-xl p-4">
                <p className="text-sm text-zinc-400 mb-1">{t('dd.accelerations', "Accélérations")}</p>
                <p className="text-xl font-bold font-mono text-yellow-400">{ecoScore?.harsh_acceleration_count || 0}</p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/20 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <Shield className="w-8 h-8 text-green-400 flex-shrink-0" />
                <div>
                  <p className="font-semibold mb-1">{t('dd.insuranceSaving', "Économie Assurance")}</p>
                  <p className="text-sm text-zinc-400">
                    Avec un score de {ecoScore?.score || 0}/100, vous pouvez négocier jusqu'à 
                    <span className="text-green-400 font-bold"> -15%</span> sur vos primes d'assurance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation - One Hand Design */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#121214] border-t border-white/[0.08] px-4 py-2 safe-area-inset-bottom">
        <div className="flex justify-around">
          <button
            onClick={() => setActiveTab('deliveries')}
            data-testid="nav-deliveries"
            className={`flex flex-col items-center py-2 px-6 rounded-xl transition-colors ${
              activeTab === 'deliveries' ? 'text-[#0066FF]' : 'text-zinc-400'
            }`}
          >
            <Package className="w-6 h-6" />
            <span className="text-xs mt-1">{t('dd.navDeliveries', "Livraisons")}</span>
          </button>
          <button
            onClick={() => setActiveTab('eco')}
            data-testid="nav-eco"
            className={`flex flex-col items-center py-2 px-6 rounded-xl transition-colors ${
              activeTab === 'eco' ? 'text-[#0066FF]' : 'text-zinc-400'
            }`}
          >
            <Leaf className="w-6 h-6" />
            <span className="text-xs mt-1">{t('dd.navEco', "Éco-score")}</span>
          </button>
          <button
            onClick={logout}
            data-testid="logout-btn-driver"
            className="flex flex-col items-center py-2 px-6 rounded-xl text-zinc-400"
          >
            <LogOut className="w-6 h-6" />
            <span className="text-xs mt-1">{t('dd.quit', "Quitter")}</span>
          </button>
        </div>
      </nav>

      {/* AI Analysis Result Overlay */}
      {analysisResult && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" data-testid="ai-result-overlay">
          <div className="bg-[#121214] border border-white/[0.08] rounded-2xl p-6 max-w-sm w-full">
            <div className="text-center mb-4">
              {analysisResult.is_damaged ? (
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-red-500/10 flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>
              ) : (
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-green-500/10 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
              )}
              <h3 className="text-lg font-bold">
                {analysisResult.is_damaged ? t('dd.damageDetected', "Dommage détecté") : t('dd.parcelIntact', "Colis intact")}
              </h3>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center p-3 bg-[#1A1A1E] rounded-lg">
                <span className="text-sm text-zinc-400">{t('dd.severity', "Sévérité")}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  analysisResult.damage_severity === 'severe' ? 'text-red-400 bg-red-400/10' :
                  analysisResult.damage_severity === 'moderate' ? 'text-orange-400 bg-orange-400/10' :
                  analysisResult.damage_severity === 'minor' ? 'text-yellow-400 bg-yellow-400/10' :
                  'text-green-400 bg-green-400/10'
                }`}>
                  {({none: t('dd.sevNone', "Aucune"), minor: t('dd.sevMinor', "Faible"), moderate: t('dd.sevModerate', "Moyenne"), severe: t('dd.sevSevere', "Élevée")})[analysisResult.damage_severity] || t('dd.sevUnknown', "Inconnue")}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-[#1A1A1E] rounded-lg">
                <span className="text-sm text-zinc-400">{t('dd.aiConfidence', "Confiance IA")}</span>
                <span className="text-sm font-mono font-bold">{analysisResult.confidence || 0}%</span>
              </div>
            </div>

            {analysisResult.description && (
              <p className="text-sm text-zinc-400 mb-4 p-3 bg-[#1A1A1E] rounded-lg">
                {analysisResult.description}
              </p>
            )}

            <Button 
              onClick={() => { setAnalysisResult(null); setSelectedDelivery(null); }}
              className="w-full h-12 bg-[#0066FF] hover:bg-[#0052CC] rounded-xl"
              data-testid="close-ai-result"
            >
              {t('dd.gotIt', "Compris")}
            </Button>
          </div>
        </div>
      )}

      {/* Camera Modal */}
      {showCamera && selectedDelivery && (
        <CameraModal
          delivery={selectedDelivery}
          onCapture={(photo) => handleDamageReport(selectedDelivery.tracking_id, photo)}
          onClose={() => { setShowCamera(false); setSelectedDelivery(null); }}
        />
      )}

      {/* Signature Modal */}
      {showSignature && selectedDelivery && (
        <SignatureModal
          delivery={selectedDelivery}
          onSign={(sig) => handleCompleteDelivery(selectedDelivery.tracking_id, sig)}
          onClose={() => { setShowSignature(false); setSelectedDelivery(null); }}
        />
      )}
    </div>
  );
};

const DeliveryCard = ({ delivery, onStart, onPhoto, onComplete, pendingPhotos = 0 }) => {
  const { t } = useI18n();
  const isInTransit = delivery.status === 'in_transit';

  return (
    <div 
      className="bg-[#1A1A1E] rounded-2xl p-5 active:scale-[0.98] transition-transform"
      data-testid={`delivery-card-${delivery.tracking_id}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-mono text-sm text-zinc-400">{delivery.tracking_id}</p>
          <p className="text-lg font-semibold mt-1">{delivery.recipient_name}</p>
          {pendingPhotos > 0 && (
            <span
              className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-xs bg-amber-500/15 text-amber-300 border border-amber-500/30"
              data-testid={`pending-sync-badge-${delivery.tracking_id}`}
              title={`${pendingPhotos} ${t('dd.photosPendingTitle', "photo(s) en attente de synchronisation")}`}
            >
              <Upload className="w-3 h-3" />
              {pendingPhotos} {t('dd.photosPending', "photo(s) en attente de sync")}
            </span>
          )}
        </div>
        <span className={`px-3 py-1 rounded-full text-xs ${
          isInTransit ? 'bg-blue-500/10 text-blue-400' : 'bg-yellow-500/10 text-yellow-400'
        }`}>
          {statusLabels[delivery.status]}
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm text-zinc-400 mb-4">
        <MapPin className="w-4 h-4" />
        <span className="truncate">{delivery.recipient_address}</span>
      </div>

      {/* Action Buttons - Large for thumb operation */}
      <div className="space-y-2">
        {!isInTransit && (
          <Button 
            onClick={onStart}
            className="w-full h-14 text-base bg-[#0066FF] hover:bg-[#0052CC] rounded-xl"
            data-testid={`start-delivery-${delivery.tracking_id}`}
          >
            <Navigation className="w-5 h-5 mr-2" />
            {t('dd.startDelivery', "Démarrer la livraison")}
          </Button>
        )}

        {isInTransit && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Button 
                onClick={onPhoto}
                variant="outline"
                className="h-14 text-base border-white/[0.08] rounded-xl"
                data-testid={`photo-btn-${delivery.tracking_id}`}
              >
                <Camera className="w-5 h-5 mr-2" />
                {t('dd.photo', "Photo")}
              </Button>
              <Button 
                onClick={onComplete}
                className="h-14 text-base bg-green-600 hover:bg-green-700 rounded-xl"
                data-testid={`complete-btn-${delivery.tracking_id}`}
              >
                <CheckCircle className="w-5 h-5 mr-2" />
                {t('dd.done', "Terminé")}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const CameraModal = ({ delivery, onCapture, onClose }) => {
  const canvasRef = useRef(null);
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const { t } = useI18n();

  const processImage = (file) => {
    if (!file) return;
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreviewUrl(ev.target.result);
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const maxDim = 1280;
        let w = img.width;
        let h = img.height;
        if (Math.max(w, h) > maxDim) {
          const ratio = maxDim / Math.max(w, h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        setPhoto(canvas.toDataURL('image/jpeg', 0.7).split(',')[1]);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleConfirm = async () => {
    if (!photo) return;
    setAnalyzing(true);
    await onCapture(photo);
    setAnalyzing(false);
  };

  const handleReset = () => {
    setPhoto(null);
    setPreviewUrl(null);
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1C1C1E] flex flex-col" data-testid="camera-modal">
      {/* Hidden file inputs */}
      <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => processImage(e.target.files?.[0])} data-testid="camera-file-input" />
      <input ref={galleryInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => processImage(e.target.files?.[0])} data-testid="gallery-file-input" />
      <canvas ref={canvasRef} className="hidden" />

      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/[0.08]">
        <div>
          <p className="font-mono text-sm text-zinc-400">{delivery.tracking_id}</p>
          <p className="font-semibold text-white">{t('dd.photoOfParcel', "Photo du colis")}</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 bg-[#1A1A1E] rounded-full flex items-center justify-center" data-testid="close-camera-btn">
          <X className="w-5 h-5 text-zinc-400" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-hidden">
        {previewUrl ? (
          <div className="w-full max-w-sm space-y-4">
            <div className="relative rounded-2xl overflow-hidden border-2 border-[#0066FF]/40 shadow-lg shadow-[#0066FF]/10">
              <img src={previewUrl} alt="Preview" className="w-full h-auto max-h-[55vh] object-contain bg-black" data-testid="photo-preview" />
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur px-2.5 py-1 rounded-lg">
                <p className="text-xs font-mono text-white/80">{delivery.tracking_id}</p>
              </div>
            </div>
            <p className="text-center text-sm text-zinc-400">{t('dd.checkSharp', "Vérifiez que la photo est nette avant de confirmer")}</p>
          </div>
        ) : (
          <div className="w-full max-w-sm space-y-5 text-center">
            <div className="w-20 h-20 mx-auto bg-[#1A1A1E] rounded-2xl flex items-center justify-center">
              <Camera className="w-10 h-10 text-zinc-500" />
            </div>
            <div>
              <p className="text-lg font-semibold text-white mb-1">{t('dd.shootParcel', "Photographier le colis")}</p>
              <p className="text-sm text-zinc-400">{t('dd.shootHint', "Prenez une photo ou choisissez-en une depuis votre galerie")}</p>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="p-4 pb-6 bg-[#121214] border-t border-white/[0.08] safe-area-inset-bottom">
        {previewUrl ? (
          <div className="space-y-3 max-w-sm mx-auto">
            <Button
              onClick={handleConfirm}
              disabled={analyzing || !photo}
              className="w-full h-16 text-lg bg-[#0066FF] hover:bg-[#0052CC] rounded-xl font-semibold"
              data-testid="confirm-photo-btn"
            >
              {analyzing ? (
                <>
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                  {t('dd.aiAnalyzing', "Analyse IA en cours...")}
                </>
              ) : (
                <>
                  <CheckCircle className="w-6 h-6 mr-2" />
                  {t('dd.confirmPhoto', "Confirmer la photo")}
                </>
              )}
            </Button>
            <Button
              onClick={handleReset}
              disabled={analyzing}
              variant="outline"
              className="w-full h-12 border-white/[0.08] rounded-xl text-zinc-400"
              data-testid="retake-photo-btn"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              {t('dd.changePhoto', "Changer de photo")}
            </Button>
          </div>
        ) : (
          <div className="space-y-3 max-w-sm mx-auto">
            <Button
              onClick={() => cameraInputRef.current?.click()}
              className="w-full h-16 text-lg bg-[#0066FF] hover:bg-[#0052CC] rounded-xl font-semibold"
              data-testid="take-photo-btn"
            >
              <Camera className="w-6 h-6 mr-2" />
              {t('dd.takePhoto', "Prendre une photo")}
            </Button>
            <Button
              onClick={() => galleryInputRef.current?.click()}
              variant="outline"
              className="w-full h-14 text-base border-white/[0.08] rounded-xl text-zinc-300"
              data-testid="gallery-btn"
            >
              <Upload className="w-5 h-5 mr-2" />
              {t('dd.chooseGallery', "Choisir depuis la galerie")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

const SignatureModal = ({ delivery, onSign, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/[0.08] bg-[#121214] flex-shrink-0">
          <div>
            <p className="font-mono text-xs text-zinc-400">{delivery.tracking_id}</p>
            <p className="font-semibold text-sm sm:text-base text-white">{delivery.recipient_name}</p>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 bg-[#1A1A1E] hover:bg-[#27272A] rounded-full flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Signature Canvas */}
        <div className="flex-1 p-4 sm:p-6 min-h-0 flex flex-col">
          <SignatureCanvas onComplete={onSign} />
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
