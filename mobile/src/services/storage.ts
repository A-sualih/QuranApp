import * as SQLite from 'expo-sqlite';
import { useState, useEffect } from 'react';

const db = SQLite.openDatabaseSync('quran.db');

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  surahNumber: number;
  numberInSurah: number;
  text: string;
  audio: string;
}

export const initDb = async () => {
    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS surahs (
            number INTEGER PRIMARY KEY,
            name TEXT,
            englishName TEXT,
            englishNameTranslation TEXT,
            numberOfAyahs INTEGER,
            revelationType TEXT
        );
        CREATE TABLE IF NOT EXISTS ayahs (
            id TEXT PRIMARY KEY,
            surahNumber INTEGER,
            numberInSurah INTEGER,
            text TEXT,
            audio TEXT
        );
    `);
};

export const saveSurahs = async (surahs: Surah[]) => {
    for (const s of surahs) {
        await db.runAsync(
            `INSERT OR REPLACE INTO surahs (number, name, englishName, englishNameTranslation, numberOfAyahs, revelationType) VALUES (?, ?, ?, ?, ?, ?)`,
            [s.number, s.name, s.englishName, s.englishNameTranslation, s.numberOfAyahs, s.revelationType]
        );
    }
};

export const saveAyahs = async (surahNumber: number, ayahs: Ayah[]) => {
    for (const a of ayahs) {
        await db.runAsync(
            `INSERT OR REPLACE INTO ayahs (id, surahNumber, numberInSurah, text, audio) VALUES (?, ?, ?, ?, ?)`,
            [`${surahNumber}:${a.numberInSurah}`, surahNumber, a.numberInSurah, a.text, a.audio]
        );
    }
};

export const getStoredSurahs = async (): Promise<Surah[]> => {
    return await db.getAllAsync('SELECT * FROM surahs ORDER BY number ASC');
};

export const getStoredAyahs = async (surahNumber: number): Promise<Ayah[]> => {
    return await db.getAllAsync('SELECT * FROM ayahs WHERE surahNumber = ? ORDER BY numberInSurah ASC', [surahNumber]);
};
