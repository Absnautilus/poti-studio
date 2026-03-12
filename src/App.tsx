import { useEffect, useState, type CSSProperties } from 'react';
import {
  Plus,
  Trash2,
  DollarSign,
  CheckCircle2,
  TrendingUp,
  Calendar,
  Wallet,
  ListTodo,
  ChevronDown,
  Settings,
  X,
} from 'lucide-react';
import './App.css';

type Lang = 'it' | 'en';
type CountryCode = 'ITA' | 'OTHER';
type Regime = 'forfettario' | 'ordinario' | 'custom';
type ActiveTab = 'gantt' | 'invoices' | 'salaries' | 'tasks' | 'expenses' | 'savings';
type SettingsMenu =
  | 'profile'
  | 'fiscal'
  | 'categories'
  | 'export'
  | 'charts'
  | 'password'
  | 'privacy'
  | 'subscription';

type Translation = {
  dashboard: string;
  invoices: string;
  salaries: string;
  tasks: string;
  expenses: string;
  savings: string;
  budgetPlanner: string;
  year: string;
  today: string;
  selectMonth: string;
  totalIncome: string;
  totalExp: string;
  totalSavings: string;
  balance: string;
  expensesOf: string;
  tasksOf: string;
  ganttTitle: string;
  annualIncome: string;
  annualExp: string;
  taskDone: string;
  taskPlanned: string;
  annualBalance: string;
  annualSavings: string;
  addInvoice: string;
  invoiceNum: string;
  grossAmount: string;
  addBtn: string;
  invoiceList: string;
  noInvoices: string;
  regime: string;
  editSettings: string;
  previewCalc: string;
  taxable: string;
  tax: string;
  inps: string;
  net: string;
  addSalary: string;
  salaryDesc: string;
  salaryNet: string;
  benefit: string;
  salaryList: string;
  noSalaries: string;
  addTask: string;
  taskDesc: string;
  taskCost: string;
  taskList: string;
  taskDoneList: string;
  noTaskPlanned: string;
  noTaskDone: string;
  completed: string;
  planned: string;
  addExpense: string;
  expCat: string;
  expDesc: string;
  expAmount: string;
  expList: string;
  noExpenses: string;
  totalExpYear: string;
  addAccount: string;
  accountName: string;
  accountBalance: string;
  accountList: string;
  noAccounts: string;
  totalSavingsLabel: string;
  settingsTitle: string;
  regimeLabel: string;
  forfettario: string;
  ordinario: string;
  custom: string;
  customName: string;
  customPlaceholder: string;
  calcParams: string;
  imponibilePerc: string;
  impostaPerc: string;
  inpsPerc: string;
  previewOn: string;
  cancel: string;
  save: string;
  months: string[];
  rows: string[];
  done: string;
  scheduled: string;
  gross: string;
};

interface AppSettings {
  country: CountryCode;
  regime: Regime;
  imponibilePerc: number;
  impostaPerc: number;
  inpsPerc: number;
  customLabel: string;
}

interface Invoice {
  id: number;
  number: string;
  grossAmount: number;
  netAmount: number;
  month: number;
}

interface Salary {
  id: number;
  number: string;
  netAmount: number;
  date: string;
  month: number;
  isBenefit: boolean;
}

interface Expense {
  id: number;
  category: string;
  description: string;
  amount: number;
  month: number;
}

interface TaskItem {
  id: number;
  description: string;
  category?: string;
  month: number;
  cost: number;
  completed: boolean;
}

type Accounts = Record<string, number>;

interface YearData {
  invoices: Invoice[];
  salaries: Salary[];
  accounts: Accounts;
  expenses: Expense[];
  tasks: TaskItem[];
}

type AllData = Record<number, YearData>;

interface InvoiceForm {
  number: string;
  grossAmount: string;
  month: number;
}

interface SalaryForm {
  number: string;
  netAmount: string;
  date: string;
  month: number;
  isBenefit: boolean;
}

interface ExpenseForm {
  category: string;
  description: string;
  amount: string;
  month: number;
}

interface TaskForm {
  description: string;
  category: string;
  month: number;
  cost: string;
}

interface AuthUser {
  name: string;
  email: string;
}

const storage = {
  get: (key: string): { value: string } | null => {
    try {
      const v = localStorage.getItem(key);
      return v ? { value: v } : null;
    } catch {
      return null;
    }
  },
  set: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
};

const CURRENT_YEAR = new Date().getFullYear();

const DEFAULT_SETTINGS: AppSettings = {
  country: 'ITA',
  regime: 'forfettario',
  imponibilePerc: 67,
  impostaPerc: 5,
  inpsPerc: 26.07,
  customLabel: '',
};

const REGIME_DEFAULTS: Record<
  'forfettario' | 'ordinario',
  Pick<AppSettings, 'imponibilePerc' | 'impostaPerc' | 'inpsPerc'>
> = {
  forfettario: { imponibilePerc: 67, impostaPerc: 5, inpsPerc: 26.07 },
  ordinario: { imponibilePerc: 100, impostaPerc: 23, inpsPerc: 26.07 },
};

const COUNTRIES: Array<{ code: CountryCode; flag: string; label: string }> = [
  { code: 'ITA', flag: '🇮🇹', label: 'Italia' },
  { code: 'OTHER', flag: '🌍', label: 'Altro paese (personalizzato)' },
];

const DEFAULT_CATEGORIES_IT = [
  'Affitto',
  'Alimentari',
  'Trasporti',
  'Utenze',
  'Salute',
  'Abbonamenti',
  'Ristoranti',
  'Abbigliamento',
  'Istruzione',
  'Svago',
  'Altro',
];

const DEFAULT_CATEGORIES_EN = [
  'Rent',
  'Groceries',
  'Transport',
  'Utilities',
  'Health',
  'Subscriptions',
  'Restaurants',
  'Clothing',
  'Education',
  'Entertainment',
  'Other',
];

const IS_PRO = false;

const T: Record<Lang, Translation> = {
  it: {
    dashboard: '📊 Dashboard',
    invoices: '📄 Fatture',
    salaries: '💼 Stipendio',
    tasks: '✓ Task',
    expenses: '💸 Spese',
    savings: '🏦 Risparmi',
    budgetPlanner: 'Budget Planner',
    year: 'Anno',
    today: 'oggi',
    selectMonth: 'Seleziona Mese',
    totalIncome: 'Entrate Totali',
    totalExp: 'Spese',
    totalSavings: 'Risparmi Totali',
    balance: 'Bilancio',
    expensesOf: 'Spese',
    tasksOf: 'Task',
    ganttTitle: 'Gantt Timeline',
    annualIncome: 'Entrate Anno',
    annualExp: 'Spese Anno',
    taskDone: 'Task Completati €',
    taskPlanned: 'Task Programmati €',
    annualBalance: 'Bilancio Anno',
    annualSavings: 'Risparmio Anno',
    addInvoice: 'Aggiungi Fattura',
    invoiceNum: 'N. Fattura',
    grossAmount: 'Importo Lordo (€)',
    addBtn: 'Aggiungi',
    invoiceList: 'Lista Fatture',
    noInvoices: 'Nessuna fattura',
    regime: 'Regime attivo',
    editSettings: 'Modifica impostazioni →',
    previewCalc: 'Anteprima calcolo',
    taxable: 'Imponibile',
    tax: 'Imposta',
    inps: 'INPS',
    net: 'Netto stimato',
    addSalary: 'Aggiungi Entrata',
    salaryDesc: 'Descrizione',
    salaryNet: 'Importo Netto',
    benefit: 'Benefit / Rimborso',
    salaryList: 'Lista Entrate',
    noSalaries: 'Nessuna entrata',
    addTask: 'Aggiungi Task',
    taskDesc: 'Descrizione task',
    taskCost: 'Costo (opzionale)',
    taskList: 'Task Programmati',
    taskDoneList: 'Task Completati',
    noTaskPlanned: 'Nessun task programmato',
    noTaskDone: 'Nessun task completato',
    completed: 'Completati',
    planned: 'Programmati',
    addExpense: 'Aggiungi Spesa',
    expCat: 'Categoria',
    expDesc: 'Descrizione (opzionale)',
    expAmount: 'Importo',
    expList: 'Lista Spese',
    noExpenses: 'Nessuna spesa',
    totalExpYear: 'Totale Spese Anno',
    addAccount: 'Aggiungi Conto',
    accountName: 'Nome conto',
    accountBalance: 'Saldo attuale',
    accountList: 'I tuoi Conti',
    noAccounts: 'Nessun conto aggiunto',
    totalSavingsLabel: 'Totale Risparmi',
    settingsTitle: 'Impostazioni',
    regimeLabel: 'Regime fiscale',
    forfettario: '📋 Forfettario',
    ordinario: '📊 Ordinario/IRPEF',
    custom: '⚙️ Personalizzato',
    customName: 'Nome regime (opzionale)',
    customPlaceholder: 'es. Regime semplificato',
    calcParams: 'Parametri di calcolo',
    imponibilePerc: '% Imponibile sul lordo',
    impostaPerc: "% Imposta sull'imponibile",
    inpsPerc: "% INPS sull'imponibile",
    previewOn: 'Anteprima calcolo su €1.000 lordi',
    cancel: 'Annulla',
    save: 'Salva impostazioni',
    months: [
      'Gennaio',
      'Febbraio',
      'Marzo',
      'Aprile',
      'Maggio',
      'Giugno',
      'Luglio',
      'Agosto',
      'Settembre',
      'Ottobre',
      'Novembre',
      'Dicembre',
    ],
    rows: ['💵 Entrate', '💸 Spese', '📋 Task €', '⚖️ Bilancio', '✓ Completati', '📋 Programmati'],
    done: 'Fatto',
    scheduled: 'Pianificato',
    gross: 'Lordo',
  },
  en: {
    dashboard: '📊 Dashboard',
    invoices: '📄 Invoices',
    salaries: '💼 Salary',
    tasks: '✓ Tasks',
    expenses: '💸 Expenses',
    savings: '🏦 Savings',
    budgetPlanner: 'Budget Planner',
    year: 'Year',
    today: 'today',
    selectMonth: 'Select Month',
    totalIncome: 'Total Income',
    totalExp: 'Expenses',
    totalSavings: 'Total Savings',
    balance: 'Balance',
    expensesOf: 'Expenses',
    tasksOf: 'Tasks',
    ganttTitle: 'Annual Gantt Timeline',
    annualIncome: 'Annual Income',
    annualExp: 'Annual Expenses',
    taskDone: 'Completed Tasks €',
    taskPlanned: 'Planned Tasks €',
    annualBalance: 'Annual Balance',
    annualSavings: 'Annual Savings',
    addInvoice: 'Add Invoice',
    invoiceNum: 'Invoice No.',
    grossAmount: 'Gross Amount (€)',
    addBtn: 'Add',
    invoiceList: 'Invoice List',
    noInvoices: 'No invoices',
    regime: 'Active regime',
    editSettings: 'Edit settings →',
    previewCalc: 'Calculation preview',
    taxable: 'Taxable',
    tax: 'Tax',
    inps: 'Social Security',
    net: 'Estimated net',
    addSalary: 'Add Income',
    salaryDesc: 'Description',
    salaryNet: 'Net Amount',
    benefit: 'Benefit / Reimbursement',
    salaryList: 'Income List',
    noSalaries: 'No income',
    addTask: 'Add Task',
    taskDesc: 'Task description',
    taskCost: 'Cost (optional)',
    taskList: 'Planned Tasks',
    taskDoneList: 'Completed Tasks',
    noTaskPlanned: 'No planned tasks',
    noTaskDone: 'No completed tasks',
    completed: 'Completed',
    planned: 'Planned',
    addExpense: 'Add Expense',
    expCat: 'Category',
    expDesc: 'Description (optional)',
    expAmount: 'Amount',
    expList: 'Expense List',
    noExpenses: 'No expenses',
    totalExpYear: 'Total Annual Expenses',
    addAccount: 'Add Account',
    accountName: 'Account name',
    accountBalance: 'Current balance',
    accountList: 'Your Accounts',
    noAccounts: 'No accounts added',
    totalSavingsLabel: 'Total Savings',
    settingsTitle: 'Settings',
    regimeLabel: 'Tax regime',
    forfettario: '📋 Flat-rate',
    ordinario: '📊 Standard/IRPEF',
    custom: '⚙️ Custom',
    customName: 'Regime name (optional)',
    customPlaceholder: 'e.g. Simplified regime',
    calcParams: 'Calculation parameters',
    imponibilePerc: '% Taxable on gross',
    impostaPerc: '% Tax on taxable',
    inpsPerc: '% Social security on taxable',
    previewOn: 'Preview on €1,000 gross',
    cancel: 'Cancel',
    save: 'Save settings',
    months: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    rows: ['💵 Income', '💸 Expenses', '📋 Tasks €', '⚖️ Balance', '✓ Completed', '📋 Planned'],
    done: 'Done',
    scheduled: 'Planned',
    gross: 'Gross',
  },
};

const initYear = (): YearData => ({
  invoices: [],
  salaries: [],
  accounts: { 'Conto 1': 0 },
  expenses: [],
  tasks: [],
});

const FlagIT = () => (
  <svg viewBox="0 0 32 32" width="32" height="32" xmlns="http://www.w3.org/2000/svg">
    <clipPath id="c1">
      <circle cx="16" cy="16" r="15" />
    </clipPath>
    <g clipPath="url(#c1)">
      <rect width="32" height="32" fill="#ce2b37" />
      <rect width="22" height="32" fill="#fff" />
      <rect width="11" height="32" fill="#009246" />
    </g>
    <circle cx="16" cy="16" r="15" fill="none" stroke="#ddd" strokeWidth="1" />
  </svg>
);

const FlagGB = () => (
  <svg viewBox="0 0 32 32" width="32" height="32" xmlns="http://www.w3.org/2000/svg">
    <clipPath id="c2">
      <circle cx="16" cy="16" r="15" />
    </clipPath>
    <g clipPath="url(#c2)">
      <rect width="32" height="32" fill="#012169" />
      <path d="M0,0 L32,32 M32,0 L0,32" stroke="#fff" strokeWidth="5" />
      <path d="M0,0 L32,32 M32,0 L0,32" stroke="#C8102E" strokeWidth="3" />
      <path d="M16,0 V32 M0,16 H32" stroke="#fff" strokeWidth="9" />
      <path d="M16,0 V32 M0,16 H32" stroke="#C8102E" strokeWidth="5" />
    </g>
    <circle cx="16" cy="16" r="15" fill="none" stroke="#ddd" strokeWidth="1" />
  </svg>
);

const UserIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

function ProBadge({ lang, onUpgrade }: { lang: Lang; onUpgrade: () => void }) {
  return (
    <div className="pro-badge">
      <span className="pro-badge-icon">💎</span>
      <div>
        <p className="pro-badge-title">{lang === 'it' ? 'Funzionalità Pro' : 'Pro feature'}</p>
        <p className="pro-badge-desc">
          {lang === 'it' ? 'Disponibile con il piano Pro.' : 'Available with the Pro plan.'}
        </p>
        <button onClick={onUpgrade} className="pro-badge-link">
          {lang === 'it' ? 'Scopri il piano Pro →' : 'Discover Pro plan →'}
        </button>
      </div>
    </div>
  );
}

function AuthScreen({
  onLogin,
  lang,
  onToggleLang,
}: {
  onLogin: (user: AuthUser) => void;
  lang: Lang;
  onToggleLang: () => void;
}) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [stayLogged, setStayLogged] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const it = lang === 'it';
  const ic = 'auth-input';

  const handleSubmit = () => {
    setError('');
    setSuccess('');

    if (mode === 'login') {
      if (!email || !password) {
        setError(it ? 'Compila tutti i campi.' : 'Please fill in all fields.');
        return;
      }
      onLogin({ name: email.split('@')[0], email });
      return;
    }

    if (mode === 'register') {
      if (!name || !email || !password || !confirm) {
        setError(it ? 'Compila tutti i campi.' : 'Please fill in all fields.');
        return;
      }
      if (password !== confirm) {
        setError(it ? 'Le password non coincidono.' : 'Passwords do not match.');
        return;
      }
      onLogin({ name, email });
      return;
    }

    if (!email) {
      setError(it ? 'Inserisci la tua email.' : 'Please enter your email.');
      return;
    }

    setSuccess(it ? 'Email di recupero inviata!' : 'Recovery email sent!');
  };

  return (
    <div className="auth-wrap">
      <div className="auth-navbar">
        <div style={{ width: 32 }} />
        <span className="brand">THE PLANNER</span>
        <button onClick={onToggleLang} className="flag-btn">
          {lang === 'it' ? <FlagIT /> : <FlagGB />}
        </button>
      </div>

      <div className="auth-body">
        <div className="auth-card-wrap">
          {(mode === 'register' || mode === 'forgot') && (
            <div className="auth-heading">
              <h1>
                {mode === 'register'
                  ? it
                    ? 'Crea account'
                    : 'Create account'
                  : it
                    ? 'Recupera password'
                    : 'Reset password'}
              </h1>
              <p>
                {mode === 'register'
                  ? it
                    ? 'Inizia a gestire le tue finanze'
                    : 'Start managing your finances'
                  : it
                    ? 'Ti invieremo un link di recupero'
                    : "We'll send you a recovery link"}
              </p>
            </div>
          )}

          <div className="auth-card">
            {mode !== 'forgot' && (
              <>
                <button
                  onClick={() => onLogin({ name: 'Utente Google', email: 'utente@gmail.com' })}
                  className="google-btn"
                >
                  <svg width="18" height="18" viewBox="0 0 48 48">
                    <path
                      fill="#4285F4"
                      d="M44.5 20H24v8.5h11.7C34.1 33.1 29.5 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l6-6C34.4 6.5 29.5 4.5 24 4.5 12.7 4.5 3.5 13.7 3.5 25S12.7 45.5 24 45.5c10.9 0 20-7.9 20-20.5 0-1.4-.1-2.7-.5-5z"
                    />
                    <path
                      fill="#34A853"
                      d="M6.3 14.7l7 5.1C15.1 16.1 19.2 13 24 13c3 0 5.8 1.1 7.9 3l6-6C34.4 6.5 29.5 4.5 24 4.5c-7.7 0-14.3 4.4-17.7 10.2z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M24 45.5c5.4 0 10.3-1.8 14.1-5l-6.5-5.3C29.5 37 26.9 38 24 38c-5.5 0-10.1-3.7-11.8-8.8l-7 5.4C8.8 41.4 15.9 45.5 24 45.5z"
                    />
                    <path
                      fill="#EA4335"
                      d="M44.5 20H24v8.5h11.7c-.8 2.3-2.3 4.3-4.3 5.7l6.5 5.3c3.8-3.5 6.1-8.7 6.1-14.5 0-1.4-.1-2.7-.5-5z"
                    />
                  </svg>
                  {it ? 'Continua con Google' : 'Continue with Google'}
                </button>

                <div className="divider">
                  <div />
                  <span>{it ? 'oppure' : 'or'}</span>
                  <div />
                </div>
              </>
            )}

            {mode === 'register' && (
              <div className="field">
                <label>{it ? 'Nome' : 'Name'}</label>
                <input
                  type="text"
                  placeholder={it ? 'Il tuo nome' : 'Your name'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={ic}
                />
              </div>
            )}

            <div className="field">
              <label>Email</label>
              <input
                type="email"
                placeholder="email@esempio.it"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={ic}
              />
            </div>

            {mode !== 'forgot' && (
              <div className="field">
                <label>Password</label>
                <div className="pw-wrap">
                  <input
                    type={showPw ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={ic}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="pw-toggle">
                    {showPw ? (it ? 'Nascondi' : 'Hide') : it ? 'Mostra' : 'Show'}
                  </button>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="field">
                <label>{it ? 'Conferma password' : 'Confirm password'}</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={ic}
                />
              </div>
            )}

            {mode === 'login' && (
              <div className="login-row">
                <label className="stay-logged">
                  <input
                    type="checkbox"
                    checked={stayLogged}
                    onChange={(e) => setStayLogged(e.target.checked)}
                  />
                  {it ? 'Resta collegato' : 'Stay signed in'}
                </label>
                <button
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                    setSuccess('');
                  }}
                  className="forgot-link"
                >
                  {it ? 'Password dimenticata?' : 'Forgot password?'}
                </button>
              </div>
            )}

            {error && <p className="msg-error">{error}</p>}
            {success && <p className="msg-success">{success}</p>}

            <button onClick={handleSubmit} className="cta-btn">
              {mode === 'login' && (it ? 'Accedi' : 'Sign in')}
              {mode === 'register' && (it ? 'Crea account' : 'Create account')}
              {mode === 'forgot' && (it ? 'Invia link di recupero' : 'Send recovery link')}
            </button>
          </div>

          <p className="switch-mode">
            {mode === 'login' && (
              <>
                {it ? 'Non hai un account? ' : "Don't have an account? "}
                <button
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setSuccess('');
                  }}
                >
                  {it ? 'Registrati' : 'Sign up'}
                </button>
              </>
            )}

            {mode === 'register' && (
              <>
                {it ? 'Hai già un account? ' : 'Already have an account? '}
                <button
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setSuccess('');
                  }}
                >
                  {it ? 'Accedi' : 'Sign in'}
                </button>
              </>
            )}

            {mode === 'forgot' && (
              <button
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccess('');
                }}
              >
                ← {it ? 'Torna al login' : 'Back to login'}
              </button>
            )}
          </p>
        </div>
      </div>

      <footer className="footer">© POTI STUDIO</footer>
    </div>
  );
}

export default function BudgetPlanner() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('gantt');
  const [selectedMonth, setSelectedMonth] = useState<number>(0);
  const [selectedYear, setSelectedYear] = useState<number>(CURRENT_YEAR);
  const [yearPickerOpen, setYearPickerOpen] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [settingsMenu, setSettingsMenu] = useState<SettingsMenu>('fiscal');
  const [lang, setLang] = useState<Lang>('it');
  const [allData, setAllData] = useState<AllData | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [settingsDraft, setSettingsDraft] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategoryInput, setNewCategoryInput] = useState<string>('');
  const [userName, setUserName] = useState<string>('');
  const [userEmail, setUserEmail] = useState<string>('');

  const [invoiceForm, setInvoiceForm] = useState<InvoiceForm>({
    number: '',
    grossAmount: '',
    month: 0,
  });

  const [salaryForm, setSalaryForm] = useState<SalaryForm>({
    number: '',
    netAmount: '',
    date: '',
    month: 0,
    isBenefit: false,
  });

  const [newAccountName, setNewAccountName] = useState<string>('');
  const [accountUpdates, setAccountUpdates] = useState<Accounts>({});

  const [expenseForm, setExpenseForm] = useState<ExpenseForm>({
    category: '',
    description: '',
    amount: '',
    month: 0,
  });

  const [taskForm, setTaskForm] = useState<TaskForm>({
    description: '',
    category: '',
    month: 0,
    cost: '',
  });

  const t = T[lang];
  const months = t.months;
  const defaultCategories = lang === 'it' ? DEFAULT_CATEGORIES_IT : DEFAULT_CATEGORIES_EN;
  const allCategories = categories.length > 0 ? categories : defaultCategories;

  const fmt = (n: number): string => {
    const [int, dec] = Math.abs(n).toFixed(2).split('.');
    return `${n < 0 ? '-' : ''}${int.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${dec}`;
  };

  const calcNet = (gross: number): number => {
    const imp = gross * (settings.imponibilePerc / 100);
    return gross - imp * (settings.impostaPerc / 100) - imp * (settings.inpsPerc / 100);
  };

  const availableYears = (): number[] => {
    const years = new Set<number>([CURRENT_YEAR]);
    if (allData) {
      Object.keys(allData).forEach((y) => years.add(Number(y)));
    }
    for (let i = 1; i <= 2; i += 1) {
      years.add(CURRENT_YEAR - i);
      years.add(CURRENT_YEAR + i);
    }
    return Array.from(years).sort((a, b) => b - a);
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      const dataRes = storage.get('budget-all-years');
      const settingsRes = storage.get('budget-settings');
      const langRes = storage.get('budget-lang');
      const catsRes = storage.get('budget-categories');
      const nameRes = storage.get('budget-username');
      const emailRes = storage.get('budget-email');

      if (dataRes) {
        const d = JSON.parse(dataRes.value) as AllData;
        setAllData(d);
        setAccountUpdates(d[CURRENT_YEAR]?.accounts ?? { 'Conto 1': 0 });
      } else {
        const initialData: AllData = { [CURRENT_YEAR]: initYear() };
        setAllData(initialData);
        setAccountUpdates(initialData[CURRENT_YEAR].accounts);
      }

      if (settingsRes) {
        const s = JSON.parse(settingsRes.value) as AppSettings;
        setSettings(s);
        setSettingsDraft(s);
      }

      if (langRes && (langRes.value === 'it' || langRes.value === 'en')) {
        setLang(langRes.value);
      }

      if (catsRes) setCategories(JSON.parse(catsRes.value) as string[]);
      if (nameRes) setUserName(nameRes.value);
      if (emailRes) setUserEmail(emailRes.value);
    } catch {
      const initialData: AllData = { [CURRENT_YEAR]: initYear() };
      setAllData(initialData);
      setAccountUpdates(initialData[CURRENT_YEAR].accounts);
    }

    setLoading(false);
  };

  const saveCategories = (cats: string[]) => {
    setCategories(cats);
    storage.set('budget-categories', JSON.stringify(cats));
  };

  const getYearData = (year: number = selectedYear): YearData => {
    return allData?.[year] ?? initYear();
  };

  const saveYearData = (yearData: YearData, year: number = selectedYear) => {
    const newAll: AllData = {
      ...(allData ?? {}),
      [year]: yearData,
    };
    setAllData(newAll);
    if (year === selectedYear) setAccountUpdates(yearData.accounts ?? {});
    storage.set('budget-all-years', JSON.stringify(newAll));
  };

  const saveSettings = () => {
    setSettings(settingsDraft);
    storage.set('budget-settings', JSON.stringify(settingsDraft));
    setShowSettings(false);
  };

  const applyRegimeDefaults = (regime: Regime) => {
    const defaults = regime !== 'custom' ? REGIME_DEFAULTS[regime] : undefined;
    setSettingsDraft((prev) => ({
      ...prev,
      regime,
      ...(defaults ?? {}),
    }));
  };

  const switchYear = (y: number) => {
    setSelectedYear(y);
    setYearPickerOpen(false);
    setAccountUpdates(getYearData(y).accounts ?? {});
  };

  const toggleLang = () => {
    const next: Lang = lang === 'it' ? 'en' : 'it';
    setLang(next);
    storage.set('budget-lang', next);
  };

  const openSettingsAt = (menu: SettingsMenu) => {
    setSettingsMenu(menu);
    setShowSettings(true);
  };

  const data = getYearData();

  const addInvoice = () => {
    if (invoiceForm.number && invoiceForm.grossAmount) {
      const gross = parseFloat(invoiceForm.grossAmount);
      const newInvoice: Invoice = {
        id: Date.now(),
        number: invoiceForm.number,
        grossAmount: gross,
        netAmount: calcNet(gross),
        month: invoiceForm.month,
      };

      saveYearData({
        ...data,
        invoices: [...data.invoices, newInvoice],
      });

      setInvoiceForm({ number: '', grossAmount: '', month: 0 });
    }
  };

  const deleteInvoice = (id: number) => {
    saveYearData({
      ...data,
      invoices: data.invoices.filter((x) => x.id !== id),
    });
  };

  const addSalary = () => {
    if (salaryForm.number && salaryForm.netAmount) {
      const newSalary: Salary = {
        id: Date.now(),
        number: salaryForm.number,
        netAmount: parseFloat(salaryForm.netAmount),
        date: salaryForm.date,
        month: salaryForm.month,
        isBenefit: salaryForm.isBenefit,
      };

      saveYearData({
        ...data,
        salaries: [...data.salaries, newSalary],
      });

      setSalaryForm({ number: '', netAmount: '', date: '', month: 0, isBenefit: false });
    }
  };

  const deleteSalary = (id: number) => {
    saveYearData({
      ...data,
      salaries: data.salaries.filter((x) => x.id !== id),
    });
  };

  const addAccount = () => {
    const trimmed = newAccountName.trim();
    if (!trimmed) return;

    saveYearData({
      ...data,
      accounts: {
        ...data.accounts,
        [trimmed]: 0,
      },
    });

    setNewAccountName('');
  };

  const updateAccount = (name: string, value: string) => {
    saveYearData({
      ...data,
      accounts: {
        ...data.accounts,
        [name]: parseFloat(value) || 0,
      },
    });
  };

  const deleteAccount = (name: string) => {
    const nextAccounts: Accounts = { ...data.accounts };
    delete nextAccounts[name];

    saveYearData({
      ...data,
      accounts: nextAccounts,
    });
  };

  const addExpense = () => {
    if (expenseForm.category && expenseForm.amount) {
      const newExpense: Expense = {
        id: Date.now(),
        category: expenseForm.category,
        description: expenseForm.description,
        amount: parseFloat(expenseForm.amount),
        month: expenseForm.month,
      };

      saveYearData({
        ...data,
        expenses: [...data.expenses, newExpense],
      });

      setExpenseForm({ category: '', description: '', amount: '', month: 0 });
    }
  };

  const deleteExpense = (id: number) => {
    saveYearData({
      ...data,
      expenses: data.expenses.filter((x) => x.id !== id),
    });
  };

  const addTask = () => {
    if (taskForm.description) {
      const newTask: TaskItem = {
        id: Date.now(),
        description: taskForm.description,
        category: taskForm.category || '',
        month: taskForm.month,
        cost: taskForm.cost ? parseFloat(taskForm.cost) : 0,
        completed: false,
      };

      saveYearData({
        ...data,
        tasks: [...data.tasks, newTask],
      });

      setTaskForm({ description: '', category: '', month: 0, cost: '' });
    }
  };

  const deleteTask = (id: number) => {
    saveYearData({
      ...data,
      tasks: data.tasks.filter((x) => x.id !== id),
    });
  };

  const toggleTask = (id: number) => {
    saveYearData({
      ...data,
      tasks: data.tasks.map((tk) => (tk.id === id ? { ...tk, completed: !tk.completed } : tk)),
    });
  };

  if (loading || !allData) return <div className="loading">Caricamento...</div>;

  if (!isLoggedIn) {
    return (
      <AuthScreen
        lang={lang}
        onLogin={({ name, email }: AuthUser) => {
          setUserName(name);
          setUserEmail(email);
          setIsLoggedIn(true);
        }}
        onToggleLang={toggleLang}
      />
    );
  }

  const mInv = data.invoices.filter((x: Invoice) => x.month === selectedMonth);
  const mSal = data.salaries.filter((x: Salary) => x.month === selectedMonth);
  const mExp = data.expenses.filter((x: Expense) => x.month === selectedMonth);
  const mTasks = data.tasks.filter((x: TaskItem) => x.month === selectedMonth);

  const totalIncome =
    mInv.reduce((s: number, x: Invoice) => s + x.netAmount, 0) +
    mSal.reduce((s: number, x: Salary) => s + x.netAmount, 0);

  const totalExpenses = mExp.reduce((s: number, x: Expense) => s + x.amount, 0);
  const totalSavings = Object.values(data.accounts ?? {}).reduce((s: number, v: number) => s + v, 0);
  const monthlyBalance = totalIncome - totalExpenses;

  const annualIncome =
    data.invoices.reduce((s: number, x: Invoice) => s + x.netAmount, 0) +
    data.salaries.reduce((s: number, x: Salary) => s + x.netAmount, 0);

  const annualExpenses = data.expenses.reduce((s: number, x: Expense) => s + x.amount, 0);

  const annualTaskCompleted = data.tasks
    .filter((tk: TaskItem) => tk.completed)
    .reduce((s: number, tk: TaskItem) => s + (tk.cost || 0), 0);

  const annualTaskPlanned = data.tasks
    .filter((tk: TaskItem) => !tk.completed)
    .reduce((s: number, tk: TaskItem) => s + (tk.cost || 0), 0);

  const annualBalance = annualIncome - annualExpenses;
  const completedTasks = data.tasks.filter((tk: TaskItem) => tk.completed);
  const plannedTasks = data.tasks.filter((tk: TaskItem) => !tk.completed);

  const previewGross = parseFloat(invoiceForm.grossAmount) || 0;
  const previewImp = previewGross * (settings.imponibilePerc / 100);
  const previewTax = previewImp * (settings.impostaPerc / 100);
  const previewInps = previewImp * (settings.inpsPerc / 100);
  const previewNet = previewGross - previewTax - previewInps;

  const regimeLabel =
    settings.regime === 'forfettario'
      ? t.forfettario
      : settings.regime === 'ordinario'
        ? t.ordinario
        : settings.customLabel || t.custom;

  const tabs: Array<[ActiveTab, string]> = [
    ['gantt', t.dashboard],
    ['invoices', t.invoices],
    ['salaries', t.salaries],
    ['tasks', t.tasks],
    ['expenses', t.expenses],
    ['savings', t.savings],
  ];

  const inputCls = 'input-blue';
  const redInputCls = 'input-red';
  const navBtn: CSSProperties = {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: '#f3f4f6',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#4b5563',
    flexShrink: 0,
  };

  return (
    <div className="app-wrap">
      {showSettings && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h2>⚙️ {t.settingsTitle}</h2>
              <button onClick={() => setShowSettings(false)}>
                <X size={22} />
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-sidebar">
                {[
                  ['profile', '👤', lang === 'it' ? 'Profilo' : 'Profile'],
                  ['fiscal', '📋', lang === 'it' ? 'Regime fiscale' : 'Tax regime'],
                  ['categories', '🏷️', lang === 'it' ? 'Categorie' : 'Categories'],
                  ['export', '📤', lang === 'it' ? 'Export dati' : 'Export data'],
                  ['charts', '📊', lang === 'it' ? 'Grafici' : 'Charts'],
                  ['password', '🔒', lang === 'it' ? 'Modifica Password' : 'Change Password'],
                  ['privacy', '🛡️', 'Privacy'],
                  ['subscription', '💎', lang === 'it' ? 'Abbonamento' : 'Subscription'],
                ].map(([key, icon, label]) => (
                  <button
                    key={key}
                    onClick={() => setSettingsMenu(key as SettingsMenu)}
                    className={`sidebar-btn${settingsMenu === key ? ' active' : ''}`}
                  >
                    <span>{icon}</span> {label}
                  </button>
                ))}
              </div>

              <div className="modal-panel">
                {settingsMenu === 'profile' && (
                  <div className="panel-content">
                    <h3>👤 {lang === 'it' ? 'Profilo utente' : 'User profile'}</h3>
                    <div className="avatar-wrap">
                      <div className="avatar">{userName ? userName.charAt(0).toUpperCase() : '?'}</div>
                      <span className="plan-badge">{IS_PRO ? '💎 Pro' : 'Free'}</span>
                    </div>

                    <div className="field">
                      <label>{lang === 'it' ? 'Nome' : 'Name'}</label>
                      <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="input-gray"
                      />
                    </div>

                    <div className="field">
                      <label>Email</label>
                      <input
                        type="email"
                        value={userEmail}
                        onChange={(e) => setUserEmail(e.target.value)}
                        className="input-gray"
                      />
                    </div>

                    <button
                      onClick={() => {
                        storage.set('budget-username', userName);
                        storage.set('budget-email', userEmail);
                      }}
                      className="btn-primary"
                    >
                      {lang === 'it' ? 'Salva profilo' : 'Save profile'}
                    </button>

                    <div className="profile-plan">
                      <p className="section-label">{lang === 'it' ? 'Piano attivo' : 'Active plan'}</p>
                      <div className="plan-row">
                        <div>
                          <p className="plan-name">{IS_PRO ? '💎 Pro' : 'Free'}</p>
                          <p className="plan-desc">
                            {IS_PRO
                              ? lang === 'it'
                                ? 'Tutte le funzionalità attive'
                                : 'All features active'
                              : lang === 'it'
                                ? 'Funzionalità base'
                                : 'Basic features'}
                          </p>
                        </div>
                        {!IS_PRO && (
                          <button onClick={() => setSettingsMenu('subscription')} className="btn-upgrade">
                            Upgrade
                          </button>
                        )}
                      </div>
                    </div>

                    <button onClick={() => setIsLoggedIn(false)} className="btn-signout">
                      🚪 {lang === 'it' ? "Esci dall'account" : 'Sign out'}
                    </button>
                  </div>
                )}

                {settingsMenu === 'fiscal' && (
                  <div className="panel-content">
                    <div className="field">
                      <label>🌍 {lang === 'it' ? 'Paese di residenza' : 'Country of residence'}</label>
                      <select
                        value={settingsDraft.country}
                        onChange={(e) => {
                          const code = e.target.value as CountryCode;
                          if (code === 'ITA') {
                            setSettingsDraft((d) => ({
                              ...d,
                              country: code,
                              regime: 'forfettario',
                              ...REGIME_DEFAULTS.forfettario,
                            }));
                          } else {
                            setSettingsDraft((d) => ({
                              ...d,
                              country: code,
                              regime: 'custom',
                            }));
                          }
                        }}
                        className="input-gray"
                      >
                        {COUNTRIES.map(({ code, flag, label }) => (
                          <option key={code} value={code}>
                            {flag} {label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label>{t.regimeLabel}</label>
                      <div className="regime-btns">
                        {(settingsDraft.country === 'ITA'
                          ? [
                              ['forfettario', t.forfettario],
                              ['ordinario', t.ordinario],
                              ['custom', t.custom],
                            ]
                          : [['custom', t.custom]]
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            onClick={() => applyRegimeDefaults(id as Regime)}
                            className={`regime-btn${settingsDraft.regime === id ? ' active' : ''}`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {settingsDraft.regime === 'custom' && (
                      <div className="field">
                        <label>{t.customName}</label>
                        <input
                          type="text"
                          placeholder={t.customPlaceholder}
                          value={settingsDraft.customLabel}
                          onChange={(e) =>
                            setSettingsDraft((d) => ({ ...d, customLabel: e.target.value }))
                          }
                          className="input-gray"
                        />
                      </div>
                    )}

                    <div className="calc-box">
                      <p className="section-label">{t.calcParams}</p>

                      {(
                        [
                          ['imponibilePerc', t.imponibilePerc, 'es. 67'],
                          ['impostaPerc', t.impostaPerc, 'es. 5 o 15'],
                          ['inpsPerc', t.inpsPerc, 'es. 26.07'],
                        ] as Array<
                          [keyof Pick<AppSettings, 'imponibilePerc' | 'impostaPerc' | 'inpsPerc'>, string, string]
                        >
                      ).map(([key, label, hint]) => (
                        <div key={key} className="field">
                          <label>{label}</label>
                          <div className="perc-row">
                            <input
                              type="number"
                              step="0.01"
                              value={settingsDraft[key]}
                              onChange={(e) =>
                                setSettingsDraft((d) => ({
                                  ...d,
                                  [key]: parseFloat(e.target.value) || 0,
                                }))
                              }
                              className="input-gray w28"
                            />
                            <span>% — {hint}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="preview-box">
                      <p className="section-label blue">{t.previewOn}</p>
                      {(() => {
                        const g = 1000;
                        const imp = g * (settingsDraft.imponibilePerc / 100);
                        const tax = imp * (settingsDraft.impostaPerc / 100);
                        const inps = imp * (settingsDraft.inpsPerc / 100);
                        const net = g - tax - inps;

                        return (
                          <div className="preview-rows">
                            <div className="pr">
                              <span>{t.gross}</span>
                              <span>€{fmt(g)}</span>
                            </div>
                            <div className="pr">
                              <span>
                                {t.taxable} ({settingsDraft.imponibilePerc}%)
                              </span>
                              <span>€{fmt(imp)}</span>
                            </div>
                            <div className="pr red">
                              <span>
                                {t.tax} ({settingsDraft.impostaPerc}%)
                              </span>
                              <span>- €{fmt(tax)}</span>
                            </div>
                            <div className="pr red">
                              <span>
                                {t.inps} ({settingsDraft.inpsPerc}%)
                              </span>
                              <span>- €{fmt(inps)}</span>
                            </div>
                            <div className="pr bold border-top">
                              <span>{t.net}</span>
                              <span className="green">€{fmt(net)}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {settingsMenu === 'categories' && (
                  <div className="panel-content">
                    <h3>🏷️ {lang === 'it' ? 'Categorie' : 'Categories'}</h3>
                    <p className="hint">
                      {lang === 'it'
                        ? 'Usate per Spese e Task. Personalizzabili con il piano Pro.'
                        : 'Used for Expenses and Tasks. Customisable with the Pro plan.'}
                    </p>

                    {!IS_PRO && <ProBadge lang={lang} onUpgrade={() => setSettingsMenu('subscription')} />}

                    <div className={IS_PRO ? '' : 'disabled'}>
                      {allCategories.map((cat, i) => (
                        <div key={cat} className="cat-row">
                          <span>{cat}</span>
                          {IS_PRO && !defaultCategories.includes(cat) && (
                            <button
                              onClick={() =>
                                saveCategories(allCategories.filter((_, idx) => idx !== i))
                              }
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {IS_PRO && (
                      <div className="add-cat-row">
                        <input
                          type="text"
                          placeholder={lang === 'it' ? 'Nuova categoria...' : 'New category...'}
                          value={newCategoryInput}
                          onChange={(e) => setNewCategoryInput(e.target.value)}
                          className="input-gray"
                        />
                        <button
                          onClick={() => {
                            const c = newCategoryInput.trim();
                            if (c && !allCategories.includes(c)) saveCategories([...allCategories, c]);
                            setNewCategoryInput('');
                          }}
                          className="btn-primary-sm"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {settingsMenu === 'export' && (
                  <div className="panel-content">
                    <h3>📤 {lang === 'it' ? 'Export dati' : 'Export data'}</h3>
                    {!IS_PRO && <ProBadge lang={lang} onUpgrade={() => setSettingsMenu('subscription')} />}
                    <div className={IS_PRO ? '' : 'disabled'}>
                      {['CSV — Fatture', 'CSV — Spese', 'CSV — Task', 'PDF — Report annuale'].map((l) => (
                        <div key={l} className="export-row">
                          <span>{l}</span>
                          <button className="btn-primary-sm">Export</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {settingsMenu === 'charts' && (
                  <div className="panel-content">
                    <h3>📊 {lang === 'it' ? 'Grafici' : 'Charts'}</h3>
                    {!IS_PRO && <ProBadge lang={lang} onUpgrade={() => setSettingsMenu('subscription')} />}
                    <div className={IS_PRO ? '' : 'disabled'}>
                      {(lang === 'it'
                        ? [
                            'Entrate vs Spese (mensile)',
                            'Distribuzione spese per categoria',
                            'Andamento risparmi',
                            'Task completati nel tempo',
                          ]
                        : [
                            'Income vs Expenses',
                            'Expenses by category',
                            'Savings trend',
                            'Tasks over time',
                          ]
                      ).map((l) => (
                        <div key={l} className="export-row">
                          <span>{l}</span>
                          <span className="pro-tag">Pro</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {settingsMenu === 'password' && (
                  <div className="panel-content">
                    <h3>🔒 {lang === 'it' ? 'Modifica Password' : 'Change Password'}</h3>
                    {[
                      lang === 'it' ? 'Password attuale' : 'Current password',
                      lang === 'it' ? 'Nuova password' : 'New password',
                      lang === 'it' ? 'Conferma nuova password' : 'Confirm new password',
                    ].map((l) => (
                      <div key={l} className="field">
                        <label>{l}</label>
                        <input type="password" placeholder="••••••••" className="input-gray" />
                      </div>
                    ))}
                    <button className="btn-primary">
                      {lang === 'it' ? 'Aggiorna password' : 'Update password'}
                    </button>
                  </div>
                )}

                {settingsMenu === 'privacy' && (
                  <div className="panel-content">
                    <h3>🛡️ Privacy</h3>
                    {[
                      [
                        lang === 'it' ? 'Dati analitici anonimi' : 'Anonymous analytics',
                        lang === 'it' ? "Aiutaci a migliorare l'app" : 'Help us improve',
                      ],
                      [
                        lang === 'it' ? 'Notifiche email' : 'Email notifications',
                        lang === 'it' ? 'Ricevi aggiornamenti' : 'Receive updates',
                      ],
                      [
                        lang === 'it' ? 'Sincronizzazione cloud' : 'Cloud sync',
                        lang === 'it' ? 'Salva nel cloud' : 'Save to cloud',
                      ],
                    ].map(([title, desc]) => (
                      <div key={title} className="toggle-row">
                        <div>
                          <p>{title}</p>
                          <p className="hint">{desc}</p>
                        </div>
                        <div className="toggle on">
                          <div />
                        </div>
                      </div>
                    ))}
                    <button className="btn-danger">
                      {lang === 'it' ? '🗑️ Elimina tutti i dati' : '🗑️ Delete all data'}
                    </button>
                  </div>
                )}

                {settingsMenu === 'subscription' && (
                  <div className="panel-content">
                    <h3>💎 {lang === 'it' ? 'Abbonamento' : 'Subscription'}</h3>
                    <div className="current-plan">
                      <p className="section-label">{lang === 'it' ? 'Piano attuale' : 'Current plan'}</p>
                      <p className="plan-name-lg">Free</p>
                      <p className="hint">
                        {lang === 'it' ? 'Funzionalità base incluse' : 'Basic features included'}
                      </p>
                    </div>

                    <div className="pro-plan-box">
                      <div className="pro-plan-header">
                        <p className="plan-name-lg">Pro</p>
                        <span className="recommended">
                          {lang === 'it' ? 'Consigliato' : 'Recommended'}
                        </span>
                      </div>

                      <div className="pricing-grid">
                        <div className="price-card blue">
                          <p className="price-period">{lang === 'it' ? 'Mensile' : 'Monthly'}</p>
                          <p className="price-amount">€4,99</p>
                          <p className="hint">{lang === 'it' ? 'al mese' : 'per month'}</p>
                          <button className="btn-primary-sm full">
                            {lang === 'it' ? 'Scegli' : 'Choose'}
                          </button>
                        </div>

                        <div className="price-card green">
                          <span className="save-badge">{lang === 'it' ? 'Risparmia 40%' : 'Save 40%'}</span>
                          <p className="price-period">{lang === 'it' ? 'Annuale' : 'Annual'}</p>
                          <p className="price-amount">€29,99</p>
                          <p className="hint">{lang === 'it' ? "all'anno" : 'per year'}</p>
                          <button className="btn-green-sm full">
                            {lang === 'it' ? 'Scegli' : 'Choose'}
                          </button>
                        </div>
                      </div>

                      <ul className="pro-features">
                        {(lang === 'it'
                          ? [
                              '✓ Accesso a tutti gli anni',
                              '✓ Categorie personalizzate',
                              '✓ Export CSV & PDF',
                              '✓ Grafici avanzati',
                              '✓ Supporto prioritario',
                            ]
                          : [
                              '✓ Access to all years',
                              '✓ Custom categories',
                              '✓ CSV & PDF export',
                              '✓ Advanced charts',
                              '✓ Priority support',
                            ]
                        ).map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button onClick={() => setShowSettings(false)} className="btn-secondary">
                {t.cancel}
              </button>
              {settingsMenu === 'fiscal' && (
                <button onClick={saveSettings} className="btn-primary">
                  {t.save}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="navbar">
        <div className="navbar-inner">
          <div className="topbar-row">
            <div className="topbar-left">
              <button onClick={() => setShowSettings(true)} style={navBtn}>
                <Settings size={15} />
              </button>
              <button onClick={() => openSettingsAt('profile')} style={{ ...navBtn, marginLeft: '8px' }}>
                <UserIcon />
              </button>
            </div>

            <span className="brand">THE PLANNER</span>

            <div className="topbar-right">
              <button onClick={toggleLang} className="flag-btn">
                {lang === 'it' ? <FlagIT /> : <FlagGB />}
              </button>
            </div>
          </div>

          <div className="nav-row">
            <div className="tabs-scroll">
              {tabs.map(([tab, label]) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`tab-btn${activeTab === tab ? ' active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="nav-actions-right">
              <div style={{ position: 'relative' }}>
                <button onClick={() => setYearPickerOpen(!yearPickerOpen)} className="year-btn">
                  📅 {selectedYear}{' '}
                  <ChevronDown
                    size={13}
                    style={{
                      transform: yearPickerOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.15s',
                    }}
                  />
                </button>

                {yearPickerOpen && (
                  <div className="year-dropdown">
                    {availableYears().map((y: number) => (
                      <button
                        key={y}
                        onClick={() => switchYear(y)}
                        className={`year-option${y === selectedYear ? ' active' : ''}`}
                      >
                        {y} {y === CURRENT_YEAR && <span>({t.today})</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="content">
        {activeTab === 'gantt' && (
          <div>
            <h1 className="page-title">💰 {t.budgetPlanner}</h1>
            <p className="page-sub">
              {t.year} <strong>{selectedYear}</strong>
            </p>

            <div className="month-picker-wrap">
              <label>{t.selectMonth}</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
                className="input-blue month-picker"
              >
                {months.map((m: string, i: number) => (
                  <option key={i} value={i}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="kpi-grid mb8">
              {[
                { label: t.totalIncome, val: totalIncome, cls: 'emerald', Icon: DollarSign },
                { label: t.totalExp, val: totalExpenses, cls: 'red', Icon: TrendingUp },
                { label: t.totalSavings, val: totalSavings, cls: 'blue', Icon: Wallet },
              ].map(({ label, val, cls, Icon }) => (
                <div key={label} className={`kpi-card ${cls}`}>
                  <div>
                    <p className="kpi-label">{label}</p>
                    <p className="kpi-val">€{fmt(val)}</p>
                  </div>
                  <Icon size={32} />
                </div>
              ))}

              <div className={`kpi-card ${monthlyBalance >= 0 ? 'purple' : 'orange'}`}>
                <div>
                  <p className="kpi-label">{t.balance}</p>
                  <p className="kpi-val">€{fmt(monthlyBalance)}</p>
                </div>
                <Calendar size={32} />
              </div>
            </div>

            <div className="two-col dashboard-top-grid">
              <div className="card">
                <h3>
                  💸 {t.expensesOf} - {months[selectedMonth]}
                </h3>
                <div className="list-scroll">
                  {mExp.length === 0 ? (
                    <p className="empty">{t.noExpenses}</p>
                  ) : (
                    mExp.map((e: Expense) => (
                      <div key={e.id} className="item-row red">
                        <div>
                          <span className="item-title">{e.category}</span>
                          {e.description && <p className="item-sub">{e.description}</p>}
                        </div>
                        <span className="item-amt red">€{fmt(e.amount)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="card">
                <h3>
                  ✓ {t.tasksOf} - {months[selectedMonth]}
                </h3>
                <div className="list-scroll">
                  {mTasks.length === 0 ? (
                    <p className="empty">{t.noTaskPlanned}</p>
                  ) : (
                    mTasks.map((tk: TaskItem) => (
                      <div key={tk.id} className={`item-row ${tk.completed ? 'green' : 'blue'}`}>
                        <div className="flex-1">
                          <p className={tk.completed ? 'strikethrough' : 'item-title'}>
                            {tk.description}
                          </p>
                          <p className="item-sub">
                            {months[tk.month]}
                            {tk.category ? ` | ${tk.category}` : ''}
                          </p>
                          {tk.cost > 0 && <p className="item-amt">€ {fmt(tk.cost)}</p>}
                        </div>
                        <span className={`tag ${tk.completed ? 'green' : 'blue'}`}>
                          {tk.completed ? t.done : t.scheduled}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="card mb8 overflow-x dashboard-gantt">
              <h2>
                📊 {t.ganttTitle} {selectedYear}
              </h2>

              <div className="gantt-wrap">
                <div className="gantt-header">
                  <div className="gantt-label-col" />
                  {months.map((m: string, i: number) => (
                    <div key={i} className="gantt-month-col">
                      {m.slice(0, 3)}
                    </div>
                  ))}
                </div>

                {t.rows.map((label: string, ri: number) => (
                  <div key={ri} className="gantt-row">
                    <div className="gantt-label-col">
                      <p>{label}</p>
                    </div>

                    {months.map((_: string, mi: number) => {
                      let value = 0;
                      let maxVal = 1;
                      const colors = ['emerald', 'red', 'blue', 'purple', 'green', 'blue'];

                      if (ri === 0) {
                        value =
                          data.invoices.filter((x: Invoice) => x.month === mi).reduce((s: number, x: Invoice) => s + x.netAmount, 0) +
                          data.salaries.filter((x: Salary) => x.month === mi).reduce((s: number, x: Salary) => s + x.netAmount, 0);

                        maxVal = Math.max(
                          ...months.map(
                            (_m: string, i: number) =>
                              data.invoices.filter((x: Invoice) => x.month === i).reduce((s: number, x: Invoice) => s + x.netAmount, 0) +
                              data.salaries.filter((x: Salary) => x.month === i).reduce((s: number, x: Salary) => s + x.netAmount, 0),
                          ),
                          1000,
                        );
                      } else if (ri === 1) {
                        value = data.expenses.filter((x: Expense) => x.month === mi).reduce((s: number, x: Expense) => s + x.amount, 0);
                        maxVal = Math.max(
                          ...months.map((_m: string, i: number) =>
                            data.expenses.filter((x: Expense) => x.month === i).reduce((s: number, x: Expense) => s + x.amount, 0),
                          ),
                          1000,
                        );
                      } else if (ri === 2) {
                        value = data.tasks
                          .filter((tk: TaskItem) => tk.month === mi && !tk.completed)
                          .reduce((s: number, tk: TaskItem) => s + (tk.cost || 0), 0);

                        maxVal = Math.max(
                          ...months.map((_m: string, i: number) =>
                            data.tasks
                              .filter((x: TaskItem) => x.month === i && !x.completed)
                              .reduce((s: number, x: TaskItem) => s + (x.cost || 0), 0),
                          ),
                          1000,
                        );
                      } else if (ri === 3) {
                        const inc =
                          data.invoices.filter((x: Invoice) => x.month === mi).reduce((s: number, x: Invoice) => s + x.netAmount, 0) +
                          data.salaries.filter((x: Salary) => x.month === mi).reduce((s: number, x: Salary) => s + x.netAmount, 0);

                        const exp =
                          data.expenses.filter((x: Expense) => x.month === mi).reduce((s: number, x: Expense) => s + x.amount, 0);

                        value = Math.abs(inc - exp);

                        maxVal = Math.max(
                          ...months.map((_m: string, i: number) => {
                            const i2 =
                              data.invoices.filter((x: Invoice) => x.month === i).reduce((s: number, x: Invoice) => s + x.netAmount, 0) +
                              data.salaries.filter((x: Salary) => x.month === i).reduce((s: number, x: Salary) => s + x.netAmount, 0);

                            const e2 =
                              data.expenses.filter((x: Expense) => x.month === i).reduce((s: number, x: Expense) => s + x.amount, 0);

                            return Math.abs(i2 - e2);
                          }),
                          1000,
                        );
                      } else if (ri === 4) {
                        const tt = data.tasks.filter((tk: TaskItem) => tk.month === mi);
                        value = tt.filter((tk: TaskItem) => tk.completed).length;
                        maxVal = Math.max(tt.length, 1);
                      } else {
                        const tt = data.tasks.filter((tk: TaskItem) => tk.month === mi);
                        value = tt.filter((tk: TaskItem) => !tk.completed).length;
                        maxVal = Math.max(tt.length, 1);
                      }

                      const pct = Math.min((value / maxVal) * 100, 100);

                      return (
                        <div key={mi} className="gantt-month-col">
                          <div className="gantt-bar-bg" title={Math.round(value).toLocaleString('it-IT')}>
                            <div className={`gantt-bar ${colors[ri]}`} style={{ width: `${pct}%` }}>
                              {pct > 30 && <span>{Math.round(value).toLocaleString('it-IT')}</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="kpi-grid-6">
              {[
                { label: t.annualIncome, val: annualIncome, cls: 'emerald', Icon: DollarSign },
                { label: t.annualExp, val: annualExpenses, cls: 'red', Icon: TrendingUp },
                { label: t.taskDone, val: annualTaskCompleted, cls: 'amber', Icon: CheckCircle2 },
                { label: t.taskPlanned, val: annualTaskPlanned, cls: 'blue', Icon: ListTodo },
              ].map(({ label, val, cls, Icon }) => (
                <div key={label} className={`kpi-card sm ${cls}`}>
                  <div>
                    <p className="kpi-label sm">{label}</p>
                    <p className="kpi-val sm">€{fmt(val)}</p>
                  </div>
                  <Icon size={24} />
                </div>
              ))}

              <div className={`kpi-card sm ${annualBalance >= 0 ? 'purple' : 'orange'}`}>
                <div>
                  <p className="kpi-label sm">{t.annualBalance}</p>
                  <p className="kpi-val sm">€{fmt(annualBalance)}</p>
                </div>
                <Calendar size={24} />
              </div>

              <div className="kpi-card sm green">
                <div>
                  <p className="kpi-label sm">{t.annualSavings}</p>
                  <p className="kpi-val sm">€{fmt(totalSavings)}</p>
                </div>
                <Wallet size={24} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'invoices' && (
          <div>
            <h1 className="page-title">{t.invoices}</h1>
            <p className="page-sub">
              {t.year} <strong>{selectedYear}</strong> · {t.regime}: <strong>{regimeLabel}</strong>
            </p>

            <div className="two-col-3">
              <div className="card">
                <h2>{t.addInvoice}</h2>
                <div className="form-stack">
                  <input
                    type="text"
                    placeholder={t.invoiceNum}
                    value={invoiceForm.number}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, number: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    type="number"
                    placeholder={t.grossAmount}
                    value={invoiceForm.grossAmount}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, grossAmount: e.target.value })}
                    className={inputCls}
                  />
                  <select
                    value={invoiceForm.month}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, month: parseInt(e.target.value, 10) })}
                    className={inputCls}
                  >
                    {months.map((m: string, i: number) => (
                      <option key={i} value={i}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <button onClick={addInvoice} className="btn-add blue">
                    <Plus size={18} /> {t.addBtn}
                  </button>
                </div>

                {previewGross > 0 && (
                  <div className="preview-box green mt4">
                    <p className="section-label green">{t.previewCalc}</p>
                    <div className="pr">
                      <span>
                        {t.taxable} ({settings.imponibilePerc}%)
                      </span>
                      <span>€{fmt(previewImp)}</span>
                    </div>
                    <div className="pr red">
                      <span>
                        {t.tax} ({settings.impostaPerc}%)
                      </span>
                      <span>- €{fmt(previewTax)}</span>
                    </div>
                    <div className="pr red">
                      <span>
                        {t.inps} ({settings.inpsPerc}%)
                      </span>
                      <span>- €{fmt(previewInps)}</span>
                    </div>
                    <div className="pr bold border-top green">
                      <span>{t.net}</span>
                      <span>€{fmt(previewNet)}</span>
                    </div>
                  </div>
                )}

                <div className="info-box mt4">
                  <p>
                    {t.regime}: {regimeLabel}
                  </p>
                  <button onClick={() => openSettingsAt('fiscal')} className="link-btn">
                    {t.editSettings}
                  </button>
                </div>
              </div>

              <div className="card col-span-2">
                <h2>{t.invoiceList}</h2>
                <div className="list-scroll tall">
                  {data.invoices.length === 0 ? (
                    <p className="empty">{t.noInvoices}</p>
                  ) : (
                    data.invoices.map((inv: Invoice) => (
                      <div key={inv.id} className="item-row blue">
                        <div>
                          <p className="item-title">
                            #{inv.number} — {months[inv.month]}
                          </p>
                          <p className="item-sub">
                            {t.gross}: €{fmt(inv.grossAmount)} → {t.net}:{' '}
                            <strong className="green">€{fmt(inv.netAmount)}</strong>
                          </p>
                        </div>
                        <button onClick={() => deleteInvoice(inv.id)} className="del-btn">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'salaries' && (
          <div>
            <h1 className="page-title">{t.salaries}</h1>
            <p className="page-sub">
              {t.year} <strong>{selectedYear}</strong>
            </p>

            <div className="two-col-3">
              <div className="card">
                <h2>{t.addSalary}</h2>
                <div className="form-stack">
                  <input
                    type="text"
                    placeholder={t.salaryDesc}
                    value={salaryForm.number}
                    onChange={(e) => setSalaryForm({ ...salaryForm, number: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    type="number"
                    placeholder={t.salaryNet}
                    value={salaryForm.netAmount}
                    onChange={(e) => setSalaryForm({ ...salaryForm, netAmount: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    type="date"
                    value={salaryForm.date}
                    onChange={(e) => setSalaryForm({ ...salaryForm, date: e.target.value })}
                    className={inputCls}
                  />
                  <select
                    value={salaryForm.month}
                    onChange={(e) => setSalaryForm({ ...salaryForm, month: parseInt(e.target.value, 10) })}
                    className={inputCls}
                  >
                    {months.map((m: string, i: number) => (
                      <option key={i} value={i}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={salaryForm.isBenefit}
                      onChange={(e) => setSalaryForm({ ...salaryForm, isBenefit: e.target.checked })}
                    />{' '}
                    {t.benefit}
                  </label>
                  <button onClick={addSalary} className="btn-add blue">
                    <Plus size={18} /> {t.addBtn}
                  </button>
                </div>
              </div>

              <div className="card col-span-2">
                <h2>{t.salaryList}</h2>
                <div className="list-scroll tall">
                  {data.salaries.length === 0 ? (
                    <p className="empty">{t.noSalaries}</p>
                  ) : (
                    data.salaries.map((sal: Salary) => (
                      <div key={sal.id} className="item-row emerald">
                        <div>
                          <p className="item-title">
                            {sal.number} — {months[sal.month]}
                          </p>
                          <p className="item-sub">
                            {t.net}: <strong className="green">€{fmt(sal.netAmount)}</strong>{' '}
                            {sal.isBenefit && <span className="tag purple ml2">Benefit</span>}{' '}
                            {sal.date && `• ${sal.date}`}
                          </p>
                        </div>
                        <button onClick={() => deleteSalary(sal.id)} className="del-btn">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div>
            <h1 className="page-title">{t.tasks}</h1>
            <p className="page-sub">
              {t.year} <strong>{selectedYear}</strong>
            </p>

            <div className="two-col-3">
              <div className="card">
                <h2>{t.addTask}</h2>
                <div className="form-stack">
                  <input
                    type="text"
                    placeholder={t.taskDesc}
                    value={taskForm.description}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                    className={inputCls}
                  />
                  <select
                    value={taskForm.category}
                    onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
                    className={inputCls}
                  >
                    <option value="">
                      {lang === 'it' ? 'Categoria (opzionale)' : 'Category (optional)'}
                    </option>
                    {allCategories.map((c: string) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder={t.taskCost}
                    value={taskForm.cost}
                    onChange={(e) => setTaskForm({ ...taskForm, cost: e.target.value })}
                    className={inputCls}
                  />
                  <select
                    value={taskForm.month}
                    onChange={(e) => setTaskForm({ ...taskForm, month: parseInt(e.target.value, 10) })}
                    className={inputCls}
                  >
                    {months.map((m: string, i: number) => (
                      <option key={i} value={i}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <button onClick={addTask} className="btn-add blue">
                    <Plus size={18} /> {t.addBtn}
                  </button>
                </div>

                <div className="kpi-grid-2 mt4">
                  <div className="kpi-mini green">
                    <p>{t.completed}</p>
                    <p className="big">{completedTasks.length}</p>
                    <p>€{fmt(annualTaskCompleted)}</p>
                  </div>
                  <div className="kpi-mini blue">
                    <p>{t.planned}</p>
                    <p className="big">{plannedTasks.length}</p>
                    <p>€{fmt(annualTaskPlanned)}</p>
                  </div>
                </div>
              </div>

              <div className="col-span-2 stack">
                <div className="card">
                  <h2 className="blue">📋 {t.taskList}</h2>
                  <div className="list-scroll">
                    {plannedTasks.length === 0 ? (
                      <p className="empty">{t.noTaskPlanned}</p>
                    ) : (
                      plannedTasks.map((tk: TaskItem) => (
                        <div key={tk.id} className="item-row blue">
                          <div className="row-inner flex-1">
                            <button onClick={() => toggleTask(tk.id)}>
                              <CheckCircle2 size={20} className="icon-check" />
                            </button>

                            <div>
                              <p className="item-title">{tk.description}</p>
                              <p className="item-sub">
                                {months[tk.month]}
                                {tk.category ? ` | ${tk.category}` : ''}
                              </p>
                              {tk.cost > 0 && <p className="item-amt">€ {fmt(tk.cost)}</p>}
                            </div>
                          </div>

                          <button onClick={() => deleteTask(tk.id)} className="del-btn">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="card border-green">
                  <h2 className="green">✅ {t.taskDoneList}</h2>
                  <div className="list-scroll">
                    {completedTasks.length === 0 ? (
                      <p className="empty">{t.noTaskDone}</p>
                    ) : (
                      completedTasks.map((tk: TaskItem) => (
                        <div key={tk.id} className="item-row green">
                          <div className="row-inner flex-1">
                            <button onClick={() => toggleTask(tk.id)}>
                              <CheckCircle2 size={20} className="icon-check-done" />
                            </button>

                            <div>
                              <p className="item-title strikethrough">{tk.description}</p>
                              <p className="item-sub">
                                {months[tk.month]}
                                {tk.category ? ` | ${tk.category}` : ''}
                              </p>
                              {tk.cost > 0 && <p className="item-amt">€ {fmt(tk.cost)}</p>}
                            </div>
                          </div>

                          <button onClick={() => deleteTask(tk.id)} className="del-btn">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'expenses' && (
          <div>
            <h1 className="page-title">{t.expenses}</h1>
            <p className="page-sub">
              {t.year} <strong>{selectedYear}</strong>
            </p>

            <div className="two-col-3">
              <div className="card border-red">
                <h2>{t.addExpense}</h2>
                <div className="form-stack">
                  <select
                    value={expenseForm.category}
                    onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                    className={redInputCls}
                  >
                    <option value="">{t.expCat}</option>
                    {allCategories.map((c: string) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder={t.expDesc}
                    value={expenseForm.description}
                    onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                    className={redInputCls}
                  />
                  <input
                    type="number"
                    placeholder={t.expAmount}
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    className={redInputCls}
                  />
                  <select
                    value={expenseForm.month}
                    onChange={(e) => setExpenseForm({ ...expenseForm, month: parseInt(e.target.value, 10) })}
                    className={redInputCls}
                  >
                    {months.map((m: string, i: number) => (
                      <option key={i} value={i}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <button onClick={addExpense} className="btn-add red">
                    <Plus size={18} /> {t.addExpense}
                  </button>
                </div>

                <div className="info-box red mt4">
                  <button onClick={() => openSettingsAt('categories')} className="link-btn red">
                    🏷️ {lang === 'it' ? 'Gestisci categorie →' : 'Manage categories →'}
                  </button>
                </div>

                <div className="kpi-mini-full red mt4">
                  <p>{t.totalExpYear}</p>
                  <p className="big">€{fmt(annualExpenses)}</p>
                </div>
              </div>

              <div className="card col-span-2 border-red">
                <h2>{t.expList}</h2>
                <div className="list-scroll xl">
                  {data.expenses.length === 0 ? (
                    <p className="empty">{t.noExpenses}</p>
                  ) : (
                    data.expenses.map((exp: Expense) => (
                      <div key={exp.id} className="item-row red">
                        <div className="row-inner flex-1">
                          <div>
                            <p className="item-title">{exp.description || exp.category}</p>
                            <p className="item-sub">
                              {months[exp.month]} | {exp.category}
                            </p>
                            <p className="item-amt red">€ {fmt(exp.amount)}</p>
                          </div>
                        </div>

                        <button onClick={() => deleteExpense(exp.id)} className="del-btn">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'savings' && (
          <div>
            <h1 className="page-title">{t.savings}</h1>
            <p className="page-sub">
              {t.year} <strong>{selectedYear}</strong>
            </p>

            <div className="two-col-3">
              <div className="card">
                <h2>{t.addAccount}</h2>
                <div className="form-stack">
                  <input
                    type="text"
                    placeholder={t.accountName}
                    value={newAccountName}
                    onChange={(e) => setNewAccountName(e.target.value)}
                    className={inputCls}
                  />
                  <button onClick={addAccount} className="btn-add blue">
                    <Plus size={18} /> {t.addAccount}
                  </button>
                </div>

                <div className="kpi-mini-full blue mt4">
                  <p>{t.totalSavingsLabel}</p>
                  <p className="big">€{fmt(totalSavings)}</p>
                </div>
              </div>

              <div className="card col-span-2">
                <h2>{t.accountList}</h2>
                <div className="stack">
                  {Object.entries(data.accounts ?? {}).map(([name, val]: [string, number]) => (
                    <div key={name} className="account-card">
                      <div className="account-header">
                        <p>{name}</p>
                        <button onClick={() => deleteAccount(name)} className="del-btn">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <input
                        type="number"
                        value={accountUpdates[name] ?? val}
                        onChange={(e) => updateAccount(name, e.target.value)}
                        className={inputCls}
                        placeholder={t.accountBalance}
                      />
                    </div>
                  ))}
                  {Object.keys(data.accounts ?? {}).length === 0 && <p className="empty">{t.noAccounts}</p>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <footer className="footer">© POTI STUDIO</footer>
    </div>
  );
}