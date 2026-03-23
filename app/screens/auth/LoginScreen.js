// /app/auth/LoginScreen.js
/*
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet,Button, Alert } from 'react-native';
import { auth } from '../../services/firebaseConfig';
import { signInWithEmailAndPassword } from '@firebase/auth';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    signInWithEmailAndPassword(auth, email, password)
      .then(() => navigation.replace('Main'))
      .catch(error => Alert.alert('Ошибка входа', error.message));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Вход</Text>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
      />
      <TextInput
        placeholder="Пароль"
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
      />
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Войдите!!!</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>Нет аккаунта? Зарегистрируйтесь</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 28, marginBottom: 20, textAlign: 'center', fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 10, padding: 10, marginBottom: 10 },
  button: { backgroundColor: '#4caf50', padding: 15, borderRadius: 10 },
  buttonText: { color: '#fff', textAlign: 'center', fontSize: 16 },
  link: { color: '#2196f3', marginTop: 15, textAlign: 'center' },
});
*/
// /app/auth/LoginScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { auth } from '../../services/firebaseConfig';
import { signInWithEmailAndPassword } from '@firebase/auth';
import Header from '../../components/Header';
import AnimatedButton from '../../components/AnimatedButton';
import { isValidEmail, isValidPassword } from '../../utils/helpers';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    if (!isValidEmail(email)) {
      Alert.alert('Ошибка', 'Введите корректный email');
      return;
    }
    if (!isValidPassword(password)) {
      Alert.alert('Ошибка', 'Пароль должен быть не менее 6 символов');
      return;
    }

    signInWithEmailAndPassword(auth, email, password)
      .then(() => navigation.replace('Main'))
      .catch(error => Alert.alert('Ошибка входа', error.message));
  };

  return (
    <View style={styles.container}>
      <Header title="Вход" />
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        placeholder="Пароль"
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
      />
      <AnimatedButton title="Войти" onPress={handleLogin} />
      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>Нет аккаунта? Зарегистрируйтесь</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 10, padding: 10, marginBottom: 10 },
  link: { color: '#2196f3', marginTop: 15, textAlign: 'center' },
});