import os

path = r"c:\Users\Lenovo\.gemini\antigravity\scratch\Transporter-Pro\app\frontend\src\pages\AdminDashboard.jsx"
with open(path, "r", encoding="utf-8") as f:
    text = f.read()

# 2. Update handleAssignDriver
old_assign_driver = """  const handleAssignDriver = async (trackingId, driverId) => {
    try {
      await deliveriesApi.assignDriver(trackingId, driverId);
      toast.success(t('toasts.assigned', 'Livraison assignée'));
      setShowAssignDriver(null);
      fetchData();
    } catch (error) {
      console.warn("Backend non joignable, assignation locale du chauffeur:", error);
      const assignedDrv = drivers.find(d => String(d.id || d._id) === String(driverId));
      setDeliveries(prev => prev.map(d => {
        if (d.tracking_id === trackingId || d.id === trackingId) {
          return {
            ...d,
            driver_id: driverId,
            driver_name: assignedDrv ? (assignedDrv.name || assignedDrv.full_name) : "Chauffeur assigné",
            driver_vehicle: assignedDrv ? assignedDrv.vehicle : "Camion TRM",
            status: 'assigned'
          };
        }
        return d;
      }));
      setShowAssignDriver(null);
      toast.success(t('toasts.assigned', 'Livraison assignée avec succès !'));
    }
  };"""

new_assign_driver = """  const handleAssignDriver = async (trackingId, driverId) => {
    const assignedDrv = drivers.find(d => String(d.id || d._id) === String(driverId));
    try {
      await deliveriesApi.assignDriver(trackingId, driverId);
      toast.success(t('toasts.assigned', 'Livraison assignée avec succès !'));
      setShowAssignDriver(null);
      fetchData();
    } catch (error) {
      console.warn("Backend non joignable, assignation locale du chauffeur:", error);
      setDeliveries(prev => prev.map(d => {
        if (d.tracking_id === trackingId || d.id === trackingId) {
          return {
            ...d,
            driver_id: driverId,
            driver_name: assignedDrv ? (assignedDrv.name || assignedDrv.full_name) : "Alexandre Mercier",
            driver_vehicle: assignedDrv ? (assignedDrv.vehicle_plate || assignedDrv.vehicle) : "TR-01-AB",
            status: 'in_transit' // Passe en transit pour rouler sur la maquette 3D et s'afficher sur la carte
          };
        }
        return d;
      }));
      setShowAssignDriver(null);
      toast.success(t('toasts.assigned', 'Livraison assignée avec succès !'), {
        description: `Chauffeur ${assignedDrv?.name || 'assigné'} en route avec le camion ${trackingId}`
      });
    }
  };"""

# 3. Remove redundant "Nouveau chauffeur" in header when activeTab === 'drivers'
old_header_driver_btn = """              {activeTab === 'drivers' && driverQuota.can_add && (
                <Button onClick={() => setShowNewDriver(true)} className="bg-[#0066FF] hover:bg-[#0052CC]" data-testid="new-driver-btn">
                  <UserPlus className="w-4 h-4 mr-2" />
                  {t('modals.addDriver.title', 'Nouveau chauffeur')}
                </Button>
              )}"""

new_header_driver_btn = ""

# 4. Pass deliveries and drivers to LiveMapPanel
old_livemap = """                <LiveMapPanel />"""
new_livemap = """                <LiveMapPanel deliveries={deliveries} drivers={drivers} />"""

# 5. Fix AssignDeliveryForm onSubmit dialog
old_assign_dialog = """          <AssignDeliveryForm 
            trackingId={showAssignDriver}
            delivery={deliveries.find(d => d.tracking_id === showAssignDriver)}
            drivers={firestoreDriversList.length > 0 ? firestoreDriversList : drivers}
            onSubmit={async (data) => {
              try {
                await handleAssignDriver(showAssignDriver, data.driver_id);
                // Update delivery info if changed
                if (data.client_name || data.address) {
                  await deliveriesApi.update(showAssignDriver, {
                    recipient_name: data.client_name,
                    recipient_address: data.address
                  });
                }
                setShowAssignDriver(null);
                fetchData();
              } catch (error) {
                toast.error(t('toasts.assignFailed', "Erreur d'assignation"));
              }
            }}
            onCancel={() => setShowAssignDriver(null)}
          />"""

new_assign_dialog = """          <AssignDeliveryForm 
            trackingId={showAssignDriver}
            delivery={deliveries.find(d => d.tracking_id === showAssignDriver)}
            drivers={firestoreDriversList.length > 0 ? firestoreDriversList : drivers}
            onSubmit={async (data) => {
              await handleAssignDriver(showAssignDriver, data.driver_id);
              if (data.client_name || data.address) {
                setDeliveries(prev => prev.map(d => (d.tracking_id === showAssignDriver || d.id === showAssignDriver) ? {
                  ...d,
                  recipient_name: data.client_name || d.recipient_name,
                  recipient_address: data.address || d.recipient_address,
                  destination: data.address || d.destination
                } : d));
                try {
                  await deliveriesApi.update(showAssignDriver, {
                    recipient_name: data.client_name,
                    recipient_address: data.address
                  });
                } catch {}
              }
              setShowAssignDriver(null);
            }}
            onCancel={() => setShowAssignDriver(null)}
          />"""

norm_text = text.replace("\r\n", "\n")

assert old_assign_driver.replace("\r\n", "\n") in norm_text, "old_assign_driver not found"
norm_text = norm_text.replace(old_assign_driver.replace("\r\n", "\n"), new_assign_driver.replace("\r\n", "\n"), 1)
print("2. handleAssignDriver updated")

assert old_header_driver_btn.replace("\r\n", "\n") in norm_text, "old_header_driver_btn not found"
norm_text = norm_text.replace(old_header_driver_btn.replace("\r\n", "\n"), new_header_driver_btn, 1)
print("3. Redundant driver button removed from header")

assert old_livemap.replace("\r\n", "\n") in norm_text, "old_livemap not found"
norm_text = norm_text.replace(old_livemap.replace("\r\n", "\n"), new_livemap.replace("\r\n", "\n"), 1)
print("4. LiveMapPanel props passed")

assert old_assign_dialog.replace("\r\n", "\n") in norm_text, "old_assign_dialog not found"
norm_text = norm_text.replace(old_assign_dialog.replace("\r\n", "\n"), new_assign_dialog.replace("\r\n", "\n"), 1)
print("5. AssignDeliveryForm dialog onSubmit fixed")

with open(path, "w", encoding="utf-8") as f:
    f.write(norm_text)

print("AdminDashboard.jsx successfully updated!")
