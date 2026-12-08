import { BentoCardConfig, ModuleConfig, PlannerState } from '../types/planner'
import { addDays, getDayOfWeekIndex, getMonthKey, getTodayIso, getWeekDays } from '../utils/date'

export const DEFAULT_TODAY_LAYOUT: BentoCardConfig[] = [
  { id: 'hero', label: 'Odak Özeti', x: 0, y: 0, w: 12, h: 6, minW: 4, minH: 4, visible: true },
  { id: 'work', label: 'İş', x: 0, y: 6, w: 4, h: 8, minW: 3, minH: 5, visible: true },
  { id: 'private', label: 'Özel', x: 4, y: 6, w: 4, h: 8, minW: 3, minH: 5, visible: true },
  { id: 'selfcare', label: 'Bakım', x: 8, y: 6, w: 4, h: 8, minW: 3, minH: 5, visible: true },
  { id: 'schedule', label: 'Günlük Program', x: 0, y: 14, w: 4, h: 9, minW: 3, minH: 5, visible: true },
  { id: 'trackers', label: 'Takipçiler', x: 4, y: 14, w: 4, h: 9, minW: 3, minH: 6, visible: true },
  { id: 'upcoming', label: 'Yaklaşanlar', x: 8, y: 14, w: 4, h: 9, minW: 3, minH: 5, visible: true },
  { id: 'finance', label: 'Finans Özeti', x: 0, y: 23, w: 4, h: 7, minW: 3, minH: 4, visible: false },
]

export const DEFAULT_MODULES: ModuleConfig[] = [
  { id: 'today', label: 'Bugün', enabled: true },
  { id: 'work', label: 'İş', enabled: true },
  { id: 'calendar', label: 'Takvim', enabled: true },
  { id: 'groceries', label: 'Alışveriş', enabled: true },
  { id: 'selfcare', label: 'Bakım', enabled: true },
  { id: 'fitness', label: 'Spor', enabled: true },
  { id: 'habits', label: 'Alışkanlıklar', enabled: true },
  { id: 'notes', label: 'Notlar', enabled: true },
  { id: 'finance', label: 'Finans', enabled: true },
]

export function createSeedData(): PlannerState {
  const todayIso = getTodayIso()
  const week = getWeekDays(todayIso)
  const monthKey = getMonthKey(todayIso)
  const mon = week[0].iso
  const tue = week[1].iso
  const wed = week[2].iso
  const thu = week[3].iso
  const fri = week[4].iso
  const sat = week[5].iso
  const sun = week[6].iso

  return {
    selectedDayIndex: getDayOfWeekIndex(todayIso),
    themeMode: 'system',
    modules: DEFAULT_MODULES,
    todayLayout: DEFAULT_TODAY_LAYOUT,
    todayCompactor: 'free',
    waterGlasses: 6,
    waterGoal: 8,
    mood: 'high',
    monthlyBudget: 28000,
    monthlyIncome: 65000,

    tasks: [
      {
        id: 't1',
        title: 'Yeni ürün açılış sayfası taslağını bitir',
        category: 'work',
        priority: 'high',
        done: true,
        dueDate: mon,
      },
      {
        id: 't2',
        title: 'API sürüm notlarını ve release akışını test et',
        category: 'work',
        priority: 'medium',
        done: true,
        dueDate: mon,
      },
      {
        id: 't3',
        title: 'Tasarım sistemi token temizliği',
        category: 'work',
        priority: 'low',
        done: false,
        dueDate: mon,
      },
      {
        id: 't4',
        title: 'Haftalık sprint hedeflerini gözden geçir',
        category: 'work',
        priority: 'medium',
        done: false,
        dueDate: tue,
        carryover: true,
      },
      {
        id: 't5',
        title: 'Güneş gözlüğü çerçevesini tamire bırak',
        category: 'private',
        priority: 'medium',
        done: true,
        dueDate: mon,
      },
      {
        id: 't6',
        title: 'Akşam yemeği için taze sebze al',
        category: 'private',
        priority: 'low',
        done: true,
        dueDate: mon,
      },
      {
        id: 't7',
        title: 'Kitaptan 25 sayfa oku',
        category: 'private',
        priority: 'low',
        done: true,
        dueDate: mon,
      },
      {
        id: 't8',
        title: 'Hediye listesini netleştir',
        category: 'private',
        priority: 'medium',
        done: false,
        dueDate: thu,
        carryover: true,
      },
      {
        id: 't9',
        title: 'Müşteri geri bildirimlerini özetle',
        category: 'work',
        priority: 'high',
        done: true,
        dueDate: tue,
      },
      {
        id: 't10',
        title: 'Mobil responsive testleri tamamla',
        category: 'work',
        priority: 'medium',
        done: false,
        dueDate: tue,
      },
      {
        id: 't11',
        title: 'Eczane reçetesini teslim al',
        category: 'private',
        priority: 'medium',
        done: true,
        dueDate: tue,
      },
      {
        id: 't12',
        title: 'Hafta ortası mimari doküman güncellemesi',
        category: 'work',
        priority: 'medium',
        done: false,
        dueDate: wed,
      },
      {
        id: 't13',
        title: 'Diş hekimi randevusuna hazırlan',
        category: 'private',
        priority: 'high',
        done: true,
        dueDate: wed,
      },
      {
        id: 't14',
        title: 'Performans metrikleri raporu',
        category: 'work',
        priority: 'high',
        done: true,
        dueDate: thu,
      },
      {
        id: 't15',
        title: 'Kuru temizlemeden kıyafetleri al',
        category: 'private',
        priority: 'low',
        done: true,
        dueDate: thu,
      },
      {
        id: 't16',
        title: 'Demo sunumu slaytlarını prova et',
        category: 'work',
        priority: 'high',
        done: false,
        dueDate: fri,
      },
      {
        id: 't17',
        title: 'Hafta sonu yürüyüş rotasını seç',
        category: 'private',
        priority: 'low',
        done: false,
        dueDate: sat,
      },
      {
        id: 't18',
        title: 'Haftalık planı gözden geçir',
        category: 'private',
        priority: 'medium',
        done: false,
        dueDate: sun,
      },
    ],

    dayLogs: {
      [mon]: {
        waterGlasses: 6,
        mood: 'high',
        doneScheduleIds: ['s1', 's2', 's3', 's4', 's6'],
        doneRoutineIds: ['r1', 'r2', 'r3', 'r8', 'r9'],
        doneTrackerIds: ['tr1', 'tr2', 'tr3'],
      },
      [tue]: {
        waterGlasses: 5,
        mood: 'mid',
        doneScheduleIds: ['s1', 's2', 's4'],
        doneRoutineIds: ['r1', 'r2', 'r4', 'r8'],
        doneTrackerIds: ['tr1', 'tr2'],
      },
      [wed]: {
        waterGlasses: 4,
        mood: 'mid',
        doneScheduleIds: ['s1', 's3'],
        doneRoutineIds: ['r1', 'r3'],
        doneTrackerIds: ['tr1'],
      },
      [thu]: {
        waterGlasses: 8,
        mood: 'high',
        doneScheduleIds: ['s1', 's2', 's3', 's4', 's5', 's6', 's7'],
        doneRoutineIds: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8'],
        doneTrackerIds: ['tr1', 'tr2', 'tr3', 'tr4'],
      },
      [fri]: {
        waterGlasses: 2,
        mood: 'low',
        doneScheduleIds: ['s1'],
        doneRoutineIds: ['r1'],
        doneTrackerIds: [],
      },
      [sat]: {
        waterGlasses: 0,
        mood: 'mid',
        doneScheduleIds: [],
        doneRoutineIds: [],
        doneTrackerIds: [],
      },
      [sun]: {
        waterGlasses: 0,
        mood: 'mid',
        doneScheduleIds: [],
        doneRoutineIds: [],
        doneTrackerIds: [],
      },
    },

    schedule: [
      { id: 's1', time: '08:00', title: 'Güne başlangıç, su ve kahve ritüeli', duration: '30 dk', done: true },
      { id: 's2', time: '09:00', title: 'Derin çalışma bloğu: Ürün arayüzü', duration: '90 dk', done: true },
      { id: 's3', time: '11:00', title: 'Kısa yürüyüş ve esneme', duration: '25 dk', done: true },
      { id: 's4', time: '13:00', title: 'Öğle yemeği ve ekransız mola', duration: '45 dk', done: true },
      { id: 's5', time: '14:30', title: 'Kod incelemesi ve test otomasyonu', duration: '90 dk', done: false },
      { id: 's6', time: '18:00', title: 'Kuvvet antrenmanı (Üst vücut)', duration: '50 dk', done: true },
      { id: 's7', time: '21:30', title: 'Akşam bakımı ve gün kapanışı', duration: '20 dk', done: false },
    ],

    trackerChecks: [
      { id: 'tr1', label: 'D3 + K2 Vitamini', done: true },
      { id: 'tr2', label: 'Magnezyum Glisinat', done: true },
      { id: 'tr3', label: 'Omega-3', done: true },
      { id: 'tr4', label: '20 dk meditasyon / nefes', done: false },
    ],

    events: [
      { id: 'e1', date: mon, title: 'Ürün tasarım senkronu', category: 'work', highlight: true },
      { id: 'e2', date: wed, title: 'Diş hekimi kontrolü', category: 'selfcare' },
      { id: 'e3', date: fri, title: 'Yeni sürüm demo sunumu', category: 'work', highlight: true },
      { id: 'e4', date: sun, title: 'Pazar kahvaltısı & aile ziyareti', category: 'private', highlight: true },
      { id: 'e5', date: addDays(todayIso, 5), title: 'Koşu kulübü 5K', category: 'fitness' },
      { id: 'e6', date: `${monthKey}-24`, title: 'Aylık finans kapanışı', category: 'work' },
    ],

    groceries: [
      { id: 'g1', listId: 'weekly', name: 'Avokado (3 adet)', category: 'Market', done: false },
      { id: 'g2', listId: 'weekly', name: 'Süzme yoğurt & yulaf', category: 'Market', done: true },
      { id: 'g3', listId: 'weekly', name: 'Somon fileto', category: 'Market', done: false },
      { id: 'g4', listId: 'weekly', name: 'Taze ıspanak & roka', category: 'Market', done: true },
      { id: 'g5', listId: 'essentials', name: 'Filtre kahve çekirdeği', category: 'Market', done: false },
      { id: 'g6', listId: 'essentials', name: 'Bulaşık makinesi tableti', category: 'Ev', done: false },
      { id: 'g7', listId: 'essentials', name: 'Zeytinyağı (Soğuk sıkım)', category: 'Market', done: true },
    ],

    mealPlan: [],

    routineSteps: [
      { id: 'r1', period: 'morning', name: 'Nazik Yüz Temizleme Jeli', tag: 'Temizle', done: true, productNote: 'CeraVe Foaming' },
      { id: 'r2', period: 'morning', name: 'C Vitamini Aydınlatıcı Serum', tag: 'Serum', done: true, productNote: 'L-Ascorbic %15' },
      { id: 'r3', period: 'morning', name: 'Hyaluronik Asit Nemlendirici', tag: 'Nemlendir', done: true, productNote: 'Bariyer Kremi' },
      { id: 'r4', period: 'morning', name: 'SPF 50+ Güneş Koruyucu', tag: 'SPF', done: false, productNote: 'Mat bitişli' },
      { id: 'r5', period: 'night', name: 'Çift Aşamalı Temizlik', tag: 'Temizle', done: false, productNote: 'Temizleme yağı + jel' },
      { id: 'r6', period: 'night', name: 'Niacinamide %10 Serum', tag: 'Serum', done: false, productNote: 'Gözenek bakımı' },
      { id: 'r7', period: 'night', name: 'Onarıcı Gece Kremi', tag: 'Nemlendir', done: false, productNote: 'Seramid kompleks' },
      { id: 'r8', period: 'other', name: 'Kuru Fırçalama & Duş', tag: 'Takviye', done: true, productNote: 'Haftada 3 gün' },
      { id: 'r9', period: 'other', name: 'Göz Altı Peptit Bakımı', tag: 'Serum', done: true, productNote: 'Soğuk aplikatör' },
    ],

    workouts: [
      { id: 'w1', date: `${monthKey}-01`, activity: 'Üst Vücut Kuvvet', type: 'Kuvvet', durationMin: 50, done: true },
      { id: 'w2', date: `${monthKey}-03`, activity: 'Tempo Koşu 5K', type: 'Kardiyo', durationMin: 35, done: true },
      { id: 'w3', date: `${monthKey}-05`, activity: 'Bacak & Core', type: 'Kuvvet', durationMin: 55, done: true },
      { id: 'w4', date: todayIso, activity: 'Sabah Mobilite & Yoga', type: 'Mobilite', durationMin: 30, done: true },
      { id: 'w5', date: addDays(todayIso, 2), activity: 'Full Body Kettlebell', type: 'Kuvvet', durationMin: 45, done: false },
    ],
    weeklyWorkoutGoal: 5,

    habits: [
      { id: 'h1', name: 'Güne 500 ml su ile başla', days: [true, true, true, true, true, true, false] },
      { id: 'h2', name: '30 dk derin okuma', days: [true, true, false, true, true, true, false] },
      { id: 'h3', name: '22:30 sonrası ekransız', days: [true, false, true, true, true, false, false] },
      { id: 'h4', name: 'Günlük 8.000+ adım', days: [true, true, true, false, true, true, false] },
      { id: 'h5', name: 'Şekersiz beslenme', days: [true, true, true, true, false, true, false] },
    ],

    notes: [
      {
        id: 'n1',
        title: 'Ürün & Yaşam Vizyonu',
        fontFamily: 'sans',
        content: `<h2>Odak Noktalarım</h2><ul><li><p>Tek bir sade sistem kur, dağınık uygulamaları azalt</p></li><li><p>Her sabah ilk 90 dakika yalnızca üretime ayır</p></li><li><p>Haftalık spor ve uyku düzenini koru</p></li></ul><p><strong>Sonraki Adımlar</strong></p><ul data-type="taskList"><li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked="checked"><span></span></label><div><p>Zen Planner masaüstü sürümünü test et</p></div></li><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Finans PDF raporunu al</p></div></li></ul>`,
        updatedAt: 'Bugün',
      },
      {
        id: 'n2',
        title: 'İçerik Fikirleri',
        fontFamily: 'serif',
        content: `<h3>Kısa Video / Demo Serisi</h3><ol><li><p>Karmaşık araçlar yerine tek ekran sakin planlayıcı</p></li><li><p>Günde 3 öncelikle zihni boşaltma yöntemi</p></li></ol><blockquote><p>Sadelik, gereksizi çıkarmaktır.</p></blockquote>`,
        updatedAt: 'Dün',
      },
    ],

    incomes: [
      { id: 'inc1', date: `${monthKey}-01`, title: 'Aylık Maaş', category: 'Maaş', amount: 52000 },
      { id: 'inc2', date: todayIso, title: 'Danışmanlık / Freelance', category: 'Freelance', amount: 13000 },
    ],

    expenses: [
      { id: 'ex1', date: todayIso, title: 'Haftalık taze market', category: 'Market', amount: 1450 },
      { id: 'ex2', date: addDays(todayIso, -1), title: 'Kahve & çalışma molası', category: 'Yeme-İçme', amount: 280 },
      { id: 'ex3', date: addDays(todayIso, -2), title: 'Şehir içi ulaşım kartı', category: 'Ulaşım', amount: 650 },
      { id: 'ex4', date: addDays(todayIso, -3), title: 'Cilt bakım serumu', category: 'Kişisel', amount: 890 },
      { id: 'ex5', date: `${monthKey}-02`, title: 'Fiber internet faturası', category: 'Faturalar', amount: 520 },
    ],

    bills: [
      { id: 'b1', name: 'Kira & Aidat', amount: 14500, dueDay: 1, paid: true },
      { id: 'b2', name: 'Elektrik & Su', amount: 1150, dueDay: 12, paid: false },
      { id: 'b3', name: 'Fiber İnternet', amount: 520, dueDay: 5, paid: true },
      { id: 'b4', name: 'Spor Salonu Üyeliği', amount: 1850, dueDay: 15, paid: false },
      { id: 'b5', name: 'Bulut & Yazılım Abonelikleri', amount: 980, dueDay: 20, paid: false },
    ],
  }
}

export function createEmptyState(): PlannerState {
  const todayIso = getTodayIso()
  return {
    selectedDayIndex: getDayOfWeekIndex(todayIso),
    themeMode: 'system',
    modules: DEFAULT_MODULES,
    todayLayout: DEFAULT_TODAY_LAYOUT,
    todayCompactor: 'free',
    waterGlasses: 0,
    waterGoal: 8,
    mood: 'mid',
    monthlyBudget: 0,
    monthlyIncome: 0,
    tasks: [],
    schedule: [],
    trackerChecks: [],
    dayLogs: {},
    events: [],
    groceries: [],
    mealPlan: [],
    routineSteps: [],
    workouts: [],
    weeklyWorkoutGoal: 4,
    habits: [],
    notes: [],
    incomes: [],
    expenses: [],
    bills: [],
  }
}

export const seedData: PlannerState = createSeedData()
