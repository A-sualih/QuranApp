import React from 'react';
import { Text, View, StyleSheet } from 'react-native';

interface TajweedPart {
  text: string;
  className?: string;
}

export const TajweedText = ({ html, fontSize, color }: { html: string; fontSize: number; color: string }) => {
  // Simple regex to parse Al-Quran Cloud Tajweed HTML
  // Example: <span class="ghunnah">يَكُونُ</span>
  const parseTajweed = (htmlStr: string) => {
    const parts: TajweedPart[] = [];
    const regex = /<span class="([^"]+)">([^<]+)<\/span>|([^<]+)/g;
    let match;

    while ((match = regex.exec(htmlStr)) !== null) {
      if (match[1]) {
        // Tag match
        parts.push({ className: match[1], text: match[2] });
      } else if (match[3]) {
        // Plain text match
        parts.push({ text: match[3] });
      }
    }
    return parts;
  };

  const getTajweedStyle = (className?: string) => {
    switch (className) {
      case 'ghunnah': return { color: '#2196F3' };
      case 'qalqalah': return { color: '#f44336' };
      case 'ikhfa': return { color: '#9c27b0' };
      case 'iqlab': return { color: '#00bcd4' };
      case 'idgham_with_ghunnah': return { color: '#8bc34a' };
      case 'madd_6': return { color: '#ff5722' };
      case 'madd_4_5': return { color: '#e91e63' };
      case 'madd_2': return { color: '#4caf50' };
      default: return { color };
    }
  };

  const parts = parseTajweed(html);

  return (
    <Text style={{ textAlign: 'right', writingDirection: 'rtl' }}>
      {parts.map((part, index) => (
        <Text
          key={index}
          style={[
            { fontSize, fontFamily: 'Amiri' },
            getTajweedStyle(part.className)
          ]}
        >
          {part.text}
        </Text>
      ))}
    </Text>
  );
};
