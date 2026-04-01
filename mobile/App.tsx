import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, Dimensions, Animated, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Font from 'expo-font';
import { Search, Settings, Volume2, Play, Pause, ChevronLeft, Menu, X, Plus, Minus } from 'lucide-react-native';
import axios from 'axios';
import { TajweedText } from './src/components/TajweedText';
import { SurahSearch } from './src/components/SurahSearch';
import { useAudioPlayer } from './src/hooks/useAudioPlayer';
import { initDb, saveSurahs, getStoredSurahs, saveAyahs, getStoredAyahs, Surah, Ayah } from './src/services/storage';

const { width } = Dimensions.get('window');

export default function App() {
  const [fontsLoaded] = Font.useFonts({
    'Amiri': require('./assets/fonts/Amiri-Regular.ttf'), // Assumes font is in assets
    'Inter': require('./assets/fonts/Inter-Regular.ttf'),
  });

  const [theme, setTheme] = useState<'light' | 'dark' | 'sepia'>('light');
  const [fontSize, setFontSize] = useState(24);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [currentSurah, setCurrentSurah] = useState<Surah | null>(null);
  const [ayahs, setAyahs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const sidebarAnim = React.useRef(new Animated.Value(-width * 0.8)).current;

  const { isPlaying, currentIndex, playAyah, togglePlayback } = useAudioPlayer(ayahs, (idx) => {
    // Optionally scroll to ayah
  });

  useEffect(() => {
    const bootstrap = async () => {
      await initDb();
      const stored = await getStoredSurahs();
      if (stored.length > 0) {
        setSurahs(stored);
        selectSurah(stored[0]);
      } else {
        const res = await axios.get('https://api.alquran.cloud/v1/surah');
        setSurahs(res.data.data);
        await saveSurahs(res.data.data);
        selectSurah(res.data.data[0]);
      }
      setLoading(false);
    }
    bootstrap();
  }, []);

  const selectSurah = async (surah: Surah) => {
    setCurrentSurah(surah);
    setLoading(true);
    setIsSidebarOpen(false);
    const storedAyahs = await getStoredAyahs(surah.number);
    if (storedAyahs.length > 0) {
      setAyahs(storedAyahs);
    } else {
      try {
        const tajweedRes = await axios.get(`https://api.alquran.cloud/v1/surah/${surah.number}/quran-tajweed`);
        const audioRes = await axios.get(`https://api.alquran.cloud/v1/surah/${surah.number}/ar.alafasy`);
        const result = tajweedRes.data.data.ayahs.map((t: any, idx: number) => ({
          ...t,
          audio: audioRes.data.data.ayahs[idx].audio
        }));
        setAyahs(result);
        await saveAyahs(surah.number, result);
      } catch (err) { console.error(err); }
    }
    setLoading(false);
  };

  const toggleSidebar = () => {
    const toValue = isSidebarOpen ? -width * 0.8 : 0;
    Animated.spring(sidebarAnim, { toValue, useNativeDriver: true }).start();
    setIsSidebarOpen(!isSidebarOpen);
  };

  const getThemeBg = () => {
    if (theme === 'dark') return 'bg-[#111827]';
    if (theme === 'sepia') return 'bg-[#f4ecd8]';
    return 'bg-white';
  };

  const getThemeText = () => {
    if (theme === 'dark') return 'text-gray-100';
    if (theme === 'sepia') return 'text-[#5b4636]';
    return 'text-gray-900';
  };

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView className={`flex-1 ${getThemeBg()}`}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

      {/* Header */}
      <View className="px-5 py-4 flex-row items-center justify-between border-b border-gray-200 dark:border-gray-800">
        <TouchableOpacity onPress={toggleSidebar}>
          <Menu size={24} color={theme === 'dark' ? 'white' : 'black'} />
        </TouchableOpacity>
        <Text className={`text-xl font-bold ${getThemeText()}`}>{currentSurah?.englishName || "Loading..."}</Text>
        <TouchableOpacity onPress={() => {}}>
          <Volume2 size={24} color={theme === 'dark' ? 'white' : 'black'} />
        </TouchableOpacity>
      </View>

      {/* Reading Area */}
      <ScrollView className="flex-1 px-5 py-8" contentContainerStyle={{ paddingBottom: 100 }}>
        {loading ? (
          <ActivityIndicator className="mt-20" size="large" />
        ) : (
          ayahs.map((ayah, index) => (
            <TouchableOpacity
               key={index}
               onPress={() => playAyah(index)}
               className={`mb-10 p-4 rounded-xl ${currentIndex === index ? 'bg-teal-500/10' : ''}`}
            >
              <View className="flex-row justify-end mb-4">
                <View className="bg-teal-500 rounded-full w-8 h-8 items-center justify-center">
                  <Text className="text-white text-xs font-bold">{ayah.numberInSurah}</Text>
                </View>
              </View>
              <TajweedText
                html={ayah.text}
                fontSize={fontSize}
                color={theme === 'dark' ? '#f9fafb' : theme === 'sepia' ? '#5b4636' : '#1f2937'}
              />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Sidebar - Abs Positioning */}
      <Animated.View
        style={{ transform: [{ translateX: sidebarAnim }], width: width * 0.8 }}
        className="absolute top-0 bottom-0 left-0 bg-[#1f2937] z-50 shadow-2xl"
      >
        <View className="p-6 pt-12 flex-1">
          <View className="mb-8 flex-row items-center justify-between">
            <Text className="text-white text-2xl font-bold">Surahs</Text>
            <TouchableOpacity onPress={toggleSidebar}><X color="white" size={24}/></TouchableOpacity>
          </View>
          <SurahSearch surahs={surahs} onSelect={selectSurah} />
        </View>
      </Animated.View>

      {/* Bottom Controls */}
      <View className="absolute bottom-6 left-5 right-5 flex-row items-center justify-between bg-teal-500 rounded-2xl p-4 shadow-lg">
        <View className="flex-row gap-4">
          <TouchableOpacity onPress={() => setTheme('light')} className={`w-8 h-8 rounded-full border-2 border-white ${theme === 'light' ? 'bg-white' : ''}`} />
          <TouchableOpacity onPress={() => setTheme('dark')} className={`w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-900 ${theme === 'dark' ? 'border-white' : ''}`} />
          <TouchableOpacity onPress={() => setTheme('sepia')} className={`w-8 h-8 rounded-full border-2 border-[#a8947b] bg-[#f4ecd8] ${theme === 'sepia' ? 'border-[#5b4636]' : ''}`} />
        </View>

        <TouchableOpacity onPress={togglePlayback} className="bg-white/20 p-3 rounded-full">
          {isPlaying ? <Pause color="white" fill="white" size={32}/> : <Play color="white" fill="white" size={32}/>}
        </TouchableOpacity>

        <View className="flex-row items-center gap-3">
          <TouchableOpacity onPress={() => setFontSize(f => Math.max(16, f-2))}><Minus color="white" size={24}/></TouchableOpacity>
          <Text className="text-white font-bold">{fontSize}</Text>
          <TouchableOpacity onPress={() => setFontSize(f => Math.min(48, f+2))}><Plus color="white" size={24}/></TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
