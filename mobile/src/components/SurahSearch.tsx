import React, { useState, useEffect } from 'react';
import { TextInput, View, FlatList, Text, TouchableOpacity } from 'react-native';
import debounce from 'lodash.debounce';

interface Surah {
  number: number;
  name: string;
  englishName: string;
}

export const SurahSearch = ({ surahs, onSelect }: { surahs: Surah[]; onSelect: (s: Surah) => void }) => {
  const [query, setQuery] = useState('');
  const [filtered, setFiltered] = useState(surahs);

  const handleSearch = (text: string) => {
    setQuery(text);
    debouncedSearch(text);
  };

  const debouncedSearch = React.useCallback(
    debounce((text: string) => {
      const results = surahs.filter( (s) =>
        s.name.toLowerCase().includes(text.toLowerCase()) ||
        s.englishName.toLowerCase().includes(text.toLowerCase()) ||
        s.number.toString() === text
      );
      setFiltered(results);
    }, 300),
    [surahs]
  );

  useEffect(() => {
    setFiltered(surahs);
  }, [surahs]);

  return (
    <View className="flex-1">
      <TextInput
        className="p-3 bg-white/10 rounded-lg text-white font-medium"
        placeholder="Search Surah (Name or Number)..."
        placeholderTextColor="#9ca3af"
        value={query}
        onChangeText={handleSearch}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.number.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            className="p-4 border-b border-white/5 flex-row justify-between"
            onPress={() => onSelect(item)}
          >
            <Text className="text-white font-medium">{item.number}. {item.englishName}</Text>
            <Text className="text-white text-lg font-amiri">{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};
