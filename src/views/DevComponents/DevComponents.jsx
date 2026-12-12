import React, { useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import { PageHeader } from '../../layout/PageHeader';
import { Button, IconButton } from '../../components/Button/Button';
import { TextField } from '../../components/TextField/TextField';
import { Select } from '../../components/Select/Select';
import { NumberStepper } from '../../components/NumberStepper/NumberStepper';
import { DatePicker } from '../../components/DatePicker/DatePicker';
import { Badge, Chip } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { BookCover } from '../../components/BookCover/BookCover';
import { LibraryCard } from '../../components/LibraryCard/LibraryCard';
import { Tabs } from '../../components/Tabs/Tabs';
import { Stepper } from '../../components/Stepper/Stepper';
import { ProgressBar } from '../../components/ProgressBar/ProgressBar';
import { EmptyState, Skeleton } from '../../components/EmptyState/EmptyState';
import { useToast } from '../../controller/useToast';

export function DevComponents() {
  const { showToast } = useToast();
  const [text, setText] = useState('');
  const [copies, setCopies] = useState(3);
  const [tab, setTab] = useState('one');
  const [date, setDate] = useState('2026-12-25');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <PageHeader title="Component Library Showcase" subtitle="All Design System primitives & states (§6.7)" />

      <Card>
        <h2 className="display-h2" style={{ marginBottom: 'var(--space-3)' }}>Buttons & Badges</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
          <Button icon={Plus} shortcut="I">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button loading>Loading</Button>
          <Button disabled disabledReason="No copies available">Disabled</Button>
          <IconButton icon={BookOpen} label="Book icon" />
          <Button variant="secondary" onClick={() => showToast({ title: 'Sample toast message', type: 'success' })}>
            Trigger Toast
          </Button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          <Badge variant="success">Available</Badge>
          <Badge variant="warning">Due soon</Badge>
          <Badge variant="danger">Overdue 6 days</Badge>
          <Badge variant="info">On loan</Badge>
          <Badge variant="hold">Reserved</Badge>
          <Chip selected>Selected filter</Chip>
          <Chip onRemove={() => {}}>Removable chip</Chip>
        </div>
      </Card>

      <Card>
        <h2 className="display-h2" style={{ marginBottom: 'var(--space-3)' }}>Form Controls</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-4)' }}>
          <TextField label="Default input" value={text} onChange={(e) => setText(e.target.value)} hint="Helpful field hint" />
          <TextField label="Valid input" value="978-0-06-231500-7" readOnly valid />
          <TextField label="Error input" value="bad" readOnly error="Check digit does not match. Check the last digit." />
          <Select label="Category" options={[{ value: 'fiction', label: 'Fiction' }, { value: 'computing', label: 'Computing' }]} />
          <NumberStepper label="Copies" value={copies} onChange={setCopies} />
          <DatePicker label="Due date" value={date} onChange={setDate} />
        </div>
      </Card>

      <Card>
        <h2 className="display-h2" style={{ marginBottom: 'var(--space-3)' }}>Domain Components & Navigation</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-5)', alignItems: 'flex-start' }}>
          <BookCover book={{ title: 'The Alchemist', authors: ['Paulo Coelho'], category: 'fiction' }} />
          <div style={{ width: 280 }}>
            <LibraryCard
              member={{ id: 'M-0042', firstName: 'Hamza', lastName: 'Raza', type: 'student', programme: 'BS Computer Science' }}
              stats={{ activeCount: 1, overdueCount: 0, totalFine: 0 }}
            />
          </div>
          <div style={{ flex: 1, minWidth: 260, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Tabs activeKey={tab} onChange={setTab} tabs={[{ key: 'one', label: 'Tab One', count: 4 }, { key: 'two', label: 'Tab Two' }]} />
            <Stepper currentIndex={1} steps={[{ label: 'Member', summary: 'Hamza' }, { label: 'Book' }, { label: 'Confirm' }]} />
            <ProgressBar value={9} max={14} label="9 of 14 days elapsed" />
            <Skeleton height={24} />
          </div>
        </div>
      </Card>

      <EmptyState title="Empty state example" description="Explains why nothing is shown and offers a clear next action." actions={<Button>Add item</Button>} />
    </div>
  );
}
