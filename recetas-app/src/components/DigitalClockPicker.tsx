import React, { useState, useEffect } from 'react';

interface DigitalClockPickerProps {
  value: string; // ej: "1:20", "0:45"
  onChange: (formattedTime: string) => void;
}

export const DigitalClockPicker: React.FC<DigitalClockPickerProps> = ({ value, onChange }) => {
  // Parsear valor existente "H:MM" o por defecto "0:20"
  const parseTime = (val: string) => {
    if (!val || !val.includes(':')) {
      return { hours: '0', minutes: '20' };
    }
    const [h, m] = val.split(':');
    const parsedH = parseInt(h, 10);
    const parsedM = parseInt(m, 10);
    return {
      hours: isNaN(parsedH) ? '0' : String(parsedH),
      minutes: isNaN(parsedM) ? '00' : String(parsedM).padStart(2, '0')
    };
  };

  const initial = parseTime(value);
  const [hours, setHours] = useState<string>(initial.hours);
  const [minutes, setMinutes] = useState<string>(initial.minutes);

  useEffect(() => {
    if (value && value.includes(':')) {
      const p = parseTime(value);
      setHours(p.hours);
      setMinutes(p.minutes);
    }
  }, [value]);

  const updateFormatted = (newH: string, newM: string) => {
    const cleanH = parseInt(newH, 10);
    const cleanM = parseInt(newM, 10);
    const finalH = isNaN(cleanH) ? 0 : Math.max(0, Math.min(23, cleanH));
    const finalM = isNaN(cleanM) ? 0 : Math.max(0, Math.min(59, cleanM));
    const formatted = `${finalH}:${String(finalM).padStart(2, '0')}`;
    onChange(formatted);
  };

  const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Solo permitir dígitos
    const digitsOnly = e.target.value.replace(/[^0-9]/g, '').slice(0, 2);
    setHours(digitsOnly);
    updateFormatted(digitsOnly || '0', minutes);
  };

  const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Solo permitir dígitos
    const digitsOnly = e.target.value.replace(/[^0-9]/g, '').slice(0, 2);
    setMinutes(digitsOnly);
    updateFormatted(hours, digitsOnly || '0');
  };

  const incrementHours = (delta: number) => {
    const current = parseInt(hours || '0', 10);
    const next = Math.max(0, Math.min(23, current + delta));
    setHours(String(next));
    updateFormatted(String(next), minutes);
  };

  const incrementMinutes = (delta: number) => {
    const current = parseInt(minutes || '0', 10);
    let next = current + delta;
    if (next < 0) next = 55;
    if (next > 59) next = 0;
    const formattedM = String(next).padStart(2, '0');
    setMinutes(formattedM);
    updateFormatted(hours, formattedM);
  };

  return (
    <div className="digital-clock-container">
      {/* Horas */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
        <span className="digital-clock-label">Horas</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            onClick={() => incrementHours(-1)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.9rem', padding: '0 2px' }}
            title="Menos horas"
          >
            ▼
          </button>
          <input
            type="text"
            inputMode="numeric"
            className="digital-clock-input"
            value={hours}
            onChange={handleHoursChange}
            placeholder="0"
            maxLength={2}
          />
          <button
            type="button"
            onClick={() => incrementHours(1)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.9rem', padding: '0 2px' }}
            title="Más horas"
          >
            ▲
          </button>
        </div>
      </div>

      <span className="digital-clock-colon">:</span>

      {/* Minutos */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
        <span className="digital-clock-label">Minutos</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            onClick={() => incrementMinutes(-5)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.9rem', padding: '0 2px' }}
            title="Menos 5 min"
          >
            ▼
          </button>
          <input
            type="text"
            inputMode="numeric"
            className="digital-clock-input"
            value={minutes}
            onChange={handleMinutesChange}
            placeholder="00"
            maxLength={2}
          />
          <button
            type="button"
            onClick={() => incrementMinutes(5)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.9rem', padding: '0 2px' }}
            title="Más 5 min"
          >
            ▲
          </button>
        </div>
      </div>
    </div>
  );
};
