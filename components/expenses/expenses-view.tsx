'use client'

import { useState } from 'react'
import {
  ReceiptText,
  Search,
  ChevronDown,
  Plus,
  TrendingDown,
  TrendingUp,
  X,
  CheckCircle2,
} from 'lucide-react'
import { Expense, ExpenseCategory, UserProfile } from '@/lib/types'
import { formatFCFA } from '@/lib/store'

interface ExpensesViewProps {
  expenses: Expense[]
  totalRevenue: number
  onAddExpense: (expense: Expense) => void
  currentUser?: UserProfile
}

export function ExpensesView({ expenses, totalRevenue, onAddExpense, currentUser }: ExpensesViewProps) {
  const isReceptionist = currentUser?.role === 'receptionist'
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState(isReceptionist ? 'Toutes les fournitures' : 'Toutes les catégories')
  const [modalOpen, setModalOpen] = useState(false)

  // Formulaire nouvelle dépense
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ExpenseCategory>('produits_entretien')
  const [amount, setAmount] = useState(5000)
  const [paymentMethod, setPaymentMethod] = useState('especes')
  const [receiptRef, setReceiptRef] = useState('')
  const [notes, setNotes] = useState('')
  const canAddExpense =
    currentUser?.role === 'admin' ||
    currentUser?.role === 'receptionist' ||
    Boolean(currentUser?.can_write_operations)

  const filters = isReceptionist
    ? [
        'Toutes les fournitures',
        'Produits entretien & hygiène',
        'Achats divers & Fournitures',
      ]
    : [
        'Toutes les catégories',
        'Produits entretien',
        'Réparations & Travaux',
        'Factures (CIE / SODECI)',
        'Salaires du personnel',
        'Achats divers',
      ]

  const categoryLabels: Record<string, string> = {
    produits_entretien: "Produits d'entretien & hygiène",
    reparations: 'Réparations & Travaux',
    factures: 'Factures (CIE/SODECI)',
    salaires: 'Salaires du personnel',
    achats_divers: 'Achats divers & Fournitures',
  }

  // Pour la réceptionniste : exclure les salaires et les grosses factures confidentielles
  const visibleExpenses = isReceptionist
    ? expenses.filter((e) => e.category === 'produits_entretien' || e.category === 'achats_divers')
    : expenses

  const filteredExpenses = visibleExpenses.filter((e) => {
    const matchesQuery =
      e.title.toLowerCase().includes(query.toLowerCase()) ||
      (e.notes && e.notes.toLowerCase().includes(query.toLowerCase()))

    let matchesFilter = true
    if (isReceptionist) {
      if (filter === 'Produits entretien & hygiène') matchesFilter = e.category === 'produits_entretien'
      if (filter === 'Achats divers & Fournitures') matchesFilter = e.category === 'achats_divers'
    } else {
      if (filter === 'Produits entretien') matchesFilter = e.category === 'produits_entretien'
      if (filter === 'Réparations & Travaux') matchesFilter = e.category === 'reparations'
      if (filter === 'Factures (CIE / SODECI)') matchesFilter = e.category === 'factures'
      if (filter === 'Salaires du personnel') matchesFilter = e.category === 'salaires'
      if (filter === 'Achats divers') matchesFilter = e.category === 'achats_divers'
    }

    return matchesQuery && matchesFilter
  })

  const totalDepenses = filteredExpenses.reduce((acc, e) => acc + e.amount, 0)
  const beneficeNet = totalRevenue - totalDepenses

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const newExp: Expense = {
      id: 'exp-' + Date.now(),
      organization_id: currentUser?.organization_id,
      title,
      category,
      amount,
      payment_method: paymentMethod,
      receipt_ref: receiptRef.trim() || undefined,
      recorded_by: currentUser?.name || 'Réception',
      expense_date: new Date().toISOString().slice(0, 10),
      notes,
    }

    onAddExpense(newExp)
    setModalOpen(false)
    setTitle('')
    setReceiptRef('')
    setNotes('')
    setAmount(5000)
  }

  return (
    <section className="list-view">
      {/* Synthèse financière ou opérationnelle selon le profil */}
      {isReceptionist ? (
        <div className="metrics-3">
          <div className="metric accent">
            <div className="metric-top">
              <span>Achats de fournitures déclarés</span>
              <span className="metric-icon-badge">
                <ReceiptText />
              </span>
            </div>
            <strong>{formatFCFA(totalDepenses)}</strong>
            <small>Cumul sur la période affichée</small>
          </div>

          <div className="metric">
            <div className="metric-top">
              <span>Nombre d&apos;achats</span>
              <span className="metric-icon-badge">
                <TrendingDown />
              </span>
            </div>
            <strong>{filteredExpenses.length}</strong>
            <small>Justificatif(s) enregistrés</small>
          </div>

          <div className="metric emerald-card">
            <div className="metric-top">
              <span>Petite caisse autorisée</span>
              <span className="metric-icon-badge">
                <CheckCircle2 />
              </span>
            </div>
            <strong style={{ fontSize: 18 }}>Fournitures courantes</strong>
            <small>Savon, javel, papier toilette, entretien</small>
          </div>
        </div>
      ) : (
        <div className="metrics-3">
          <div className="metric emerald-card">
            <div className="metric-top">
              <span>Recettes encaissées</span>
              <span className="metric-icon-badge">
                <TrendingUp />
              </span>
            </div>
            <strong style={{ color: 'var(--status-available-fg)' }}>
              {formatFCFA(totalRevenue)}
            </strong>
            <small>Total encaissements sur ce périmètre</small>
          </div>

          <div className="metric accent">
            <div className="metric-top">
              <span>Total des dépenses</span>
              <span className="metric-icon-badge">
                <TrendingDown />
              </span>
            </div>
            <strong>{formatFCFA(totalDepenses)}</strong>
            <small>{filteredExpenses.length} charge(s) enregistrée(s)</small>
          </div>

          <div className="metric">
            <div className="metric-top">
              <span>Solde d&apos;exploitation</span>
              <span className="metric-icon-badge">
                <ReceiptText />
              </span>
            </div>
            <strong>{formatFCFA(beneficeNet)}</strong>
            <small>Différence encaissements − dépenses (hors amortissements)</small>
          </div>
        </div>
      )}

      <div className="list-toolbar">
        <div className="search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une dépense ou un motif"
            aria-label="Rechercher"
          />
        </div>

        <label className="filter-wrap">
          <span className="sr-only">Filtrer par catégorie</span>
          <select
            className="filter-button"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {filters.map((opt) => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
          <ChevronDown />
        </label>

        {canAddExpense && (
          <button
            type="button"
            className="primary-button"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={15} />{' '}
            {isReceptionist ? 'Déclarer un achat (Fournitures)' : 'Enregistrer une dépense'}
          </button>
        )}
      </div>

      <div className="studio-list">
        {filteredExpenses.length ? (
          filteredExpenses.map((exp) => (
            <div className="studio-row" key={exp.id}>
              <div className="row-number" style={{ fontSize: 13, color: 'var(--accent)' }}>
                <TrendingDown size={18} />
              </div>

              <div className="row-main">
                <strong>{exp.title}</strong>
                <span>
                  Date : {new Date(exp.expense_date).toLocaleDateString('fr-FR')} • Réglé par {exp.recorded_by} ({exp.payment_method})
                  {exp.receipt_ref ? ` • Réf. ${exp.receipt_ref}` : ''}
                </span>
                {exp.notes && (
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{exp.notes}</div>
                )}
              </div>

              <div>
                <span className="status-pill maintenance">
                  <span className="status-dot maintenance" />
                  {categoryLabels[exp.category] || exp.category}
                </span>
              </div>

              <div className="row-note">
                <strong style={{ color: 'var(--accent)', fontSize: 14.5 }}>
                  - {formatFCFA(exp.amount)}
                </strong>
              </div>

              <div className="row-actions">
                <span className="status-pill available">Payé</span>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-list">Aucun achat ou dépense enregistré.</div>
        )}
      </div>

      {/* Modal Ajout Dépense / Achat de Fournitures */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">{isReceptionist ? 'Petite caisse & Fournitures' : 'Sortie de caisse'}</p>
                <h3>{isReceptionist ? 'Déclarer un achat du quotidien' : 'Nouvelle Dépense'}</h3>
              </div>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <label>
                  {isReceptionist ? 'Article ou produit acheté *' : 'Intitulé de la dépense *'}
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      isReceptionist
                        ? 'Ex. Savon liquide, javel, papier toilette, ampoules...'
                        : 'Ex. Nettoyage rideaux et couettes Studio 04'
                    }
                    required
                  />
                </label>

                <div className="form-two">
                  <label>
                    {isReceptionist ? 'Type de fourniture' : 'Catégorie de charge'}
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                    >
                      {isReceptionist ? (
                        <>
                          <option value="produits_entretien">
                            Produits d&apos;entretien & hygiène (Savon, Javel...)
                          </option>
                          <option value="achats_divers">Petits achats divers & fournitures</option>
                        </>
                      ) : (
                        <>
                          <option value="produits_entretien">Produits d&apos;entretien</option>
                          <option value="reparations">Réparations & Travaux</option>
                          <option value="factures">Factures (CIE / SODECI / Wifi)</option>
                          <option value="salaires">Salaires & Gratifications</option>
                          <option value="achats_divers">Achats divers</option>
                        </>
                      )}
                    </select>
                  </label>

                  <label>
                    Montant décaissé (FCFA) *
                    <input
                      type="number"
                      min="500"
                      step="500"
                      value={amount}
                      onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                      required
                    />
                  </label>
                </div>

                <div className="form-two">
                  <label>
                    Mode de règlement
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <option value="especes">Espèces (Caisse physique)</option>
                      <option value="wave">Wave Mobile Money</option>
                      <option value="orange_money">Orange Money</option>
                      <option value="carte">Carte / Chèque</option>
                    </select>
                  </label>

                  <label>
                    Justificatif / Référence reçu
                    <input
                      value={receiptRef}
                      onChange={(e) => setReceiptRef(e.target.value)}
                      placeholder="Ex. Facture N° ou ticket caisse"
                    />
                  </label>
                </div>

                <label style={{ marginBottom: 0 }}>
                  Remarques complémentaires
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Détails sur l'intervention..."
                  />
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="primary-button">
                  Enregistrer la dépense <CheckCircle2 />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
