import { PlannerState } from '../types/planner'

export const WEEK_DAYS = [
  { short: 'Pzt', full: 'Pazartesi', dateLabel: '7 Ara', iso: '2026-12-07' },
  { short: 'Sal', full: 'Salı', dateLabel: '8 Ara', iso: '2026-12-08' },
  { short: 'Çar', full: 'Çarşamba', dateLabel: '9 Ara', iso: '2026-12-09' },
  { short: 'Per', full: 'Perşembe', dateLabel: '10 Ara', iso: '2026-12-10' },
  { short: 'Cum', full: 'Cuma', dateLabel: '11 Ara', iso: '2026-12-11' },
  { short: 'Cmt', full: 'Cumartesi', dateLabel: '12 Ara', iso: '2026-12-12' },
  { short: 'Paz', full: 'Pazar', dateLabel: '13 Ara', iso: '2026-12-13' },
]

export const seedData: PlannerState = {
  selectedDayIndex: 0,
  themeMode: 'system',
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
      dueDate: '2026-12-07',
    },
    {
      id: 't2',
      title: 'API sürüm notlarını ve release akışını test et',
      category: 'work',
      priority: 'medium',
      done: true,
      dueDate: '2026-12-07',
    },
    {
      id: 't3',
      title: 'Tasarım sistemi token temizliği',
      category: 'work',
      priority: 'low',
      done: false,
      dueDate: '2026-12-07',
    },
    {
      id: 't4',
      title: 'Haftalık sprint hedeflerini gözden geçir',
      category: 'work',
      priority: 'medium',
      done: false,
      dueDate: '2026-12-08',
      carryover: true,
    },
    {
      id: 't5',
      title: 'Güneş gözlüğü çerçevesini tamire bırak',
      category: 'private',
      priority: 'medium',
      done: true,
      dueDate: '2026-12-07',
    },
    {
      id: 't6',
      title: 'Akşam yemeği için taze sebze al',
      category: 'private',
      priority: 'low',
      done: true,
      dueDate: '2026-12-07',
    },
    {
      id: 't7',
      title: 'Kitaptan 25 sayfa oku',
      category: 'private',
      priority: 'low',
      done: true,
      dueDate: '2026-12-07',
    },
    {
      id: 't8',
      title: 'Yılbaşı hediye listesini netleştir',
      category: 'private',
      priority: 'medium',
      done: false,
      dueDate: '2026-12-10',
      carryover: true,
    },
  ],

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
    { id: 'e1', date: '2026-12-07', title: 'Ürün tasarım senkronu', category: 'work', highlight: true },
    { id: 'e2', date: '2026-12-09', title: 'Diş hekimi kontrolü', category: 'selfcare' },
    { id: 'e3', date: '2026-12-11', title: 'Yeni sürüm demo sunumu', category: 'work', highlight: true },
    { id: 'e4', date: '2026-12-13', title: 'Pazar kahvaltısı & aile ziyareti', category: 'private', highlight: true },
    { id: 'e5', date: '2026-12-18', title: 'Koşu kulübü 5K', category: 'fitness' },
    { id: 'e6', date: '2026-12-24', title: 'Aylık finans kapanışı', category: 'work' },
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

  mealPlan: [
    { day: 'Pzt', breakfast: 'Yulaflı meyve kasesi', lunch: 'Izgara tavuk salata', dinner: 'Fırın somon & kuşkonmaz' },
    { day: 'Sal', breakfast: 'Avokadolu yumurta', lunch: 'Mercimek çorbası & kinoa', dinner: 'Zeytinyağlı enginar' },
    { day: 'Çar', breakfast: 'Lor peynirli omlet', lunch: 'Hindi füme wrap', dinner: 'Köfte & fırın sebze' },
    { day: 'Per', breakfast: 'Chia puding', lunch: 'Ton balıklı kase', dinner: 'Sebzeli noodle' },
    { day: 'Cum', breakfast: 'Menemen & tam buğday', lunch: 'Falafel kase', dinner: 'Dışarıda akşam yemeği' },
    { day: 'Cmt', breakfast: 'Serpme kahvaltı', lunch: 'Hafif smoothie', dinner: 'Ev yapımı pizza' },
    { day: 'Paz', breakfast: 'Pankek & filtre kahve', lunch: 'Izgara sebze salatası', dinner: 'Haftalık hazırlık yemeği' },
  ],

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
    { id: 'w1', date: '2026-12-01', activity: 'Üst Vücut Kuvvet', type: 'Kuvvet', durationMin: 50, done: true },
    { id: 'w2', date: '2026-12-03', activity: 'Tempo Koşu 5K', type: 'Kardiyo', durationMin: 35, done: true },
    { id: 'w3', date: '2026-12-05', activity: 'Bacak & Core', type: 'Kuvvet', durationMin: 55, done: true },
    { id: 'w4', date: '2026-12-07', activity: 'Sabah Mobilite & Yoga', type: 'Mobilite', durationMin: 30, done: true },
    { id: 'w5', date: '2026-12-09', activity: 'Full Body Kettlebell', type: 'Kuvvet', durationMin: 45, done: false },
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
      title: '2027 Ürün & Yaşam Vizyonu',
      content: `Odak noktalarım:\n- Tek bir sade sistem kur, dağınık uygulamaları azalt\n- Her sabah ilk 90 dakika yalnızca üretime ayır\n- Haftalık spor ve uyku düzenini koru\n\nSonraki adım:\n[x] Zen Planner arayüzünü test et\n[ ] Electron masaüstü sürümünü çıkar`,
      updatedAt: 'Bugün 11:40',
    },
    {
      id: 'n2',
      title: 'İçerik Fikirleri',
      content: `Kısa video / demo serisi:\n1. Karmaşık Notion sayfaları yerine tek ekran sakin planlayıcı\n2. Günde 3 öncelikle zihni boşaltma yöntemi\n3. Haftalık yemek & market planını 5 dakikada kurma`,
      updatedAt: 'Dün 19:15',
    },
  ],

  expenses: [
    { id: 'ex1', date: '2026-12-07', title: 'Haftalık taze market', category: 'Market', amount: 1450 },
    { id: 'ex2', date: '2026-12-06', title: 'Kahve & çalışma molası', category: 'Yeme-İçme', amount: 280 },
    { id: 'ex3', date: '2026-12-05', title: 'Şehir içi ulaşım kartı', category: 'Ulaşım', amount: 650 },
    { id: 'ex4', date: '2026-12-04', title: 'Cilt bakım serumu', category: 'Kişisel', amount: 890 },
    { id: 'ex5', date: '2026-12-02', title: 'Fiber internet faturası', category: 'Faturalar', amount: 520 },
  ],

  bills: [
    { id: 'b1', name: 'Kira & Aidat', amount: 14500, dueDay: 1, paid: true },
    { id: 'b2', name: 'Elektrik & Su', amount: 1150, dueDay: 12, paid: false },
    { id: 'b3', name: 'Fiber İnternet', amount: 520, dueDay: 5, paid: true },
    { id: 'b4', name: 'Spor Salonu Üyeliği', amount: 1850, dueDay: 15, paid: false },
    { id: 'b5', name: 'Bulut & Yazılım Abonelikleri', amount: 980, dueDay: 20, paid: false },
  ],
}
