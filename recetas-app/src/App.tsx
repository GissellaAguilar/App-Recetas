import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import { ScrollToTop } from './components/ScrollToTop';
import { BottomNav } from './components/BottomNav';
import { HomePage } from './pages/HomePage';
import { RecipesHubPage } from './pages/RecipesHubPage';
import { UserProfilePage } from './pages/UserProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { RecipeFormPage } from './pages/RecipeFormPage';
import { WelcomeAuthPage } from './pages/WelcomeAuthPage';
import { authService } from './services/authService';

const App: React.FC = () => {
  const [authReady, setAuthReady] = useState(authService.isAuthReady());
  const [isAuth, setIsAuth] = useState(authService.isAuthenticated());

  useEffect(() => {
    if (!authReady) {
      authService.waitForAuthReady().then(() => {
        setAuthReady(true);
        setIsAuth(authService.isAuthenticated());
      });
    }

    const unsub = authService.subscribe(() => {
      setAuthReady(authService.isAuthReady());
      setIsAuth(authService.isAuthenticated());
    });

    return () => unsub();
  }, [authReady]);

  // Pantalla de carga mientras se verifica la sesión inicial de Firebase
  if (!authReady) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--color-bg, #f8fafc)',
          color: 'var(--color-text, #1e293b)'
        }}
      >
        <div
          style={{
            fontSize: '3.5rem',
            marginBottom: '16px'
          }}
        >
          🍳
        </div>
        <p style={{ fontWeight: '600', opacity: 0.75, fontSize: '0.95rem' }}>
          Cargando Recetas Perfectas...
        </p>
      </div>
    );
  }

  // Si no hay cuenta autenticada, mostrar Introducción + Iniciar Sesión / Crear Cuenta
  if (!isAuth) {
    return <WelcomeAuthPage />;
  }

  return (
    <Router>
      <ScrollToTop />
      <Switch>
        <Route exact path="/" component={HomePage} />
        <Route exact path="/recetas" component={RecipesHubPage} />
        <Route exact path="/favoritas" render={() => <Redirect to="/recetas" />} />
        <Route exact path="/perfil/:uid" component={UserProfilePage} />
        <Route exact path="/configuracion" component={SettingsPage} />
        <Route exact path="/receta/nueva" component={RecipeFormPage} />
        <Route exact path="/receta/editar/:id" component={RecipeFormPage} />
        <Route exact path="/receta/:id" component={RecipeDetailPage} />
        <Route render={() => <Redirect to="/" />} />
      </Switch>
      {/* Barra de navegación inferior montada a nivel global para estar siempre presente en usuarios autenticados */}
      <BottomNav />
    </Router>
  );
};

export default App;
