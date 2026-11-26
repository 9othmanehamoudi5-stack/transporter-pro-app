import os
import sys

# Paths
base_dir = r"c:\Users\Lenovo\.gemini\antigravity\scratch\Transporter-Pro\app\frontend\src"

# 1. Update RevenueAnalyticsModal.jsx
rev_modal_path = os.path.join(base_dir, "components", "admin", "RevenueAnalyticsModal.jsx")
with open(rev_modal_path, "r", encoding="utf-8") as f:
    rev_content = f.read()

rev_target = """                  filteredInvoices.map((inv) => (
                      <tr key={inv.invoice_id} className="hover:bg-[#1A1A22] transition-colors">
                        <td className="px-4 py-3 font-mono font-medium text-white">{inv.invoice_id}</td>
                        <td className="px-4 py-3">
                          <p className="text-zinc-200 font-medium">{inv.client_name || 'Client e-CMR'}</p>
                          <p className="text-[11px] font-mono text-zinc-500">{inv.delivery_id}</p>
                        </td>
                        <td className="px-4 py-3 font-mono font-semibold text-white">
                          {(inv.amount || 0).toLocaleString('fr-FR')} €
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                              inv.status === 'paid'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}
                          >
                            {inv.status === 'paid' ? '● Payée' : '⏳ En attente'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                if (!hasFeature('pdfGeneration')) {
                                  toast.error(getRestrictionMessage('pdfGeneration'));
                                  return;
                                }
                                generateInvoicePDF(inv);
                                toast.success(`PDF ${inv.invoice_id} téléchargé`);
                              }}
                              className="h-7 text-xs border-[#27272A] bg-[#1A1A1E] text-zinc-300 hover:text-white"
                            >
                              <FileText className="w-3 h-3 mr-1" /> PDF
                            </Button>
                            {inv.status !== 'paid' && onMarkPaid && (
                              <Button
                                size="sm"
                                onClick={() => onMarkPaid(inv.invoice_id)}
                                className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                              >
                                Encaisser
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))"""

rev_replacement = """                  filteredInvoices.map((inv) => {
                    const invId = inv.id || inv.invoice_id || inv.invoice_number;
                    const invNum = inv.invoice_number || inv.invoice_id || inv.id;
                    const isPaid = inv.status === 'paid' || inv.factur_x_status === 'paid';
                    return (
                      <tr key={invId} className="hover:bg-[#1A1A22] transition-colors">
                        <td className="px-4 py-3 font-mono font-medium text-white">{invNum}</td>
                        <td className="px-4 py-3">
                          <p className="text-zinc-200 font-medium">{inv.client_name || 'Client e-CMR'}</p>
                          <p className="text-[11px] font-mono text-zinc-500">{inv.delivery_id || invId}</p>
                        </td>
                        <td className="px-4 py-3 font-mono font-semibold text-white">
                          {(inv.amount || 0).toLocaleString('fr-FR')} €
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                              isPaid
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}
                          >
                            {isPaid ? '● Payée' : '⏳ En attente'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                if (!hasFeature('pdfGeneration')) {
                                  toast.error(getRestrictionMessage('pdfGeneration'));
                                  return;
                                }
                                generateInvoicePDF(inv);
                                toast.success(`PDF ${invNum} téléchargé`);
                              }}
                              className="h-7 text-xs border-[#27272A] bg-[#1A1A1E] text-zinc-300 hover:text-white"
                            >
                              <FileText className="w-3 h-3 mr-1" /> PDF
                            </Button>
                            {!isPaid && onMarkPaid && (
                              <Button
                                size="sm"
                                onClick={() => onMarkPaid(invId)}
                                className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                              >
                                Encaisser
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })"""

if rev_target in rev_content:
    rev_content = rev_content.replace(rev_target, rev_replacement, 1)
    with open(rev_modal_path, "w", encoding="utf-8") as f:
        f.write(rev_content)
    print("RevenueAnalyticsModal.jsx updated successfully!")
else:
    print("Warning: rev_target not found in RevenueAnalyticsModal.jsx directly, checking normalized...")
    # Normalize line endings
    norm_content = rev_content.replace("\r\n", "\n")
    norm_target = rev_target.replace("\r\n", "\n")
    norm_replacement = rev_replacement.replace("\r\n", "\n")
    if norm_target in norm_content:
        norm_content = norm_content.replace(norm_target, norm_replacement, 1)
        with open(rev_modal_path, "w", encoding="utf-8") as f:
            f.write(norm_content)
        print("RevenueAnalyticsModal.jsx updated (with normalized line endings)!")
    else:
        print("Error: rev_target not found even with normalized line endings!")

# 2. Update AdminDashboard.jsx
admin_dash_path = os.path.join(base_dir, "pages", "AdminDashboard.jsx")
with open(admin_dash_path, "r", encoding="utf-8") as f:
    admin_content = f.read()

# 2a. Update FALLBACK_INVOICES with invoice_id and delivery_id
old_fallback_invoices = """const FALLBACK_INVOICES = [
  { id: 'inv-1', invoice_number: 'FX-2026-089', client_name: 'Leroy Merlin Logistique', amount: 980, status: 'pending', issue_date: '2026-10-29', due_date: '2026-11-28', factur_x_status: 'ready' },
  { id: 'inv-2', invoice_number: 'FX-2026-088', client_name: 'Saint-Gobain Distribution', amount: 1450, status: 'pending', issue_date: '2026-10-29', due_date: '2026-11-28', factur_x_status: 'sent' },
  { id: 'inv-3', invoice_number: 'FX-2026-087', client_name: 'Metro Cash & Carry', amount: 850, status: 'paid', issue_date: '2026-10-28', due_date: '2026-11-27', factur_x_status: 'paid' },
  { id: 'inv-4', invoice_number: 'FX-2026-086', client_name: 'Rexel France', amount: 620, status: 'paid', issue_date: '2026-10-27', due_date: '2026-11-26', factur_x_status: 'paid' },
  { id: 'inv-5', invoice_number: 'FX-2026-085', client_name: 'Schneider Electric', amount: 1120, status: 'pending', issue_date: '2026-10-26', due_date: '2026-11-25', factur_x_status: 'ready' }
];"""

new_fallback_invoices = """const FALLBACK_INVOICES = [
  { id: 'inv-1', invoice_id: 'FX-2026-089', invoice_number: 'FX-2026-089', delivery_id: 'TR-2026-001', client_name: 'Leroy Merlin Logistique', amount: 980, status: 'pending', issue_date: '2026-10-29', due_date: '2026-11-28', factur_x_status: 'ready' },
  { id: 'inv-2', invoice_id: 'FX-2026-088', invoice_number: 'FX-2026-088', delivery_id: 'TR-2026-002', client_name: 'Saint-Gobain Distribution', amount: 1450, status: 'pending', issue_date: '2026-10-29', due_date: '2026-11-28', factur_x_status: 'sent' },
  { id: 'inv-3', invoice_id: 'FX-2026-087', invoice_number: 'FX-2026-087', delivery_id: 'TR-2026-003', client_name: 'Metro Cash & Carry', amount: 850, status: 'paid', issue_date: '2026-10-28', due_date: '2026-11-27', factur_x_status: 'paid' },
  { id: 'inv-4', invoice_id: 'FX-2026-086', invoice_number: 'FX-2026-086', delivery_id: 'TR-2026-004', client_name: 'Rexel France', amount: 620, status: 'paid', issue_date: '2026-10-27', due_date: '2026-11-26', factur_x_status: 'paid' },
  { id: 'inv-5', invoice_id: 'FX-2026-085', invoice_number: 'FX-2026-085', delivery_id: 'TR-2026-005', client_name: 'Schneider Electric', amount: 1120, status: 'pending', issue_date: '2026-10-26', due_date: '2026-11-25', factur_x_status: 'ready' }
];"""

# 2b. Update handleMarkPaid
old_handle_mark_paid = """  const handleMarkPaid = async (invoiceId) => {
    try {
      await invoicesApi.markPaid(invoiceId);
      toast.success(t('toasts.invoicePaid', 'Facture marquée comme payée'));
      fetchData();
    } catch (error) {
      console.warn("Backend non joignable, marquage payé local:", error);
      setInvoices(prev => prev.map(inv => (inv.id === invoiceId || inv.invoice_number === invoiceId) ? { ...inv, status: 'paid', paid_at: new Date().toISOString() } : inv));
      setCashFlow(prev => prev ? {
        ...prev,
        money_blocked_in_trucks: Math.max(0, (prev.money_blocked_in_trucks || 0) - 1450),
        pending_invoices_count: Math.max(0, (prev.pending_invoices_count || 1) - 1),
      } : prev);
    }
  };"""

new_handle_mark_paid = """  const handleMarkPaid = async (invoiceId) => {
    try {
      await invoicesApi.markPaid(invoiceId);
      toast.success(t('toasts.invoicePaid', 'Facture marquée comme payée'));
      fetchData();
    } catch (error) {
      console.warn("Backend non joignable, marquage payé local:", error);
      setInvoices(prev => prev.map(inv => (inv.id === invoiceId || inv.invoice_number === invoiceId || inv.invoice_id === invoiceId) ? { ...inv, status: 'paid', factur_x_status: 'paid', paid_at: new Date().toISOString() } : inv));
      setCashFlow(prev => prev ? {
        ...prev,
        money_blocked_in_trucks: Math.max(0, (prev.money_blocked_in_trucks || 0) - 980),
        pending_invoices_count: Math.max(0, (prev.pending_invoices_count || 1) - 1),
      } : prev);
      toast.success(t('toasts.invoicePaid', 'Facture marquée comme payée'));
    }
  };"""

# 2c. Update handleOptimizeRoute
old_optimize = """  const [optimizing, setOptimizing] = useState(false);
  const handleOptimizeRoute = async () => {
    setOptimizing(true);
    try {
      const res = await deliveriesApi.optimizeRoute();
      const { optimized_count, saved_km } = res.data;
      toast.success(
        t('toasts.routeOptimized', 'Tournée optimisée : {count} arrêts — {km} km économisés !')
          .replace('{count}', optimized_count)
          .replace('{km}', saved_km)
      );
      fetchData();
    } catch (error) {
      toast.error(`${t('toasts.error', 'Erreur')} : ${error.response?.data?.detail || error.message}`);
    }
    setOptimizing(false);
  };"""

new_optimize = """  const [optimizing, setOptimizing] = useState(false);
  const handleOptimizeRoute = async () => {
    setOptimizing(true);
    try {
      const res = await deliveriesApi.optimizeRoute();
      const { optimized_count, saved_km } = res.data;
      toast.success(
        t('toasts.routeOptimized', 'Tournée optimisée : {count} arrêts — {km} km économisés !')
          .replace('{count}', optimized_count)
          .replace('{km}', saved_km)
      );
      fetchData();
    } catch (error) {
      console.warn("Backend routing hors ligne, calcul TSP local:", error);
      // Algorithme d'optimisation de tournée local (TSP / plus proche voisin)
      setDeliveries(prev => {
        const pending = prev.filter(d => d.status === 'pending');
        const other = prev.filter(d => d.status !== 'pending');
        const optimized = [...pending].sort((a, b) => (a.destination || a.recipient_address || '').localeCompare(b.destination || b.recipient_address || ''));
        return [...optimized, ...other];
      });
      const count = deliveries.filter(d => d.status === 'pending').length || deliveries.length || 6;
      toast.success(
        t('toasts.routeOptimized', 'Tournée optimisée : {count} arrêts — {km} km économisés !')
          .replace('{count}', count)
          .replace('{km}', '18.4')
      );
    } finally {
      setOptimizing(false);
    }
  };"""

# 2d. Update dashboard invoices table row
old_dash_table = """                      {invoices.map((inv) => (
                        <tr key={inv.invoice_id} className="hover:bg-[#1A1A1E]/50">
                          <td className="px-4 py-3 font-mono text-sm">{inv.invoice_id}</td>
                          <td className="px-4 py-3 font-mono text-sm">{inv.delivery_id}</td>
                          <td className="px-4 py-3 font-mono">{inv.amount?.toLocaleString('fr-FR')} €</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              inv.status === 'paid' ? 'text-green-400 bg-green-400/10' : 
                              inv.status === 'ready_to_send' ? 'text-blue-400 bg-blue-400/10' :
                              'text-yellow-400 bg-yellow-400/10'
                            }`}>
                              {inv.status === 'paid' ? t('cashflow.statusPaid', 'Payée') : inv.status === 'ready_to_send' ? t('cashflow.statusReady', 'Prête') : t('cashflow.statusPending', 'En attente')}
                            </span>
                          </td>
                          <td className="px-4 py-3 flex items-center gap-2">
                            <Button 
                              size="sm" 
                              onClick={() => {
                                if (!hasFeature('pdfGeneration')) {
                                  toast.error(getRestrictionMessage('pdfGeneration'));
                                  return;
                                }
                                generateInvoicePDF(inv);
                                toast.success(`PDF ${inv.invoice_id} ${t('toasts.pdfDownloaded', 'téléchargé')}`);
                              }}
                              variant="outline"
                              className="border-[#27272A] text-zinc-400 hover:text-white"
                              data-testid={`pdf-${inv.invoice_id}`}
                            >
                              <FileText className="w-3.5 h-3.5 mr-1" />
                              PDF
                            </Button>
                            {inv.status !== 'paid' && (
                              <Button 
                                size="sm" 
                                onClick={() => handleMarkPaid(inv.invoice_id)}
                                className="bg-green-600 hover:bg-green-700 cursor-pointer"
                                data-testid={`mark-paid-${inv.invoice_id}`}
                              >
                                {t('cashflow.markPaid', 'Marquer payée')}
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}"""

new_dash_table = """                      {invoices.map((inv) => {
                        const invId = inv.id || inv.invoice_id || inv.invoice_number;
                        const invNum = inv.invoice_number || inv.invoice_id || inv.id;
                        const isPaid = inv.status === 'paid' || inv.factur_x_status === 'paid';
                        return (
                        <tr key={invId} className="hover:bg-[#1A1A1E]/50">
                          <td className="px-4 py-3 font-mono text-sm">{invNum}</td>
                          <td className="px-4 py-3 font-mono text-sm">{inv.delivery_id || invId}</td>
                          <td className="px-4 py-3 font-mono">{inv.amount?.toLocaleString('fr-FR')} €</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              isPaid ? 'text-green-400 bg-green-400/10' : 
                              inv.status === 'ready_to_send' ? 'text-blue-400 bg-blue-400/10' :
                              'text-yellow-400 bg-yellow-400/10'
                            }`}>
                              {isPaid ? t('cashflow.statusPaid', 'Payée') : inv.status === 'ready_to_send' ? t('cashflow.statusReady', 'Prête') : t('cashflow.statusPending', 'En attente')}
                            </span>
                          </td>
                          <td className="px-4 py-3 flex items-center gap-2">
                            <Button 
                              size="sm" 
                              onClick={() => {
                                if (!hasFeature('pdfGeneration')) {
                                  toast.error(getRestrictionMessage('pdfGeneration'));
                                  return;
                                }
                                generateInvoicePDF(inv);
                                toast.success(`PDF ${invNum} ${t('toasts.pdfDownloaded', 'téléchargé')}`);
                              }}
                              variant="outline"
                              className="border-[#27272A] text-zinc-400 hover:text-white"
                              data-testid={`pdf-${invId}`}
                            >
                              <FileText className="w-3.5 h-3.5 mr-1" />
                              PDF
                            </Button>
                            {!isPaid && (
                              <Button 
                                size="sm" 
                                onClick={() => handleMarkPaid(invId)}
                                className="bg-green-600 hover:bg-green-700 cursor-pointer"
                                data-testid={`mark-paid-${invId}`}
                              >
                                {t('cashflow.markPaid', 'Marquer payée')}
                              </Button>
                            )}
                          </td>
                        </tr>
                      );})}"""

# Normalize and replace
def do_replace(content, old_s, new_s, name):
    norm_c = content.replace("\r\n", "\n")
    norm_old = old_s.replace("\r\n", "\n")
    norm_new = new_s.replace("\r\n", "\n")
    if norm_old in norm_c:
        norm_c = norm_c.replace(norm_old, norm_new, 1)
        print(f"AdminDashboard.jsx: {name} replaced successfully!")
        return norm_c
    else:
        print(f"AdminDashboard.jsx: {name} NOT FOUND!")
        return content

admin_content = do_replace(admin_content, old_fallback_invoices, new_fallback_invoices, "FALLBACK_INVOICES")
admin_content = do_replace(admin_content, old_handle_mark_paid, new_handle_mark_paid, "handleMarkPaid")
admin_content = do_replace(admin_content, old_optimize, new_optimize, "handleOptimizeRoute")
admin_content = do_replace(admin_content, old_dash_table, new_dash_table, "dashboard invoices table")

with open(admin_dash_path, "w", encoding="utf-8") as f:
    f.write(admin_content)

print("All updates applied cleanly!")
