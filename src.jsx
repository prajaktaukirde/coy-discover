import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import logo from './images/logocoy.png';

async function api(url, options) {
  const result = await fetch(url, options);
  const body = await result.json();
  if (!result.ok) throw Object.assign(new Error(body.error || 'Please try again.'), { status: result.status });
  return body;
}

function Photo({ profile, ...props }) {
  return <img {...props} src={profile.photo} alt="" draggable="false" decoding="async" onLoad={event => {
    event.currentTarget.dataset.loaded = 'true';
  }} onError={event => {
    event.currentTarget.hidden = true;
  }} />;
}

function App() {
  const [tab, setTab] = useState('Home');
  const [view, setView] = useState('Browse');
  const [feed, setFeed] = useState(null);
  const [matches, setMatches] = useState(null);
  const [match, setMatch] = useState(null);
  const [error, setError] = useState('');
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const start = useRef(null);
  const locked = useRef(false);
  const profile = feed?.[0];
  const nextPhoto = feed?.[1]?.photo;

  async function load() {
    setError('');
    try {
      const [nextFeed, nextMatches] = await Promise.all([api('/feed'), api('/matches')]);
      setFeed(nextFeed);
      setMatches(nextMatches);
    } catch {
      setError('Could not load Discover. Please try again.');
    }
  }

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!nextPhoto) return;
    const image = new Image();
    image.fetchPriority = 'low';
    image.src = nextPhoto;
  }, [nextPhoto]);
  useEffect(() => {
    if (!match) return;
    const dialog = document.querySelector('dialog');
    dialog.showModal();
  }, [match]);

  async function swipe(decision) {
    if (!profile || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    setFeedback(decision === 'like' ? 'Liked' : 'Passed');
    setOffset(decision === 'like' ? 700 : -700);
    const transition = new Promise(resolve => setTimeout(resolve, 240));
    try {
      const result = await api('/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: profile.id, decision }),
      });
      await transition;
      setFeed(current => current.filter(item => item.id !== profile.id));
      if (result.match) {
        setMatches(current => current.some(item => item.id === result.match.id) ? current : [...current, result.match]);
        setMatch(result.match);
      }
    } catch (problem) {
      await transition;
      if (problem.status === 409) await load();
      setFeedback('');
      setError(problem.message);
    } finally {
      setOffset(0);
      setBusy(false);
      locked.current = false;
    }
  }

  function endDrag(event) {
    if (start.current === null) return;
    const distance = event.clientX - start.current;
    start.current = null;
    if (Math.abs(distance) >= 75) swipe(distance > 0 ? 'like' : 'pass');
    else setOffset(0);
  }

  return <div className="shell">
    <header><img className="brand" src={logo} alt="Coy" /><span className="demo">Discover demo</span></header>
    <main>
      {tab === 'Home' && <section className="welcome" aria-labelledby="welcome-title">
        <div className="welcome-art" aria-hidden="true"><span>♡</span><span>♥</span></div>
        <h1 id="welcome-title">Meet someone new</h1>
        <p>Swipe through profiles in Discover. If you both like each other, it’s a match.</p>
        <button onClick={() => { setView('Browse'); setTab('Discover'); }}>Open Discover</button>
      </section>}
      {tab === 'Discover' && <>
        <div className="title"><h1>Discover</h1><span>{feed?.length ?? '–'} to meet</span></div>
        <div className="switch" aria-label="Discover views">
          {['Browse', 'Matches'].map(item => <button key={item} aria-pressed={view === item} onClick={() => setView(item)}>{item}{item === 'Matches' && matches?.length ? ' · ' + matches.length : ''}</button>)}
        </div>
        {error && <div className="error" role="alert">{error} <button onClick={load}>Reload</button></div>}
        {view === 'Browse' && (profile ? <>
          <div className="deck">
            <article key={profile.id} className="card" style={{ transform: 'translateX(' + offset + 'px) rotate(' + offset / 23 + 'deg)', transition: start.current === null ? undefined : 'none' }}
              onPointerDown={event => { if (!locked.current && event.button === 0) { start.current = event.clientX; event.currentTarget.setPointerCapture(event.pointerId); } }}
              onPointerMove={event => { if (start.current !== null) setOffset(event.clientX - start.current); }}
              onPointerUp={endDrag} onPointerCancel={() => { start.current = null; setOffset(0); }}>
              <div className="portrait"><span>{profile.name[0]}</span><Photo profile={profile} fetchPriority="high" /></div>
              <div className="shade" />
              {Math.abs(offset) > 24 && <strong className={'stamp ' + (offset > 0 ? 'like' : 'pass')}>{offset > 0 ? 'LIKE' : 'PASS'}</strong>}
              <div className="details"><h2>{profile.name}, {profile.age}</h2><div className="city">{profile.city}</div>
                <p>{profile.bio}</p><ul>{profile.interests.map(interest => <li key={interest}>{interest}</li>)}</ul>
              </div>
            </article>
          </div>
          <div className="actions">
            <button disabled={busy} onClick={() => swipe('pass')}><b aria-hidden="true">×</b> Pass</button>
            <button disabled={busy} onClick={() => swipe('like')}><b aria-hidden="true">♥</b> Like</button>
          </div>
          <p className="hint" aria-live="polite">{feedback || 'Swipe left to pass or right to like.'}</p>
        </> : <div className="empty">{feed ? <><h2>You’re all caught up</h2><p>You’ve seen everyone in this demo.</p><button onClick={() => setView('Matches')}>View matches</button></> : !error && <p>Loading profiles…</p>}</div>)}
        {view === 'Matches' && <section className="matches" aria-label="Mutual matches">{matches?.length ? matches.map(person =>
          <article key={person.id}><div className="avatar"><span>{person.name[0]}</span><Photo profile={person} /></div><div><h2>{person.name}, {person.age}</h2><p>{person.city}</p></div></article>
        ) : <div className="empty"><h2>No matches yet</h2><p>When you both like each other, your match will appear here.</p></div>}</section>}
      </>}
    </main>
    <nav className="tab-bar" aria-label="Main tabs">
      {['Home', 'Discover'].map(item => (
        <button key={item} type="button" aria-current={tab === item ? 'page' : undefined} onClick={() => setTab(item)}>
          <span className="tab-icon" aria-hidden="true">
            <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {item === 'Home' ? <path d="m3 10 9-7 9 7M5 9v11h14V9" /> : <>
                <circle cx="12" cy="12" r="9" />
                <path d="m16 8-2.4 5.6L8 16l2.4-5.6L16 8Z" />
              </>}
            </svg>
          </span>
          {item}
        </button>
      ))}
    </nav>
    {match && <dialog onClose={() => setMatch(null)} aria-labelledby="match-title">
      <div className="avatar match-avatar"><span>{match.name[0]}</span><Photo profile={match} /></div>
      <h2 id="match-title">It’s a match!</h2><p>You and {match.name} liked each other.</p>
      <form method="dialog"><button onClick={() => setView('Matches')}>View matches</button><button>Keep browsing</button></form>
    </dialog>}
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
