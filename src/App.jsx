import { useEffect, useMemo, useState } from 'react'
import { Doughnut, Bar } from 'react-chartjs-2'
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js'
import styles from './App.module.css'

ChartJS.register(ArcElement, BarElement, CategoryScale, Legend, LinearScale, Tooltip)

const categoryOptions = [
  'Oziq-ovqat',
  'Transport',
  'Kommunal to‘lovlar',
  'Ko‘ngilochar',
  'Sog‘liqni saqlash',
  'Jamg‘arma',
  'Boshqa',
]

const seedTransactions = [
  {
    id: 'seed-1',
    description: 'Ish haqi',
    amount: 8500000,
    type: 'income',
    category: 'Jamg‘arma',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
  },
  {
    id: 'seed-2',
    description: 'Oziq-ovqat bozori',
    amount: 550000,
    type: 'expense',
    category: 'Oziq-ovqat',
    createdAt: Date.now() - 1000 * 60 * 60 * 10,
  },
  {
    id: 'seed-3',
    description: 'Transport abonementi',
    amount: 180000,
    type: 'expense',
    category: 'Transport',
    createdAt: Date.now() - 1000 * 60 * 30,
  },
  {
    id: 'seed-4',
    description: 'Frilans loyihasi',
    amount: 2200000,
    type: 'income',
    category: 'Boshqa',
    createdAt: Date.now() - 1000 * 60 * 60 * 20,
  },
]

const storageKey = 'budget-tracker-transactions'

const formatCurrency = (value) =>
  value.toLocaleString('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 })

function App() {
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem(storageKey)
    return saved ? JSON.parse(saved) : seedTransactions
  })

  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    type: 'income',
    category: categoryOptions[0],
  })

  const [error, setError] = useState('')

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(transactions))
  }, [transactions])

  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        if (tx.type === 'income') {
          acc.income += tx.amount
        } else {
          acc.expense += tx.amount
        }
        return acc
      },
      { income: 0, expense: 0 },
    )
  }, [transactions])

  const balance = totals.income - totals.expense

  const expenseByCategory = useMemo(() => {
    return categoryOptions.map((category) =>
      transactions
        .filter((tx) => tx.type === 'expense' && tx.category === category)
        .reduce((sum, tx) => sum + tx.amount, 0),
    )
  }, [transactions])

  const categoryLabels = categoryOptions.map((label) => label)

  const barData = useMemo(() => {
    const incomeDataset = categoryOptions.map((category) =>
      transactions
        .filter((tx) => tx.type === 'income' && tx.category === category)
        .reduce((sum, tx) => sum + tx.amount, 0),
    )

    const expenseDataset = expenseByCategory

    return {
      labels: categoryLabels,
      datasets: [
        {
          label: 'Daromad',
          data: incomeDataset,
          backgroundColor: 'rgba(14, 165, 233, 0.9)',
          borderRadius: 12,
        },
        {
          label: 'Xarajat',
          data: expenseDataset,
          backgroundColor: 'rgba(248, 113, 113, 0.9)',
          borderRadius: 12,
        },
      ],
    }
  }, [categoryLabels, expenseByCategory, transactions])

  const doughnutData = useMemo(() => {
    const palette = ['#10b981', '#38bdf8', '#6366f1', '#f472b6', '#facc15', '#fb7185', '#a855f7']
    return {
      labels: categoryLabels,
      datasets: [
        {
          label: 'Xarajatlar',
          data: expenseByCategory,
          backgroundColor: categoryLabels.map((_, idx) => palette[idx % palette.length]),
          borderColor: '#0f172a',
          borderWidth: 2,
        },
      ],
    }
  }, [categoryLabels, expenseByCategory])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const amountNumber = Number(formData.amount)
    if (!formData.description.trim()) {
      setError('Tavsifni kiriting.')
      return
    }
    if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
      setError('Miqdor musbat son bo‘lishi kerak.')
      return
    }

    const newTransaction = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      description: formData.description.trim(),
      amount: Math.round(amountNumber),
      type: formData.type,
      category: formData.category,
      createdAt: Date.now(),
    }

    setTransactions((prev) => [newTransaction, ...prev])
    setFormData({ description: '', amount: '', type: 'income', category: categoryOptions[0] })
  }

  return (
    <div className={styles.appShell}>
      <div className={styles.glassPanel}>
        <header className={styles.header}>
          <div className={styles.titleBlock}>
            <h1>Byudjet nazorati paneli</h1>
            <p>
              Daromad va xarajatlaringizni real vaqt rejimida kuzating, tahlil qiling va maqsadlaringiz
              sari ishonch bilan yuring.
            </p>
          </div>
          <span className={styles.pulseBadge}>Q NurBek</span>
        </header>

        <section className={styles.grid}>
          <article className={styles.card}>
            <p className={styles.cardTitle}>Joriy balans</p>
            <p className={`${styles.amount} ${balance >= 0 ? styles.positive : styles.negative}`}>
              {formatCurrency(balance)}
            </p>
          </article>

          <article className={styles.card}>
            <p className={styles.cardTitle}>Umumiy daromad</p>
            <p className={`${styles.amount} ${styles.positive}`}>{formatCurrency(totals.income)}</p>
          </article>

          <article className={styles.card}>
            <p className={styles.cardTitle}>Umumiy xarajat</p>
            <p className={`${styles.amount} ${styles.negative}`}>{formatCurrency(totals.expense)}</p>
          </article>
        </section>

        <section className={styles.mainLayout}>
          <div className={styles.chartsPanel}>
            <article className={styles.chartCard}>
              <div className={styles.chartHeader}>
                <h3>Kategoriya bo‘yicha xarajatlar</h3>
                <span className={styles.mute}>Doughnut diagramma</span>
              </div>
              <Doughnut
                data={doughnutData}
                options={{
                  plugins: {
                    legend: { display: false },
                  },
                  cutout: '65%',
                }}
              />
              <div className={styles.legend}>
                {categoryLabels.map((label, idx) => (
                  <span key={label}>
                    <span
                      className={styles.bullet}
                      style={{ backgroundColor: doughnutData.datasets[0].backgroundColor[idx] }}
                    />
                    {label}
                  </span>
                ))}
              </div>
            </article>

            <article className={styles.chartCard}>
              <div className={styles.chartHeader}>
                <h3>Daromad vs xarajat</h3>
                <span className={styles.mute}>Bar diagramma</span>
              </div>
              <Bar
                data={barData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      labels: { color: '#e2e8f0', boxWidth: 16 },
                    },
                  },
                  scales: {
                    x: {
                      ticks: { color: '#cbd5f5' },
                      grid: { display: false },
                    },
                    y: {
                      ticks: { color: '#94a3b8' },
                      grid: { color: 'rgba(148, 163, 184, 0.2)' },
                    },
                  },
                }}
              />
            </article>
          </div>

          <aside className={styles.sidePanel}>
            <article className={styles.formCard}>
              <h3>Tranzaksiya qo‘shish</h3>
              <form className={styles.formGrid} onSubmit={handleSubmit}>
                <div className={styles.field}>
                  <label htmlFor="description">Tavsif</label>
                  <input
                    id="description"
                    name="description"
                    placeholder="Masalan, Oziq-ovqat"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="amount">Miqdor</label>
                  <input
                    id="amount"
                    name="amount"
                    type="number"
                    min="0"
                    step="1000"
                    placeholder="0"
                    value={formData.amount}
                    onChange={handleChange}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="type">Tur</label>
                  <select id="type" name="type" value={formData.type} onChange={handleChange}>
                    <option value="income">Daromad</option>
                    <option value="expense">Xarajat</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="category">Kategoriya</label>
                  <select id="category" name="category" value={formData.category} onChange={handleChange}>
                    {categoryOptions.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                {error && (
                  <p className={styles.negative} style={{ fontSize: '0.9rem', margin: '0.25rem 0 0' }}>
                    {error}
                  </p>
                )}

                <button type="submit" className={styles.submitBtn}>
                  Saqlash
                </button>
              </form>
            </article>

            <article className={styles.transactionsCard}>
              <h3>So‘nggi tranzaksiyalar</h3>
              <div className={styles.transactionList}>
                {transactions.length === 0 ? (
                  <p className={styles.empty}>Hali tranzaksiya qo‘shilmagan.</p>
                ) : (
                  transactions.map((tx) => (
                    <div key={tx.id} className={styles.transaction}>
                      <div className={styles.transactionMeta}>
                        <span className={styles.transactionTitle}>{tx.description}</span>
                        <span className={styles.transactionTag}>
                          {tx.category} • {tx.type === 'income' ? 'Daromad' : 'Xarajat'}
                        </span>
                      </div>
                      <span
                        className={`${styles.transactionAmount} ${
                          tx.type === 'income' ? styles.incomeAccent : styles.expenseAccent
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </article>
          </aside>
        </section>
      </div>
    </div>
  )
}

export default App
