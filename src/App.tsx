import React from 'react';
import { AppProvider } from './store/AppContext';
import { Layout } from './components/layout/Layout';
import { MainView } from './components/MainView';

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <MainView />
      </Layout>
    </AppProvider>
  );
}
