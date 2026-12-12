import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider, useStore } from './model/store';
import { ToastProvider } from './controller/useToast';
import { StudyProvider } from './controller/studyLogger';
import { AmbientSoundProvider } from './controller/ambientAudio';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './layout/AppShell';
import { SignIn } from './views/SignIn/SignIn';
import { Dashboard } from './views/Dashboard/Dashboard';
import { Catalogue } from './views/Catalogue/Catalogue';
import { BookDetails } from './views/BookDetails/BookDetails';
import { BookForm } from './views/BookForm/BookForm';
import { Issue } from './views/Issue/Issue';
import { Return } from './views/Return/Return';
import { Members } from './views/Members/Members';
import { MemberProfile } from './views/MemberProfile/MemberProfile';
import { MyLibrary } from './views/MyLibrary/MyLibrary';
import { Settings } from './views/Settings/Settings';
import { Help } from './views/Help/Help';
import { NotFound } from './views/NotFound/NotFound';
import { DevComponents } from './views/DevComponents/DevComponents';
import { VirtualShelves } from './views/VirtualShelves/VirtualShelves';

function ProtectedShell({ title, roles, render }) {
  const { state } = useStore();
  if (!state.auth) {
    return <Navigate to="/signin" replace />;
  }
  if (roles && !roles.includes(state.auth.role)) {
    return <Navigate to={state.auth.role === 'librarian' ? '/dashboard' : '/my-library'} replace />;
  }
  return <AppShell pageTitle={title}>{render}</AppShell>;
}

function HomeRedirect() {
  const { state } = useStore();
  if (!state.auth) return <Navigate to="/signin" replace />;
  return <Navigate to={state.auth.role === 'librarian' ? '/dashboard' : '/my-library'} replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/signin" element={<SignIn />} />

      <Route
        path="/dashboard"
        element={<ProtectedShell title="Dashboard" roles={['librarian']} render={({ openHelp }) => <Dashboard openHelp={openHelp} />} />}
      />
      <Route
        path="/catalogue"
        element={<ProtectedShell title="Catalogue" render={({ openHelp }) => <Catalogue openHelp={openHelp} />} />}
      />
      <Route
        path="/shelves"
        element={<ProtectedShell title="Virtual Shelves" render={({ openHelp }) => <VirtualShelves openHelp={openHelp} />} />}
      />
      <Route
        path="/books/new"
        element={<ProtectedShell title="Add book" roles={['librarian']} render={({ openHelp }) => <BookForm openHelp={openHelp} />} />}
      />
      <Route
        path="/books/:bookId/edit"
        element={<ProtectedShell title="Edit book" roles={['librarian']} render={({ openHelp }) => <BookForm openHelp={openHelp} />} />}
      />
      <Route
        path="/books/:bookId"
        element={<ProtectedShell title="Book details" render={({ openHelp }) => <BookDetails openHelp={openHelp} />} />}
      />
      <Route
        path="/circulation/issue"
        element={<ProtectedShell title="Issue a book" roles={['librarian']} render={({ openHelp }) => <Issue openHelp={openHelp} />} />}
      />
      <Route
        path="/circulation/return"
        element={<ProtectedShell title="Return books" roles={['librarian']} render={({ openHelp }) => <Return openHelp={openHelp} />} />}
      />
      <Route
        path="/members"
        element={<ProtectedShell title="Members" roles={['librarian']} render={({ openHelp }) => <Members openHelp={openHelp} />} />}
      />
      <Route
        path="/members/:memberId"
        element={<ProtectedShell title="Member profile" roles={['librarian']} render={({ openHelp }) => <MemberProfile openHelp={openHelp} />} />}
      />
      <Route
        path="/my-library"
        element={<ProtectedShell title="My Library" roles={['member']} render={({ openHelp }) => <MyLibrary openHelp={openHelp} />} />}
      />
      <Route
        path="/settings"
        element={<ProtectedShell title="Settings" render={({ openHelp }) => <Settings openHelp={openHelp} />} />}
      />
      <Route
        path="/help"
        element={<ProtectedShell title="Help Center" render={({ openTour }) => <Help openTour={openTour} />} />}
      />
      <Route
        path="/help/:articleId"
        element={<ProtectedShell title="Help article" render={({ openTour }) => <Help openTour={openTour} />} />}
      />
      <Route
        path="/dev/components"
        element={<ProtectedShell title="Component Library" render={() => <DevComponents />} />}
      />
      <Route
        path="*"
        element={<ProtectedShell title="Page not found" render={() => <NotFound />} />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <StoreProvider>
          <ToastProvider>
            <AmbientSoundProvider>
              <StudyProvider>
                <AppRoutes />
              </StudyProvider>
            </AmbientSoundProvider>
          </ToastProvider>
        </StoreProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
