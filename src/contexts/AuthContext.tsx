import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { supabase } from '../lib/supabaseClient';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, isAdmin: boolean) => Promise<boolean>;
  signup: (email: string, password: string, name: string, studentId: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        if (session?.user) {
          await loadUserData(session.user.id, session.user.email || '');
        } else {
          setUser(null);
        }
      })();
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await loadUserData(session.user.id, session.user.email || '');
      }
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = async (userId: string, email: string) => {
    try {
      const { data: adminData } = await supabase
        .from('admin')
        .select('*')
        .eq('email', email)
        .maybeSingle();

      if (adminData) {
        setUser({
          id: userId,
          email,
          name: 'Admin',
          studentId: 'ADMIN',
          role: 'admin',
        });
        return;
      }

      const { data: studentData } = await supabase
        .from('students')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (studentData) {
        setUser({
          id: studentData.id,
          email: studentData.email,
          name: studentData.name,
          studentId: studentData.student_id,
          role: 'student',
        });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const login = async (email: string, password: string, isAdmin: boolean): Promise<boolean> => {
    try {
      if (isAdmin) {
        const { data: adminData } = await supabase
          .from('admin')
          .select('*')
          .eq('email', email)
          .maybeSingle();

        if (!adminData) {
          return false;
        }
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        return false;
      }

      if (data.user) {
        await loadUserData(data.user.id, email);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const signup = async (email: string, password: string, name: string, studentId: string): Promise<boolean> => {
    try {
      if (!email.endsWith('@gojan.edu')) {
        return false;
      }

      const { data: existingStudent } = await supabase
        .from('students')
        .select('*')
        .eq('student_id', studentId)
        .maybeSingle();

      if (existingStudent) {
        return false;
      }

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError || !authData.user) {
        console.error('Signup error:', authError);
        return false;
      }

      const { error: insertError } = await supabase
        .from('students')
        .insert({
          id: authData.user.id,
          name,
          email,
          student_id: studentId,
          dept: '',
          year: '',
          has_voted: false,
        });

      if (insertError) {
        console.error('Error inserting student:', insertError);
        return false;
      }

      await loadUserData(authData.user.id, email);
      return true;
    } catch (error) {
      console.error('Signup error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
