
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Server, Brain, Database, BarChart3, HardDrive, Rocket, 
  Cloud, Map as MapIcon, Activity, Cpu, Zap, Shield, 
  Globe, RefreshCw, Terminal, Settings, ChevronRight,
  AlertCircle, CheckCircle2, Info
} from 'lucide-react';

interface ServiceStatus {
  id: string;
  name: string;
  type: string;
  status: 'RUNNING' | 'PENDING' | 'STOPPED' | 'ERROR';
  usage: number;
  region: string;
  icon: any;
  description: string;
}

export const CloudEngine: React.FC = () => {
  const [services, setServices] = useState<ServiceStatus[]>([
    { 
      id: 'ce-01', 
      name: 'Main API Cluster', 
      type: 'Compute Engine', 
      status: 'RUNNING', 
      usage: 42, 
      region: 'europe-west2', 
      icon: Server,
      description: 'Sanal makine örnekleri ve hesaplama motoru.'
    },
    { 
      id: 'vai-01', 
      name: 'Wellness Predictor', 
      type: 'Vertex AI', 
      status: 'RUNNING', 
      usage: 88, 
      region: 'europe-west2', 
      icon: Brain,
      description: 'Makine öğrenimi modellerini eğitir ve barındırır.'
    },
    { 
      id: 'sql-01', 
      name: 'Customer DB', 
      type: 'Cloud SQL', 
      status: 'RUNNING', 
      usage: 15, 
      region: 'europe-west2', 
      icon: Database,
      description: 'Yönetilen ilişkisel veritabanı örnekleri.'
    },
    { 
      id: 'bq-01', 
      name: 'Analytics Engine', 
      type: 'BigQuery', 
      status: 'RUNNING', 
      usage: 24, 
      region: 'europe-west2', 
      icon: BarChart3,
      description: 'Verileri analiz eder ve yönetir.'
    },
    { 
      id: 'cs-01', 
      name: 'Media Assets', 
      type: 'Cloud Storage', 
      status: 'RUNNING', 
      usage: 65, 
      region: 'global', 
      icon: HardDrive,
      description: 'Nesne depolama kovaları.'
    },
    { 
      id: 'cr-01', 
      name: 'Mobile Gateway', 
      type: 'Cloud Run', 
      status: 'RUNNING', 
      usage: 12, 
      region: 'europe-west2', 
      icon: Rocket,
      description: 'Konteynerize uygulamaları dağıtır.'
    },
    { 
      id: 'gke-01', 
      name: 'Core Services', 
      type: 'Kubernetes Engine', 
      status: 'RUNNING', 
      usage: 55, 
      region: 'europe-west2', 
      icon: Cloud,
      description: 'Yönetilen Kubernetes kümeleri.'
    },
    { 
      id: 'maps-01', 
      name: 'Branch Locator', 
      type: 'Maps Platform', 
      status: 'RUNNING', 
      usage: 5, 
      region: 'global', 
      icon: MapIcon,
      description: 'Haritaları ve konum servislerini gömer.'
    }
  ]);

  const [logs, setLogs] = useState<string[]>([
    '[SYSTEM] Cloud Engine initialized.',
    '[AUTH] Service account verified: lysf-admin@project.iam.gserviceaccount.com',
    '[NETWORK] VPC Peering established with Branch-A.',
    '[VERTEX] Model training job "wellness-v4" started.',
  ]);
  const [serverStats, setServerStats] = useState<any>(null);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await fetch('/api/health');
        const data = await res.json();
        setServerStats(data);
        if (data.backgroundTasks) {
          setLogs(prev => {
            const newLogs = [...data.backgroundTasks, ...prev];
            return Array.from(new Set(newLogs)).slice(0, 20);
          });
        }
      } catch (e) {
        console.error("Health fetch failed", e);
      }
    };

    fetchHealth();
    const interval = setInterval(fetchHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setServices(prev => prev.map(s => ({
        ...s,
        usage: Math.max(0, Math.min(100, s.usage + (Math.random() * 4 - 2)))
      })));

      if (Math.random() > 0.7) {
        const newLog = `[${new Date().toLocaleTimeString()}] ${services[Math.floor(Math.random() * services.length)].name} usage updated.`;
        setLogs(prev => [newLog, ...prev].slice(0, 10));
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [services]);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-slate-300 p-8 font-mono selection:bg-indigo-500/30">
      <div className="max-w-[1600px] mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex justify-between items-end border-b border-slate-800 pb-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">System Online</span>
            </div>
            <h1 className="text-6xl font-black text-white italic tracking-tighter leading-none">CLOUD ENGINE</h1>
            <p className="text-slate-500 mt-4 max-w-xl font-sans font-medium">L'YSF Life Center altyapısını yöneten merkezi kontrol ünitesi. Tüm bulut servisleri ve AI modelleri buradan izlenir.</p>
          </div>
          <div className="flex gap-4">
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Server Uptime</p>
              <p className="text-2xl font-black text-white">
                {serverStats ? `${Math.floor(serverStats.uptime / 3600)}h ${Math.floor((serverStats.uptime % 3600) / 60)}m` : '---'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Memory Usage</p>
              <p className="text-2xl font-black text-white">
                {serverStats ? `${Math.round(serverStats.memory.rss / 1024 / 1024)} MB` : '---'}
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* Main Grid */}
          <div className="xl:col-span-9 space-y-8">
            
            {/* Stats Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <StatBox label="CPU Load" value="24%" color="text-indigo-400" />
              <StatBox label="Memory" value="12.4 GB" color="text-emerald-400" />
              <StatBox label="Storage" value="840 TB" color="text-amber-400" />
              <StatBox label="Latency" value="12ms" color="text-rose-400" />
            </div>

            {/* Service Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-6">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>

            {/* Map Simulation */}
            <div className="bg-slate-900/50 rounded-[3rem] border border-slate-800 p-10 relative overflow-hidden h-[400px] group">
              <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
              <div className="relative z-10 h-full flex flex-col">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-black text-white italic flex items-center gap-3">
                    <MapIcon className="text-indigo-500" /> Global Branch Network
                  </h3>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-500/20">Live View</span>
                  </div>
                </div>
                
                <div className="flex-1 flex items-center justify-center">
                  <div className="relative w-full h-full bg-slate-950 rounded-[2rem] border border-slate-800 overflow-hidden">
                    {/* Simulated Map Grid */}
                    <div className="absolute inset-0 grid grid-cols-20 grid-rows-10 opacity-10">
                      {Array.from({ length: 200 }).map((_, i) => (
                        <div key={i} className="border-[0.5px] border-slate-700"></div>
                      ))}
                    </div>
                    
                    {/* Simulated Map Points */}
                    <MapPoint x="20%" y="30%" name="London HQ" status="Active" />
                    <MapPoint x="45%" y="40%" name="Istanbul Branch" status="Active" />
                    <MapPoint x="70%" y="60%" name="Dubai Hub" status="Active" />
                    <MapPoint x="30%" y="70%" name="New York Office" status="Standby" />
                    
                    <div className="absolute bottom-6 left-6 p-4 bg-slate-900/80 backdrop-blur-md rounded-2xl border border-white/5 text-[10px] font-bold">
                      <p className="text-slate-500 uppercase mb-2">Google Maps Platform</p>
                      <p className="text-white">API Status: <span className="text-emerald-500">Operational</span></p>
                      <p className="text-white">Active Sessions: 1,242</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="xl:col-span-3 space-y-8">
            
            {/* Terminal / Logs */}
            <div className="bg-slate-950 rounded-[3rem] border border-slate-800 p-8 h-[500px] flex flex-col">
              <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
                <Terminal size={18} className="text-indigo-500" />
                <h3 className="text-sm font-black text-white uppercase tracking-widest">System Logs</h3>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3 no-scrollbar">
                {logs.map((log, i) => (
                  <p key={i} className="text-[10px] leading-relaxed">
                    <span className="text-slate-600">[{new Date().toLocaleDateString()}]</span>{' '}
                    <span className={log.includes('ERROR') ? 'text-rose-500' : log.includes('SYSTEM') ? 'text-indigo-400' : 'text-slate-400'}>
                      {log}
                    </span>
                  </p>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800">
                <div className="flex items-center gap-2 text-[10px] font-black text-emerald-500 animate-pulse">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                  LISTENING FOR EVENTS...
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-indigo-600 rounded-[3rem] p-8 text-white">
              <h3 className="text-lg font-black italic mb-6">Cloud Actions</h3>
              <div className="space-y-3">
                <ActionButton icon={Rocket} label="Deploy New Instance" />
                <ActionButton icon={Shield} label="Security Audit" />
                <ActionButton icon={RefreshCw} label="Scale Cluster" />
                <ActionButton icon={Settings} label="Configure VPC" />
              </div>
            </div>

            {/* Resource Usage */}
            <div className="bg-slate-900/50 rounded-[3rem] border border-slate-800 p-8">
              <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">Resource Quotas</h3>
              <div className="space-y-6">
                <QuotaItem label="vCPUs" current={128} max={256} />
                <QuotaItem label="Persistent Disk" current={840} max={1024} unit="TB" />
                <QuotaItem label="Static IPs" current={14} max={20} />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

const StatBox = ({ label, value, color }: any) => (
  <div className="bg-slate-900/50 rounded-3xl border border-slate-800 p-6">
    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-2xl font-black ${color}`}>{value}</p>
  </div>
);

const ServiceCard = ({ service }: { service: ServiceStatus }) => {
  const Icon = service.icon;
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-slate-900/50 rounded-[2.5rem] border border-slate-800 p-8 group hover:border-indigo-500/50 transition-all duration-500"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="w-12 h-12 bg-slate-950 text-slate-600 rounded-2xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
          <Icon size={24} />
        </div>
        <div className="text-right">
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-[8px] font-black uppercase tracking-widest border border-emerald-500/20">
            {service.status}
          </span>
          <p className="text-[9px] font-bold text-slate-600 mt-2">{service.region}</p>
        </div>
      </div>
      
      <h4 className="text-lg font-black text-white italic tracking-tighter mb-1">{service.name}</h4>
      <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-4">{service.type}</p>
      
      <p className="text-[11px] text-slate-500 font-medium leading-relaxed mb-6 h-8 overflow-hidden">{service.description}</p>
      
      <div className="space-y-2">
        <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-slate-600">
          <span>Usage</span>
          <span>{Math.round(service.usage)}%</span>
        </div>
        <div className="h-1 w-full bg-slate-950 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${service.usage}%` }}
            className={`h-full ${service.usage > 80 ? 'bg-rose-500' : 'bg-indigo-500'}`}
          />
        </div>
      </div>
    </motion.div>
  );
};

const MapPoint = ({ x, y, name, status }: any) => (
  <div className="absolute" style={{ left: x, top: y }}>
    <div className="relative">
      <div className="w-3 h-3 bg-indigo-500 rounded-full animate-ping absolute inset-0 opacity-75"></div>
      <div className="w-3 h-3 bg-indigo-500 rounded-full relative z-10 border-2 border-slate-950"></div>
      <div className="absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap">
        <p className="text-[10px] font-black text-white italic tracking-tighter bg-slate-950/80 backdrop-blur-md px-2 py-1 rounded-lg border border-white/5">
          {name} <span className="text-emerald-500 ml-2">●</span>
        </p>
      </div>
    </div>
  </div>
);

const ActionButton = ({ icon: Icon, label }: any) => (
  <button className="w-full flex items-center justify-between p-4 bg-white/10 rounded-2xl hover:bg-white/20 transition-all group">
    <div className="flex items-center gap-3">
      <Icon size={18} />
      <span className="text-xs font-bold">{label}</span>
    </div>
    <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
  </button>
);

const QuotaItem = ({ label, current, max, unit = "" }: any) => (
  <div className="space-y-2">
    <div className="flex justify-between text-[10px] font-bold">
      <span className="text-slate-500 uppercase tracking-widest">{label}</span>
      <span className="text-white">{current} / {max} {unit}</span>
    </div>
    <div className="h-1 w-full bg-slate-950 rounded-full overflow-hidden">
      <div className="h-full bg-slate-700" style={{ width: `${(current / max) * 100}%` }}></div>
    </div>
  </div>
);
