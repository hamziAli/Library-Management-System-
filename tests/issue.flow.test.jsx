import React from 'react';
import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../src/model/store';
import { ToastProvider } from '../src/controller/useToast';
import { AmbientSoundProvider } from '../src/controller/ambientAudio';
import { StudyProvider, computeSusScore } from '../src/controller/studyLogger';
import { AppRoutes } from '../src/App';

function renderApp(initialRoute = '/signin') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <StoreProvider>
        <ToastProvider>
          <AmbientSoundProvider>
            <StudyProvider>
              <AppRoutes />
            </StudyProvider>
          </AmbientSoundProvider>
        </ToastProvider>
      </StoreProvider>
    </MemoryRouter>
  );
}

describe('LibraNest End-to-End UI Flows (React Testing Library)', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('signs in as Demo Librarian and shows Dashboard KPIs & actions', () => {
    renderApp('/signin');
    fireEvent.click(screen.getByRole('button', { name: /demo librarian/i }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Ayesha/i);
    expect(screen.getByText(/Issue a book/i)).toBeInTheDocument();
    expect(screen.getByText(/Return books/i)).toBeInTheDocument();
  });

  it('completes 3-step Issue Wizard for eligible member and handles blocked member', () => {
    renderApp('/signin');
    fireEvent.click(screen.getByRole('button', { name: /demo librarian/i }));

    // Open Issue wizard
    fireEvent.click(screen.getByRole('button', { name: /issue a book/i }));
    expect(screen.getByRole('heading', { name: /Issue a book/i })).toBeInTheDocument();

    // Check blocked member Sara Khan
    const memberInput = screen.getByLabelText(/Scan library card or search member/i);
    fireEvent.change(memberInput, { target: { value: 'sara' } });
    fireEvent.click(screen.getByRole('option', { name: /Sara Khan/i }));
    expect(screen.getByText(/Borrowing paused for Sara/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Go to return/i })).toBeInTheDocument();

    // Switch to eligible member Hamza Raza
    fireEvent.change(memberInput, { target: { value: 'hamza' } });
    fireEvent.click(screen.getByRole('option', { name: /Hamza Raza/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next: Choose book/i }));

    // Step 2: Pick Pride and Prejudice
    const bookInput = screen.getByLabelText(/Scan barcode or search title/i);
    fireEvent.change(bookInput, { target: { value: 'pride' } });
    fireEvent.click(screen.getByRole('option', { name: /Pride and Prejudice/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next: Confirm/i }));

    // Step 3: Confirm issue
    fireEvent.click(screen.getByRole('button', { name: /Issue to Hamza Raza/i }));
    expect(screen.getByText(/Issued "Pride and Prejudice" to Hamza Raza/i)).toBeInTheDocument();
  });

  it('enforces fine decision forcing function on batch return', () => {
    renderApp('/signin');
    fireEvent.click(screen.getByRole('button', { name: /demo librarian/i }));
    fireEvent.click(screen.getByRole('button', { name: /Return books/i }));

    const scanInput = screen.getByLabelText(/Scan a book barcode or search/i);
    fireEvent.change(scanInput, { target: { value: 'LN-00087-2' } });
    fireEvent.click(screen.getByRole('option', { name: /The Design of Everyday Things/i }));

    const completeBtn = screen.getByRole('button', { name: /Complete 1 return/i });
    expect(completeBtn).toBeDisabled();

    fireEvent.click(screen.getByLabelText(/Collected now/i));
    expect(completeBtn).not.toBeDisabled();
    fireEvent.click(completeBtn);
    expect(screen.getByText(/Returned 1 book/i)).toBeInTheDocument();
  });

  it('allows Demo Member to view My Library and renew an eligible book', () => {
    renderApp('/signin');
    fireEvent.click(screen.getByRole('button', { name: /demo member/i }));
    expect(screen.getByRole('heading', { name: /Hi Hamza/i })).toBeInTheDocument();

    const renewButtons = screen.getAllByRole('button', { name: /^Renew$/i });
    fireEvent.click(renewButtons[0]);
    expect(screen.getByText(/Renewed "/i)).toBeInTheDocument();
  });

  it('computes SUS score accurately', () => {
    // All 5s on odd, all 1s on even = 100
    expect(computeSusScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1])).toBe(100);
    // All 3s = 50
    expect(computeSusScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3])).toBe(50);
  });

  it('renders 3D Virtual Library Shelves and allows cursor/click book selection', () => {
    renderApp('/signin');
    fireEvent.click(screen.getByRole('button', { name: /demo librarian/i }));
    fireEvent.click(screen.getByRole('link', { name: /Virtual Shelves/i }));

    expect(screen.getByRole('heading', { name: /Virtual Library Shelves/i })).toBeInTheDocument();

    // Select a book spine by accessible label (e.g. Dune)
    const duneSpineBtn = screen.getByRole('button', { name: /Dune by Frank Herbert/i });
    fireEvent.click(duneSpineBtn);
    expect(duneSpineBtn).toHaveAttribute('aria-pressed', 'true');

    // Toggle Cursor auto-pull mode
    const autoPullBtn = screen.getByRole('button', { name: /Click to pull/i });
    fireEvent.click(autoPullBtn);
    expect(screen.getByRole('button', { name: /Cursor auto-pull: On/i })).toBeInTheDocument();
  });
});
