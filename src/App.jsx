import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Calendar,
  Sparkles,
  Search,
  NotebookPen,
  Flame,
  Sun,
  Moon,
  HelpCircle,
  Table2,
  UserCheck,
  X,
  Save,
  ChevronLeft,
  ChevronRight,
  Heart,
  Filter,
  Mail,
  Scale,
  Landmark,
  Music,
  Feather,
  Megaphone,
  Cloud,
  CloudOff,
  Download,
  Upload,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  Compass,
  LogOut
} from 'lucide-react';

// ============================================================================
// CONFIGURAÇÃO DO GOOGLE DRIVE (appDataFolder)
// Substitua GOOGLE_CLIENT_ID pelo seu Client ID do Google Cloud Console
// quando quiser ativar o login com o Google e salvar no Drive de cada pessoa.
// Escopo utilizado: https://www.googleapis.com/auth/drive.appdata
// ============================================================================
const GOOGLE_CLIENT_ID = '606541633579-pr2ceiia7quh4lqgr0bf7hllvjietc19.apps.googleusercontent.com';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const DRIVE_FILE_NAME = 'ano-biblico-2027-progresso.json';
const LOCAL_STORAGE_KEY = 'latitude25-ano-biblico-2027-v3';

// --- MESES DE 2027 ---
const MONTHS = [
  { id: 0, name: 'Janeiro', short: 'Jan', days: 31 },
  { id: 1, name: 'Fevereiro', short: 'Fev', days: 28 },
  { id: 2, name: 'Março', short: 'Mar', days: 31 },
  { id: 3, name: 'Abril', short: 'Abr', days: 30 },
  { id: 4, name: 'Maio', short: 'Mai', days: 31 },
  { id: 5, name: 'Junho', short: 'Jun', days: 30 },
  { id: 6, name: 'Julho', short: 'Jul', days: 31 },
  { id: 7, name: 'Agosto', short: 'Ago', days: 31 },
  { id: 8, name: 'Setembro', short: 'Set', days: 30 },
  { id: 9, name: 'Outubro', short: 'Out', days: 31 },
  { id: 10, name: 'Novembro', short: 'Nov', days: 30 },
  { id: 11, name: 'Dezembro', short: 'Dez', days: 31 }
];

// --- CATEGORIAS SEMANAIS ---
const CATEGORIES = {
  'Oração': {
    label: 'Oração',
    weekday: '1º de Janeiro',
    icon: Sparkles,
    badge:
      'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-600/50',
    dot: 'bg-amber-500'
  },
  'Evangelhos e Atos': {
    label: 'Evangelhos e Atos',
    weekday: 'Sábado',
    icon: BookOpen,
    badge:
      'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-900/45 dark:text-purple-200 dark:border-purple-600/50',
    dot: 'bg-purple-600'
  },
  'Epístolas': {
    label: 'Epístolas',
    weekday: 'Domingo',
    icon: Mail,
    badge:
      'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-900/45 dark:text-indigo-200 dark:border-indigo-600/50',
    dot: 'bg-indigo-600'
  },
  'Leis': {
    label: 'Leis',
    weekday: 'Segunda',
    icon: Scale,
    badge:
      'bg-violet-100 text-violet-900 border-violet-300 dark:bg-violet-900/45 dark:text-violet-200 dark:border-violet-600/50',
    dot: 'bg-violet-700'
  },
  'Históricos': {
    label: 'Históricos',
    weekday: 'Terça',
    icon: Landmark,
    badge:
      'bg-fuchsia-100 text-fuchsia-900 border-fuchsia-300 dark:bg-fuchsia-900/45 dark:text-fuchsia-200 dark:border-fuchsia-600/50',
    dot: 'bg-fuchsia-600'
  },
  'Salmos': {
    label: 'Salmos',
    weekday: 'Quarta',
    icon: Music,
    badge:
      'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-700/60',
    dot: 'bg-purple-500'
  },
  'Poéticos': {
    label: 'Poéticos',
    weekday: 'Quinta',
    icon: Feather,
    badge:
      'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-700/60',
    dot: 'bg-indigo-500'
  },
  'Proféticos': {
    label: 'Proféticos',
    weekday: 'Sexta',
    icon: Megaphone,
    badge:
      'bg-violet-200/75 text-violet-950 border-violet-300 dark:bg-violet-900/55 dark:text-violet-200 dark:border-violet-600/60',
    dot: 'bg-violet-600'
  }
};

// Ordem conforme a tabela semanal do plano (Sábado, Domingo, Segunda, Terça, Quarta, Quinta, Sexta)
const WEEKLY_ORDER = [
  'Evangelhos e Atos',
  'Epístolas',
  'Leis',
  'Históricos',
  'Salmos',
  'Poéticos',
  'Proféticos'
];

// Mapeamento por dia da semana JS (0 = Domingo ... 6 = Sábado)
const WEEKDAY_TO_CATEGORY = [
  'Epístolas',        // 0 Domingo
  'Leis',             // 1 Segunda
  'Históricos',       // 2 Terça
  'Salmos',           // 3 Quarta
  'Poéticos',         // 4 Quinta
  'Proféticos',       // 5 Sexta
  'Evangelhos e Atos' // 6 Sábado
];

const WEEKDAY_NAMES = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado'
];

// --- PLANO COMPLETO DE 365 DIAS (2027) ---
const RAW_PLAN_BY_MONTH = [
  // Janeiro (31)
  [
    'Oração e preparação do coração',
    'Mateus 1-2',
    'Romanos 1-2',
    'Gênesis 1-3',
    'Josué 1-5',
    'Salmos 1-2',
    'Jó 1-2',
    'Isaías 1-6',
    'Mateus 3-4',
    'Romanos 3-4',
    'Gênesis 4-7',
    'Josué 6-10',
    'Salmos 3-5',
    'Jó 3-4',
    'Isaías 7-11',
    'Mateus 5-7',
    'Romanos 5-6',
    'Gênesis 8-11',
    'Josué 11-15',
    'Salmos 6-8',
    'Jó 5-6',
    'Isaías 12-17',
    'Mateus 8-10',
    'Romanos 7-8',
    'Gênesis 12-15',
    'Josué 16-20',
    'Salmos 9-11',
    'Jó 7-8',
    'Isaías 18-22',
    'Mateus 11-13',
    'Romanos 9-10'
  ],
  // Fevereiro (28)
  [
    'Gênesis 16-19',
    'Josué 21-24',
    'Salmos 12-14',
    'Jó 9-10',
    'Isaías 23-28',
    'Mateus 14-16',
    'Romanos 11-12',
    'Gênesis 20-23',
    'Juízes 1-6',
    'Salmos 15-17',
    'Jó 11-12',
    'Isaías 29-33',
    'Mateus 17-19',
    'Romanos 13-14',
    'Gênesis 24-27',
    'Juízes 7-11',
    'Salmos 18-20',
    'Jó 13-14',
    'Isaías 34-39',
    'Mateus 20-22',
    'Romanos 15-16',
    'Gênesis 28-31',
    'Juízes 12-16',
    'Salmos 21-23',
    'Jó 15-16',
    'Isaías 40-44',
    'Mateus 23-25',
    '1 Coríntios 1-2'
  ],
  // Março (31)
  [
    'Gênesis 32-35',
    'Juízes 17-21',
    'Salmos 24-26',
    'Jó 17-18',
    'Isaías 45-50',
    'Mateus 26-28',
    '1 Coríntios 3-4',
    'Gênesis 36-39',
    'Rute',
    'Salmos 27-29',
    'Jó 19-20',
    'Isaías 51-55',
    'Marcos 1-2',
    '1 Coríntios 5-6',
    'Gênesis 40-43',
    '1 Samuel 1-5',
    'Salmos 30-32',
    'Jó 21-22',
    'Isaías 56-61',
    'Marcos 3-4',
    '1 Coríntios 7-8',
    'Gênesis 44-47',
    '1 Samuel 6-10',
    'Salmos 33-35',
    'Jó 23-24',
    'Isaías 62-66',
    'Marcos 5-6',
    '1 Coríntios 9-10',
    'Gênesis 48-50',
    '1 Samuel 11-15',
    'Salmos 36-38'
  ],
  // Abril (30)
  [
    'Jó 25-26',
    'Jeremias 1-6',
    'Marcos 7-8',
    '1 Coríntios 11-12',
    'Êxodo 1-4',
    '1 Samuel 16-20',
    'Salmos 39-41',
    'Jó 27-28',
    'Jeremias 7-11',
    'Marcos 9-10',
    '1 Coríntios 13-14',
    'Êxodo 5-8',
    '1 Samuel 21-25',
    'Salmos 42-44',
    'Jó 29-30',
    'Jeremias 12-16',
    'Marcos 11-12',
    '1 Coríntios 15-16',
    'Êxodo 9-12',
    '1 Samuel 26-31',
    'Salmos 45-47',
    'Jó 31-32',
    'Jeremias 17-21',
    'Marcos 13-14',
    '2 Coríntios 1-3',
    'Êxodo 13-16',
    '2 Samuel 1-4',
    'Salmos 48-50',
    'Jó 33-34',
    'Jeremias 22-26'
  ],
  // Maio (31)
  [
    'Marcos 15-16',
    '2 Coríntios 4-5',
    'Êxodo 17-20',
    '2 Samuel 5-9',
    'Salmos 51-53',
    'Jó 35-36',
    'Jeremias 27-31',
    'Lucas 1-2',
    '2 Coríntios 6-8',
    'Êxodo 21-24',
    '2 Samuel 10-14',
    'Salmos 54-56',
    'Jó 37-38',
    'Jeremias 32-36',
    'Lucas 3-4',
    '2 Coríntios 9-10',
    'Êxodo 25-28',
    '2 Samuel 15-19',
    'Salmos 57-59',
    'Jó 39-40',
    'Jeremias 37-41',
    'Lucas 5-6',
    '2 Coríntios 11-13',
    'Êxodo 29-32',
    '2 Samuel 20-24',
    'Salmos 60-62',
    'Jó 41-42',
    'Jeremias 42-46',
    'Lucas 7-8',
    'Gálatas 1-3',
    'Êxodo 33-36'
  ],
  // Junho (30)
  [
    '1 Reis 1-4',
    'Salmos 63-65',
    'Provérbios 1',
    'Jeremias 47-52',
    'Lucas 9-10',
    'Gálatas 4-6',
    'Êxodo 37-40',
    '1 Reis 5-9',
    'Salmos 66-68',
    'Provérbios 2-3',
    'Lamentações',
    'Lucas 11-12',
    'Efésios 1-3',
    'Levítico 1-3',
    '1 Reis 10-13',
    'Salmos 69-71',
    'Provérbios 4',
    'Ezequiel 1-6',
    'Lucas 13-14',
    'Efésios 4-6',
    'Levítico 4-6',
    '1 Reis 14-18',
    'Salmos 72-74',
    'Provérbios 5-6',
    'Ezequiel 7-12',
    'Lucas 15-16',
    'Filipenses 1-2',
    'Levítico 7-9',
    '1 Reis 19-22',
    'Salmos 75-77'
  ],
  // Julho (31)
  [
    'Provérbios 7',
    'Ezequiel 13-18',
    'Lucas 17-18',
    'Filipenses 3-4',
    'Levítico 10-12',
    '2 Reis 1-5',
    'Salmos 78-80',
    'Provérbios 8-9',
    'Ezequiel 19-24',
    'Lucas 19-20',
    'Colossenses 1-2',
    'Levítico 13-15',
    '2 Reis 6-10',
    'Salmos 81-83',
    'Provérbios 10',
    'Ezequiel 25-30',
    'Lucas 21-22',
    'Colossenses 3-4',
    'Levítico 16-18',
    '2 Reis 11-15',
    'Salmos 84-86',
    'Provérbios 11-12',
    'Ezequiel 31-36',
    'Lucas 23-24',
    '1 Tessalonicenses 1-3',
    'Levítico 19-21',
    '2 Reis 16-20',
    'Salmos 87-89',
    'Provérbios 13',
    'Ezequiel 37-42',
    'João 1-2'
  ],
  // Agosto (31)
  [
    '1 Tessalonicenses 4-5',
    'Levítico 22-24',
    '2 Reis 21-25',
    'Salmos 90-92',
    'Provérbios 14-15',
    'Ezequiel 43-48',
    'João 3-4',
    '2 Tessalonicenses',
    'Levítico 25-27',
    '1 Crônicas 1-4',
    'Salmos 93-95',
    'Provérbios 16',
    'Daniel 1-6',
    'João 5-6',
    '1 Timóteo 1-3',
    'Números 1-4',
    '1 Crônicas 5-9',
    'Salmos 96-98',
    'Provérbios 17-18',
    'Daniel 7-12',
    'João 7-9',
    '1 Timóteo 4-6',
    'Números 5-8',
    '1 Crônicas 10-14',
    'Salmos 99-101',
    'Provérbios 19',
    'Oseias 1-7',
    'João 10-12',
    '2 Timóteo 1-2',
    'Números 9-12',
    '1 Crônicas 15-19'
  ],
  // Setembro (30)
  [
    'Salmos 102-104',
    'Provérbios 20-21',
    'Oseias 8-14',
    'João 13-15',
    '2 Timóteo 3-4',
    'Números 13-16',
    '1 Crônicas 20-24',
    'Salmos 105-107',
    'Provérbios 22',
    'Joel',
    'João 16-18',
    'Tito',
    'Números 17-20',
    '1 Crônicas 25-29',
    'Salmos 108-110',
    'Provérbios 23-24',
    'Amós 1-4',
    'João 19-21',
    'Filemom',
    'Números 21-24',
    '2 Crônicas 1-5',
    'Salmos 111-113',
    'Provérbios 25',
    'Amós 5-9',
    'Atos 1-2',
    'Hebreus 1-4',
    'Números 25-28',
    '2 Crônicas 6-10',
    'Salmos 114-116',
    'Provérbios 26-27'
  ],
  // Outubro (31)
  [
    'Obadias',
    'Atos 3-4',
    'Hebreus 5-7',
    'Números 29-32',
    '2 Crônicas 11-15',
    'Salmos 117-118',
    'Provérbios 28',
    'Jonas',
    'Atos 5-6',
    'Hebreus 8-10',
    'Números 33-36',
    '2 Crônicas 16-20',
    'Salmos 119',
    'Provérbios 29-30',
    'Miqueias',
    'Atos 7-8',
    'Hebreus 11-13',
    'Deuteronômio 1-3',
    '2 Crônicas 21-24',
    'Salmos 120-121',
    'Provérbios 31',
    'Naum',
    'Atos 9-10',
    'Tiago 1-3',
    'Deuteronômio 4-6',
    '2 Crônicas 25-28',
    'Salmos 122-124',
    'Eclesiastes 1-2',
    'Habacuque',
    'Atos 11-12',
    'Tiago 4-5'
  ],
  // Novembro (30)
  [
    'Deuteronômio 7-9',
    '2 Crônicas 29-32',
    'Salmos 125-127',
    'Eclesiastes 3-4',
    'Sofonias',
    'Atos 13-14',
    '1 Pedro 1-3',
    'Deuteronômio 10-12',
    '2 Crônicas 33-36',
    'Salmos 128-130',
    'Eclesiastes 5-6',
    'Ageu',
    'Atos 15-16',
    '1 Pedro 4-5',
    'Deuteronômio 13-15',
    'Esdras 1-5',
    'Salmos 131-133',
    'Eclesiastes 7-8',
    'Zacarias 1-7',
    'Atos 17-18',
    '2 Pedro',
    'Deuteronômio 16-19',
    'Esdras 6-10',
    'Salmos 134-136',
    'Eclesiastes 9-10',
    'Zacarias 8-14',
    'Atos 19-20',
    '1 João 1-3',
    'Deuteronômio 20-22',
    'Neemias 1-4'
  ],
  // Dezembro (31) - Dia 27: Deuteronômio 32-34
  [
    'Salmos 137-139',
    'Eclesiastes 11-12',
    'Malaquias',
    'Atos 21-22',
    '1 João 4-5',
    'Deuteronômio 23-25',
    'Neemias 5-9',
    'Salmos 140-142',
    'Cânticos 1-2',
    'Apocalipse 1-6',
    'Atos 23-24',
    '2 João',
    'Deuteronômio 26-28',
    'Neemias 10-13',
    'Salmos 143-145',
    'Cânticos 3-4',
    'Apocalipse 7-11',
    'Atos 25-26',
    '3 João',
    'Deuteronômio 29-31',
    'Ester 1-5',
    'Salmos 146-148',
    'Cânticos 5-6',
    'Apocalipse 12-17',
    'Atos 27-28',
    'Judas',
    'Deuteronômio 32-34',
    'Ester 6-10',
    'Salmos 149-150',
    'Cânticos 7-8',
    'Apocalipse 18-22'
  ]
];

// Constrói os 365 dias de 2027 com datas, categorias e número de semana
function buildCalendar2027() {
  const days = [];
  let dayOfYear = 1;

  for (let m = 0; m < 12; m++) {
    const passages = RAW_PLAN_BY_MONTH[m];
    for (let d = 0; d < passages.length; d++) {
      const dateObj = new Date(2027, m, d + 1);
      const weekdayIdx = dateObj.getDay();
      const mm = String(m + 1).padStart(2, '0');
      const dd = String(d + 1).padStart(2, '0');
      const id = `2027-${mm}-${dd}`;
      const isJanFirst = m === 0 && d === 0;
      const category = isJanFirst ? 'Oração' : WEEKDAY_TO_CATEGORY[weekdayIdx];
      const weekNumber = isJanFirst ? 0 : Math.floor((dayOfYear - 2) / 7) + 1;

      days.push({
        id,
        dayOfYear,
        month: m,
        day: d + 1,
        formattedDate: `${dd}/${mm}`,
        weekday: WEEKDAY_NAMES[weekdayIdx],
        weekdayIdx,
        category,
        passage: passages[d],
        weekNumber
      });
      dayOfYear++;
    }
  }

  return days;
}

const PLAN_DAYS = buildCalendar2027();

function getTodayPlanId() {
  const now = new Date();
  const year = now.getFullYear();
  if (year < 2027) return '2027-01-01';
  if (year > 2027) return '2027-12-31';
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `2027-${mm}-${dd}`;
}

function calculateCurrentStreak(completedMap, referenceId) {
  let idx = PLAN_DAYS.findIndex((d) => d.id === referenceId);
  if (idx < 0) idx = 0;
  if (!completedMap[PLAN_DAYS[idx]?.id] && idx > 0) {
    idx -= 1;
  }
  let streak = 0;
  for (let i = idx; i >= 0; i--) {
    if (completedMap[PLAN_DAYS[i].id]) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

// --- HELPERS GOOGLE DRIVE (appDataFolder) ---
async function findDriveBackup(accessToken) {
  const query = encodeURIComponent(
    `name='${DRIVE_FILE_NAME}' and 'appDataFolder' in parents and trashed=false`
  );
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${query}&fields=files(id,name,modifiedTime)&pageSize=1`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) throw new Error('Falha ao localizar arquivo no Google Drive.');
  const json = await res.json();
  return json.files && json.files.length > 0 ? json.files[0] : null;
}

async function downloadDriveBackup(accessToken, fileId) {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!res.ok) throw new Error('Falha ao baixar dados do Google Drive.');
  return res.json();
}

async function uploadDriveBackup(accessToken, payload, existingFileId = null) {
  const metadata = existingFileId
    ? { name: DRIVE_FILE_NAME }
    : { name: DRIVE_FILE_NAME, parents: ['appDataFolder'] };

  const boundary = 'lat25_boundary_' + Date.now();
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(payload)}\r\n` +
    `--${boundary}--`;

  const url = existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=multipart`
    : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart`;

  const res = await fetch(url, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`
    },
    body
  });
  if (!res.ok) throw new Error('Falha ao salvar progresso no Google Drive.');
  return res.json();
}

// --- MARCA SVG OFICIAL "25 / LATITUDE" ---
function Latitude25Mark({ inverted = false, compact = false }) {
  const fg = inverted ? '#FFFFFF' : '#2E1065';
  const accent = inverted ? '#C4B5FD' : '#6D28D9';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 42 : 56}
        height={compact ? 38 : 50}
        viewBox="0 0 112 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-label="25 Latitude"
      >
        {/* Número 2 estilizado com recorte característico */}
        <path
          d="M10 14H44C51 14 55 19 55 26C55 33 50 38 41 41L23 47H55V57H10V46L34 37C39 35 42 32 42 27C42 24 40 23 36 23H10V14Z"
          fill={fg}
        />
        {/* Número 5 estilizado com recorte característico */}
        <path
          d="M64 14H102V23H75V33H91C99 33 104 38 104 45C104 52 99 57 90 57H63V48H88C91 48 93 46 93 44C93 42 91 40 87 40H64V14Z"
          fill={fg}
        />
        {/* Linha divisória sutil com detalhe roxo/âmbar */}
        <line x1="10" y1="64" x2="102" y2="64" stroke={accent} strokeWidth="2" strokeOpacity="0.65" />
        {/* Assinatura LATITUDE */}
        <text
          x="56"
          y="82"
          textAnchor="middle"
          fill={fg}
          fontSize="16"
          fontWeight="800"
          letterSpacing="3.2"
          fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
        >
          LATITUDE
        </text>
      </svg>
      {!compact && (
        <div className="text-left leading-tight">
          <div
            className="text-[11px] font-bold uppercase tracking-[0.2em]"
            style={{ color: accent }}
          >
            Ano Bíblico
          </div>
          <div className="text-sm font-extrabold tracking-tight" style={{ color: fg }}>
            2027
          </div>
        </div>
      )}
    </div>
  );
}

// --- ELEMENTOS VISUAIS INSPIRADOS NA IDENTIDADE LATITUDE 25 ---
function LatitudeStyleFrame({ className = '' }) {
  return (
    <svg
      className={`pointer-events-none select-none absolute inset-0 w-full h-full ${className}`}
      viewBox="0 0 900 320"
      fill="none"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Linhas sutis de latitude e meridiano */}
      <line x1="0" y1="72" x2="900" y2="72" stroke="#DDD6FE" strokeOpacity="0.14" strokeWidth="1" />
      <line x1="0" y1="160" x2="900" y2="160" stroke="#DDD6FE" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="6 6" />
      <line x1="0" y1="248" x2="900" y2="248" stroke="#DDD6FE" strokeOpacity="0.14" strokeWidth="1" />
      <line x1="225" y1="0" x2="225" y2="320" stroke="#DDD6FE" strokeOpacity="0.1" strokeWidth="1" />
      <line x1="675" y1="0" x2="675" y2="320" stroke="#DDD6FE" strokeOpacity="0.1" strokeWidth="1" />

      {/* Traços inclinados nos cantos superiores */}
      <g stroke="#C4B5FD" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round">
        <line x1="26" y1="26" x2="40" y2="12" />
        <line x1="38" y1="26" x2="52" y2="12" />
        <line x1="50" y1="26" x2="64" y2="12" />

        <line x1="836" y1="26" x2="850" y2="12" />
        <line x1="848" y1="26" x2="862" y2="12" />
        <line x1="860" y1="26" x2="874" y2="12" />
      </g>

      {/* Ondas/linhas curvas no canto inferior direito */}
      <path
        d="M640 320C705 292 755 245 900 222"
        stroke="#A78BFA"
        strokeOpacity="0.32"
        strokeWidth="2"
      />
      <path
        d="M695 320C750 298 795 262 900 246"
        stroke="#DDD6FE"
        strokeOpacity="0.25"
        strokeWidth="1.5"
      />
      <path
        d="M750 320C795 304 835 280 900 270"
        stroke="#F59E0B"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />

      {/* Partículas / respingos roxos decorativos */}
      <circle cx="130" cy="48" r="2.2" fill="#C4B5FD" fillOpacity="0.45" />
      <circle cx="152" cy="30" r="1.5" fill="#DDD6FE" fillOpacity="0.4" />
      <circle cx="760" cy="65" r="2.2" fill="#C4B5FD" fillOpacity="0.45" />
      <circle cx="790" cy="42" r="1.6" fill="#F59E0B" fillOpacity="0.4" />
      <circle cx="88" cy="276" r="2" fill="#A78BFA" fillOpacity="0.35" />
    </svg>
  );
}

// --- COMPONENTE PRINCIPAL ---
export default function App() {
  // Perfil e dados pessoais
  const [readerName, setReaderName] = useState('');
  const [nameDraft, setNameDraft] = useState('');
  const [hasProfile, setHasProfile] = useState(false);
  const [completed, setCompleted] = useState({});
  const [notes, setNotes] = useState({});

  // Tema e navegação
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('painel'); // 'painel' | 'mensal' | 'semanas' | 'como-usar'

  const todayId = useMemo(() => getTodayPlanId(), []);
  const todayDay = useMemo(
    () => PLAN_DAYS.find((d) => d.id === todayId) || PLAN_DAYS[0],
    [todayId]
  );

  const [selectedDayId, setSelectedDayId] = useState(todayId);
  const [selectedMonth, setSelectedMonth] = useState(todayDay.month);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal de anotação
  const [noteModalDay, setNoteModalDay] = useState(null);
  const [noteText, setNoteText] = useState('');

  // Google Drive & Backup
  const [gsiReady, setGsiReady] = useState(false);
  const [driveToken, setDriveToken] = useState(null);
  const [driveFileId, setDriveFileId] = useState(null);
  const [syncState, setSyncState] = useState('local'); // 'local' | 'syncing' | 'synced' | 'error'
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [syncMessage, setSyncMessage] = useState('');
  const [showBackupModal, setShowBackupModal] = useState(false);

  const [toast, setToast] = useState(null);
  const tokenClientRef = useRef(null);
  const importInputRef = useRef(null);

  const hasValidClientId =
    Boolean(GOOGLE_CLIENT_ID) && !GOOGLE_CLIENT_ID.includes('SEU_CLIENT_ID_AQUI');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  // Aplica classe 'dark' no <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Carrega dados salvos no localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.readerName) {
          setReaderName(parsed.readerName);
          setHasProfile(true);
        }
        if (parsed.completed && typeof parsed.completed === 'object') {
          setCompleted(parsed.completed);
        }
        if (parsed.notes && typeof parsed.notes === 'object') {
          setNotes(parsed.notes);
        }
        if (typeof parsed.darkMode === 'boolean') {
          setDarkMode(parsed.darkMode);
        }
        if (parsed.lastSyncTime) {
          setLastSyncTime(parsed.lastSyncTime);
        }
      }
    } catch (err) {
      console.error('Erro ao ler dados locais:', err);
    }
  }, []);

  // Carrega script Google Identity Services
  useEffect(() => {
    if (window.google?.accounts?.oauth2) {
      setGsiReady(true);
      return;
    }
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => setGsiReady(true));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => setGsiReady(true);
    script.onerror = () => setGsiReady(false);
    document.body.appendChild(script);
  }, []);

  // Salva no localStorage e, se conectado, no Google Drive
  const saveAllData = async (nextName, nextCompleted, nextNotes, overrides = {}) => {
    const payload = {
      app: 'ano-biblico-2027-latitude25',
      plan: 'Michael Coley - Falei com Amor (2027)',
      readerName: nextName,
      completed: nextCompleted,
      notes: nextNotes,
      darkMode,
      updatedAt: Date.now()
    };

    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({ ...payload, lastSyncTime })
      );
    } catch (err) {
      console.error('Erro ao salvar no localStorage:', err);
    }

    const activeToken = overrides.token || driveToken;
    const activeFileId = overrides.fileId !== undefined ? overrides.fileId : driveFileId;

    if (activeToken) {
      setSyncState('syncing');
      setSyncMessage('');
      try {
        const uploaded = await uploadDriveBackup(activeToken, payload, activeFileId);
        if (uploaded?.id) setDriveFileId(uploaded.id);
        const nowTs = Date.now();
        setLastSyncTime(nowTs);
        setSyncState('synced');
        localStorage.setItem(
          LOCAL_STORAGE_KEY,
          JSON.stringify({ ...payload, lastSyncTime: nowTs })
        );
      } catch (err) {
        console.error('Erro ao sincronizar com Google Drive:', err);
        setSyncState('error');
        setSyncMessage(
          'Não foi possível atualizar o Google Drive agora. Seus dados continuam salvos neste navegador.'
        );
      }
    }
  };

  // Sincronização inicial com Google Drive
  const syncDriveNow = async (accessToken) => {
    setSyncState('syncing');
    setSyncMessage('');
    try {
      const existingFile = await findDriveBackup(accessToken);
      if (existingFile) {
        setDriveFileId(existingFile.id);
        const remoteData = await downloadDriveBackup(accessToken, existingFile.id);
        const mergedCompleted = { ...(remoteData.completed || {}), ...completed };
        const mergedNotes = { ...(remoteData.notes || {}), ...notes };
        const finalName = readerName || remoteData.readerName || 'Leitor(a)';

        setReaderName(finalName);
        setCompleted(mergedCompleted);
        setNotes(mergedNotes);
        setHasProfile(true);

        await saveAllData(finalName, mergedCompleted, mergedNotes, {
          token: accessToken,
          fileId: existingFile.id
        });
        notify('Sincronizado com seu Google Drive!');
      } else {
        const finalName = readerName || 'Leitor(a)';
        await saveAllData(finalName, completed, notes, {
          token: accessToken,
          fileId: null
        });
        notify('Arquivo criado na pasta oculta do seu Google Drive!');
      }
    } catch (err) {
      console.error('Erro na sincronização:', err);
      setSyncState('error');
      setSyncMessage('Erro ao acessar o Google Drive. Tente entrar novamente.');
    }
  };

  const handleGoogleLogin = () => {
    setSyncMessage('');
    if (!hasValidClientId) {
      setSyncMessage(
        'O GOOGLE_CLIENT_ID ainda não foi configurado no código. Assim que você colar o Client ID do Google Cloud Console no topo de App.jsx, este botão fará login real no Drive de cada usuário. Enquanto isso, tudo fica salvo aqui no navegador!'
      );
      return;
    }

    if (!gsiReady || !window.google?.accounts?.oauth2) {
      setSyncMessage('Carregando serviços do Google... tente novamente em alguns segundos.');
      return;
    }

    try {
      if (!tokenClientRef.current) {
        tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: DRIVE_SCOPE,
          callback: async (response) => {
            if (response.error) {
              setSyncState('error');
              setSyncMessage('Login do Google cancelado ou não autorizado.');
              return;
            }
            setDriveToken(response.access_token);
            await syncDriveNow(response.access_token);
          }
        });
      }
      tokenClientRef.current.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      console.error('Erro ao iniciar OAuth:', err);
      setSyncMessage('Não foi possível abrir o login do Google.');
    }
  };

  // Encerra a sessão atual e limpa os dados na tela para permitir troca de conta no mesmo aparelho
  const handleSignOutSession = () => {
    if (driveToken && window.google?.accounts?.oauth2?.revoke) {
      try {
        window.google.accounts.oauth2.revoke(driveToken, () => {});
      } catch (err) {
        console.error('Erro ao revogar token do Google:', err);
      }
    }
  const handleGoogleDisconnect = () => {
    if (driveToken && window.google?.accounts?.oauth2) {
      try {
        window.google.accounts.oauth2.revoke(driveToken, () => {});
      } catch (_) {}
    }
    setDriveToken(null);
    setDriveFileId(null);
    setSyncState('local');
    setLastSyncTime(null);
    setSyncMessage('');
    setCompleted({});
    setNotes({});
    setReaderName('');
    setNameDraft('');
    setHasProfile(false);
    setShowBackupModal(false);
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch (_) {}
    notify('Sessão encerrada. Outra conta pode entrar agora!');
  };

  // Exportar / Importar JSON
  const handleExportJson = () => {
    const data = {
      app: 'ano-biblico-2027-latitude25',
      exportedAt: new Date().toISOString(),
      readerName,
      completed,
      notes
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ano-biblico-2027-${readerName || 'backup'}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Backup JSON baixado!');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        const importedCompleted = parsed.completed || {};
        const importedNotes = parsed.notes || {};
        const importedName = parsed.readerName || readerName || 'Leitor(a)';

        setReaderName(importedName);
        setCompleted(importedCompleted);
        setNotes(importedNotes);
        setHasProfile(true);
        await saveAllData(importedName, importedCompleted, importedNotes);
        notify('Backup restaurado com sucesso!');
      } catch (err) {
        setSyncMessage('Arquivo inválido. Selecione um arquivo .json válido.');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  // Entrar com nome
  const handleStartJourney = async (e) => {
    e.preventDefault();
    const clean = nameDraft.trim();
    if (!clean) return;
    setReaderName(clean);
    setHasProfile(true);
    await saveAllData(clean, completed, notes);
    notify(`Que Deus abençoe sua leitura, ${clean}!`);
  };

  // Alternar leitura concluída
  const toggleCompleted = async (dayId) => {
    const updated = { ...completed };
    if (updated[dayId]) {
      delete updated[dayId];
    } else {
      updated[dayId] = true;
    }
    setCompleted(updated);
    await saveAllData(readerName, updated, notes);
    if (updated[dayId]) {
      notify('Leitura marcada como concluída!');
    }
  };

  // Abrir / salvar anotação
  const openNote = (dayObj) => {
    setNoteModalDay(dayObj);
    setNoteText(notes[dayObj.id] || '');
  };

  const saveNote = async () => {
    if (!noteModalDay) return;
    const updatedNotes = { ...notes };
    if (noteText.trim()) {
      updatedNotes[noteModalDay.id] = noteText.trim();
    } else {
      delete updatedNotes[noteModalDay.id];
    }
    setNotes(updatedNotes);
    setNoteModalDay(null);
    await saveAllData(readerName, completed, updatedNotes);
    notify('Reflexão salva!');
  };

  // Dia selecionado no painel
  const activeDay = useMemo(
    () => PLAN_DAYS.find((d) => d.id === selectedDayId) || todayDay,
    [selectedDayId, todayDay]
  );

  // Estatísticas anuais e por categoria
  const stats = useMemo(() => {
    const totalDays = PLAN_DAYS.length; // 365
    const doneCount = Object.values(completed).filter(Boolean).length;
    const percentage = ((doneCount / totalDays) * 100).toFixed(1);
    const streak = calculateCurrentStreak(completed, todayId);
    const notesCount = Object.values(notes).filter((t) => Boolean(t && t.trim())).length;

    const categoryStats = {};
    WEEKLY_ORDER.forEach((cat) => {
      categoryStats[cat] = { total: 0, done: 0 };
    });

    PLAN_DAYS.forEach((d) => {
      if (categoryStats[d.category]) {
        categoryStats[d.category].total += 1;
        if (completed[d.id]) categoryStats[d.category].done += 1;
      }
    });

    return { doneCount, totalDays, percentage, streak, notesCount, categoryStats };
  }, [completed, notes, todayId]);

  // Filtro da aba Mensal
  const monthlyFilteredDays = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PLAN_DAYS.filter((d) => {
      const monthMatch = query ? true : d.month === selectedMonth;
      const catMatch = selectedCategory === 'Todas' || d.category === selectedCategory;
      const textMatch =
        !query ||
        d.passage.toLowerCase().includes(query) ||
        d.category.toLowerCase().includes(query) ||
        d.formattedDate.includes(query);
      return monthMatch && catMatch && textMatch;
    });
  }, [selectedMonth, selectedCategory, searchQuery]);

  // Linhas da tabela das 52 semanas
  const fiftyTwoWeeks = useMemo(() => {
    const weeksMap = {};
    PLAN_DAYS.forEach((d) => {
      if (d.weekNumber === 0) return;
      if (!weeksMap[d.weekNumber]) {
        weeksMap[d.weekNumber] = {
          week: d.weekNumber,
          startDate: d.formattedDate,
          slots: {}
        };
      }
      weeksMap[d.weekNumber].slots[d.category] = d;
    });
    return Object.values(weeksMap);
  }, []);

  // --- TELA DE BOAS-VINDAS ---
  if (!hasProfile) {
    return (
      <div className="min-h-screen bg-purple-50/70 dark:bg-purple-950 text-purple-950 dark:text-purple-50 flex flex-col items-center justify-center p-4 transition-colors">
        <div className="absolute top-4 right-4">
          <button
            onClick={() => setDarkMode((v) => !v)}
            className="p-2.5 rounded-full bg-white dark:bg-purple-900/70 border border-purple-200 dark:border-purple-700 shadow-sm hover:scale-105 transition"
            aria-label="Alternar tema"
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-amber-300" />
            ) : (
              <Moon className="w-5 h-5 text-purple-800" />
            )}
          </button>
        </div>

        <div className="w-full max-w-md bg-white dark:bg-purple-900/40 rounded-3xl border border-purple-200 dark:border-purple-700/70 shadow-xl overflow-hidden">
          <div className="relative bg-gradient-to-br from-purple-900 via-purple-800 to-violet-900 text-white p-7 text-center overflow-hidden">
            <LatitudeStyleFrame />
            <div className="relative z-10 flex flex-col items-center">
              <div className="mb-3 px-3 py-1.5 rounded-2xl bg-purple-950/50 border border-purple-300/25">
                <Latitude25Mark inverted compact />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Ano Bíblico 2027
              </h1>
              <p className="text-xs sm:text-sm text-purple-200 mt-1">
                Plano Michael Coley • Tradução Falei com Amor
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            <blockquote className="text-sm italic text-purple-900 dark:text-purple-100 bg-purple-50 dark:bg-purple-950/60 border-l-4 border-purple-700 dark:border-amber-400 rounded-r-xl p-3.5">
              “Lâmpada para os meus pés é tua palavra e luz, para o meu caminho.”
              <footer className="not-italic text-xs font-bold text-purple-700 dark:text-amber-300 mt-1">
                Salmos 119:105
              </footer>
            </blockquote>

            <form onSubmit={handleStartJourney} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-purple-800 dark:text-purple-200 mb-1.5">
                  Seu nome
                </label>
                <input
                  type="text"
                  required
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  placeholder="Como você quer ser chamado(a)?"
                  className="w-full px-4 py-3 rounded-xl bg-purple-50/60 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-700 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl bg-purple-700 hover:bg-purple-800 dark:bg-purple-600 dark:hover:bg-purple-500 text-white font-semibold text-sm shadow-md transition flex items-center justify-center gap-2"
              >
                <Compass className="w-4 h-4" />
                Iniciar minha jornada em 2027
              </button>
            </form>

            <p className="text-[11px] text-center text-purple-800/70 dark:text-purple-200/70 leading-relaxed">
              Uso pessoal e privado: seu progresso e anotações ficam salvos no seu navegador e podem ser sincronizados com o seu Google Drive ou exportados em JSON.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const ActiveDayIcon = CATEGORIES[activeDay.category]?.icon || BookOpen;
  const activeDayBadge = CATEGORIES[activeDay.category]?.badge || '';

  return (
    <div className="min-h-screen bg-purple-50/70 dark:bg-purple-950 text-purple-950 dark:text-purple-50 transition-colors pb-16">
      {/* Notificação Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-purple-900 text-white px-4 py-3 rounded-xl shadow-lg border border-purple-400/40 text-xs sm:text-sm flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Cabeçalho */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-purple-900 via-purple-800 to-violet-900 text-white border-b border-purple-700/60 shadow-sm overflow-hidden">
        <LatitudeStyleFrame />
        <div className="relative z-10 max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Latitude25Mark inverted compact />
            <div className="h-6 w-px bg-purple-300/25" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold truncate">Ano Bíblico 2027</p>
              <p className="text-[11px] text-purple-200 truncate">Olá, {readerName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setSyncMessage('');
                setShowBackupModal(true);
              }}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold transition flex items-center gap-1.5 ${
                driveToken
                  ? 'bg-emerald-500/20 border-emerald-300/40 text-emerald-100 hover:bg-emerald-500/30'
                  : 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
              }`}
              title="Backup & Google Drive"
            >
              {syncState === 'syncing' ? (
                <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
              ) : driveToken ? (
                <Cloud className="w-4 h-4 text-emerald-300" />
              ) : (
                <CloudOff className="w-4 h-4 text-purple-200" />
              )}
              <span className="hidden sm:inline">
                {syncState === 'syncing'
                  ? 'Sincronizando...'
                  : driveToken
                  ? 'Drive Conectado'
                  : 'Backup & Drive'}
              </span>
            </button>

            {driveToken && (
              <button
                onClick={handleSignOutSession}
                className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/40 text-rose-100 text-xs font-semibold transition flex items-center gap-1.5"
                title="Sair da conta atual para outro usuário entrar"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">Sair da conta</span>
              </button>
            )}

            <button
              onClick={() => setDarkMode((v) => !v)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition"
              aria-label="Alternar modo escuro"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4 text-purple-100" />
              )}
            </button>

            <button
              onClick={() => {
                setNameDraft(readerName);
                setHasProfile(false);
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition flex items-center gap-1 text-xs"
              title="Alterar nome"
            >
              <UserCheck className="w-4 h-4" />
              <span className="hidden md:inline">Nome</span>
            </button>

            {driveToken && (
              <button
                onClick={handleGoogleDisconnect}
                className="px-2.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/35 text-rose-100 transition flex items-center gap-1.5 text-xs font-semibold"
                title="Sair da conta Google e limpar sessão"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sair da conta</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* Navegação principal */}
        <nav className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'painel', label: 'Painel & Hoje', icon: Compass },
            { id: 'mensal', label: 'Calendário Mensal', icon: Calendar },
            { id: 'semanas', label: '52 Semanas', icon: Table2 },
            { id: 'como-usar', label: 'Como Usar', icon: HelpCircle }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition flex items-center gap-2 ${
                  isActive
                    ? 'bg-purple-700 text-white border-purple-700 dark:bg-purple-600 dark:border-purple-500 shadow-sm'
                    : 'bg-white dark:bg-purple-900/35 text-purple-900 dark:text-purple-100 border-purple-200 dark:border-purple-700/60 hover:bg-purple-100/60 dark:hover:bg-purple-900/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* --- ABA 1: PAINEL (HOJE & PROGRESSO) --- */}
        {activeTab === 'painel' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Card da Leitura Selecionada / Hoje */}
              <section className="relative lg:col-span-2 bg-gradient-to-br from-purple-900 via-purple-800 to-violet-900 text-white rounded-2xl p-5 sm:p-6 border border-purple-700 shadow-md flex flex-col justify-between gap-4 overflow-hidden">
                <LatitudeStyleFrame />

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-semibold">
                      {activeDay.id === todayId ? 'Leitura de Hoje' : `Dia ${activeDay.dayOfYear} de 365`}
                    </span>
                    <span className="text-xs text-purple-200">
                      {activeDay.formattedDate}/2027 • {activeDay.weekday}
                    </span>
                  </div>

                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full border inline-flex items-center gap-1.5 ${activeDayBadge}`}
                  >
                    <ActiveDayIcon className="w-3.5 h-3.5" />
                    {activeDay.category}
                  </span>
                </div>

                <div className="relative z-10 space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {activeDay.passage}
                  </h2>
                  <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed">
                    {activeDay.id === '2027-01-01'
                      ? '1º de janeiro: reserve este primeiro dia para orar, agradecer e preparar o coração para caminhar na Palavra durante todo o ano.'
                      : 'Faça uma breve oração antes de ler, marque o dia concluído e anote o que Deus falou ao seu coração.'}
                  </p>
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => toggleCompleted(activeDay.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 shadow-sm ${
                        completed[activeDay.id]
                          ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                          : 'bg-white hover:bg-purple-50 text-purple-950'
                      }`}
                    >
                      {completed[activeDay.id] ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> Concluído
                        </>
                      ) : (
                        <>
                          <Circle className="w-4 h-4" /> Marcar como lido
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => openNote(activeDay)}
                      className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition flex items-center gap-2"
                    >
                      <NotebookPen className="w-4 h-4 text-amber-300" />
                      {notes[activeDay.id]
                        ? 'Editar reflexão'
                        : 'O que Deus falou com você hoje'}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={activeDay.dayOfYear <= 1}
                      onClick={() => {
                        const prev = PLAN_DAYS[activeDay.dayOfYear - 2];
                        if (prev) setSelectedDayId(prev.id);
                      }}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-35 transition"
                      title="Dia anterior"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    {activeDay.id !== todayId && (
                      <button
                        onClick={() => setSelectedDayId(todayId)}
                        className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition"
                      >
                        Hoje
                      </button>
                    )}
                    <button
                      disabled={activeDay.dayOfYear >= PLAN_DAYS.length}
                      onClick={() => {
                        const next = PLAN_DAYS[activeDay.dayOfYear];
                        if (next) setSelectedDayId(next.id);
                      }}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-35 transition"
                      title="Próximo dia"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {notes[activeDay.id] && (
                  <div className="relative z-10 mt-1 p-3.5 rounded-xl bg-purple-950/60 border border-purple-300/20 text-xs sm:text-sm text-purple-100">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                      Sua anotação deste dia
                    </span>
                    <p className="whitespace-pre-line">{notes[activeDay.id]}</p>
                  </div>
                )}
              </section>

              {/* Card Progresso Anual & Sequência */}
              <section className="bg-white dark:bg-purple-900/35 rounded-2xl p-5 sm:p-6 border border-purple-200 dark:border-purple-700/70 shadow-sm flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-purple-800 dark:text-purple-200">
                    Progresso em 2027
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/40 px-2.5 py-1 rounded-full">
                    <Flame className="w-3.5 h-3.5" />
                    {stats.streak} {stats.streak === 1 ? 'dia seguido' : 'dias seguidos'}
                  </span>
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-3xl font-extrabold text-purple-900 dark:text-white">
                      {stats.percentage}%
                    </span>
                    <span className="text-xs text-purple-800/75 dark:text-purple-200/75">
                      {stats.doneCount} / {stats.totalDays} dias
                    </span>
                  </div>
                  <div className="w-full h-3 bg-purple-100 dark:bg-purple-950 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-700 via-violet-600 to-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Number(stats.percentage))}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800">
                    <p className="text-[11px] text-purple-700 dark:text-purple-300">Restantes</p>
                    <p className="text-lg font-bold text-purple-950 dark:text-white">
                      {stats.totalDays - stats.doneCount} dias
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800">
                    <p className="text-[11px] text-purple-700 dark:text-purple-300">Reflexões</p>
                    <p className="text-lg font-bold text-purple-950 dark:text-white">
                      {stats.notesCount} {stats.notesCount === 1 ? 'nota' : 'notas'}
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* Progresso por Categoria Semanal */}
            <section className="bg-white dark:bg-purple-900/35 rounded-2xl p-5 border border-purple-200 dark:border-purple-700/70 shadow-sm">
              <h3 className="text-sm font-bold text-purple-900 dark:text-purple-100 mb-3.5">
                Progresso por Categoria Semanal
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
                {WEEKLY_ORDER.map((cat) => {
                  const info = stats.categoryStats[cat];
                  const pct = info.total > 0 ? Math.round((info.done / info.total) * 100) : 0;
                  const CatIcon = CATEGORIES[cat].icon;
                  return (
                    <div
                      key={cat}
                      className="p-3 rounded-xl bg-purple-50/80 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-purple-950 dark:text-purple-100 truncate">
                          {cat}
                        </span>
                        <CatIcon className="w-3.5 h-3.5 text-purple-700 dark:text-purple-300 shrink-0" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-purple-800/75 dark:text-purple-200/75 mb-1">
                          <span>
                            {info.done}/{info.total}
                          </span>
                          <span className="font-semibold">{pct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-purple-200/70 dark:bg-purple-900 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${CATEGORIES[cat].dot} rounded-full`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* --- ABA 2: CALENDÁRIO MENSAL --- */}
        {activeTab === 'mensal' && (
          <section className="space-y-4">
            <div className="bg-white dark:bg-purple-900/35 rounded-2xl p-4 border border-purple-200 dark:border-purple-700/70 shadow-sm space-y-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {MONTHS.map((m) => {
                  const active = selectedMonth === m.id && !searchQuery.trim();
                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        setSelectedMonth(m.id);
                        setSearchQuery('');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                        active
                          ? 'bg-purple-700 text-white shadow-sm'
                          : 'bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 hover:bg-purple-100 dark:hover:bg-purple-900'
                      }`}
                    >
                      {m.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-purple-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar livro ou passagem (ex: Salmos, Mateus, Deuteronômio)..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-purple-50/60 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-700 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-purple-500 hidden sm:block" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full sm:w-auto px-3 py-2 rounded-xl bg-purple-50/60 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-700 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="Todas">Todas as categorias</option>
                    {Object.keys(CATEGORIES).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat} ({CATEGORIES[cat].weekday})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {monthlyFilteredDays.map((dayObj) => {
                const isDone = Boolean(completed[dayObj.id]);
                const hasNote = Boolean(notes[dayObj.id] && notes[dayObj.id].trim());
                const isToday = dayObj.id === todayId;
                const catInfo = CATEGORIES[dayObj.category];
                const CatIcon = catInfo.icon;

                return (
                  <div
                    key={dayObj.id}
                    className={`rounded-2xl p-4 border transition flex items-start justify-between gap-3 ${
                      isDone
                        ? 'bg-purple-100/70 dark:bg-purple-900/50 border-purple-300 dark:border-purple-600'
                        : isToday
                        ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-400 dark:border-amber-500'
                        : 'bg-white dark:bg-purple-900/30 border-purple-200 dark:border-purple-800 hover:border-purple-500'
                    }`}
                  >
                    <button
                      onClick={() => toggleCompleted(dayObj.id)}
                      className="flex items-start gap-3 text-left flex-1 min-w-0"
                    >
                      <div className="mt-0.5 shrink-0">
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-purple-700 dark:text-purple-300" />
                        ) : (
                          <Circle className="w-5 h-5 text-purple-300 dark:text-purple-700" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap mb-1">
                          <span className="text-xs font-bold text-purple-900 dark:text-purple-200">
                            {dayObj.formattedDate}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 ${catInfo.badge}`}
                          >
                            <CatIcon className="w-3 h-3" />
                            {dayObj.category}
                          </span>
                          {isToday && (
                            <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                              Hoje
                            </span>
                          )}
                        </div>
                        <p
                          className={`font-bold text-sm sm:text-base truncate ${
                            isDone ? 'line-through opacity-65' : ''
                          }`}
                        >
                          {dayObj.passage}
                        </p>
                        <p className="text-[11px] text-purple-800/65 dark:text-purple-300/65">
                          {dayObj.weekday}
                        </p>
                      </div>
                    </button>

                    <button
                      onClick={() => openNote(dayObj)}
                      title={hasNote ? 'Ver/editar reflexão' : 'Escrever reflexão'}
                      className={`p-2 rounded-xl transition shrink-0 ${
                        hasNote
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                          : 'text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900 hover:text-purple-800'
                      }`}
                    >
                      <NotebookPen className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            {monthlyFilteredDays.length === 0 && (
              <div className="text-center py-12 bg-white dark:bg-purple-900/35 rounded-2xl border border-purple-200 dark:border-purple-800 text-sm text-purple-800/70 dark:text-purple-200/70">
                Nenhuma leitura encontrada para esse filtro.
              </div>
            )}

            {!searchQuery.trim() && (
              <div className="flex items-center justify-between pt-1">
                <button
                  disabled={selectedMonth === 0}
                  onClick={() => setSelectedMonth((m) => Math.max(0, m - 1))}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-purple-900/35 border border-purple-200 dark:border-purple-700 disabled:opacity-40 flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Mês anterior
                </button>
                <span className="text-sm font-bold text-purple-900 dark:text-purple-100">
                  {MONTHS[selectedMonth].name} de 2027
                </span>
                <button
                  disabled={selectedMonth === 11}
                  onClick={() => setSelectedMonth((m) => Math.min(11, m + 1))}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-purple-900/35 border border-purple-200 dark:border-purple-700 disabled:opacity-40 flex items-center gap-1"
                >
                  Próximo mês <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* --- ABA 3: 52 SEMANAS --- */}
        {activeTab === 'semanas' && (
          <section className="bg-white dark:bg-purple-900/35 rounded-2xl border border-purple-200 dark:border-purple-700/70 shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-purple-200 dark:border-purple-800">
              <h3 className="font-bold text-lg text-purple-950 dark:text-white">
                Tabela Geral — 52 Semanas (2027)
              </h3>
              <p className="text-xs text-purple-800/70 dark:text-purple-200/70 mt-0.5">
                1º de janeiro é reservado para oração e preparação do coração. Clique em qualquer leitura para marcar ou desmarcar.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-purple-100/80 dark:bg-purple-950 text-purple-950 dark:text-purple-100">
                    <th className="p-2.5 font-bold whitespace-nowrap">Sem.</th>
                    <th className="p-2.5 font-bold whitespace-nowrap">Início</th>
                    <th className="p-2.5 font-bold whitespace-nowrap">Sáb • Evang./Atos</th>
                    <th className="p-2.5 font-bold whitespace-nowrap">Dom • Epístolas</th>
                    <th className="p-2.5 font-bold whitespace-nowrap">Seg • Leis</th>
                    <th className="p-2.5 font-bold whitespace-nowrap">Ter • Históricos</th>
                    <th className="p-2.5 font-bold whitespace-nowrap">Qua • Salmos</th>
                    <th className="p-2.5 font-bold whitespace-nowrap">Qui • Poéticos</th>
                    <th className="p-2.5 font-bold whitespace-nowrap">Sex • Proféticos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-100 dark:divide-purple-900">
                  {fiftyTwoWeeks.map((row) => (
                    <tr
                      key={row.week}
                      className="hover:bg-purple-50/70 dark:hover:bg-purple-950/50"
                    >
                      <td className="p-2.5 font-bold text-purple-800 dark:text-amber-300">
                        {row.week}
                      </td>
                      <td className="p-2.5 text-purple-800/75 dark:text-purple-300/75 whitespace-nowrap">
                        {row.startDate}
                      </td>
                      {WEEKLY_ORDER.map((cat) => {
                        const cell = row.slots[cat];
                        if (!cell) {
                          return (
                            <td key={cat} className="p-2.5 text-purple-300">
                              —
                            </td>
                          );
                        }
                        const done = Boolean(completed[cell.id]);
                        return (
                          <td key={cat} className="p-1.5 whitespace-nowrap">
                            <button
                              onClick={() => toggleCompleted(cell.id)}
                              className={`w-full text-left px-2 py-1.5 rounded-lg border transition ${
                                done
                                  ? 'bg-purple-200/80 dark:bg-purple-800/70 text-purple-950 dark:text-white border-purple-300 dark:border-purple-600 line-through'
                                  : 'border-transparent hover:bg-purple-100/70 dark:hover:bg-purple-900/60'
                              }`}
                            >
                              {cell.passage}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* --- ABA 4: COMO USAR --- */}
        {activeTab === 'como-usar' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-purple-900/35 rounded-2xl p-6 border border-purple-200 dark:border-purple-700/70 shadow-sm space-y-4">
              <h3 className="font-bold text-xl flex items-center gap-2 text-purple-950 dark:text-white">
                <Heart className="w-5 h-5 text-purple-700 dark:text-amber-300" />
                Como usar o Ano Bíblico
              </h3>
              <p className="text-sm leading-relaxed text-purple-900/85 dark:text-purple-100/85">
                Neste plano, você vai ler a Bíblia inteira em um ano, um pouco a cada dia. O{' '}
                <strong>dia 1º de janeiro</strong> é separado para orar e preparar o coração.
              </p>
              <p className="text-sm leading-relaxed text-purple-900/85 dark:text-purple-100/85">
                Antes de ler, faça uma oração. Depois, anote o que Deus falou com você e marque o dia concluído.
              </p>
              <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800 text-sm font-medium text-purple-900 dark:text-purple-100">
                “Se atrasar, não desista: retome do dia de hoje e recupere o restante aos poucos.”
              </div>
              <p className="text-xs text-purple-800/70 dark:text-purple-200/70">
                Plano: Michael Coley • Tradução: Falei com Amor • Adaptado para 2027 (Latitude 25).
              </p>
            </div>

            <div className="bg-white dark:bg-purple-900/35 rounded-2xl p-6 border border-purple-200 dark:border-purple-700/70 shadow-sm space-y-3">
              <h3 className="font-bold text-xl text-purple-950 dark:text-white">
                Categorias da Semana
              </h3>
              <div className="space-y-2">
                {[
                  { day: 'Sábado', cat: 'Evangelhos e Atos', start: 'Mateus' },
                  { day: 'Domingo', cat: 'Epístolas', start: 'Romanos' },
                  { day: 'Segunda', cat: 'Leis', start: 'Gênesis' },
                  { day: 'Terça', cat: 'Históricos', start: 'Josué' },
                  { day: 'Quarta', cat: 'Salmos', start: 'Salmos' },
                  { day: 'Quinta', cat: 'Poéticos', start: 'Jó' },
                  { day: 'Sexta', cat: 'Proféticos', start: 'Isaías' }
                ].map((item) => {
                  const CatIcon = CATEGORIES[item.cat].icon;
                  return (
                    <div
                      key={item.day}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-purple-50/80 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center text-white ${CATEGORIES[item.cat].dot}`}
                        >
                          <CatIcon className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-sm font-semibold">{item.day}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-semibold">{item.cat}</span>
                        <span className="text-[11px] text-purple-800/60 dark:text-purple-300/60 ml-2">
                          ({item.start})
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* --- MODAL DE BACKUP & GOOGLE DRIVE --- */}
      {showBackupModal && (
        <div className="fixed inset-0 z-50 bg-purple-950/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-purple-950 rounded-3xl border border-purple-200 dark:border-purple-800 shadow-2xl overflow-hidden">
            <div className="relative p-5 bg-gradient-to-r from-purple-900 via-purple-800 to-violet-900 text-white flex items-center justify-between overflow-hidden">
              <LatitudeStyleFrame />
              <div className="relative z-10 flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-amber-300" />
                <div>
                  <h3 className="font-bold text-lg">Backup & Google Drive</h3>
                  <p className="text-[11px] text-purple-200">
                    Dados salvos na pasta oculta do seu Drive pessoal
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowBackupModal(false)}
                className="relative z-10 p-1.5 rounded-lg hover:bg-white/15 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-900/40 border border-purple-200 dark:border-purple-800 flex items-center gap-3">
                {driveToken ? (
                  <Cloud className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <CloudOff className="w-6 h-6 text-purple-700 dark:text-purple-300 shrink-0" />
                )}
                <div>
                  <p className="text-sm font-bold text-purple-950 dark:text-white">
                    {driveToken ? 'Conectado ao Google Drive' : 'Salvo neste navegador'}
                  </p>
                  <p className="text-xs text-purple-800/75 dark:text-purple-200/75">
                    {lastSyncTime
                      ? `Última sincronização: ${new Date(lastSyncTime).toLocaleString('pt-BR')}`
                      : 'Seu progresso e anotações são salvos automaticamente aqui.'}
                  </p>
                </div>
              </div>

              {syncMessage && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2 leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>{syncMessage}</span>
                </div>
              )}

              <div className="space-y-2">
                {!driveToken ? (
                  <button
                    onClick={handleGoogleLogin}
                    className="w-full py-3 px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
                  >
                    <Cloud className="w-4 h-4" />
                    Entrar com o Google e salvar no Drive
                  </button>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => syncDriveNow(driveToken)}
                      disabled={syncState === 'syncing'}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`w-4 h-4 ${syncState === 'syncing' ? 'animate-spin' : ''}`}
                      />
                      Sincronizar agora
                    </button>
                    <button
                      onClick={handleGoogleDisconnect}
                      className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition flex items-center justify-center gap-1.5"
                    >
                      <LogOut className="w-4 h-4" />
                      Sair da conta
                    </button>
                  </div>
                )}
                <p className="text-[11px] text-purple-800/70 dark:text-purple-200/70 text-center">
                  Arquivo utilizado: <code>{DRIVE_FILE_NAME}</code> na pasta <code>appDataFolder</code>.
                </p>
              </div>

              <hr className="border-purple-100 dark:border-purple-800" />

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-purple-800 dark:text-purple-200">
                  Backup Manual (.json)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    onClick={handleExportJson}
                    className="py-2.5 px-3 rounded-xl bg-purple-50 dark:bg-purple-900/40 border border-purple-200 dark:border-purple-700 hover:border-purple-500 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <Download className="w-4 h-4 text-purple-700 dark:text-purple-300" />
                    Exportar JSON
                  </button>
                  <button
                    onClick={() => importInputRef.current?.click()}
                    className="py-2.5 px-3 rounded-xl bg-purple-50 dark:bg-purple-900/40 border border-purple-200 dark:border-purple-700 hover:border-purple-500 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <Upload className="w-4 h-4 text-purple-700 dark:text-purple-300" />
                    Importar JSON
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={handleImportJson}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL DE REFLEXÃO / ANOTAÇÃO --- */}
      {noteModalDay && (
        <div className="fixed inset-0 z-50 bg-purple-950/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-purple-950 rounded-3xl border border-purple-200 dark:border-purple-800 shadow-2xl overflow-hidden">
            <div className="relative p-5 bg-gradient-to-r from-purple-900 via-purple-800 to-violet-900 text-white flex items-center justify-between overflow-hidden">
              <LatitudeStyleFrame />
              <div className="relative z-10">
                <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                  {noteModalDay.formattedDate}/2027 • {noteModalDay.category}
                </p>
                <h3 className="font-bold text-lg">{noteModalDay.passage}</h3>
              </div>
              <button
                onClick={() => setNoteModalDay(null)}
                className="relative z-10 p-1.5 rounded-lg hover:bg-white/15 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-purple-800 dark:text-purple-200 mb-2">
                  O que Deus falou com você hoje?
                </label>
                <textarea
                  rows={6}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Escreva aqui sua oração, reflexão ou versículo que marcou seu coração..."
                  className="w-full p-3.5 rounded-xl bg-purple-50/60 dark:bg-purple-900/35 border border-purple-200 dark:border-purple-700 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setNoteModalDay(null)}
                  className="px-4 py-2 rounded-xl text-sm font-medium hover:bg-purple-50 dark:hover:bg-purple-900/50 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={saveNote}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-purple-700 hover:bg-purple-800 text-white transition flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Salvar reflexão
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default App;
