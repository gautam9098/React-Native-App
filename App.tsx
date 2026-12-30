import React, {useEffect, useState, createContext, useContext} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  StatusBar,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import {NavigationContainer} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

// ---------------- TYPES ----------------

type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

type Account = {
  name: string;
  email: string;
  password: string;
};

type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Dashboard: undefined;
  Users: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const ACCOUNTS_KEY = '@demo_accounts';
const USERS_KEY = '@demo_users';
const SESSION_KEY = '@demo_session';

// ---------------- AUTH CONTEXT ----------------

const AuthContext = createContext({
  setSession: (email: string | null) => {},
});

// ---------------- STORAGE HELPERS ----------------

const getAccounts = async (): Promise<Account[]> => {
  const data = await AsyncStorage.getItem(ACCOUNTS_KEY);
  return data ? JSON.parse(data) : [];
};

const getUsers = async (): Promise<User[]> => {
  const data = await AsyncStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveUsers = async (users: User[]) => {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// ---------------- REUSABLE INPUT ----------------

const Input = ({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = 'default',
}: any) => (
  <TextInput
    style={styles.input}
    placeholder={placeholder}
    placeholderTextColor="#9299A8"
    value={value}
    onChangeText={onChangeText}
    secureTextEntry={secureTextEntry}
    keyboardType={keyboardType}
    autoCapitalize="none"
  />
);

// ---------------- BUTTON ----------------

const PrimaryButton = ({title, onPress}: any) => (
  <TouchableOpacity style={styles.primaryButton} onPress={onPress}>
    <Text style={styles.primaryButtonText}>{title}</Text>
  </TouchableOpacity>
);

// ---------------- LOGIN SCREEN ----------------

type LoginProps = NativeStackScreenProps<RootStackParamList, 'Login'>;

const LoginScreen = ({navigation}: LoginProps) => {
  const {setSession} = useContext(AuthContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Required', 'Please enter email and password.');
      return;
    }

    try {
      setLoading(true);

      const accounts = await getAccounts();

      const account = accounts.find(
        item =>
          item.email.toLowerCase() === email.trim().toLowerCase() &&
          item.password === password,
      );

      if (!account) {
        Alert.alert('Login failed', 'Invalid email or password.');
        return;
      }

      await AsyncStorage.setItem(SESSION_KEY, account.email);
      setSession(account.email);
    } catch {
      Alert.alert('Error', 'Unable to login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.authContainer}>
      <StatusBar backgroundColor="#F4F6FC" barStyle="dark-content" />

      <View style={styles.logoCircle}>
        <Text style={styles.logoText}>D</Text>
      </View>

      <Text style={styles.heading}>Welcome Back!</Text>
      <Text style={styles.subheading}>Login to continue to your dashboard</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Email Address</Text>
        <Input
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <Text style={styles.label}>Password</Text>
        <Input
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <PrimaryButton
          title={loading ? 'Please wait...' : 'Login'}
          onPress={login}
        />

        <View style={styles.bottomText}>
          <Text style={styles.normalText}>Don't have an account? </Text>
          <Text
            style={styles.link}
            onPress={() => navigation.navigate('Signup')}>
            Sign Up
          </Text>
        </View>
      </View>
    </View>
  );
};

// ---------------- SIGNUP SCREEN ----------------

type SignupProps = NativeStackScreenProps<RootStackParamList, 'Signup'>;

const SignupScreen = ({navigation}: SignupProps) => {
  const {setSession} = useContext(AuthContext);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const signup = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Required', 'Please fill in all fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Password', 'Password must be at least 6 characters.');
      return;
    }

    try {
      setLoading(true);

      const accounts = await getAccounts();

      const exists = accounts.some(
        item => item.email.toLowerCase() === email.trim().toLowerCase(),
      );

      if (exists) {
        Alert.alert('Account exists', 'This email is already registered.');
        return;
      }

      const newAccount: Account = {
        name: name.trim(),
        email: email.trim(),
        password,
      };

      await AsyncStorage.setItem(
        ACCOUNTS_KEY,
        JSON.stringify([...accounts, newAccount]),
      );

      // Also add the account to the user management list.
      const users = await getUsers();

      const newUser: User = {
        id: Date.now().toString(),
        name: name.trim(),
        email: email.trim(),
        phone: '',
      };

      await saveUsers([...users, newUser]);

      await AsyncStorage.setItem(SESSION_KEY, newAccount.email);
      setSession(newAccount.email);
    } catch {
      Alert.alert('Error', 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.authContainer}>
      <Text style={styles.heading}>Create Account</Text>
      <Text style={styles.subheading}>Sign up to get started</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Full Name</Text>
        <Input
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Email Address</Text>
        <Input
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <Text style={styles.label}>Password</Text>
        <Input
          placeholder="Minimum 6 characters"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <PrimaryButton
          title={loading ? 'Creating...' : 'Create Account'}
          onPress={signup}
        />

        <View style={styles.bottomText}>
          <Text style={styles.normalText}>Already have an account? </Text>
          <Text
            style={styles.link}
            onPress={() => navigation.navigate('Login')}>
            Login
          </Text>
        </View>
      </View>
    </View>
  );
};

// ---------------- DASHBOARD SCREEN ----------------

type DashboardProps = NativeStackScreenProps<
  RootStackParamList,
  'Dashboard'
>;

const DashboardScreen = ({navigation}: DashboardProps) => {
  const {setSession} = useContext(AuthContext);
  const [users, setUsers] = useState<User[]>([]);

  const loadUsers = async () => {
    const data = await getUsers();
    setUsers(data);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadUsers);
    loadUsers();
    return unsubscribe;
  }, [navigation]);

  const logout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem(SESSION_KEY);
          setSession(null);
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.dashboard}>
      <View style={styles.dashboardHeader}>
        <View>
          <Text style={styles.dashboardTitle}>Dashboard</Text>
          <Text style={styles.dashboardSubtitle}>Welcome to your app!</Text>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeTitle}>Hello, Welcome!</Text>
        <Text style={styles.welcomeDescription}>
          Manage your users from one place.
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{users.length}</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>1</Text>
          <Text style={styles.statLabel}>Admin Account</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => navigation.navigate('Users')}>
        <View style={styles.actionIcon}>
          <Text style={styles.actionIconText}>U</Text>
        </View>

        <View style={{flex: 1}}>
          <Text style={styles.actionTitle}>Manage Users</Text>
          <Text style={styles.actionDescription}>
            Add, edit, view and delete users
          </Text>
        </View>

        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>About this demo</Text>
        <Text style={styles.infoDescription}>
          Your account and user records are saved locally on this device using
          AsyncStorage.
        </Text>
      </View>
    </ScrollView>
  );
};

// ---------------- USERS CRUD SCREEN ----------------

const UsersScreen = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch {
      Alert.alert('Error', 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setEditingId(null);
  };

  const saveUser = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Required', 'Name and email are required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    const duplicate = users.some(
      user =>
        user.email.toLowerCase() === email.trim().toLowerCase() &&
        user.id !== editingId,
    );

    if (duplicate) {
      Alert.alert('Duplicate email', 'A user with this email already exists.');
      return;
    }

    try {
      let updatedUsers: User[];

      if (editingId) {
        updatedUsers = users.map(user =>
          user.id === editingId
            ? {
                ...user,
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
              }
            : user,
        );
      } else {
        const newUser: User = {
          id: Date.now().toString(),
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
        };

        updatedUsers = [...users, newUser];
      }

      await saveUsers(updatedUsers);
      setUsers(updatedUsers);
      resetForm();

      Alert.alert('Success', editingId ? 'User updated.' : 'User added.');
    } catch {
      Alert.alert('Error', 'Unable to save user.');
    }
  };

  const editUser = (user: User) => {
    setEditingId(user.id);
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone);
  };

  const deleteUser = (id: string) => {
    Alert.alert('Delete User', 'Are you sure you want to delete this user?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const updatedUsers = users.filter(user => user.id !== id);
            await saveUsers(updatedUsers);
            setUsers(updatedUsers);

            if (editingId === id) {
              resetForm();
            }
          } catch {
            Alert.alert('Error', 'Unable to delete user.');
          }
        },
      },
    ]);
  };

  const renderUser = ({item}: {item: User}) => (
    <View style={styles.userCard}>
      <View style={styles.userAvatar}>
        <Text style={styles.avatarText}>
          {item.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={{flex: 1}}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
        <Text style={styles.userPhone}>{item.phone || 'No phone number'}</Text>
      </View>

      <View style={styles.userActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => editUser(item)}>
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteUser(item.id)}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.usersContainer}>
      <Text style={styles.usersTitle}>User Management</Text>
      <Text style={styles.usersSubtitle}>
        Manage your application users
      </Text>

      <View style={styles.crudForm}>
        <Text style={styles.formTitle}>
          {editingId ? 'Update User' : 'Add New User'}
        </Text>

        <Input
          placeholder="Full name"
          value={name}
          onChangeText={setName}
        />

        <Input
          placeholder="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <Input
          placeholder="Phone number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        <PrimaryButton
          title={editingId ? 'Update User' : 'Add User'}
          onPress={saveUser}
        />

        {editingId && (
          <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
            <Text style={styles.cancelText}>Cancel Editing</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.sectionTitle}>All Users ({users.length})</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#5146E5" />
      ) : (
        <FlatList
          data={users}
          keyExtractor={item => item.id}
          renderItem={renderUser}
          contentContainerStyle={{paddingBottom: 30}}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No users found. Add a user!</Text>
          }
        />
      )}
    </View>
  );
};

// ---------------- MAIN APP ----------------

const AuthStack = () => (
  <Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
  </Stack.Navigator>
);

const AppStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: {backgroundColor: '#FFFFFF'},
      headerTintColor: '#20243A',
      headerTitleStyle: {fontWeight: '700'},
      contentStyle: {backgroundColor: '#F4F6FC'},
    }}>
    <Stack.Screen
      name="Dashboard"
      component={DashboardScreen}
      options={{headerShown: false}}
    />
    <Stack.Screen
      name="Users"
      component={UsersScreen}
      options={{title: 'User Management'}}
    />
  </Stack.Navigator>
);

const App = () => {
  const [session, setSession] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const savedSession = await AsyncStorage.getItem(SESSION_KEY);
        setSession(savedSession);
      } catch {
        setSession(null);
      } finally {
        setChecking(false);
      }
    };

    checkSession();
  }, []);

  if (checking) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#5146E5" />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={{setSession}}>
      <NavigationContainer>
        {session ? <AppStack /> : <AuthStack />}
      </NavigationContainer>
    </AuthContext.Provider>
  );
};

export default App;

// ---------------- STYLES ----------------

const styles = StyleSheet.create({
  authContainer: {
    flex: 1,
    backgroundColor: '#F4F6FC',
    justifyContent: 'center',
    paddingHorizontal: 25,
  },
  logoCircle: {
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: '#5146E5',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 25,
  },
  logoText: {
    fontSize: 35,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  heading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#20243A',
    textAlign: 'center',
  },
  subheading: {
    fontSize: 14,
    color: '#81889B',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 30,
  },
  form: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 20,
  },
  label: {
    color: '#343A50',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 10,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#E4E7F0',
    borderRadius: 12,
    paddingHorizontal: 15,
    color: '#20243A',
    backgroundColor: '#FAFBFE',
    fontSize: 14,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#5146E5',
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  bottomText: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
  },
  normalText: {
    color: '#858B9C',
    fontSize: 14,
  },
  link: {
    color: '#5146E5',
    fontWeight: 'bold',
    fontSize: 14,
  },
  dashboard: {
    flex: 1,
    backgroundColor: '#F4F6FC',
    padding: 20,
  },
  dashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },
  dashboardTitle: {
    fontSize: 27,
    color: '#20243A',
    fontWeight: 'bold',
  },
  dashboardSubtitle: {
    color: '#858B9C',
    marginTop: 5,
  },
  logoutButton: {
    backgroundColor: '#FCE8E8',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  logoutText: {
    color: '#D94343',
    fontWeight: 'bold',
  },
  welcomeCard: {
    backgroundColor: '#5146E5',
    padding: 24,
    borderRadius: 20,
    marginTop: 25,
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  welcomeDescription: {
    color: '#E2DFFF',
    fontSize: 14,
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
  },
  statNumber: {
    fontSize: 27,
    color: '#5146E5',
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#858B9C',
    fontSize: 12,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 19,
    color: '#20243A',
    fontWeight: 'bold',
    marginTop: 28,
    marginBottom: 15,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 16,
  },
  actionIcon: {
    width: 45,
    height: 45,
    backgroundColor: '#EDEBFF',
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  actionIconText: {
    color: '#5146E5',
    fontSize: 20,
    fontWeight: 'bold',
  },
  actionTitle: {
    color: '#20243A',
    fontSize: 15,
    fontWeight: 'bold',
  },
  actionDescription: {
    color: '#858B9C',
    fontSize: 12,
    marginTop: 5,
  },
  arrow: {
    fontSize: 30,
    color: '#858B9C',
  },
  infoCard: {
    backgroundColor: '#EDEBFF',
    padding: 18,
    borderRadius: 15,
    marginTop: 20,
    marginBottom: 30,
  },
  infoTitle: {
    color: '#5146E5',
    fontSize: 15,
    fontWeight: 'bold',
  },
  infoDescription: {
    color: '#66628A',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  usersContainer: {
    flex: 1,
    padding: 18,
    backgroundColor: '#F4F6FC',
  },
  usersTitle: {
    color: '#20243A',
    fontSize: 25,
    fontWeight: 'bold',
  },
  usersSubtitle: {
    color: '#858B9C',
    marginTop: 5,
    marginBottom: 18,
  },
  crudForm: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 16,
  },
  formTitle: {
    fontSize: 18,
    color: '#20243A',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  cancelButton: {
    alignItems: 'center',
    padding: 12,
  },
  cancelText: {
    color: '#5146E5',
    fontWeight: '600',
  },
  userCard: {
    backgroundColor: '#FFFFFF',
    padding: 13,
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 43,
    height: 43,
    backgroundColor: '#EDEBFF',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#5146E5',
    fontSize: 18,
    fontWeight: 'bold',
  },
  userName: {
    color: '#20243A',
    fontWeight: 'bold',
    fontSize: 14,
  },
  userEmail: {
    color: '#858B9C',
    fontSize: 11,
    marginTop: 4,
  },
  userPhone: {
    color: '#858B9C',
    fontSize: 11,
    marginTop: 3,
  },
  userActions: {
    alignItems: 'flex-end',
    gap: 7,
  },
  editButton: {
    backgroundColor: '#EDEBFF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 7,
  },
  editText: {
    color: '#5146E5',
    fontSize: 11,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#FCE8E8',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 7,
  },
  deleteText: {
    color: '#D94343',
    fontSize: 11,
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#858B9C',
    textAlign: 'center',
    marginTop: 25,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6FC',
  },
});