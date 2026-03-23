import React from 'react';
import { View, Text, TouchableOpacity, Linking, ScrollView, StyleSheet } from 'react-native';
import Header from '../components/Header';

export default function HelpScreen({ navigation }) {
  const handleTelegram = () => {
    Linking.openURL('https://t.me/A_D_I_K');
  };

  const handleEmail = () => {
    Linking.openURL('mailto:support@example.com?subject=Вопрос%20по%20приложению');
  };

  return (
    <View style={styles.container}>
      <Header title="Помощь и поддержка" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>📞 Связаться с нами</Text>
        <TouchableOpacity style={styles.button} onPress={handleTelegram}>
          <Text style={styles.buttonText}>Telegram</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={handleEmail}>
          <Text style={styles.buttonText}>Почта</Text>
        </TouchableOpacity>
        <Text style={styles.sectionTitle}>❓ Частые вопросы</Text>
        <Text style={styles.faq}>
          • Как работает бронирование?{"\n"}
          → Вы выбираете парковку и время — и система автоматически резервирует место.{"\n\n"}
          • Могу ли я отменить бронь?{"\n"}
          → Да, но не позднее чем за 30 минут до начала времени бронирования.{"\n\n"}
          • Не пришло уведомление{"\n"}
          → Проверьте, даны ли разрешения на уведомления в настройках телефона.
        </Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Назад</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  button: {
    backgroundColor: 'green',
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16 },
  faq: { fontSize: 14, lineHeight: 22, color: '#444' },
  backButton: {
    backgroundColor: 'green',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 20,
    alignSelf: 'center',
  },
  backButtonText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
  },
});
