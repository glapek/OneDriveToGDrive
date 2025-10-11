# 🎨 Style Migration Guide

## Mapping: Old CSS → New CSS

### Buttons

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| `button` | `.btn .btn-primary` | Default blue button |
| `.btn-transfer` | `.btn .btn-success` | Green button |
| `.btn-delete` | `.btn .btn-danger` | Red button |
| `.btn-cancel` | `.btn .btn-secondary` | Gray button |
| - | `.btn .btn-ghost` | Transparent button |
| - | `.btn .btn-sm` | Small size |
| - | `.btn .btn-lg` | Large size |

**Example:**
```jsx
// OLD:
<button className="button">Click</button>

// NEW:
<button className="btn btn-primary">Click</button>
<button className="btn btn-success btn-lg">Transfer</button>
```

---

### Inputs

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| `input[type="text"]` | `.input` | Modern input with focus states |
| `select` | `.select` | Modern select dropdown |
| `input[type="checkbox"]` | `.checkbox` | Custom styled checkbox |
| - | `.input-group` | Wrapper dla label + input |
| - | `.input-label` | Label styling (uppercase, small) |

**Example:**
```jsx
// OLD:
<div>
  <label>Name:</label>
  <input type="text" />
</div>

// NEW:
<div className="input-group">
  <label className="input-label">Name</label>
  <input className="input" type="text" />
</div>
```

---

### Cards/Panels

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| `.panel` | `.card` | Main container |
| `.panel-header` | `.card-header` | Header section |
| `.panel-body` | `.card-body` | Content section |
| - | `.card:hover` | Automatic hover lift effect |

**Example:**
```jsx
// OLD:
<div className="panel">
  <div className="panel-header">Title</div>
  <div className="panel-body">Content</div>
</div>

// NEW:
<div className="card">
  <div className="card-header">Title</div>
  <div className="card-body">Content</div>
</div>
```

---

### Modals

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| `.modal-overlay` | `.modal-backdrop` | Backdrop z blur |
| `.modal` | `.modal` | Modal container |
| `.modal-title` | `.modal-title` | Title in header |
| - | `.modal-header` | Header section (NEW) |
| - | `.modal-body` | Body section (NEW) |
| - | `.modal-footer` | Footer with buttons (NEW) |
| - | `.modal-close` | Close button (✕) |

**Example:**
```jsx
// OLD:
<div className="modal-overlay">
  <div className="modal">
    <h2>Title</h2>
    <p>Content</p>
    <button>Close</button>
  </div>
</div>

// NEW:
<div className="modal-backdrop">
  <div className="modal">
    <div className="modal-header">
      <h2 className="modal-title">Title</h2>
      <button className="modal-close">✕</button>
    </div>
    <div className="modal-body">
      <p>Content</p>
    </div>
    <div className="modal-footer">
      <button className="btn btn-primary">OK</button>
    </div>
  </div>
</div>
```

---

### Progress Bars

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| `.progress` | `.progress-bar` | Container |
| `.progress-bar` | `.progress-fill` | Fill element |
| - | `.progress-text` | Text below bar |
| - | `.progress-container` | Wrapper (NEW) |

**Example:**
```jsx
// OLD:
<div className="progress">
  <div className="progress-bar" style={{ width: '50%' }} />
</div>

// NEW:
<div className="progress-container">
  <div className="progress-bar">
    <div className="progress-fill" style={{ width: '50%' }} />
  </div>
  <div className="progress-text">50% complete</div>
</div>
```

---

### File Lists

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| `.file-panel` | `.file-panel` | SAME - no change |
| `.file-list` | `.file-list` | SAME |
| `.file-row` | `.file-row` | SAME |
| `.file-name` | `.file-name` | SAME |
| `.file-icon` | `.file-icon` | SAME |
| `.file-actions` | `.file-actions` | SAME |
| - | `.file-size` | File size text (NEW) |
| - | `.file-info` | File info wrapper (NEW) |

**No changes needed!** File list classes są takie same.

---

### Badges/Tags

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| `.badge` | `.badge` | Base badge |
| `.badge-success` | `.badge-success` | Green badge |
| `.badge-error` | `.badge-error` | Red badge |
| - | `.badge-warning` | Orange badge (NEW) |
| - | `.badge-info` | Blue badge (NEW) |

**Example:**
```jsx
// OLD:
<span className="badge badge-success">Online</span>

// NEW (no change):
<span className="badge badge-success">Online</span>
<span className="badge badge-warning">⚠️  Warning</span>
```

---

### Statistics

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| - | `.stats-grid` | Grid container (NEW) |
| - | `.stat-card` | Individual stat (NEW) |
| - | `.stat-label` | Stat label (NEW) |
| - | `.stat-value` | Stat value (NEW) |
| - | `.stat-trend` | Trend indicator (NEW) |

**Example:**
```jsx
// NEW design:
<div className="stats-grid">
  <div className="stat-card">
    <div className="stat-label">Total Transfers</div>
    <div className="stat-value">142</div>
    <div className="stat-trend">+12% this week</div>
  </div>
</div>
```

---

### Tabs

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| - | `.tabs` | Tabs container (NEW) |
| - | `.tab` | Individual tab (NEW) |
| - | `.tab.active` | Active tab (NEW) |

**Example:**
```jsx
// NEW design:
<div className="tabs">
  <button className="tab active">General</button>
  <button className="tab">Advanced</button>
  <button className="tab">About</button>
</div>
```

---

### Grid System

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| - | `.grid` | Grid container (NEW) |
| - | `.grid-2` | 2-column grid (NEW) |
| - | `.grid-3` | 3-column grid (NEW) |

**Example:**
```jsx
// NEW:
<div className="grid grid-2">
  <div>Column 1</div>
  <div>Column 2</div>
</div>
```

---

### Utility Classes

| Old Class | New Class | Notes |
|-----------|-----------|-------|
| - | `.mt-sm`, `.mt-md`, `.mt-lg` | Margin top (NEW) |
| - | `.mb-sm`, `.mb-md`, `.mb-lg` | Margin bottom (NEW) |
| - | `.flex` | Display flex (NEW) |
| - | `.flex-center` | Center content (NEW) |
| - | `.flex-between` | Space between (NEW) |
| - | `.gap-sm`, `.gap-md` | Gap spacing (NEW) |
| - | `.text-center` | Center text (NEW) |
| - | `.hidden` | Hide element (NEW) |

---

## Color Variables Migration

### Old Variables → New Variables

| Old | New | Value |
|-----|-----|-------|
| `--color-primary` | `--primary` | `#007AFF` |
| `--color-success` | `--success` | `#34C759` |
| `--color-danger` | `--danger` | `#FF3B30` |
| `--bg-color` | `--background` | `#F2F2F7` |
| `--text-color` | `--text-primary` | `#000000` |
| - | `--warning` | `#FF9500` (NEW) |
| - | `--secondary` | `#8E8E93` (NEW) |
| - | `--surface` | `#FFFFFF` (NEW) |

**Example:**
```css
/* OLD: */
.my-element {
  color: var(--color-primary);
  background: var(--bg-color);
}

/* NEW: */
.my-element {
  color: var(--primary);
  background: var(--background);
}
```

---

## Typography Migration

### Font Families

```css
/* OLD: */
font-family: Arial, sans-serif;

/* NEW: */
font-family: var(--font-family);
/* = -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', 'Roboto', sans-serif */

/* For code/monospace: */
font-family: var(--font-mono);
/* = 'SF Mono', 'Monaco', 'Menlo', monospace */
```

### Font Weights

| Old | New | Usage |
|-----|-----|-------|
| `font-weight: normal` | `font-weight: 400` | Body text |
| `font-weight: bold` | `font-weight: 500` | Buttons, labels |
| - | `font-weight: 600` | Headers |
| - | `font-weight: 700` | Main titles |

---

## Animations Migration

### Transitions

```css
/* OLD: */
transition: all 0.3s ease;

/* NEW: */
transition: all var(--transition-base);
/* = 250ms cubic-bezier(0.4, 0, 0.2, 1) */

/* Fast transition: */
transition: all var(--transition-fast);
/* = 150ms cubic-bezier(0.4, 0, 0.2, 1) */

/* Slow transition: */
transition: all var(--transition-slow);
/* = 350ms cubic-bezier(0.4, 0, 0.2, 1) */
```

### Shadows

```css
/* OLD: */
box-shadow: 0 2px 8px rgba(0,0,0,0.1);

/* NEW: */
box-shadow: var(--shadow-sm);  /* Light shadow */
box-shadow: var(--shadow-md);  /* Medium shadow */
box-shadow: var(--shadow-lg);  /* Large shadow */
box-shadow: var(--shadow-xl);  /* Extra large shadow */
```

### Border Radius

```css
/* OLD: */
border-radius: 4px;

/* NEW: */
border-radius: var(--radius-sm);   /* 6px */
border-radius: var(--radius-md);   /* 10px - cards, inputs */
border-radius: var(--radius-lg);   /* 14px - large cards */
border-radius: var(--radius-xl);   /* 18px - modals */
border-radius: var(--radius-full); /* 9999px - buttons, badges */
```

---

## Dark Mode Support

### Automatic Dark Mode

Nowy CSS automatycznie wspiera dark mode przez `@media (prefers-color-scheme: dark)`.

**Zmienne które się zmieniają:**

| Variable | Light Mode | Dark Mode |
|----------|------------|-----------|
| `--background` | `#F2F2F7` | `#000000` |
| `--surface` | `#FFFFFF` | `#1C1C1E` |
| `--text-primary` | `#000000` | `#FFFFFF` |
| `--text-secondary` | `#3C3C43` | `#E5E5EA` |
| `--border` | `rgba(0,0,0,0.08)` | `rgba(255,255,255,0.12)` |

**Nie potrzebujesz nic robić** - dark mode działa automatycznie!

---

## Component-by-Component Checklist

### ✅ No Changes Needed
- `FileList.jsx` - klasy pozostają takie same
- `PreviewModal.jsx` - tylko `.modal-backdrop` → `.modal-backdrop` (bez zmian)
- `SelectedPanel.jsx` - używa `.card`, `.badge` (bez zmian)

### ⚠️  Minor Changes
- `LoginForm.jsx` - dodaj `.input-group`, `.input-label`
- `ConfigPanel.jsx` - **REMOVE** (zamieniony na SettingsModal)
- `StatisticsPanel.jsx` - użyj `.stat-card`, `.stat-value` dla lepszego wyglądu

### 🔄 Moderate Changes
- `TransferPanel.jsx` - dodaj `TransferOptions` component
- `App.jsx` - dodaj header, modals, nowe state

---

## Quick Test Script

```bash
# 1. Backup starych stylów:
cp frontend/src/styles.css frontend/src/styles.css.backup

# 2. Test nowy CSS:
# W App.jsx zamień import:
# import './styles.css'; → import './styles-modern.css';

# 3. Build:
npm run build:frontend

# 4. Start:
node backend/index.js

# 5. Otwórz w przeglądarce i sprawdź:
# - Czy wszystkie elementy są widoczne
# - Czy buttony wyglądają modern
# - Czy modals działają
# - Czy hover effects działają

# 6. Jeśli coś nie działa:
# - Sprawdź console (F12) czy są błędy
# - Porównaj klasy w komponencie vs. CSS
# - Zobacz ten guide dla mappingu

# 7. Jeśli wszystko OK:
rm frontend/src/styles.css.backup
```

---

## Rollback Plan

Jeśli nowy design nie działa:

```bash
# 1. Przywróć stary CSS:
git checkout frontend/src/App.jsx
# (Cofnij import na styles.css)

# 2. Rebuild:
npm run build:frontend

# 3. Restart backend

# Możesz też mieć oba:
# App.jsx: import './styles.css';  # Stary
# App.jsx: import './styles-modern.css';  # Nowy
# I switcha między nimi przez zmianę linii
```
