import React from 'react';
import { HashRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import { ScrollToTop } from './components/ScrollToTop';
import { BottomNav } from './components/BottomNav';
import { HomePage } from './pages/HomePage';
import { RecipesHubPage } from './pages/RecipesHubPage';
import { UserProfilePage } from './pages/UserProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { RecipeFormPage } from './pages/RecipeFormPage';

const App: React.FC = () => {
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
      {/* Barra de navegación inferior montada a nivel global para estar siempre presente en todas las páginas */}
      <BottomNav />
    </Router>
  );
};

export default App;
