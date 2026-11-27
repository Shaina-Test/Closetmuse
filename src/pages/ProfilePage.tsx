import { useState, useEffect } from 'react';
import { Save, Check } from 'lucide-react';
import { useAuth } from '@/services/authContext';
import { STYLE_OPTIONS, GENDER_OPTIONS, BODY_OPTIONS, SKIN_TONE_OPTIONS } from '@/types';

export default function ProfilePage() {
  const { profile, updateProfile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [styles, setStyles] = useState<string[]>(profile?.style_preferences || []);
  const [gender, setGender] = useState(profile?.gender_presentation || 'neutral');
  const [body, setBody] = useState(profile?.body_type || 'average');
  const [skin, setSkin] = useState(profile?.skin_tone || 'medium');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || '');
      setStyles(profile.style_preferences || []);
      setGender(profile.gender_presentation || 'neutral');
      setBody(profile.body_type || 'average');
      setSkin(profile.skin_tone || 'medium');
    }
  }, [profile]);

  const toggleStyle = (s: string) => {
    setStyles((prev) => (prev.includes(s) ? prev.filter((v) => v !== s) : [...prev, s]));
  };

  const handleSave = async () => {
    await updateProfile({
      display_name: displayName,
      style_preferences: styles,
      gender_presentation: gender,
      body_type: body,
      skin_tone: skin,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-2xl">
      <div>
        <h1 className="font-display text-3xl font-semibold">Your Style Profile</h1>
        <p className="text-neutral mt-1">Personalize your experience and AI recommendations.</p>
      </div>

      {/* Account */}
      <section className="card p-6 space-y-4" data-testid="profile-account-section">
        <h2 className="font-display text-xl font-semibold">Account</h2>
        <div>
          <label className="label" htmlFor="display-name">
            Display name
          </label>
          <input
            id="display-name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="input"
            placeholder="Your name"
            data-testid="profile-display-name"
          />
        </div>
      </section>

      {/* Style Preferences */}
      <section className="card p-6 space-y-4" data-testid="profile-style-section">
        <h2 className="font-display text-xl font-semibold">Style Vibes</h2>
        <p className="text-sm text-neutral">
          Select the aesthetics that resonate with you. The AI stylist uses these to tailor outfit
          suggestions.
        </p>
        <div className="flex flex-wrap gap-2" data-testid="style-preferences">
          {STYLE_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => toggleStyle(s)}
              className={styles.includes(s) ? 'chip-active' : 'chip-idle'}
              data-testid={`style-${s.toLowerCase().replace(/[^a-z]/g, '-')}`}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* AI Model Preset */}
      <section className="card p-6 space-y-5" data-testid="profile-preset-section">
        <h2 className="font-display text-xl font-semibold">AI Model Preset</h2>
        <p className="text-sm text-neutral">
          Configure how the virtual try-on model represents you.
        </p>

        <div>
          <label className="label">Gender presentation</label>
          <div className="flex gap-2" data-testid="profile-gender">
            {GENDER_OPTIONS.map((g) => (
              <button
                key={g}
                onClick={() => setGender(g)}
                className={gender === g ? 'chip-active' : 'chip-idle'}
                data-testid={`profile-gender-${g}`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Body type</label>
          <div className="flex flex-wrap gap-2" data-testid="profile-body">
            {BODY_OPTIONS.map((b) => (
              <button
                key={b}
                onClick={() => setBody(b)}
                className={body === b ? 'chip-active' : 'chip-idle'}
                data-testid={`profile-body-${b}`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Skin tone</label>
          <div className="flex flex-wrap gap-2 items-center" data-testid="profile-skin">
            {SKIN_TONE_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => setSkin(s)}
                className={`flex items-center gap-2 ${skin === s ? 'chip-active' : 'chip-idle'}`}
                data-testid={`profile-skin-${s}`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/10"
                  style={{
                    background: { light: '#F3D9C0', fair: '#EBC4A0', medium: '#D9A47A', tan: '#C08560', deep: '#8B5A3C' }[s],
                  }}
                />
                {s}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Save button */}
      <button onClick={handleSave} className="btn-primary" data-testid="profile-save">
        {saved ? (
          <>
            <Check size={16} /> Saved!
          </>
        ) : (
          <>
            <Save size={16} /> Save profile
          </>
        )}
      </button>
    </div>
  );
}
