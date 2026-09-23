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
  const [notes, setNotes] = useState('')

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
      title,
      category,
      amount,
      payment_method: paymentMethod,
      recorded_by: currentUser?.name || 'Mariam A.',
      expense_date: new Date().toISOString().slice(0, 10),
      notes,
    }

    onAddExpense(newExp)
    setModalOpen(false)
    setTitle('')
    setNotes('')
    setAmount(5000)
  }

  return (
    <section className="list-view">
      {/* Synthèse financière ou opérationnelle selon le profil */}
      {isReceptionist ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
          <div style={{ background: 'white', border: '1px solid var(--line)', padding: 16 }}>
            <span style={{ color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.05em' }}>
              Achats de fournitures déclarés
            </span>
            <strong style={{ display: 'block', fontSize: 21, fontFamily: 'var(--font-numeric)', fontVariantNumeric: 'tabular-nums lining-nums', marginTop: 6, color: 'var(--accent)' }}>
              {formatFCFA(totalDepenses)}
            </strong>
          </div>

          <div style={{ background: 'white', border: '1px solid var(--line)', padding: 16 }}>
            <span style={{ color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.05em' }}>
              Nombre d'achats déclarés
            </span>
            <strong style={{ display: 'block', fontSize: 21, fontFamily: 'var(--font-numeric)', fontVariantNumeric: 'tabular-nums lining-nums', marginTop: 6, color: 'var(--ink)' }}>
              {filteredExpenses.length} achat(s)
            </strong>
          </div>

          <div style={{ background: 'var(--sage)', border: '1px solid #cfdfd7', padding: 16 }}>
            <span style={{ color: 'var(--ink)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.05em', fontWeight: 600 }}>
              Petite caisse autorisée
            </span>
            <strong style={{ display: 'block', fontSize: 14, marginTop: 6, color: 'var(--ink)' }}>
              Savon, Javel, Papier & Entretien
            </strong>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
          <div style={{ background: 'white', border: '1px solid var(--line)', padding: 16 }}>
            <span style={{ color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.05em' }}>
              Recettes Encaissées
            </span>
            <strong style={{ display: 'block', fontSize: 21, fontFamily: 'var(--font-numeric)', fontVariantNumeric: 'tabular-nums lining-nums', marginTop: 6, color: '#5e9479' }}>
              {formatFCFA(totalRevenue)}
            </strong>
          </div>

          <div style={{ background: 'white', border: '1px solid var(--line)', padding: 16 }}>
            <span style={{ color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.05em' }}>
              Total des Dépenses
            </span>
            <strong style={{ display: 'block', fontSize: 21, fontFamily: 'var(--font-numeric)', fontVariantNumeric: 'tabular-nums lining-nums', marginTop: 6, color: 'var(--accent)' }}>
              {formatFCFA(totalDepenses)}
            </strong>
          </div>

          <div style={{ background: 'var(--sage)', border: '1px solid #cfdfd7', padding: 16 }}>
            <span style={{ color: 'var(--ink)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.05em', fontWeight: 600 }}>
              Bénéfice Net Réel
            </span>
            <strong style={{ display: 'block', fontSize: 21, fontFamily: 'var(--font-numeric)', fontVariantNumeric: 'tabular-nums lining-nums', marginTop: 6, color: 'var(--ink)' }}>
              {formatFCFA(beneficeNet)}
            </strong>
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

        <button className="primary-button" style={{ marginTop: 0 }} onClick={() => setModalOpen(true)}>
          <Plus size={15} /> {isReceptionist ? 'Déclarer un achat (Savon, Entretien...)' : 'Enregistrer une dépense'}
        </button>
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
                <strong style={{ color: 'var(--accent)', fontSize: 14 }}>
                  - {formatFCFA(exp.amount)}
                </strong>
              </div>

              <div>
                <span style={{ fontSize: 10, color: 'var(--muted)' }}>Payé</span>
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
                <label style={{ display: 'block', marginBottom: 14 }}>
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
                    style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                  />
                </label>

                <div className="form-two" style={{ marginBottom: 14 }}>
                  <label>
                    {isReceptionist ? 'Type de fourniture :' : 'Catégorie de charge :'}
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px', background: 'white' }}
                    >
                      {isReceptionist ? (
                        <>
                          <option value="produits_entretien">Produits d'entretien & hygiène (Savon, Javel...)</option>
                          <option value="achats_divers">Petits achats divers & fournitures</option>
                        </>
                      ) : (
                        <>
                          <option value="produits_entretien">Produits d'entretien</option>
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
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                    />
                  </label>
                </div>

                <div className="form-two" style={{ marginBottom: 14 }}>
                  <label>
                    Mode de règlement :
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px', background: 'white' }}
                    >
                      <option value="especes">Espèces (Caisse physique)</option>
                      <option value="wave">Wave Mobile Money</option>
                      <option value="orange_money">Orange Money</option>
                      <option value="carte">Carte / Chèque</option>
                    </select>
                  </label>

                  <label>
                    Justificatif / Reçu :
                    <input
                      placeholder="Facture N° ou ticket"
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                    />
                  </label>
                </div>

                <label style={{ display: 'block' }}>
                  Remarques complémentaires :
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Détails sur l'intervention..."
                    style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                  />
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="primary-button" style={{ marginTop: 0 }}>
                  Enregistrer la dépense <CheckCircle2 size={14} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
