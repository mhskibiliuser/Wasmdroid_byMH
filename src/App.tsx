import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, AlertCircle, ArrowUpRight, Check, ChevronDown, CircleHelp, Cloud, Cpu, HardDrive, LayoutDashboard, LoaderCircle, LockKeyhole, Monitor, Power, RefreshCw, Server, Settings2, ShieldCheck, Smartphone, Wifi, X } from 'lucide-react';
import { CloudroidApi, type Device, type Health } from './lib/api';

const initialUrl = 'https://your-android-bridge.example';
type Tab = 'overview' | 'settings';
export default function App() {
  const [tab, setTab] = useState<Tab>('overview');
  const [baseUrl, setBaseUrl] = useState(initialUrl);
  const [token, setToken] = useState('');
  const [api, setApi] = useState<CloudroidApi | null>(null);
  const [health, setHealth] = useState<Health | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [lastChecked, setLastChecked] = useState('');
  const active = devices.find(d => d.id === selected) ?? devices[0] ?? null;
  const running = devices.filter(d => d.status === 'running').length;
  const apiReady = !!api && health?.status === 'ok';

  const refresh = useCallback(async (client = api) => {
    if (!client) return;
    setBusy('refresh'); setError('');
    try {
      const [h, d] = await Promise.all([client.health(), client.devices()]);
      setHealth(h); setDevices(d.devices ?? []); setSelected(current => current && d.devices?.some(x => x.id === current) ? current : d.devices?.[0]?.id ?? null);
      setLastChecked(new Date().toLocaleTimeString());
    } catch (e) { setHealth(null); setError(e instanceof Error ? e.message : 'Connection failed'); }
    finally { setBusy(''); }
  }, [api]);

  useEffect(() => { if (api) void refresh(api); }, [api, refresh]);

  const connect = () => {
    setError(''); setNotice('');
    try {
      const url = new URL(baseUrl);
      if (url.protocol !== 'https:' && url.hostname !== 'localhost') throw new Error('Use HTTPS for remote hosts.');
      if (!token.trim()) throw new Error('Enter the bridge bearer token.');
      setHealth(null); setDevices([]); setApi(new CloudroidApi(url.origin, token.trim()));
    } catch (e) { setError(e instanceof Error ? e.message : 'Invalid server URL'); }
  };
  const disconnect = () => { setApi(null); setHealth(null); setDevices([]); setSelected(null); setToken(''); setNotice('Disconnected. The bearer token was cleared from memory.'); };
  const runAction = async (action: 'start' | 'stop' | 'reboot') => {
    if (!api || !active) return;
    setBusy(action); setError(''); setNotice('');
    try { await api.action(active.id, action); setNotice(`${action[0].toUpperCase() + action.slice(1)} request sent.`); await refresh(api); }
    catch (e) { setError(e instanceof Error ? e.message : 'Action failed'); }
    finally { setBusy(''); }
  };
  const screenUrl = useMemo(() => api && active ? api.screenUrl(active.id) : '', [api, active]);
  return <div className="min-h-screen bg-[#090b10] text-slate-100">
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-white/[0.07] bg-[#0c0f16] px-5 py-6 lg:flex">
      <div className="flex items-center gap-3 px-2"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/15 text-violet-300"><Cloud size={22}/></div><div><div className="text-lg font-bold tracking-tight">cloudroid</div><div className="text-[10px] uppercase tracking-[.22em] text-slate-500">Android control plane</div></div></div>
      <div className="mt-12 space-y-2">
        <button onClick={() => setTab('overview')} className={navClass(tab === 'overview')}><LayoutDashboard size={17}/> Overview</button>
        <button onClick={() => setTab('settings')} className={navClass(tab === 'settings')}><Settings2 size={17}/> Host connection</button>
      </div>
      <div className="mt-auto rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><div className="flex items-center gap-2 text-xs font-semibold text-slate-300"><ShieldCheck size={15} className="text-emerald-400"/> Secure connection</div><p className="mt-2 text-xs leading-5 text-slate-500">Use a private HTTPS bridge. Never expose ADB or Docker directly to the public internet.</p></div>
    </aside>
    <main className="lg:pl-64">
      <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#090b10]/90 px-5 backdrop-blur-xl sm:px-8">
        <div><div className="text-xs text-slate-500">Workspace / <span className="text-slate-300">{tab === 'overview' ? 'Overview' : 'Host connection'}</span></div><h1 className="mt-1 text-lg font-semibold">{tab === 'overview' ? 'Device overview' : 'Connect your Android host'}</h1></div>
        <div className="flex items-center gap-3"><span className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs sm:flex ${apiReady ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300' : 'border-amber-400/20 bg-amber-400/10 text-amber-300'}`}><span className={`h-1.5 w-1.5 rounded-full ${apiReady ? 'bg-emerald-400' : 'bg-amber-400'}`}/>{apiReady ? 'Host connected' : 'Not connected'}</span><button onClick={() => setTab('settings')} className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-slate-400 hover:bg-white/5"><Settings2 size={17}/></button></div>
      </header>
      <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
        {error && <div className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-sm text-rose-200"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span className="min-w-0 flex-1 break-words">{error}</span><button onClick={() => setError('')}><X size={16}/></button></div>}
        {notice && <div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] p-3 text-sm text-emerald-200"><Check size={16}/>{notice}</div>}
        {tab === 'settings' ? <section className="max-w-2xl rounded-2xl border border-white/[0.08] bg-[#10141d] p-6 sm:p-8">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300"><Server size={22}/></div><h2 className="text-xl font-semibold">Bridge configuration</h2><p className="mt-2 text-sm leading-6 text-slate-400">Connect Cloudroid to a separately hosted bridge that manages your Android host. This frontend does not run Android itself.</p>
          <label className="mt-7 block text-xs font-medium text-slate-300">Bridge base URL</label><input value={baseUrl} onChange={e => setBaseUrl(e.target.value)} placeholder="https://android-bridge.example.com" className="mt-2 w-full rounded-xl border border-white/10 bg-[#090c12] px-4 py-3 text-sm outline-none transition focus:border-violet-400/60"/>
          <label className="mt-5 block text-xs font-medium text-slate-300">Bearer token</label><div className="relative mt-2"><LockKeyhole size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"/><input type="password" value={token} onChange={e => setToken(e.target.value)} placeholder="Paste bridge token" className="w-full rounded-xl border border-white/10 bg-[#090c12] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-400/60"/></div>
          <p className="mt-2 text-xs text-slate-500">Token stays in memory and is cleared when you disconnect or refresh.</p>
          <div className="mt-7 flex flex-wrap gap-3"><button onClick={connect} className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-400">Connect and test</button>{api && <button onClick={disconnect} className="rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5">Disconnect</button>}</div>
          <div className="mt-8 rounded-xl border border-white/[0.07] bg-black/20 p-4"><div className="flex items-center gap-2 text-xs font-semibold text-slate-300"><CircleHelp size={15}/> Required bridge endpoints</div><code className="mt-3 block whitespace-pre-wrap text-[11px] leading-6 text-slate-500">GET /api/health{"\n"}GET /api/devices{"\n"}POST /api/devices/:id/start{"\n"}POST /api/devices/:id/stop{"\n"}POST /api/devices/:id/reboot</code></div>
        </section> : <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat icon={<Smartphone/>} label="Registered devices" value={String(devices.length)} sub="Reported by your bridge"/>
            <Stat icon={<Activity/>} label="Running devices" value={String(running)} sub="Current host state"/>
            <Stat icon={<Cpu/>} label="Host provider" value={health?.provider ?? '—'} sub={apiReady ? 'Connected provider' : 'Waiting for connection'} compact/>
            <Stat icon={<Wifi/>} label="Last checked" value={lastChecked || '—'} sub="Local browser time" compact/>
          </section>
          <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#10141d]">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4"><div><h2 className="font-semibold">Device display</h2><p className="mt-1 text-xs text-slate-500">{active ? active.name : 'Select a connected device'}</p></div><button onClick={() => void refresh()} disabled={!api || !!busy} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-40"><RefreshCw size={14} className={busy === 'refresh' ? 'animate-spin' : ''}/> Refresh</button></div>
              <div className="screen-stage grid min-h-[420px] place-items-center p-6">
                {active && api ? <div className="flex max-h-[560px] w-full max-w-[300px] flex-col items-center"><div className="w-full overflow-hidden rounded-[28px] border-[5px] border-[#303744] bg-black shadow-2xl"><div className="aspect-[9/19.5]"><img src={screenUrl} alt="Android device screen stream" className="h-full w-full object-contain" onError={e => { e.currentTarget.style.display = 'none'; }}/><div className="grid h-full min-h-[360px] place-items-center p-6 text-center text-xs text-slate-500">No screen stream available. Configure the optional bridge screen endpoint.</div></div></div><span className="mt-3 text-[10px] text-slate-600">Remote display is provided by your host bridge.</span></div> : <div className="max-w-xs text-center"><div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-500"><Monitor size={28}/></div><h3 className="mt-5 font-medium text-slate-300">No device connected</h3><p className="mt-2 text-sm leading-6 text-slate-500">Connect a compatible Android host in settings. The dashboard will show devices reported by its bridge.</p><button onClick={() => setTab('settings')} className="mt-5 rounded-lg bg-violet-500/15 px-4 py-2.5 text-sm font-medium text-violet-300 hover:bg-violet-500/25">Configure host <ArrowUpRight size={14} className="ml-1 inline"/></button></div>}
              </div>
            </section>
            <section className="rounded-2xl border border-white/[0.08] bg-[#10141d]">
              <div className="border-b border-white/[0.07] px-5 py-4"><h2 className="font-semibold">Device controls</h2><p className="mt-1 text-xs text-slate-500">Actions are sent to your bridge</p></div>
              <div className="space-y-4 p-5">{active ? <><div className="rounded-xl border border-white/[0.07] bg-black/20 p-4"><div className="flex items-center justify-between"><span className="text-sm font-medium">{active.name}</span><Status status={active.status}/></div><div className="mt-4 grid grid-cols-2 gap-3 text-xs"><div><div className="text-slate-500">Android</div><div className="mt-1 text-slate-200">{active.androidVersion ?? 'Unknown'}</div></div><div><div className="text-slate-500">Architecture</div><div className="mt-1 text-slate-200">{active.architecture ?? 'Unknown'}</div></div></div></div><div className="grid grid-cols-2 gap-2"><Action onClick={() => void runAction('start')} disabled={!!busy || active.status === 'running'} icon={<Power size={15}/>} label="Start"/><Action onClick={() => void runAction('stop')} disabled={!!busy || active.status === 'stopped'} icon={<Power size={15}/>} label="Stop"/><Action onClick={() => void runAction('reboot')} disabled={!!busy} icon={<RefreshCw size={15}/>} label="Reboot" wide/></div>{busy && busy !== 'refresh' && <p className="text-xs text-violet-300"><LoaderCircle size={13} className="mr-2 inline animate-spin"/>{busy} request…</p>}</> : <p className="py-8 text-center text-sm text-slate-500">No device controls available.</p>}</div>
            </section>
          </div>
          <section className="rounded-2xl border border-white/[0.08] bg-[#10141d]"><div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4"><div><h2 className="font-semibold">Android devices</h2><p className="mt-1 text-xs text-slate-500">Devices returned by the connected bridge</p></div><span className="text-xs text-slate-500">{devices.length} total</span></div>{devices.length ? <div className="divide-y divide-white/[0.05]">{devices.map(d => <button key={d.id} onClick={() => setSelected(d.id)} className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-white/[0.025] ${active?.id === d.id ? 'bg-violet-500/[0.06]' : ''}`}><div className="flex min-w-0 items-center gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-slate-400"><Smartphone size={18}/></div><div className="min-w-0"><div className="truncate text-sm font-medium">{d.name}</div><div className="mt-1 text-xs text-slate-500">{d.androidVersion ?? 'Android version unknown'} · {d.architecture ?? 'Architecture unknown'}</div></div></div><Status status={d.status}/></button>)}</div> : <div className="p-8 text-center text-sm text-slate-500">{apiReady ? 'No devices were returned by the bridge.' : 'Connect a host to load its devices.'}</div>}</section>
        </>}
        <footer className="flex flex-col gap-2 border-t border-white/[0.06] pt-5 text-[11px] leading-5 text-slate-600 sm:flex-row sm:items-center sm:justify-between"><span>Cloudroid · Dashboard only · Android host required</span><span className="flex items-center gap-2"><HardDrive size={12}/> Host state is controlled by your own bridge</span></footer>
      </div>
    </main>
    <div className="fixed bottom-5 right-5 z-30 lg:hidden"><button onClick={() => setTab(tab === 'overview' ? 'settings' : 'overview')} className="grid h-12 w-12 place-items-center rounded-full bg-violet-500 text-white shadow-xl"><Settings2 size={20}/></button></div>
  </div>;
}
function navClass(active: boolean) { return `flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active ? 'bg-violet-500/15 text-violet-200' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'}`; }
function Stat({ icon, label, value, sub, compact = false }: { icon: React.ReactNode; label: string; value: string; sub: string; compact?: boolean }) { return <div className="rounded-2xl border border-white/[0.08] bg-[#10141d] p-5"><div className="flex items-center justify-between"><span className="text-xs text-slate-500">{label}</span><span className="text-violet-300">{icon}</span></div><div className={`mt-4 truncate font-semibold tracking-tight ${compact ? 'text-lg' : 'text-3xl'}`}>{value}</div><div className="mt-1 text-xs text-slate-600">{sub}</div></div>; }
function Status({ status }: { status: string }) { const cls = status === 'running' ? 'text-emerald-300 bg-emerald-400/10' : status === 'error' ? 'text-rose-300 bg-rose-400/10' : status === 'starting' ? 'text-amber-300 bg-amber-400/10' : 'text-slate-400 bg-white/[0.06]'; return <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide ${cls}`}>{status}</span>; }
function Action({ onClick, disabled, icon, label, wide = false }: { onClick: () => void; disabled: boolean; icon: React.ReactNode; label: string; wide?: boolean }) { return <button onClick={onClick} disabled={disabled} className={`flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-3 text-xs font-medium text-slate-300 transition hover:border-violet-400/30 hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-35 ${wide ? 'col-span-2' : ''}`}>{icon}{label}</button>; }
