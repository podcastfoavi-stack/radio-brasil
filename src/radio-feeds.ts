import { ESTADOS_BRASIL } from './radio-data.ts';

export const mainFeeds = [
  { nome: "Rádio 2 Notícias", url: "https://news.google.com/rss/search?q=site:radio2.com.br+noticias" },
  { nome: "G1", url: "https://g1.globo.com/rss/g1/" },
  { nome: "CNN Brasil", url: "https://www.cnnbrasil.com.br/feed/" },
  { nome: "UOL", url: "http://rss.uol.com.br/feed/noticias.xml" },
  { nome: "BBC Brasil", url: "https://feeds.bbci.co.uk/portuguese/rss.xml" },
  { nome: "Metrópoles", url: "https://www.metropoles.com/feed" },
  { nome: "TudoGostoso", url: "https://news.google.com/rss/search?q=site:tudogostoso.com.br+receita" },
  { nome: "Prefeitura SP - Saúde", url: "https://news.google.com/rss/search?q=site:prefeitura.sp.gov.br+saude+noticias" },
  { nome: "SPTrans", url: "https://news.google.com/rss/search?q=site:sptrans.com.br+noticias" },
  { nome: "Agência Brasil", url: "https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml" }
];

export const fallbackNoticiasPortais = [
  { fonte: "Rádio 2", titulo: "Agência de Notícias: Governo e setores produtivos ampliam investimentos e crédito para infraestrutura nacional" },
  { fonte: "G1", titulo: "Principais destaques da economia, serviços e mobilidade urbana nas capitais brasileiras" },
  { fonte: "CNN Brasil", titulo: "Cobertura completa em tempo real sobre decisões econômicas e relações internacionais" },
  { fonte: "UOL", titulo: "Atualizações do mercado nacional e prestação de serviços para o cidadão" },
  { fonte: "BBC Brasil", titulo: "Ciência, tecnologia e sustentabilidade impulsionam projetos inovadores pelo mundo" },
  { fonte: "Metrópoles", titulo: "Giro de notícias exclusivas e informações em tempo real de todo o país" },
  { fonte: "Rádio 2", titulo: "Mercado de trabalho registra aumento em vagas para tecnologia, logística e serviços nas capitais brasileiras" },
  { fonte: "Agência Brasil", titulo: "Programas públicos ampliam qualificação técnica, educação e acesso digital no país" },
  { fonte: "Folha de S.Paulo", titulo: "Mobilidade elétrica e energias renováveis crescem em ritmo acelerado no mercado brasileiro" },
  { fonte: "Estadão", titulo: "Novas obras de mobilidade e modernização viária atendem regiões metropolitanas" },
  { fonte: "Desenhos Clássicos na TV", titulo: "Acervo de Ouro: Os Flintstones, Tom & Jerry, Caverna do Dragão, Pica-Pau e Scooby-Doo marcaram época na televisão!" }
];

export const fallbackNoticiasFutebol = [
  { fonte: "GE", titulo: "Brasileirão entra na reta decisiva com disputa acirrada pela liderança e vagas continentais" },
  { fonte: "UOL Esporte", titulo: "Clubes intensificam preparação tática e recuperam atletas lesionados para a rodada do fim de semana" },
  { fonte: "Lance!", titulo: "Análise: Os destaques estatísticos e os principais artilheiros do futebol brasileiro em 2026" },
  { fonte: "ESPN", titulo: "Liga das Nações e torneios sul-americanos movimentam os gramados mundiais com grandes clássicos" },
  { fonte: "Gazeta", titulo: "CBF confirma datas e horários detalhados dos confrontos decisivos da Copa do Brasil" },
  { fonte: "GE", titulo: "Futebol Feminino bate recorde de audiência e atrai multidões nas arenas brasileiras" }
];

export const fallbackNoticiasEntretenimento = [
  { fonte: "G1", titulo: "Hits do momento: as faixas mais tocadas nas rádios e plataformas de streaming no Brasil" },
  { fonte: "UOL", titulo: "Grandes festivais de música anunciam line-up histórico com lendas do pop e do sertanejo" },
  { fonte: "Terra", titulo: "Sucessos atemporais continuam no topo das paradas e conquistam nova geração de ouvintes" },
  { fonte: "CNN Brasil", titulo: "Produção musical de alta fidelidade ganha força com novas tecnologias de mixagem imersiva" },
  { fonte: "Band", titulo: "Turnês nacionais batem recorde de público e movimentam o turismo cultural no país" },
  { fonte: "Metrópoles", titulo: "Artistas revelam bastidores da gravação de novos álbuns e parcerias inéditas" }
];

export const fallbackNoticiasPodcast = [
  {
    source: "G1",
    title: "Principais fatos da economia e do mercado de trabalho ganham destaque em todo o Brasil",
    link: "https://g1.globo.com",
    img: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "UOL",
    title: "Grandes debates nacionais e análises aprofundadas dos acontecimentos da semana",
    link: "https://www.uol.com.br",
    img: "https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "CNN Brasil",
    title: "Cobertura completa em tempo real sobre decisões institucionais e relações internacionais",
    link: "https://www.cnnbrasil.com.br",
    img: "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Estadão",
    title: "Investimentos em infraestrutura e mobilidade urbana impulsionam desenvolvimento regional",
    link: "https://www.estadao.com.br",
    img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Folha de S.Paulo",
    title: "Educação, saúde pública e avanços científicos são prioridades na agenda nacional",
    link: "https://www.folha.uol.com.br",
    img: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Metrópoles",
    title: "Giro de notícias exclusivas, bastidores da política e prestação de serviços à população",
    link: "https://www.metropoles.com",
    img: "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Jovem Pan",
    title: "Opinião, debate ao vivo e coberturas investigativas sobre os grandes temas da atualidade",
    link: "https://jovempan.com.br",
    img: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Terra",
    title: "Inovação tecnológica e sustentabilidade lideram investimentos em energia limpa no país",
    link: "https://www.terra.com.br",
    img: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Gazeta do Povo",
    title: "Agronegócio brasileiro bate novos recordes de colheita e exportação para mercados globais",
    link: "https://www.gazetadopovo.com.br",
    img: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Correio Braziliense",
    title: "Atualizações dos tribunais superiores e diretrizes fiscais movimentam os setores produtivos",
    link: "https://www.correiobraziliense.com.br",
    img: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "TechTudo",
    title: "Inteligência Artificial acelera transformações em aplicativos do cotidiano e smart homes",
    link: "https://www.techtudo.com.br",
    img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Canaltech",
    title: "Novos smartphones chegam com baterias de maior autonomia e telas com taxa de 144Hz",
    link: "https://canaltech.com.br",
    img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "TecMundo",
    title: "Avanços em conexões sem fio garantem streaming de áudio ultracristalino em tempo real",
    link: "https://www.tecmundo.com.br",
    img: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Olhar Digital",
    title: "Carros elétricos e híbridos ganham nova malha de eletropostos ultrarrápidos pelas rodovias",
    link: "https://olhardigital.com.br",
    img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Band",
    title: "Defesa Civil e autoridades emitem alertas operacionais para capitais e regiões metropolitanas",
    link: "https://www.band.uol.com.br",
    img: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "BBC Brasil",
    title: "Pesquisadores internacionais revelam novas descobertas sobre sustentabilidade e biodiversidade",
    link: "https://www.bbc.com/portuguese",
    img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "R7 Notícias",
    title: "Segurança viária e expansão do atendimento ao cidadão avançam com sistemas integrados",
    link: "https://noticias.r7.com",
    img: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "SBT News",
    title: "Giro nacional de notícias com cobertura em tempo real das capitais do Brasil",
    link: "https://www.sbtnews.com.br",
    img: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Agência Brasil",
    title: "Ministérios reforçam programas educacionais e de qualificação técnica para jovens",
    link: "https://agenciabrasil.ebc.com.br",
    img: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "InfoMoney",
    title: "Mercado financeiro e novas linhas de crédito impulsionam pequenas e médias empresas",
    link: "https://www.infomoney.com.br",
    img: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Canal Rural",
    title: "Safra recorde e inovação no campo reafirmam a pujança do agronegócio sustentável",
    link: "https://www.canalrural.com.br",
    img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "O Globo",
    title: "Projetos urbanísticos e conservação ambiental ganham destaque nas metrópoles",
    link: "https://oglobo.globo.com",
    img: "https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Exame",
    title: "Lideranças empresariais discutem metas globais de governança e transição energética",
    link: "https://exame.com",
    img: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Lance!",
    title: "Competições esportivas e rodadas decisivas movimentam os maiores estádios do país",
    link: "https://www.lance.com.br",
    img: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80"
  },
  {
    source: "Jovem Nerd",
    title: "Cultura pop e cinema: os lançamentos mais aguardados e bastidores das grandes franquias",
    link: "https://jovemnerd.com.br",
    img: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80"
  }
];

export const futebolFeeds = [
  { nome: "Google News", url: "https://news.google.com/rss/topics/CAAqKggKIiRDQkFTRlFvSUwyMHZNRFp1ZEdvU0JYQjBMVUpTR2dKQ1VpZ0FQAQ?hl=pt-BR&gl=BR&ceid=BR%3Apt-419" },
  { nome: "Brasileirão", url: "https://news.google.com/rss/topics/CAAqKggKIiRDQkFTRlFvSUwyMHZNRFp1ZEdvU0JYQjBMVUpTR2dKQ1VpZ0FQAQ/sections/CAQiSkNCQVNNUW9JTDIwdk1EWnVkR29TQlhCMExVSlNHZ0pDVWlJT0NBUWFDZ29JTDIwdk1EZGZOVE1xQ2dvSUVnWldiMnhzWlhrb0FBKi4IACoqCAoiJENCQVNGUW9JTDIwdk1EWnVkR29TQlhCMExVSlNHZ0pDVWlnQVABUAE?hl=pt-BR&gl=BR&ceid=BR%3Apt-419" },
  { nome: "UOL Esporte", url: "http://rss.uol.com.br/feed/esporte.xml" },
  { nome: "GE", url: "https://ge.globo.com/rss/futebol/" }
];

export const politicaFeeds = [
  { nome: "G1", url: "https://g1.globo.com/rss/g1/politica/" },
  { nome: "UOL", url: "http://rss.uol.com.br/feed/noticias/politica.xml" },
  { nome: "CNN Brasil", url: "https://www.cnnbrasil.com.br/politica/feed/" },
  { nome: "Estadão", url: "https://news.google.com/rss/search?q=site:estadao.com.br+politica" },
  { nome: "Metrópoles", url: "https://news.google.com/rss/search?q=site:metropoles.com+eleicoes+politica" }
];

export const entretenimentoFeeds = [
  { nome: "G1 Música", url: "https://g1.globo.com/rss/g1/pop-arte/" },
  { nome: "Terra Música", url: "https://news.google.com/rss/search?q=site:terra.com.br/diversao/musica" },
  { nome: "UOL Splash", url: "https://news.google.com/rss/search?q=site:uol.com.br/splash/musica" },
  { nome: "Rolling Stone Brasil", url: "https://news.google.com/rss/search?q=site:rollingstone.com.br+musica" }
];

export const podcastFeeds = [
  { nome: "TechTudo", url: "https://news.google.com/rss/search?q=site:techtudo.com.br" },
  { nome: "Olhar Digital", url: "https://news.google.com/rss/search?q=site:olhardigital.com.br" },
  { nome: "Jovem Nerd", url: "https://jovemnerd.com.br/feed/" },
  { nome: "Omelete", url: "https://news.google.com/rss/search?q=site:omelete.com.br" },
  { nome: "Canaltech", url: "https://canaltech.com.br/rss/" },
  { nome: "Metrópoles", url: "https://www.metropoles.com/feed" },
  { nome: "G1 Tecnologia", url: "https://g1.globo.com/rss/g1/tecnologia/" },
  { nome: "UOL Tech", url: "http://rss.uol.com.br/feed/tecnologia.xml" },
  { nome: "Hardware", url: "https://news.google.com/rss/search?q=site:hardware.com.br" },
  { nome: "Folha Tec", url: "https://feeds.folha.uol.com.br/tec/rss091.xml" },
  { nome: "Showmetech", url: "https://news.google.com/rss/search?q=site:showmetech.com.br" },
  { nome: "Meio Bit", url: "https://news.google.com/rss/search?q=site:meiobit.com" },
  { nome: "Estadão Link", url: "https://news.google.com/rss/search?q=site:estadao.com.br/link" },
  { nome: "Terra Byte", url: "https://news.google.com/rss/search?q=site:terra.com.br/byte" },
  { nome: "IstoÉ Dinheiro", url: "https://news.google.com/rss/search?q=site:istoedinheiro.com.br" },
  { nome: "TecMundo", url: "https://news.google.com/rss/search?q=site:tecmundo.com.br" },
  { nome: "Gizmodo Brasil", url: "https://news.google.com/rss/search?q=site:gizmodo.uol.com.br" },
  { nome: "IGN Brasil", url: "https://news.google.com/rss/search?q=site:ign.com/br" },
  { nome: "AdoroCinema", url: "https://news.google.com/rss/search?q=site:adorocinema.com" },
  { nome: "B9", url: "https://news.google.com/rss/search?q=site:b9.com.br" }
];

export function decodificarEntidades(html: string): string {
  if (!html) return '';
  try {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    let decoded = txt.value;
    decoded = decoded.replace(/\uFFFD/g, ''); 
    return decoded;
  } catch {
    return html;
  }
}

let weatherIconUid = 0;

export function getOwmIcon(code: string): string {
  const norm = (code || '02d').toLowerCase();
  const uid = ++weatherIconUid;
  const sunId = `sunNeon_${uid}`;
  const sunAuraId = `sunAura_${uid}`;
  const cloudId = `cloud3d_${uid}`;
  const cloudBackId = `cloudDark3d_${uid}`;
  const moonId = `moon3d_${uid}`;
  const rainId = `rainDrop_${uid}`;
  const boltId = `bolt3d_${uid}`;
  const shadowId = `shadow3d_${uid}`;

  // Ícones em SVG inline 100% seguros com nuvem alinhada abaixo do centro e efeito atmosférico fiel
  const defs = `
    <defs>
      <radialGradient id="${sunId}" cx="35%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#fffbeb"/>
        <stop offset="38%" stop-color="#fde047"/>
        <stop offset="78%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#d97706"/>
      </radialGradient>
      <radialGradient id="${sunAuraId}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fde047" stop-opacity="0.55"/>
        <stop offset="65%" stop-color="#f59e0b" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${cloudId}" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="52%" stop-color="#f1f5f9"/>
        <stop offset="85%" stop-color="#cbd5e1"/>
        <stop offset="100%" stop-color="#94a3b8"/>
      </linearGradient>
      <linearGradient id="${cloudBackId}" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#cbd5e1"/>
        <stop offset="55%" stop-color="#64748b"/>
        <stop offset="100%" stop-color="#334155"/>
      </linearGradient>
      <linearGradient id="${moonId}" x1="20%" y1="20%" x2="80%" y2="80%">
        <stop offset="0%" stop-color="#f0f9ff"/>
        <stop offset="45%" stop-color="#7dd3fc"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
      <linearGradient id="${rainId}" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#a5f3fc"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
      <linearGradient id="${boltId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="50%" stop-color="#facc15"/>
        <stop offset="100%" stop-color="#ca8a04"/>
      </linearGradient>
      <filter id="${shadowId}" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-opacity="0.3"/>
      </filter>
      <style>
        @keyframes sunRaySpin { from { transform: rotate(0deg); transform-origin: 32px 32px; } to { transform: rotate(360deg); transform-origin: 32px 32px; } }
        @keyframes sunRaySpinSmall { from { transform: rotate(0deg); transform-origin: 21px 21px; } to { transform: rotate(360deg); transform-origin: 21px 21px; } }
        @keyframes cloudFloat { 0%, 100% { transform: translate(0px, 0px); } 50% { transform: translate(2.5px, 1.5px); } }
        @keyframes cloudFloatSub { 0%, 100% { transform: translate(0px, 0px); } 50% { transform: translate(-2.5px, 1px); } }
        @keyframes raindropFall { 0% { transform: translateY(-2px); opacity: 0; } 25% { opacity: 1; } 85% { opacity: 0.9; } 100% { transform: translateY(13px); opacity: 0; } }
        @keyframes boltFlash { 0%, 100% { opacity: 1; } 40% { opacity: 0.3; } 60% { opacity: 1; } 80% { opacity: 0.4; } }
        @keyframes starTwinkle { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
        .anim-sun-rays { animation: sunRaySpin 14s linear infinite; }
        .anim-sun-rays-sm { animation: sunRaySpinSmall 18s linear infinite; }
        .anim-cloud { animation: cloudFloat 3.6s ease-in-out infinite; transform-origin: center; will-change: transform; }
        .anim-cloud-back { animation: cloudFloatSub 4.4s ease-in-out infinite; transform-origin: center; will-change: transform; }
        .anim-rain-drop-1 { animation: raindropFall 0.9s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        .anim-rain-drop-2 { animation: raindropFall 0.9s cubic-bezier(0.4, 0, 0.2, 1) 0.22s infinite; }
        .anim-rain-drop-3 { animation: raindropFall 0.9s cubic-bezier(0.4, 0, 0.2, 1) 0.45s infinite; }
        .anim-rain-drop-4 { animation: raindropFall 0.9s cubic-bezier(0.4, 0, 0.2, 1) 0.68s infinite; }
        .anim-bolt { animation: boltFlash 1.4s ease-in-out infinite; }
        .anim-star { animation: starTwinkle 2s ease-in-out infinite; }
        .anim-rain-1 { animation: raindropFall 1.1s ease-in-out infinite; }
        .anim-rain-2 { animation: raindropFall 1.1s ease-in-out 0.35s infinite; }
        .anim-rain-3 { animation: raindropFall 1.1s ease-in-out 0.7s infinite; }
      </style>
    </defs>
  `;

  // Caminho da nuvem branca volumétrica posicionada mais para baixo (y=27..56)
  const lowerWhiteCloudPath = 'M21 56 h24 a9.5 9.5 0 0 0 2-18.8 a12.5 12.5 0 0 0-23.5-3.2 a9.5 9.5 0 0 0-5 13.5 a9 9 0 0 0 2.5 8.5 Z';
  const midWhiteCloudPath = 'M20 43 h24 a9 9 0 0 0 2-17.8 a12 12 0 0 0-23-3 a9 9 0 0 0-5 13 a8.5 8.5 0 0 0 2 7.8 Z';

  let svgInner = '';
  if (norm.startsWith('01d')) {
    svgInner = `
      <g filter="url(#${shadowId})">
        <circle cx="32" cy="32" r="24" fill="url(#${sunAuraId})"/>
        <g class="anim-sun-rays" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" opacity="0.9">
          <line x1="32" y1="4" x2="32" y2="10"/>
          <line x1="32" y1="54" x2="32" y2="60"/>
          <line x1="4" y1="32" x2="10" y2="32"/>
          <line x1="54" y1="32" x2="60" y2="32"/>
          <line x1="12" y1="12" x2="17" y2="17"/>
          <line x1="47" y1="47" x2="52" y2="52"/>
          <line x1="12" y1="52" x2="17" y2="47"/>
          <line x1="47" y1="17" x2="52" y2="12"/>
        </g>
        <circle cx="32" cy="32" r="16" fill="url(#${sunId})"/>
        <ellipse cx="27" cy="26" rx="5" ry="3" fill="#ffffff" opacity="0.65"/>
      </g>
    `;
  } else if (norm.startsWith('01n')) {
    svgInner = `
      <g filter="url(#${shadowId})">
        <path d="M38 14 A19 19 0 1 0 52 40 A16 16 0 0 1 38 14 Z" fill="url(#${moonId})"/>
        <circle class="anim-star" cx="16" cy="18" r="1.8" fill="#fef08a"/>
        <circle class="anim-star" cx="26" cy="11" r="1.4" fill="#fef08a" style="animation-delay: 0.7s;"/>
        <circle class="anim-star" cx="48" cy="18" r="1.8" fill="#fef08a" style="animation-delay: 1.3s;"/>
        <ellipse cx="32" cy="26" rx="4" ry="2" fill="#ffffff" opacity="0.4"/>
      </g>
    `;
  } else if (norm.startsWith('02d')) {
    // Sol brilhando no topo esquerdo e nuvem branca mais baixa com reflexo dourado solar
    svgInner = `
      <g filter="url(#${shadowId})">
        <circle cx="21" cy="21" r="17" fill="url(#${sunAuraId})"/>
        <g class="anim-sun-rays-sm" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" opacity="0.85">
          <line x1="21" y1="5" x2="21" y2="8.5"/>
          <line x1="21" y1="33.5" x2="21" y2="37"/>
          <line x1="5" y1="21" x2="8.5" y2="21"/>
          <line x1="33.5" y1="21" x2="37" y2="21"/>
          <line x1="10" y1="10" x2="12.5" y2="12.5"/>
          <line x1="29.5" y1="29.5" x2="32" y2="32"/>
          <line x1="10" y1="32" x2="12.5" y2="29.5"/>
          <line x1="29.5" y1="12.5" x2="32" y2="10"/>
        </g>
        <circle cx="21" cy="21" r="10.5" fill="url(#${sunId})"/>
        <ellipse cx="18" cy="17" rx="3.2" ry="1.8" fill="#ffffff" opacity="0.65"/>
        <g class="anim-cloud">
          <path d="${lowerWhiteCloudPath}" fill="url(#${cloudId})" stroke="rgba(254, 240, 138, 0.75)" stroke-width="1"/>
          <ellipse cx="31" cy="40" rx="7.5" ry="3.8" fill="#ffffff" opacity="0.82"/>
          <ellipse cx="42" cy="44" rx="5.5" ry="3" fill="#ffffff" opacity="0.55"/>
          <path d="M22 54.5 h22" stroke="rgba(148, 163, 184, 0.45)" stroke-width="1.4" stroke-linecap="round"/>
        </g>
      </g>
    `;
  } else if (norm.startsWith('02n')) {
    // Lua com estrelas e nuvem branca mais baixa com brilho prateado noturno
    svgInner = `
      <g filter="url(#${shadowId})">
        <circle class="anim-star" cx="44" cy="14" r="1.5" fill="#fef08a"/>
        <circle class="anim-star" cx="12" cy="15" r="1.2" fill="#e0f2fe" style="animation-delay: 0.8s;"/>
        <path d="M24 11 A11 11 0 1 0 33 27 A9 9 0 0 1 24 11 Z" fill="url(#${moonId})"/>
        <g class="anim-cloud">
          <path d="${lowerWhiteCloudPath}" fill="url(#${cloudId})" stroke="rgba(186, 230, 253, 0.7)" stroke-width="0.9"/>
          <ellipse cx="31" cy="40" rx="7" ry="3.5" fill="#ffffff" opacity="0.72"/>
          <path d="M22 54.5 h22" stroke="rgba(100, 116, 139, 0.4)" stroke-width="1.4" stroke-linecap="round"/>
        </g>
      </g>
    `;
  } else if (norm.startsWith('03') || norm.startsWith('04')) {
    // Camadas de nuvens representando céu nublado: nuvem cinza atrás e nuvem branca volumosa mais baixa na frente
    svgInner = `
      <g filter="url(#${shadowId})">
        <g class="anim-cloud-back">
          <path d="M16 41 h19 a8.5 8.5 0 0 0 1.5-16.8 a11 11 0 0 0-21-2.8 a8.5 8.5 0 0 0-4 12.2 a8 8 0 0 0 4.5 7.4 Z" fill="url(#${cloudBackId})" opacity="0.88"/>
        </g>
        <g class="anim-cloud">
          <path d="${lowerWhiteCloudPath}" fill="url(#${cloudId})" stroke="rgba(255,255,255,0.65)" stroke-width="0.9"/>
          <ellipse cx="31" cy="40" rx="8" ry="4" fill="#ffffff" opacity="0.8"/>
          <ellipse cx="42" cy="45" rx="5.5" ry="3" fill="#ffffff" opacity="0.5"/>
          <path d="M22 54.5 h22" stroke="rgba(100, 116, 139, 0.45)" stroke-width="1.4" stroke-linecap="round"/>
        </g>
      </g>
    `;
  } else if (norm.startsWith('09') || norm.startsWith('10')) {
    // Nuvem carregada de chuva posicionada mais equilibrada com gotas brilhantes caindo
    svgInner = `
      <g filter="url(#${shadowId})">
        <g class="anim-cloud">
          <path d="${midWhiteCloudPath}" fill="url(#${cloudBackId})" stroke="rgba(148,163,184,0.45)" stroke-width="0.8"/>
          <ellipse cx="30" cy="30" rx="7" ry="3.2" fill="#cbd5e1" opacity="0.45"/>
        </g>
        <g fill="url(#${rainId})">
          <path class="anim-rain-drop-1" d="M19 45 c-1 2 -2 4.8 -2 5.8 a2 2 0 0 0 4 0 c0-1 -1-3.8 -2-5.8 z"/>
          <path class="anim-rain-drop-2" d="M27 45 c-1 2 -2 4.8 -2 5.8 a2 2 0 0 0 4 0 c0-1 -1-3.8 -2-5.8 z"/>
          <path class="anim-rain-drop-3" d="M35 45 c-1 2 -2 4.8 -2 5.8 a2 2 0 0 0 4 0 c0-1 -1-3.8 -2-5.8 z"/>
          <path class="anim-rain-drop-4" d="M43 45 c-1 2 -2 4.8 -2 5.8 a2 2 0 0 0 4 0 c0-1 -1-3.8 -2-5.8 z"/>
        </g>
      </g>
    `;
  } else if (norm.startsWith('11')) {
    // Tempestade com nuvem escura e raio luminoso
    svgInner = `
      <g filter="url(#${shadowId})">
        <g class="anim-cloud">
          <path d="${midWhiteCloudPath}" fill="url(#${cloudBackId})" stroke="rgba(250,204,21,0.35)" stroke-width="0.8"/>
          <ellipse cx="30" cy="30" rx="7" ry="3.2" fill="#94a3b8" opacity="0.4"/>
        </g>
        <polygon class="anim-bolt" points="35,38 24,50 32,50 27,61 43,46 35,46" fill="url(#${boltId})" stroke="#ca8a04" stroke-width="0.8"/>
      </g>
    `;
  } else if (norm.startsWith('13')) {
    // Neve: nuvem branca suave mais baixa com flocos cristalinos caindo
    svgInner = `
      <g filter="url(#${shadowId})">
        <g class="anim-cloud">
          <path d="${midWhiteCloudPath}" fill="url(#${cloudId})" stroke="rgba(186,230,253,0.75)" stroke-width="0.9"/>
          <ellipse cx="30" cy="30" rx="7" ry="3.2" fill="#ffffff" opacity="0.75"/>
        </g>
        <circle class="anim-rain-1" cx="21" cy="48" r="2.4" fill="#bae6fd"/>
        <circle class="anim-rain-2" cx="32" cy="48" r="2.6" fill="#e0f2fe"/>
        <circle class="anim-rain-3" cx="43" cy="48" r="2.4" fill="#bae6fd"/>
      </g>
    `;
  } else {
    // Nevoeiro / Neblina: nuvem branca mais baixa com faixas horizontais de névoa flutuando
    svgInner = `
      <g filter="url(#${shadowId})">
        <g class="anim-cloud">
          <path d="${midWhiteCloudPath}" fill="url(#${cloudId})" stroke="rgba(226,232,240,0.7)" stroke-width="0.9"/>
          <ellipse cx="30" cy="30" rx="7" ry="3.2" fill="#ffffff" opacity="0.7"/>
        </g>
        <g stroke="url(#${cloudBackId})" stroke-width="2.8" stroke-linecap="round" opacity="0.85" class="anim-cloud-back">
          <line x1="15" y1="48" x2="49" y2="48"/>
          <line x1="19" y1="54" x2="45" y2="54"/>
          <line x1="23" y1="59.5" x2="41" y2="59.5"/>
        </g>
      </g>
    `;
  }

  const svgFull = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="32" height="32" style="display:block; overflow:visible;">${defs}${svgInner}</svg>`;
  return svgFull;
}

export function getWeatherHtmlIcon(code: string): string {
  const svgContent = getOwmIcon(code);
  return `<span class="weather-3d-icon-wrap" style="display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;vertical-align:middle;flex-shrink:0;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.45));">${svgContent}</span>`;
}

export function getInitialWeatherByRegion(): Record<string, string[]> {
  const initialData: Record<string, { nome: string; temp: number; icon: string }[]> = {
    sudeste: [
      { nome: 'São Paulo', temp: 23, icon: '02d' },
      { nome: 'Rio de Janeiro', temp: 28, icon: '01d' },
      { nome: 'Minas Gerais', temp: 26, icon: '02d' },
      { nome: 'Espírito Santo', temp: 27, icon: '01d' }
    ],
    sul: [
      { nome: 'Paraná', temp: 21, icon: '02d' },
      { nome: 'Santa Catarina', temp: 24, icon: '01d' },
      { nome: 'Rio Grande do Sul', temp: 22, icon: '03d' }
    ],
    nordeste: [
      { nome: 'Bahia', temp: 29, icon: '01d' },
      { nome: 'Ceará', temp: 30, icon: '02d' },
      { nome: 'Pernambuco', temp: 29, icon: '02d' },
      { nome: 'Rio Grande do Norte', temp: 28, icon: '01d' },
      { nome: 'Maranhão', temp: 31, icon: '03d' },
      { nome: 'Paraíba', temp: 29, icon: '01d' },
      { nome: 'Alagoas', temp: 28, icon: '02d' },
      { nome: 'Sergipe', temp: 28, icon: '01d' },
      { nome: 'Piauí', temp: 32, icon: '01d' }
    ],
    centrooeste: [
      { nome: 'Distrito Federal', temp: 26, icon: '02d' },
      { nome: 'Goiás', temp: 29, icon: '01d' },
      { nome: 'Mato Grosso', temp: 33, icon: '01d' },
      { nome: 'Mato Grosso do Sul', temp: 27, icon: '02d' }
    ],
    norte: [
      { nome: 'Amazonas', temp: 32, icon: '03d' },
      { nome: 'Pará', temp: 31, icon: '10d' },
      { nome: 'Rondônia', temp: 30, icon: '02d' },
      { nome: 'Tocantins', temp: 32, icon: '01d' },
      { nome: 'Acre', temp: 30, icon: '02d' },
      { nome: 'Amapá', temp: 31, icon: '03d' },
      { nome: 'Roraima', temp: 33, icon: '01d' }
    ]
  };

  const regiaoLabels: Record<string, string> = {
    sudeste: 'SUDESTE',
    sul: 'SUL',
    nordeste: 'NORDESTE',
    centrooeste: 'CENTRO-OESTE',
    norte: 'NORTE'
  };

  const formatted: Record<string, string[]> = { norte: [], nordeste: [], centrooeste: [], sudeste: [], sul: [] };
  Object.keys(initialData).forEach(regiao => {
    const regLabel = regiaoLabels[regiao] || regiao.toUpperCase();
    initialData[regiao].forEach(item => {
      const iconHtml = getWeatherHtmlIcon(item.icon);
      // Regra do Usuário: "primeiro vem a regiao e depois os icones do tempo depois o nome do estado e quanto graus no momento"
      const html = `<div class="ticker-item ticker-weather-item" style="display:inline-flex;align-items:center;gap:8px;"><span class="ticker-weather-regiao-badge" style="background:rgba(2,136,209,0.35); border:1px solid #0288d1; color:#fff; font-size:11px; font-weight:900; padding:2px 8px; border-radius:4px; text-transform:uppercase; letter-spacing:0.5px;">${regLabel}</span>${iconHtml}<strong style="color:var(--yellow); font-weight:800; font-size:14px;">${item.nome}</strong> <span style="color:#fff;font-weight:900; font-size:14px;">${item.temp}°C</span></div>`;
      formatted[regiao].push(html);
    });
  });
  return formatted;
}

function mapWmoToOpenWeatherIcon(code: number, isDay: number, precipMm = 0, cloudCover = 40): string {
  const suffix = isDay === 0 ? 'n' : 'd';
  if (code >= 95) return `11${suffix}`;
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82) || (code >= 51 && code <= 57 && precipMm >= 0.2)) {
    return code >= 80 ? `09${suffix}` : `10${suffix}`;
  }
  if (code === 45 || code === 48) return `50${suffix}`;
  if (code === 3 || cloudCover > 75) return `03${suffix}`;
  if (code === 1 || code === 2 || (code >= 51 && code <= 57 && cloudCover > 30)) return `02${suffix}`;
  if (code === 0 || cloudCover <= 30) return `01${suffix}`;
  return `02${suffix}`;
}

export async function fetchAllStatesWeather() {
  const apiKey = "183e37c40be87a1857510b3b44904bea";
  const weatherData = getInitialWeatherByRegion();
  const regiaoLabels: Record<string, string> = {
    sudeste: 'SUDESTE',
    sul: 'SUL',
    nordeste: 'NORDESTE',
    centrooeste: 'CENTRO-OESTE',
    norte: 'NORTE'
  };
  try {
    const promises = ESTADOS_BRASIL.map(async e => {
      try {
        const owResp = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${e.lat}&lon=${e.lon}&units=metric&appid=${apiKey}`);
        if (owResp.ok) {
          const owData = await owResp.json();
          if (owData && owData.main && typeof owData.main.temp === 'number') {
            return {
              state: e,
              temp: Math.round(owData.main.temp),
              iconCode: owData.weather?.[0]?.icon || '02d'
            };
          }
        }
      } catch {}

      try {
        const omResp = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${e.lat}&longitude=${e.lon}&current=temperature_2m,weather_code,is_day,precipitation,rain,showers,cloud_cover`);
        if (omResp.ok) {
          const omData = await omResp.json();
          const cur = omData?.current;
          if (cur && typeof cur.temperature_2m === 'number') {
            const pMm = Math.max(Number(cur.precipitation ?? 0) || 0, Number(cur.rain ?? 0) || 0, Number(cur.showers ?? 0) || 0);
            return {
              state: e,
              temp: Math.round(cur.temperature_2m),
              iconCode: mapWmoToOpenWeatherIcon(Number(cur.weather_code ?? 1), Number(cur.is_day ?? 1), pMm, Number(cur.cloud_cover ?? 40))
            };
          }
        }
      } catch {}
      return null;
    });

    const results = await Promise.all(promises);
    const validResults = results.filter((r): r is { state: typeof ESTADOS_BRASIL[0]; temp: number; iconCode: string } => !!(r && typeof r.temp === 'number'));

    if (validResults.length > 0) {
      const freshData: Record<string, string[]> = { norte: [], nordeste: [], centrooeste: [], sudeste: [], sul: [] };
      validResults.forEach(res => {
        const iconHtml = getWeatherHtmlIcon(res.iconCode);
        const regLabel = regiaoLabels[res.state.regiao] || res.state.regiao.toUpperCase();
        // Regra do Usuário: "primeiro vem a regiao e depois os icones do tempo depois o nome do estado e quanto graus no momento"
        const html = `<div class="ticker-item ticker-weather-item" style="display:inline-flex;align-items:center;gap:8px;"><span class="ticker-weather-regiao-badge" style="background:rgba(2,136,209,0.35); border:1px solid #0288d1; color:#fff; font-size:11px; font-weight:900; padding:2px 8px; border-radius:4px; text-transform:uppercase; letter-spacing:0.5px;">${regLabel}</span>${iconHtml}<strong style="color:var(--yellow); font-weight:800; font-size:14px;">${res.state.full}</strong> <span style="color:#fff;font-weight:900; font-size:14px;">${res.temp}°C</span></div>`;
        if (freshData[res.state.regiao]) {
          freshData[res.state.regiao].push(html);
        }
      });
      Object.keys(freshData).forEach(reg => {
        if (freshData[reg].length > 0) {
          weatherData[reg] = freshData[reg];
        }
      });
    }
  } catch {}
  return weatherData;
}
