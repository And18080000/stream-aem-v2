/**
         * MOTOR DE INSTALAÇÃO SUPREMACY (PWA + APK + iOS)
         */
        window.deferredPrompt = null;
        window.brandingConfig = {}; 
        window.lastManifestString = "";

        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                const swCode = `
                    const CACHE_NAME = 'aem-offline-v1';
                    const ASSETS_TO_CACHE = ['/', './index.html', location.href];

                    self.addEventListener('install', (event) => {
                        event.waitUntil(
                            caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
                        );
                        self.skipWaiting();
                    });

                    self.addEventListener('activate', (event) => {
                        event.waitUntil(self.clients.claim());
                    });

                    self.addEventListener('fetch', (event) => {
                        // Navegação: Se falhar a rede, entrega o HTML em cache
                        if (event.request.mode === 'navigate') {
                            event.respondWith(
                                fetch(event.request).catch(() => caches.match('/'))
                            );
                            return;
                        }

                        // Mídia e Ativos: Cache-First para performance máxima offline
                        event.respondWith(
                            caches.match(event.request).then((response) => {
                                return response || fetch(event.request).catch(() => null);
                            })
                        );
                    }); 
                `;
                const blob = new Blob([swCode], { type: 'application/javascript' });
                navigator.serviceWorker.register(URL.createObjectURL(blob)).catch(err => console.log('SW Error:', err));
            });
        }

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            window.deferredPrompt = e;
        });

        window.triggerInstall = () => { document.getElementById('install-modal').classList.remove('hidden'); };
        window.closeInstallModal = () => { document.getElementById('install-modal').classList.add('hidden'); };

        const runProcessingAnimation = (targetAction) => {
            const overlay = document.getElementById('install-processing-overlay');
            const bar = document.getElementById('install-processing-bar');
            const text = document.getElementById('install-processing-text');
            
            closeInstallModal();
            overlay.style.display = 'flex'; bar.style.width = '0%';
            
            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.random() * 15;
                if (progress >= 100) {
                    progress = 100; clearInterval(interval);
                    setTimeout(() => { overlay.style.display = 'none'; targetAction(); }, 500);
                }
                bar.style.width = progress + '%';
                if(progress < 30) text.innerText = "A preparar manifestos...";
                else if(progress < 70) text.innerText = "A compilar pacotes nativos...";
                else text.innerText = "A gerar instalador final...";
            }, 200);
        };

        window.installAsPWA = async () => {
            if (!window.deferredPrompt) {
                window.closeInstallModal();
                const isStandalone = ('standalone' in window.navigator && window.navigator.standalone) || window.matchMedia('(display-mode: standalone)').matches;
                
                if (isStandalone) {
                    if(typeof window.showToast === 'function') window.showToast("A aplicação já está instalada no seu dispositivo.", true);
                } else if (/iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase())) {
                    window.installAsIos();
                } else {
                    window.installAsAndroidManual();
                }
                return;
            }

            try {
                const promptEvent = window.deferredPrompt;
                promptEvent.prompt();
                window.closeInstallModal();

                const { outcome } = await promptEvent.userChoice;
                if (outcome === 'accepted') {
                    window.deferredPrompt = null;
                    const btnHeader = document.getElementById('btn-install-header');
                    if(btnHeader) btnHeader.classList.add('hidden');
                    if(typeof window.showToast === 'function') window.showToast("Instalação iniciada com sucesso!");
                }
            } catch (error) {
                console.error('PWA prompt error:', error);
                window.closeInstallModal();
                window.installAsAndroidManual();
            }
        };

        window.installAsAPK = () => {
            runProcessingAnimation(() => {
                const apkUrl = (window.brandingConfig?.apkUrl && window.brandingConfig.apkUrl.trim() !== "") 
                    ? window.brandingConfig.apkUrl 
                    : "https://pub-a62c7f1bfc0248cab53121a7a3f99245.r2.dev/aem%20streaming.apk";

                if(typeof window.showToast === 'function') window.showToast("A iniciar transferência do instalador...");
                
                const link = document.createElement('a');
                link.href = apkUrl;
                link.setAttribute('download', 'A&M_Streaming.apk');
                link.target = "_self";
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            });
        };

        window.installAsIos = () => { closeInstallModal(); document.getElementById('ios-instructions-modal').classList.remove('hidden'); };
        window.closeIosInstructions = () => { document.getElementById('ios-instructions-modal').classList.add('hidden'); };
        
        window.installAsAndroidManual = () => { closeInstallModal(); document.getElementById('android-instructions-modal').classList.remove('hidden'); };
        window.closeAndroidInstructions = () => { document.getElementById('android-instructions-modal').classList.add('hidden'); };

        window.addEventListener('appinstalled', () => {
            const btnHeader = document.getElementById('btn-install-header');
            if(btnHeader) btnHeader.classList.add('hidden');
            if(typeof window.showToast === 'function') window.showToast("Aplicação instalada com sucesso!");
            window.deferredPrompt = null;
        });

        // ========================================================
        // BANNER FIXO AUTOMÁTICO PARA IOS
        // ========================================================
        const isIos = () => /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase()); 
        const isStandalone = () => ('standalone' in window.navigator && window.navigator.standalone) || window.matchMedia('(display-mode: standalone)').matches; 
        
        if (isIos() && !isStandalone()) { 
            const ib = document.createElement('div'); 
            ib.innerHTML = `Para instalar a App: toque em <b class="text-brand-gold">Partilhar</b> <svg class="inline-block align-middle mx-1 w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg> e depois <b class="text-brand-gold">Adicionar ao Ecrã Principal</b> <svg class="inline-block align-middle mx-1 w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg><button style="position:absolute;right:15px;top:50%;transform:translateY(-50%);background:none;border:none;color:#A1A1AA;font-size:18px;cursor:pointer;" onclick="this.parentElement.remove()">✕</button>`; 
            ib.style.cssText = 'position:fixed;bottom:0;left:0;width:100%;background:#15171C;color:#fff;padding:15px 45px 15px 15px;font-family:sans-serif;font-size:13px;text-align:center;z-index:99999;border-top:1px solid #2A2C33;box-shadow:0 -5px 20px rgba(0,0,0,0.5);'; 
            setTimeout(() => document.body.appendChild(ib), 2500); 
        }
    \n\n
        import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
        import { getAuth, signInAnonymously, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
        import { getFirestore, collection, addDoc, onSnapshot, deleteDoc, doc, setDoc, getDoc, updateDoc, query, orderBy, limit, increment } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

        const firebaseConfig = {
            apiKey: "AIzaSyC9mGKW38Dh8xIIphde_V41dit52CRctgo",
            authDomain: "stream-aem.firebaseapp.com",
            projectId: "stream-aem",
            storageBucket: "stream-aem.firebasestorage.app",
            messagingSenderId: "952590199617",
            appId: "1:952590199617:web:49bd0e8189945445938fc0"
        };
        const app = initializeApp(firebaseConfig);
        const auth = getAuth(app);
        const db = getFirestore(app);
        const appId = firebaseConfig.appId;

        // AWS R2
        const s3 = new window.AWS.S3({
            endpoint: 'https://679ab4032c53de6dee298b613e90e0db.r2.cloudflarestorage.com',
            accessKeyId: '69e552e54ff90a1e889b60d52b7554b6',
            secretAccessKey: 'c3628552b794067bd258cb7c2777b6614ebe28f57ae3d763b7d55cc02fda99b1',
            signatureVersion: 'v4',
            region: 'auto',
            s3ForcePathStyle: true
        });

        let currentUser = null;
        let selectedProfilePhoto = null;
        let currentProfilePhotoUrl = "";
        let cacheCatalogo = []; 
        let minhaListaIds = []; 
        let minhaListaDocs = [];
        let curtidasIds = []; 
        let curtidasDocs = [];
        let curtidasCategoriasIds = [];
        let curtidasCategoriasDocs = [];
        let continuarAssistindoDocs = [];
        let downloadsIds = [];
        let searchHistory = [];
        window.currentDestaqueData = null;
        window.cardReadyToOpenId = null; // Controla qual card está em estado de "preparado para abrir"
        window.authMode = 'login';
        window.ignoreNextPopState = false; // TRAVA DE HISTÓRICO GLOBAL
        window.isWatchingTrailer = false; // TRAVA DO TRAILER ATIVO
        window.trailerStartTime = 0;
        window.trailerDuration = 0;
        
        let userProfileUnsubscribe = null;

        // MOTOR GLOBAL DE FADE IN/OUT ÁUDIO (Suavização de Transição)
        window.fadeAudio = function(video, startVol, endVol, duration) {
            if (!video) return;
            if (video._fadeInterval) clearInterval(video._fadeInterval);
            
            let currentVol = startVol;
            video.volume = currentVol;
            const steps = 20;
            const increment = (endVol - startVol) / steps;
            const stepTime = duration / steps;

            video._fadeInterval = setInterval(() => {
                currentVol += increment;
                if ((increment > 0 && currentVol >= endVol) || (increment < 0 && currentVol <= endVol)) {
                    video.volume = endVol;
                    clearInterval(video._fadeInterval);
                } else {
                    video.volume = Math.max(0, Math.min(1, currentVol));
                }
            }, stepTime);
        };

        // AUTH & INITS
        // Força a persistência local para que o login não expire ao fechar o navegador
        setPersistence(auth, browserLocalPersistence);

        onAuthStateChanged(auth, (user) => {
            currentUser = user;
            if (user) {
                if (!user.isAnonymous) {
                    document.getElementById('profile-email-display').innerText = user.email;


                    // NOVO: SALVA O USUÁRIO AUTOMATICAMENTE NO BANCO AO FAZER LOGIN (GOOGLE/EMAIL)
            setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'user_registrations', user.uid), {
                email: user.email || "",
                nome: user.displayName || user.email?.split('@')[0] || "Cliente",
                photoUrl: user.photoURL || "",
                ultimoLogin: new Date().getTime()
            }, { merge: true }).catch(e => console.log("Erro sync:", e));
                    
                    // ESCUTA EM TEMPO REAL OS DADOS E STATUS DE AD DO USUÁRIO LOGADO
                    if (userProfileUnsubscribe) userProfileUnsubscribe();
                    userProfileUnsubscribe = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'user_registrations', user.uid), (snap) => {
                        if(snap.exists()){
                            const d = snap.data();
                            // SALVA PARA LOGIN OFFLINE
                            localStorage.setItem('am_offline_user', JSON.stringify({ uid: user.uid, ...d }));
                            document.getElementById('reg-nome').value = d.nome || "";
                            document.getElementById('reg-telefone').value = d.telefone || "";
                            
                            if(d.nome) document.getElementById('profile-welcome-msg').innerText = `Bem-vindo de volta, ${d.nome.split(' ')[0]}!`;
                            if(d.photoUrl) {
                                currentProfilePhotoUrl = d.photoUrl;
                                const img = document.getElementById('profile-img-preview');
                                img.src = d.photoUrl; img.classList.remove('hidden');
                                document.getElementById('profile-img-icon').classList.add('hidden');
                            }

                            // A MÁGICA EM TEMPO REAL: Sincronia instantânea de Ad-Free
                            if (d.statusAds === 'aprovado') {
                                window.isAdsApproved = true;
                                localStorage.setItem('am_adfree', 'true');
                                const btn = document.getElementById('btn-remover-propaganda');
                                if(btn) btn.classList.add('hidden');
                            } else {
                                window.isAdsApproved = false;
                                localStorage.removeItem('am_adfree');
                                const btn = document.getElementById('btn-remover-propaganda');
                                if(btn) btn.classList.remove('hidden');
                            }
                        }
                    });
                } else {
                    document.getElementById('profile-email-display').innerText = "Utilizador Temporário";
                }

                window.carregarBrandingRealtime();
                window.carregarMenusRealtime();
                window.carregarOrdemCategorias();
                window.carregarCatalogoRealtime();
                window.carregarMinhaListaRealtime();
                window.carregarCurtidasRealtime();
                window.carregarCurtidasCategoriasRealtime();
                window.carregarDownloadsRealtime();
                window.carregarHistoricoPesquisaRealtime();
                window.carregarConfigAnunciosRealtime();
                window.carregarContinuarAssistindoRealtime();
            } else {
                signInAnonymously(auth);
            }
            
            // Força a verificação visual dos botões em qualquer mudança de estado (Login/Logout)
            if (window.verificarStatusBotoes) {
                setTimeout(() => window.verificarStatusBotoes(), 500);
            }
        });

        // ==========================================
        // CONFIGURAÇÕES DE ANÚNCIOS EM TEMPO REAL
        // ==========================================
        window.adsConfig = { frequencia: 3, videos: [] };
        
        window.carregarConfigAnunciosRealtime = function() {
            onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'configuracoes', 'anuncios'), (snap) => {
                if(snap.exists()) {
                    window.adsConfig = snap.data();
                }
            });
        };

        // SISTEMA DE LOGIN / REGISTRO
        window.openLoginModal = () => {
            const logo = window.brandingConfig?.logoUrl;
            if(logo) {
                const img = document.getElementById('login-logo-img');
                img.src = logo; img.classList.remove('hidden');
            }
            document.getElementById('login-modal').classList.remove('hidden');
        };
        window.closeLoginModal = () => document.getElementById('login-modal').classList.add('hidden');
        
        // Mostrar / Ocultar Senha
        window.togglePasswordVisibility = () => {
            const passInput = document.getElementById('login-pass');
            const icon = document.getElementById('icon-pass-toggle');
            if (passInput.type === 'password') {
                passInput.type = 'text';
                icon.classList.replace('ph-eye', 'ph-eye-slash');
            } else {
                passInput.type = 'password';
                icon.classList.replace('ph-eye-slash', 'ph-eye');
            }
        };

        window.toggleAuthMode = () => {
            window.authMode = window.authMode === 'login' ? 'register' : 'login';
            document.getElementById('login-title').innerText = window.authMode === 'login' ? 'Entrar na Conta' : 'Criar Nova Conta';
            document.getElementById('btn-login-action').innerText = window.authMode === 'login' ? 'ENTRAR' : 'CADASTRAR E ENTRAR';
            document.getElementById('btn-toggle-auth').innerText = window.authMode === 'login' ? 'Cadastre-se' : 'Já tenho conta';
        };

        window.openLoginPrompt = function() {
            window.authMode = 'login';
            document.getElementById('login-title').innerText = 'Entrar na Conta';
            document.getElementById('btn-login-action').innerText = 'ENTRAR';
            document.getElementById('btn-toggle-auth').innerText = 'Cadastre-se';
            window.openLoginModal();
            window.showToast("Inicie sessão para assistir ao conteúdo completo!");
        };

        window.handleGoogleLogin = async () => {
            const provider = new GoogleAuthProvider();
            try {
                await signInWithPopup(auth, provider);
                window.showToast("Logado com Google!");
                closeLoginModal();
            } catch (e) { window.showToast("Falha no login Google.", true); }
        };

        window.handleEmailAuth = async () => {
            const email = document.getElementById('login-email').value;
            const pass = document.getElementById('login-pass').value;
            if(!email || !pass) return window.showToast("Preencha os campos.", true);
            
            try {
                if(window.authMode === 'login') {
                    await signInWithEmailAndPassword(auth, email, pass);
                    window.showToast("Bem-vindo de volta!");
                } else {
                    await createUserWithEmailAndPassword(auth, email, pass);
                window.showToast("Conta criada com sucesso!");
            }
            window.closeLoginModal();
        } catch (e) { window.showToast("Erro na autenticação: " + e.message, true); }
    };

    window.handleLogout = async () => {
        try {
            await signOut(auth);
            window.showToast("Sessão encerrada.");
            window.closeRegistrationModal();
            location.reload();
        } catch (e) {
            window.showToast("Erro ao sair da conta.", true);
        }
    };

        // ==========================================
        // NOVA LÓGICA DE INTRODUÇÃO / LANDING PAGE
        // ==========================================
        const introAudioSetup = new Audio("https://pub-a62c7f1bfc0248cab53121a7a3f99245.r2.dev/Cinematic%20logo%20intro%20sound%20effect%20(no%20copyright)%20%23logointro%20%23soundeffects%20%23cinematic%20-%20Vfx%20Secrets%20(youtube).mp3");
        document.body.style.overflow = 'hidden';
        
        window.renderLandingGrid = function(catalog) {
            const grid = document.getElementById('landing-grid');
            if (!grid || grid.children.length > 0 || !catalog.length) return; 
            
            const fragment = document.createDocumentFragment();
            const itemsCount = 30; // Reduzido de 42 para 30 para acelerar a iniciação sem perder o efeito visual
            
            // Criar pool de itens para preencher a grelha
            let pool = [];
            while(pool.length < itemsCount) pool = [...pool, ...catalog];
            pool = pool.slice(0, itemsCount).sort(() => Math.random() - 0.5);

            // Triplicamos para animação infinita suave
            const finalPool = [...pool, ...pool, ...pool];

            finalPool.forEach((item, index) => {
                const img = document.createElement('img');
                img.src = item.capaUrl;
                // Apenas as primeiras 10 imagens recebem prioridade máxima de rede, as outras são postergadas
                if (index < 10) {
                    img.setAttribute('fetchpriority', 'high');
                    img.setAttribute('loading', 'eager');
                } else {
                    img.setAttribute('loading', 'lazy');
                }
                img.setAttribute('decoding', 'async');
                img.className = "w-full aspect-[2/3] md:h-48 object-cover rounded-none md:rounded-md shadow-2xl opacity-100 brightness-[1.15] saturate-[1.15]";
                fragment.appendChild(img);
            });
            
            grid.appendChild(fragment);
        };

        window.startAppFromLanding = function() {
            const landing = document.getElementById('landing-page');
            const introContainer = document.getElementById('intro-container');
            const hiddenVideo = document.getElementById('hidden-intro-video');
            
            // Prioridade de rede para o vídeo de intro e logo
            if(hiddenVideo) hiddenVideo.preload = "auto";
            
            landing.style.opacity = '0';
            landing.style.pointerEvents = 'none';
            
            setTimeout(() => {
                landing.style.display = 'none';
                document.getElementById('intro-container').style.display = 'flex';
                document.getElementById('am-logo').classList.add('animate-logo');
                const audioPlay = introAudioSetup.play();
                if (audioPlay !== undefined) {
                    audioPlay.catch(err => {});
                }
                setTimeout(() => {
                    document.getElementById('intro-container').style.opacity = '0';
                    setTimeout(() => {
                        document.getElementById('intro-container').style.display = 'none';
                        document.body.style.overflow = '';
                        ['main-header', 'main-content', 'main-footer'].forEach(id => {
                            document.getElementById(id).classList.remove('opacity-0', 'pointer-events-none');
                            document.getElementById(id).classList.add('opacity-100');
                        });
                    }, 500);
                }, 6500);
            }, 500);
        };

        // ==========================================
        // NAVEGAÇÃO SPA E MENUS
        // ==========================================
        window.currentActiveMenu = 'home';
        window.navigate = function(viewId) {
            if(['home', 'menu1', 'menu2', 'menu3', 'minhaLista', 'meusDownloads'].includes(viewId)) {
                window.currentActiveMenu = viewId;
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                
                // Esconde todas as views principais
                document.getElementById('view-home').classList.add('hidden');
                document.getElementById('view-tiktok').classList.add('hidden');
                document.getElementById('view-details').classList.add('hidden');

                if(viewId === 'home') {
                    document.getElementById('nav-home').classList.add('active');
                    document.getElementById('view-home').classList.remove('hidden');
                }
                else if(viewId === 'menu1') {
                    document.getElementById('menu-1-label').classList.add('active');
                    document.getElementById('view-home').classList.remove('hidden');
                }
                else if(viewId === 'menu2') {
                    // MODO TIKTOK ATIVO PARA CONTEÚDOS (MENU 2)
                    document.getElementById('menu-2-label').classList.add('active');
                    document.getElementById('view-tiktok').classList.remove('hidden');
                    window.renderTikTokMode();
                }
                else if(viewId === 'menu3') {
                    document.getElementById('menu-3-label').classList.add('active');
                    document.getElementById('view-home').classList.remove('hidden');
                }
                else if(viewId === 'minhaLista') {
                    document.getElementById('nav-minhaLista').classList.add('active');
                    document.getElementById('view-home').classList.remove('hidden');
                }
                else if(viewId === 'meusDownloads') {
                    document.getElementById('nav-meusDownloads').classList.add('active');
                    document.getElementById('view-home').classList.remove('hidden');
                }
                
                if (viewId !== 'menu2') {
                    window.renderizarTrilhosNaHome();
                    window.startHeroAutoCycle();
                } else {
                    clearInterval(window.autoCycleInterval);
                    document.getElementById('hero-video').pause();
                }
                
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }

        // LÓGICA MODO TIKTOK
        window.tiktokObserver = null;
        window.preferredTikTokCategory = null; // Armazena o interesse do utilizador

        window.renderTikTokMode = function() {
            const feed = document.getElementById('tiktok-feed');
            if (!cacheCatalogo || cacheCatalogo.length === 0) return;

            // 1. Filtra itens vinculados ao Menu 2
            let tiktokItems = cacheCatalogo.filter(i => (i.menuIds && i.menuIds.includes('menu2')) && (i.videoUrl || i.trailerUrl));
            
            // 2. ORDEM ALEATÓRIA: Embaralha o array para que nunca seja a mesma ordem do admin
            tiktokItems = tiktokItems.sort(() => Math.random() - 0.5);

            // 3. ALGORITMO DE RECOMENDAÇÃO: Se o utilizador aceitou ver mais de uma categoria, trazemos esses para o topo
            if (window.preferredTikTokCategory) {
                const related = tiktokItems.filter(i => i.trilho === window.preferredTikTokCategory);
                const others = tiktokItems.filter(i => i.trilho !== window.preferredTikTokCategory);
                tiktokItems = [...related, ...others];
            }
            
            if (tiktokItems.length === 0) {
                feed.innerHTML = `<div class="h-full flex flex-col items-center justify-center text-brand-text gap-4">
                    <i class="ph ph-video-camera-slash text-5xl opacity-20"></i>
                    <p>Nenhum conteúdo disponível no momento.</p>
                </div>`;
                return;
            }

            feed.innerHTML = tiktokItems.map(item => {
                const dataStr = btoa(encodeURIComponent(JSON.stringify(item)));
                const isLiked = curtidasIds.includes(item.id);
                const isSaved = minhaListaIds.includes(item.id);
                // Prioriza o trailer no feed TikTok para carregamento rápido, fallback para o vídeo principal
                const videoSrc = item.trailerUrl || item.videoUrl;

                return `
                <div class="tiktok-item flex flex-col md:flex-row md:items-center md:justify-center md:gap-12 md:px-16" data-id="${item.id}" data-category="${item.trilho}">
                    
                    <!-- VÍDEO E SOBREPOSIÇÃO ESTILO TIKTOK -->
                    <div class="relative w-full h-full md:h-[80vh] md:max-w-[45vh] md:rounded-[24px] overflow-hidden bg-black shadow-2xl">
                        <video class="tiktok-video" src="${videoSrc}" loop playsinline muted poster="${item.capaUrl}" 
                               onclick="window.toggleTikTokVideo(this)" 
                               ontimeupdate="window.updateTikTokProgress(this, '${item.id}')"></video>
                        
                        <!-- PROMPT DE RECOMENDAÇÃO (SUTIL ESTILO INSTAGRAM) -->
                        <div id="reco-prompt-${item.id}" class="absolute top-10 left-1/2 -translate-x-1/2 z-[110] bg-black/60 backdrop-blur-md border border-white/20 px-4 py-2.5 rounded-full flex items-center gap-4 opacity-0 transition-all duration-700 pointer-events-none transform -translate-y-4">
                            <span class="text-[9px] font-black text-white uppercase tracking-widest whitespace-nowrap">Ver mais como este?</span>
                            <div class="flex items-center gap-2 pointer-events-auto">
                                <button onclick="window.acceptRecommendation('${item.id}', '${item.trilho}')" class="text-[9px] bg-brand-gold text-black px-3 py-1 rounded-full font-black hover:scale-110 transition">SIM</button>
                                <button onclick="window.rejectRecommendation('${item.id}')" class="text-[9px] text-white/60 hover:text-white font-bold px-2">NÃO</button>
                            </div>
                        </div>

                        <div class="tiktok-progress-container" onmousedown="window.startScrubTikTok(event, '${item.id}')" ontouchstart="window.startScrubTikTok(event, '${item.id}')">
                            <div class="tiktok-progress-fill" id="tk-progress-${item.id}"></div>
                        </div>

                        <!-- GRADIENTE FUNDO (Info e Botões) -->
                        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none"></div>

                        <!-- INFO CANTO INFERIOR ESQUERDO -->
                        <div class="absolute bottom-6 left-4 right-16 z-20 pointer-events-none">
                            <div class="flex items-center gap-3 mb-3 pointer-events-auto">
                                <div class="w-9 h-9 rounded-full border border-white/40 overflow-hidden bg-brand-gold/10">
                                    <img src="${window.brandingConfig?.logoUrl || 'https://api.dicebear.com/7.x/initials/svg?seed=AM'}" class="w-full h-full object-cover">
                                </div>
                                <span class="text-white font-bold text-sm tracking-tight">${item.selo || 'A&M Official'} <i class="ph-fill ph-seal-check text-blue-400"></i></span>
                            </div>
                            <h2 class="text-white font-bold text-base mb-1 drop-shadow-lg">${item.titulo}</h2>
                            <p class="text-gray-300 text-xs line-clamp-2 drop-shadow-md font-medium leading-relaxed">${item.descricao || ''}</p>
                            <div class="flex items-center gap-2 mt-3 text-[10px] text-white/60">
                                <i class="ph ph-music-note"></i>
                                <span class="truncate max-w-[150px] italic">Áudio Original • A&M Streaming</span>
                            </div>
                        </div>

                        <!-- BOTÕES LATERAIS (DIREITA) -->
                        <div class="absolute right-3 bottom-12 flex flex-col items-center gap-5 z-20 pointer-events-auto">
                            <!-- Curtir -->
                            <div class="flex flex-col items-center">
                                <button onclick="window.toggleJoinhaById('${item.id}')" class="w-12 h-12 flex items-center justify-center">
                                    <i id="btn-like-icon-${item.id}" class="ph ph-heart text-4xl drop-shadow-lg ${isLiked ? 'ph-fill text-red-500' : 'text-white'}"></i>
                                </button>
                                <span id="count-likes-${item.id}" class="text-[10px] text-white font-bold mt-[-4px] drop-shadow-md">0</span>
                            </div>
                            <!-- Comentários -->
                            <div class="flex flex-col items-center">
                                <button onclick="window.abrirComentariosTikTok('${item.id}')" class="w-12 h-12 flex items-center justify-center">
                                    <i class="ph ph-chat-circle text-4xl drop-shadow-lg text-white"></i>
                                </button>
                                <span id="count-comments-${item.id}" class="text-[10px] text-white font-bold mt-[-4px] drop-shadow-md">0</span>
                            </div>
                            <!-- Compartilhar -->
                            <div class="flex flex-col items-center">
                                <button onclick="window.compartilharConteudo('${item.titulo}', '${item.id}')" class="w-12 h-12 flex items-center justify-center">
                                    <i class="ph ph-share-network text-4xl drop-shadow-lg text-white"></i>
                                </button>
                                <span class="text-[10px] text-white font-bold mt-[-4px] drop-shadow-md">Partilhar</span>
                            </div>
                            <!-- Salvar (Minha Lista) -->
                            <div class="flex flex-col items-center">
                                <button onclick="window.toggleMinhaListaById('${item.id}')" class="w-12 h-12 flex items-center justify-center">
                                    <i id="btn-save-icon-${item.id}" class="ph ph-bookmark text-4xl drop-shadow-lg ${isSaved ? 'ph-fill text-yellow-500' : 'text-white'}"></i>
                                </button>
                                <span class="text-[10px] text-white font-bold mt-[-4px] drop-shadow-md">Salvar</span>
                            </div>
                            <!-- Mais (Informação) -->
                            <button onclick="window.abrirDetalhesTikTok('${dataStr}', '${item.id}')" class="w-12 h-12 flex items-center justify-center mt-2">
                                <i class="ph ph-info text-3xl drop-shadow-lg text-white"></i>
                            </button>
                        </div>

                        <!-- GAVETA DE COMENTÁRIOS -->
                        <div id="comments-drawer-${item.id}" class="tiktok-comments-drawer pointer-events-auto">
                            <div class="p-4 border-b border-white/10 flex justify-between items-center bg-[#181818] rounded-t-2xl">
                                <span class="text-white text-xs font-black uppercase tracking-widest">Comentários</span>
                                <button onclick="window.fecharComentariosTikTok('${item.id}')" class="text-white/60 hover:text-white"><i class="ph ph-x text-xl"></i></button>
                            </div>
                            <div id="comments-list-${item.id}" class="flex-grow overflow-y-auto p-4 space-y-4 scrollbar-hide">
                                <p class="text-brand-text text-[10px] text-center italic opacity-50 py-10">Carregando comentários...</p>
                            </div>
                            <div class="p-4 bg-[#181818] border-t border-white/5 flex items-center gap-3">
                                <input type="text" id="input-comment-${item.id}" placeholder="Escreve um comentário..." class="flex-grow bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-white text-xs outline-none focus:border-brand-gold transition">
                                <button onclick="window.enviarComentario('${item.id}')" class="w-10 h-10 bg-brand-gold rounded-full flex items-center justify-center text-black shadow-lg"><i class="ph-fill ph-paper-plane-right text-lg"></i></button>
                            </div>
                        </div>

                        <!-- GAVETA DE INFORMAÇÕES TÉCNICAS (TRÊS PONTOS) -->
                        <div id="drawer-${item.id}" class="tiktok-details-drawer pointer-events-auto">
                            <div class="flex justify-between items-start mb-6">
                                <div>
                                    <h3 class="text-white font-black text-2xl uppercase drop-shadow-md">${item.titulo}</h3>
                                    <p class="text-brand-gold text-[10px] font-black uppercase tracking-[0.3em] mt-1">${item.trilho || 'Conteúdo'}</p>
                                </div>
                                <button onclick="window.fecharDetalhesTikTok('${item.id}')" class="w-12 h-12 bg-white/10 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition"><i class="ph ph-x text-2xl"></i></button>
                            </div>
                            <div class="grid grid-cols-2 gap-3 text-[9px] text-white font-black uppercase mb-8">
                                <div class="bg-black/20 p-4 rounded-2xl border border-white/10 flex flex-col gap-1 backdrop-blur-md">
                                    <span class="text-white/40 tracking-widest">Lançamento</span>
                                    <span class="text-xs text-white">${item.ano || '2024'}</span>
                                </div>
                                <div class="bg-black/20 p-4 rounded-2xl border border-white/10 flex flex-col gap-1 backdrop-blur-md">
                                    <span class="text-white/40 tracking-widest">Resolução</span>
                                    <span class="text-xs text-brand-gold">${item.resolucao || '4K HDR'}</span>
                                </div>
                                <div class="bg-black/20 p-4 rounded-2xl border border-white/10 flex flex-col gap-1 backdrop-blur-md">
                                    <span class="text-white/40 tracking-widest">IMDb</span>
                                    <span class="text-xs text-yellow-500 font-black italic">${item.imdb || '8.5/10'}</span>
                                </div>
                                <div class="bg-black/20 p-4 rounded-2xl border border-white/10 flex flex-col gap-1 backdrop-blur-md">
                                    <span class="text-white/40 tracking-widest">Duração</span>
                                    <span class="text-xs text-white">${item.tempo || '1h 45m'}</span>
                                </div>
                                <div class="bg-black/20 p-4 rounded-2xl border border-white/10 flex flex-col gap-1 col-span-2 backdrop-blur-md">
                                    <span class="text-white/40 tracking-widest">Elenco Principal</span>
                                    <span class="text-xs text-white truncate">${item.elenco || 'A&M Originals'}</span>
                                </div>
                            </div>
                            <button onclick="window.fecharDetalhesTikTok('${item.id}')" class="w-full bg-brand-gold text-black py-4 rounded-full font-black uppercase text-xs tracking-[0.2em] shadow-xl active:scale-95 transition-all">Fechar Especificações</button>
                        </div>
                    </div>

                    </div>`;
            }).join('');

            if (window.tiktokObserver) window.tiktokObserver.disconnect();
            window.tiktokObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    const video = entry.target.querySelector('video');
                    const itemId = entry.target.dataset.id;
                    const prompt = document.getElementById(`reco-prompt-${itemId}`);

                    if (entry.isIntersecting) {
                        // REPRODUÇÃO AUTOMÁTICA IMEDIATA (TENTA SOM, CAI PARA MUDO SE BLOQUEADO)
                        video.play().then(() => {
                            video.muted = false; 
                        }).catch(() => { 
                            video.muted = true; 
                            video.play(); 
                        });
                        
                        entry.target.classList.remove('paused');
                        window.monitorarEstatisticas(itemId);

                        // GATILHO INTELIGENTE DE RECOMENDAÇÃO (INSTAGRAM STYLE)
                        // Só aparece se o utilizador já não tiver aceitado esta categoria nesta sessão e após 12 segundos (interesse real)
                        if (prompt && !window[`shown_reco_${itemId}`] && window.preferredTikTokCategory !== entry.target.dataset.category) {
                            clearTimeout(window[`timer_reco_${itemId}`]);
                            window[`timer_reco_${itemId}`] = setTimeout(() => {
                                if (!video.paused && entry.isIntersecting) {
                                    prompt.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-4');
                                    prompt.classList.add('opacity-100', 'pointer-events-auto', 'translate-y-0');
                                    window[`shown_reco_${itemId}`] = true; // Marca como exibido para não repetir neste vídeo
                                }
                            }, 12000); // Aumentado para 12s para seguir o dwell-time do Instagram
                        }
                    } else {
                        video.pause();
                        video.currentTime = 0;
                        if (prompt) {
                            prompt.classList.add('opacity-0', 'pointer-events-none', '-translate-y-4');
                            prompt.classList.remove('opacity-100', 'translate-y-0');
                        }
                        clearTimeout(window[`timer_reco_${itemId}`]);
                        window.fecharDetalhesTikTok(itemId);
                        window.fecharComentariosTikTok(itemId);
                    }
                });
            }, { threshold: 0.6 });

            document.querySelectorAll('.tiktok-item').forEach(item => window.tiktokObserver.observe(item));
        };

        // LÓGICA DO ALGORITMO DE RECOMENDAÇÃO
        window.acceptRecommendation = function(itemId, category) {
            window.preferredTikTokCategory = category;
            const prompt = document.getElementById(`reco-prompt-${itemId}`);
            if (prompt) {
                prompt.innerHTML = `<span class="text-[9px] font-black text-brand-gold uppercase tracking-widest animate-pulse"><i class="ph-fill ph-magic-wand"></i> Algoritmo ajustado!</span>`;
                setTimeout(() => {
                    prompt.classList.remove('opacity-100', 'translate-y-0');
                    prompt.classList.add('opacity-0', 'pointer-events-none', '-translate-y-4');
                }, 2500);
            }
            window.showToast("Iremos recomendar mais conteúdos de " + category);
        };

        window.rejectRecommendation = function(itemId) {
            const prompt = document.getElementById(`reco-prompt-${itemId}`);
            if (prompt) {
                prompt.classList.add('opacity-0', 'pointer-events-none');
            }
        };

        window.compartilharConteudo = function(titulo, id) {
            const url = window.location.origin;
            if (navigator.share) {
                navigator.share({ 
                    title: "A&M Streaming", 
                    text: "Confere os melhores conteúdos na A&M Streaming!",
                    url: url 
                }).catch(() => {});
            } else {
                navigator.clipboard.writeText(url).then(() => window.showToast("Link do site copiado!"));
            }
        };

        window.toggleMinhaListaById = async function(itemId) {
            if(!currentUser) return window.openLoginPrompt();
            const icon = document.getElementById(`btn-save-icon-${itemId}`);
            if(minhaListaIds.includes(itemId)) {
                const docItem = minhaListaDocs.find(d => d.itemId === itemId);
                if(docItem) { 
                    await deleteDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'minha_lista', docItem.docId)); 
                    if(icon) { icon.classList.remove('ph-fill', 'text-yellow-500'); icon.classList.add('text-white'); }
                    window.showToast("Removido da Minha Lista."); 
                }
            } else {
                await addDoc(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'minha_lista'), { 
                    itemId: itemId, 
                    adicionadoEm: new Date().getTime() 
                });
                if(icon) { icon.classList.add('ph-fill', 'text-yellow-500'); icon.classList.remove('text-white'); }
                window.showToast("Salvo na Minha Lista!");
            }
        };

        window.removerDeContinuarAssistindo = async function(itemId) {
            if(!currentUser || currentUser.isAnonymous) return;
            try {
                await deleteDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'continuar_assistindo', itemId));
                
                // Remove localmente para atualização visual instantânea (reset de progresso)
                continuarAssistindoDocs = continuarAssistindoDocs.filter(d => d.itemId !== itemId);
                window.renderizarTrilhosNaHome();
                
                // Se o utilizador estiver nos detalhes desse item, reseta o botão de CONTINUAR para FILME
                if (window.currentDestaqueData && window.currentDestaqueData.id === itemId) {
                    window.verificarStatusBotoes();
                }

                window.showToast("Progresso limpo. O vídeo voltará ao início.");
            } catch(e) {
                console.error("Erro ao remover progresso:", e);
            }
        };

        window.toggleJoinhaById = async function(itemId) {
            if(!currentUser) return window.openLoginPrompt();
            const isLiked = curtidasIds.includes(itemId);
            const icon = document.getElementById(`btn-like-icon-${itemId}`);
            const statsRef = doc(db, 'artifacts', appId, 'public', 'data', 'stats', itemId);

            try {
                if(isLiked) {
                    const docItem = curtidasDocs.find(d => d.itemId === itemId);
                    if(docItem) { 
                        await deleteDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'curtidas', docItem.docId)); 
                        await setDoc(statsRef, { likes: increment(-1) }, { merge: true });
                        if(icon) { icon.classList.remove('ph-fill', 'text-red-500'); icon.classList.add('text-white'); }
                        window.showToast("Coração removido.");
                    }
                } else {
                    await addDoc(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'curtidas'), { 
                        itemId: itemId, 
                        adicionadoEm: new Date().getTime() 
                    });
                    await setDoc(statsRef, { likes: increment(1) }, { merge: true });
                    if(icon) { icon.classList.add('ph-fill', 'text-red-500'); icon.classList.remove('text-white'); }
                    window.showToast("Você curtiu!");
                }
                // Atualiza o estado visual se o item for o que está em destaque no momento
                if(window.currentDestaqueData && window.currentDestaqueData.id === itemId) {
                    window.verificarStatusBotoes();
                }
            } catch (e) { console.error(e); }
        };

        window.commentObservers = {};
        window.statsObservers = {};

        window.abrirComentariosTikTok = function(itemId) {
            const drawer = document.getElementById(`comments-drawer-${itemId}`);
            if(drawer) drawer.classList.add('active');
            if(!window.commentObservers[itemId]) {
                const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'comments', itemId, 'list'), orderBy('date', 'desc'), limit(50));
                window.commentObservers[itemId] = onSnapshot(q, (snap) => {
                    const list = document.getElementById(`comments-list-${itemId}`);
                    if(!list) return;
                    if(snap.empty) {
                        list.innerHTML = `<div class="h-full flex flex-col items-center justify-center opacity-30 py-10"><i class="ph ph-chat-circle-dots text-4xl mb-2"></i><p class="text-[10px] font-bold uppercase">Sê o primeiro a comentar</p></div>`;
                        return;
                    }
                    list.innerHTML = snap.docs.map(d => {
                        const c = d.data();
                        const commentId = d.id;
                        const isOwner = currentUser && c.userId === currentUser.uid;
                        return `<div class="comment-item flex gap-3 items-start group">
                            <div class="w-8 h-8 rounded-full bg-white/10 flex-shrink-0 border border-white/5 overflow-hidden">
                                <img src="${c.userPhoto || 'https://api.dicebear.com/7.x/initials/svg?seed=' + c.userName}" class="w-full h-full object-cover">
                            </div>
                            <div class="flex flex-col gap-0.5 flex-grow">
                                <div class="flex justify-between items-center">
                                    <span class="text-white font-bold text-[11px]">${c.userName || 'Utilizador'}</span>
                                    ${isOwner ? `
                                    <div class="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity pr-2">
                                        <button onclick="window.editarComentario('${itemId}', '${commentId}', '${c.text.replace(/'/g, "\\'")}')" class="text-brand-gold hover:scale-110 transition"><i class="ph ph-pencil-simple text-sm"></i></button>
                                        <button onclick="window.excluirComentario('${itemId}', '${commentId}')" class="text-red-500 hover:scale-110 transition"><i class="ph ph-trash text-sm"></i></button>
                                    </div>
                                    ` : ''}
                                </div>
                                <div id="comment-content-${commentId}" class="text-gray-300 text-xs leading-relaxed">${c.text}</div>
                                <div class="flex items-center gap-2 mt-1">
                                    <span class="text-white/30 text-[8px] uppercase font-bold">${new Date(c.date).toLocaleDateString()}</span>
                                    ${c.edited ? `<span class="text-brand-gold/40 text-[7px] font-black uppercase tracking-tighter italic">Editado</span>` : ''}
                                </div>
                            </div>
                        </div>`;
                    }).join('');
                });
            }
        };

        window.fecharComentariosTikTok = function(itemId) {
            const drawer = document.getElementById(`comments-drawer-${itemId}`);
            if(drawer) drawer.classList.remove('active');
        };

        window.enviarComentario = async function(itemId) {
            if(!currentUser) return window.openLoginPrompt();
            const input = document.getElementById(`input-comment-${itemId}`);
            const text = input.value.trim();
            if(!text) return;
            const userProfile = JSON.parse(localStorage.getItem('am_offline_user') || '{}');
            try {
                await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'comments', itemId, 'list'), {
                    userId: currentUser.uid,
                    userName: userProfile.nome || currentUser.email?.split('@')[0] || "Cliente",
                    userPhoto: userProfile.photoUrl || "",
                    text: text,
                    date: new Date().getTime()
                });
                await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'stats', itemId), { comments: increment(1) }, { merge: true });
                input.value = "";
            } catch (e) { window.showToast("Erro ao comentar.", true); }
        };

        window.excluirComentario = async function(itemId, commentId) {
            window.showConfirm("Eliminar Comentário", "Deseja apagar permanentemente o seu comentário?", async () => {
                try {
                    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'comments', itemId, 'list', commentId));
                    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'stats', itemId), { comments: increment(-1) }, { merge: true });
                    window.showToast("Comentário removido.");
                } catch (e) { window.showToast("Erro ao excluir.", true); }
            });
        };

        window.editarComentario = function(itemId, commentId, oldText) {
            const container = document.getElementById(`comment-content-${commentId}`);
            if(!container) return;

            container.innerHTML = `
                <div class="flex flex-col gap-2 mt-1 animate-fadeIn">
                    <textarea id="edit-input-${commentId}" class="w-full bg-white/10 border border-brand-gold/30 rounded-lg px-3 py-2 text-white text-xs outline-none focus:border-brand-gold transition resize-none h-16">${oldText}</textarea>
                    <div class="flex gap-3 justify-end">
                        <button onclick="window.cancelarEdicaoInline('${commentId}', '${oldText.replace(/'/g, "\\'")}')" class="text-[9px] text-gray-400 font-bold uppercase tracking-widest hover:text-white">Cancelar</button>
                        <button onclick="window.salvarEdicaoInline('${itemId}', '${commentId}')" class="text-[9px] text-brand-gold font-black uppercase tracking-widest hover:scale-105 transition">Guardar</button>
                    </div>
                </div>
            `;
            setTimeout(() => document.getElementById(`edit-input-${commentId}`).focus(), 100);
        };

        window.cancelarEdicaoInline = function(commentId, oldText) {
            const container = document.getElementById(`comment-content-${commentId}`);
            if(container) container.innerText = oldText;
        };

        window.salvarEdicaoInline = async function(itemId, commentId) {
            const input = document.getElementById(`edit-input-${commentId}`);
            const novoTexto = input.value.trim();
            
            if(!novoTexto || novoTexto === "") return window.showToast("O comentário não pode estar vazio.", true);

            try {
                await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'comments', itemId, 'list', commentId), {
                    text: novoTexto,
                    edited: true,
                    updatedAt: new Date().getTime()
                });
                window.showToast("Comentário atualizado!");
            } catch (e) { window.showToast("Erro ao atualizar.", true); }
        };

        window.monitorarEstatisticas = function(itemId) {
            if(window.statsObservers[itemId]) return;
            window.statsObservers[itemId] = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'stats', itemId), (snap) => {
                const data = snap.exists() ? snap.data() : { likes: 0, comments: 0 };
                const likeEl = document.getElementById(`count-likes-${itemId}`);
                const commEl = document.getElementById(`count-comments-${itemId}`);
                if(likeEl) likeEl.innerText = window.formatarNumero(data.likes || 0);
                if(commEl) commEl.innerText = window.formatarNumero(data.comments || 0);
            });
        };

        window.formatarNumero = function(num) {
            if(num >= 1000000) return (num/1000000).toFixed(1) + 'M';
            if(num >= 1000) return (num/1000).toFixed(1) + 'k';
            return num < 0 ? 0 : num;
        };

        window.toggleTikTokVideo = function(video) {
            const container = video.parentElement;
            if (video.paused) {
                video.play();
                container.classList.remove('paused');
            } else {
                video.pause();
                container.classList.add('paused');
            }
        };

        window.updateTikTokProgress = function(video, id) {
            if (window.isScrubbingTikTok === id) return; // Não atualiza enquanto o user arrasta
            const bar = document.getElementById(`tk-progress-${id}`);
            if (bar && video.duration) {
                const pct = (video.currentTime / video.duration) * 100;
                bar.style.width = pct + '%';
            }
        };

        window.isScrubbingTikTok = null;
        window.startScrubTikTok = function(e, id) {
            window.isScrubbingTikTok = id;
            window.handleScrubTikTok(e);
            
            const moveHandler = (event) => window.handleScrubTikTok(event);
            const stopHandler = () => {
                window.isScrubbingTikTok = null;
                window.removeEventListener('mousemove', moveHandler);
                window.removeEventListener('mouseup', stopHandler);
                window.removeEventListener('touchmove', moveHandler);
                window.removeEventListener('touchend', stopHandler);
            };

            window.addEventListener('mousemove', moveHandler);
            window.addEventListener('mouseup', stopHandler);
            window.addEventListener('touchmove', moveHandler, { passive: false });
            window.addEventListener('touchend', stopHandler);
        };

        window.handleScrubTikTok = function(e) {
            if (!window.isScrubbingTikTok) return;
            const id = window.isScrubbingTikTok;
            const container = document.querySelector(`[data-id="${id}"] .tiktok-progress-container`);
            const video = document.querySelector(`[data-id="${id}"] video`);
            const bar = document.getElementById(`tk-progress-${id}`);

            if (container && video && bar) {
                const rect = container.getBoundingClientRect();
                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                let pos = (clientX - rect.left) / rect.width;
                pos = Math.max(0, Math.min(1, pos));
                
                bar.style.width = (pos * 100) + '%';
                video.currentTime = pos * video.duration;
            }
        };

        window.abrirDetalhesTikTok = function(dataStr, id) {
            const drawer = document.getElementById(`drawer-${id}`);
            const infoMain = document.getElementById(`info-main-${id}`);
            if (drawer) {
                if (drawer.classList.contains('active')) {
                    drawer.classList.remove('active');
                } else {
                    drawer.classList.add('active');
                }
            }
            if (window.innerWidth >= 768 && infoMain) infoMain.classList.add('hidden');
            window.currentDestaqueData = JSON.parse(decodeURIComponent(atob(dataStr)));
        };

        window.fecharDetalhesTikTok = function(id) {
            const drawer = document.getElementById(`drawer-${id}`);
            const infoMain = document.getElementById(`info-main-${id}`);
            if (drawer) drawer.classList.remove('active');
            if (window.innerWidth >= 768 && infoMain) infoMain.classList.remove('hidden');
        };

        // Correção de entidades e tags detectadas pelo sistema
        const amEntities = document.querySelectorAll('h1');
        amEntities.forEach(el => { el.innerHTML = el.innerHTML.replace(/A&M/g, 'A&amp;M'); });

        // ==========================================
        // MODAL DE CADASTRO DO USUÁRIO
        // ==========================================
        window.openRegistrationModal = () => { 
            if (!currentUser || currentUser.isAnonymous) {
                window.openLoginModal();
            } else {
                document.getElementById('registration-modal').classList.remove('hidden');
                // Foca automaticamente no primeiro input para facilitar uso com controle remoto
                setTimeout(() => document.getElementById('reg-nome').focus(), 100);
            }
        }
        window.closeRegistrationModal = () => { document.getElementById('registration-modal').classList.add('hidden'); }
        
        window.previewProfilePhoto = function(e) {
            const f = e.target.files[0];
            if(f) {
                selectedProfilePhoto = f;
                const r = new FileReader();
                r.onload = (ev) => {
                    const img = document.getElementById('profile-img-preview');
                    img.src = ev.target.result;
                    img.classList.remove('hidden');
                    document.getElementById('profile-img-icon').classList.add('hidden');
                };
                r.readAsDataURL(f);
            }
        };

        window.handleRegistration = async (e) => {
            e.preventDefault();
            if(!currentUser || currentUser.isAnonymous) return window.showToast("Faça login primeiro.", true);

            const btn = document.getElementById('btn-submit-reg');
            const nome = document.getElementById('reg-nome').value;
            const telefoneInput = document.getElementById('reg-telefone').value;

            btn.disabled = true; btn.innerText = "SALVANDO...";

            try {
                let finalPhotoUrl = currentProfilePhotoUrl;
                
                if (selectedProfilePhoto) {
                    const ext = selectedProfilePhoto.name.split('.').pop();
                    const fileName = `profiles/${currentUser.uid}_${Date.now()}.${ext}`;
                    await s3.putObject({ 
                        Bucket: "aem", 
                        Key: fileName, 
                        Body: selectedProfilePhoto, 
                        ContentType: selectedProfilePhoto.type 
                    }).promise();
                    finalPhotoUrl = `https://pub-a62c7f1bfc0248cab53121a7a3f99245.r2.dev/${fileName}`;
                }

                const payload = {
                    nome: nome, 
                    telefone: telefoneInput, 
                    email: currentUser.email,
                    photoUrl: finalPhotoUrl,
                    updatedAt: new Date().getTime()
                };

                // Salva os dados vinculados ao UID do utilizador real (aqui o onSnapshot já dispara se mudarmos o status)
                await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'user_registrations', currentUser.uid), payload, { merge: true });

                // Envia para o CRM (Leads) usando o telefone como ID para manter compatibilidade
                const telefoneID = telefoneInput.replace(/\D/g, ''); 
                await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leads', telefoneID), {
                    ...payload,
                    empresa: "Utilizador Autenticado",
                    createdAt: new Date().getTime()
                }, { merge: true });

                window.showToast("Perfil atualizado!");
                document.getElementById('profile-welcome-msg').innerText = `Bem-vindo de volta, ${nome.split(' ')[0]}!`;
                selectedProfilePhoto = null;
                currentProfilePhotoUrl = finalPhotoUrl;
                window.closeRegistrationModal();
            } catch (err) {
                console.error(err);
                window.showToast("Erro ao salvar dados.", true);
            } finally {
                btn.disabled = false; btn.innerText = "SALVAR DADOS";
            }
        };

        window.showToast = (msg, isError = false) => {
            const t = document.getElementById('toast');
            document.getElementById('toast-msg').innerText = msg;
            t.classList.remove('bg-green-600','bg-red-600');
            t.classList.add(isError ? 'bg-red-600' : 'bg-green-600');
            t.classList.remove('translate-x-full', 'opacity-0');
            setTimeout(() => { t.classList.add('translate-x-full', 'opacity-0'); }, 3000);
        };

        // Motor de Confirmação Interno (Anti-Navegador Externo)
        window.showConfirm = function(title, msg, onConfirm) {
            const modal = document.getElementById('confirm-modal');
            const titleEl = document.getElementById('confirm-title');
            const msgEl = document.getElementById('confirm-msg');
            const btnOk = document.getElementById('confirm-ok');
            const btnCancel = document.getElementById('confirm-cancel');

            titleEl.innerText = title;
            msgEl.innerText = msg;
            modal.classList.remove('hidden');

            const closeConfirm = () => {
                modal.classList.add('hidden');
                btnOk.onclick = null;
                btnCancel.onclick = null;
            };

            btnOk.onclick = () => { closeConfirm(); onConfirm(); };
            btnCancel.onclick = () => { closeConfirm(); };
        };

        // ==========================================
        // FIREBASE SYNC (BRANDING, MENUS, ORDEM)
        // ==========================================
        window.carregarBrandingRealtime = function() {
            onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'configuracoes', 'branding'), (snap) => {
                if(snap.exists()) {
                    const dados = snap.data();
                    window.brandingConfig = dados; // Salva config globalmente para o APK
                    
                    if (dados.logoUrl) {
                        // Mantemos a logo apenas na tela de detalhes como uma marca d'água discreta se desejar
                        const detailsLogo = document.getElementById('details-brand-logo');
                        if (detailsLogo) {
                            detailsLogo.src = dados.logoUrl;
                            detailsLogo.classList.remove('hidden');
                        }

                        let linkIcon = document.querySelector("link[rel~='icon']");
                        if (!linkIcon) { linkIcon = document.createElement('link'); linkIcon.rel = 'icon'; document.head.appendChild(linkIcon); }
                        linkIcon.href = dados.logoUrl;

                        let appleIcon = document.querySelector("link[rel='apple-touch-icon']");
                        if (!appleIcon) { appleIcon = document.createElement('link'); appleIcon.rel = 'apple-touch-icon'; document.head.appendChild(appleIcon); }
                        appleIcon.href = dados.logoUrl;

                        // Apenas atualizar o Manifest se ele for realmente diferente para evitar reset do Prompt PWA
                        const newManifestObj = {
                            "name": "Streaming App",
                            "short_name": "Streaming",
                            "display": "standalone",
                            "start_url": ".",
                            "background_color": "#0B0D12",
                            "theme_color": dados.corPrincipal || "#D6B778",
                            "icons": [{ "src": dados.logoUrl, "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }]
                        };
                        const newManifestStr = JSON.stringify(newManifestObj);
                        
                        if (window.lastManifestString !== newManifestStr) {
                            window.lastManifestString = newManifestStr;
                            const manifestBlob = new Blob([newManifestStr], {type: 'application/json'});
                            let manifestLink = document.querySelector("link[rel='manifest']");
                            if (manifestLink) manifestLink.href = URL.createObjectURL(manifestBlob);
                        }
                    }
                    
                    if (dados.corPrincipal) {
                        document.documentElement.style.setProperty('--brand-gold', dados.corPrincipal);
                        document.documentElement.style.setProperty('--brand-gold-hover', dados.corPrincipal + 'CC');
                        let themeMeta = document.querySelector("meta[name='theme-color']");
                        if(themeMeta) themeMeta.content = dados.corPrincipal;
                        
                        // Atualiza os estilos de foco para Smart TV (Sem LEDs/Glow para maior performance)
                        let styleEl = document.getElementById('brand-custom-styles');
                        if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'brand-custom-styles'; document.head.appendChild(styleEl); }
                        styleEl.innerHTML = `.focusable:focus { border: 4px solid ${dados.corPrincipal} !important; box-shadow: none !important; outline: none !important; } #toast.bg-green-600 { background-color: ${dados.corPrincipal} !important; color: #000 !important; font-weight: bold; }`;
                    }
                }
            });
        };

        window.carregarMenusRealtime = function() {
            onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'configuracoes', 'menus'), (snap) => {
                if(snap.exists()) {
                    const d = snap.data();
                    ['1','2','3'].forEach(i => {
                        const btn = document.getElementById(`menu-${i}-label`);
                        if(btn) {
                            const nome = d[`menu${i}`] || '';
                            const logo = d[`menu${i}Logo`] || '';
                            const ocultar = d[`menu${i}Ocultar`] || false;
                            
                            let html = "";
                            if(logo) html += `<img src="${logo}" class="h-5 md:h-6 object-contain inline-block">`;
                            if(!ocultar || !logo) html += `<span class="${logo ? 'ml-2' : ''}">${nome.toUpperCase()}</span>`;
                            
                            btn.innerHTML = html;
                        }
                    });
                }
            });
        }

        window.cacheOrdemCategorias = {};
        window.cacheLogosCategorias = {};
        window.cacheOcultarCategorias = {};

        window.carregarOrdemCategorias = function() {
            // Escuta Ordem
            onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'configuracoes', 'ordemCategorias'), (snap) => {
                if(snap.exists()) { window.cacheOrdemCategorias = snap.data(); }
                // Escuta Logos de Categorias
                getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'configuracoes', 'logosCategorias')).then(snapLogos => {
                    if(snapLogos.exists()) { window.cacheLogosCategorias = snapLogos.data(); }
                    // Escuta Status de Ocultar Texto
                    getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'configuracoes', 'ocultarTextoCategorias')).then(snapOcultar => {
                        if(snapOcultar.exists()) { window.cacheOcultarCategorias = snapOcultar.data(); }
                        window.renderizarTrilhosNaHome();
                // Sincroniza o Modo Conteúdos (TikTok) em tempo real caso esteja ativo
                if (window.currentActiveMenu === 'menu2') window.renderTikTokMode();
            });
        });
            });
        }

        window.carregarMinhaListaRealtime = function() {
            if(!currentUser) return;
            onSnapshot(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'minha_lista'), (snap) => {
                minhaListaDocs = snap.docs.map(d => ({ docId: d.id, itemId: d.data().itemId }));
                minhaListaIds = minhaListaDocs.map(d => d.itemId);
                window.renderizarTrilhosNaHome(); window.verificarStatusBotoes();
            });
        }

        window.carregarCurtidasRealtime = function() {
            if(!currentUser) return;
            onSnapshot(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'curtidas'), (snap) => {
                curtidasDocs = snap.docs.map(d => ({ docId: d.id, itemId: d.data().itemId }));
                curtidasIds = curtidasDocs.map(d => d.itemId);
                window.renderizarTrilhosNaHome(); // Força re-render para atualizar os corações nos cards
                window.verificarStatusBotoes();
            });
        }

        window.carregarCurtidasCategoriasRealtime = function() {
            if(!currentUser) return;
            onSnapshot(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'curtidas_categorias'), (snap) => {
                curtidasCategoriasDocs = snap.docs.map(d => ({ docId: d.id, catId: d.data().catId }));
                curtidasCategoriasIds = curtidasCategoriasDocs.map(d => d.catId);
                window.renderizarTrilhosNaHome();
            });
        }

        window.carregarDownloadsRealtime = function() {
            if(!currentUser) return;
            onSnapshot(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'downloads'), (snap) => {
                downloadsIds = snap.docs.map(d => d.id);
                window.verificarStatusBotoes();
            });
        }

        window.carregarHistoricoPesquisaRealtime = function() {
            if(!currentUser || currentUser.isAnonymous) return;
            onSnapshot(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'search_history'), (snap) => {
                searchHistory = snap.docs.map(d => ({ id: d.id, query: d.data().query })).reverse();
                window.renderSearchHistory();
            });
        }

        window.carregarContinuarAssistindoRealtime = function() {
            if(!currentUser || currentUser.isAnonymous) return;
            const q = query(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'continuar_assistindo'), orderBy('updatedAt', 'desc'), limit(10));
            onSnapshot(q, (snap) => {
                continuarAssistindoDocs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                window.renderizarTrilhosNaHome();
            });
        }

       // ==========================================
        // CATÁLOGO E TRILHOS (Sincronização Ao Vivo de Textos e Vídeos)
        // ==========================================
        window.carregarCatalogoRealtime = function() {
            onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'catalog'), (snap) => {
                cacheCatalogo = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.createdAt - b.createdAt);
                
                // Preenche a Landing Page na primeira vez que os dados chegam
                window.renderLandingGrid(cacheCatalogo);
                
                if(cacheCatalogo.length > 0 && !window.currentDestaqueData) {
                    // Seleciona o primeiro item que não pertença à categoria Conteúdos para o destaque inicial
                    const firstDisplayable = cacheCatalogo.find(item => 
                        item.trilho?.toLowerCase() !== 'conteúdos' && 
                        item.trilho?.toLowerCase() !== 'conteudos' &&
                        !(item.menuIds && item.menuIds.includes('menu2'))
                    ) || cacheCatalogo[0];
                    window.mudarDestaque(btoa(encodeURIComponent(JSON.stringify(firstDisplayable))));
                    setTimeout(() => { window.startHeroAutoCycle(); window.startRailsAutoScroll(); }, 1000);
                }
                window.renderizarTrilhosNaHome();
                
                // Sincronização forçada para o Modo Conteúdos (TikTok) quando o catálogo mudar
                if (window.currentActiveMenu === 'menu2') window.renderTikTokMode();

                // Chama a sincronização para atualizar a tela do usuário ao vivo
                window.sincronizarInterfaceAoVivo(cacheCatalogo);
            });
        }

        // Função responsável por atualizar textos, CAPAS e VÍDEOS ao vivo sem recarregar a página
        window.sincronizarInterfaceAoVivo = function(catalogoRecente) {
            if (!window.currentDestaqueData) return;

            // Busca a versão mais atualizada do item no Firebase
            const itemAtualizado = catalogoRecente.find(item => item.id === window.currentDestaqueData.id);
            
            // Se o Admin deletou o filme, fecha a tela
            if (!itemAtualizado) {
                if (!document.getElementById('view-details').classList.contains('hidden')) {
                    window.fecharDetalhes();
                    window.showToast("Este conteúdo foi removido pelo administrador.", true);
                }
                return;
            }

            // DETECTORES DE MUDANÇA DE ARQUIVOS DE MÍDIA
            const videoMudou = window.currentDestaqueData.videoUrl !== itemAtualizado.videoUrl || window.currentDestaqueData.trailerUrl !== itemAtualizado.trailerUrl;
            const capaMudou = window.currentDestaqueData.capaUrl !== itemAtualizado.capaUrl;

            // Atualiza a memória global para os dados frescos
            window.currentDestaqueData = itemAtualizado;

            // =======================================================
            // 1. ATUALIZA O BANNER PRINCIPAL (HERO DA HOME)
            // =======================================================
            const viewHome = document.getElementById('view-home');
            if (viewHome && !viewHome.classList.contains('hidden')) {
                // Atualiza Textos
                const heroTitle = document.getElementById('hero-title');
                if (heroTitle) heroTitle.innerText = itemAtualizado.titulo;
                const heroSelo = document.getElementById('hero-selo');
                if (heroSelo) heroSelo.innerText = itemAtualizado.selo || 'A&M ORIGINALS';
                const heroSub = document.getElementById('hero-subtitulo');
                if (heroSub) heroSub.innerText = itemAtualizado.subtitulo || 'Classificação: 14+ | Estreia Exclusiva';
                
                // Atualiza Imagens (Capa)
                if (capaMudou) {
                    const heroImg = document.getElementById('hero-img');
                    if (heroImg) heroImg.src = itemAtualizado.capaUrl;
                    const heroVideo = document.getElementById('hero-video');
                    if (heroVideo) heroVideo.poster = itemAtualizado.capaUrl;
                }
                
                // Troca o Vídeo Preview ao vivo (se mudou)
                if (videoMudou) {
                    let heroTrailer = itemAtualizado.videoUrl;
                    if (itemAtualizado.trailers && itemAtualizado.trailers.length > 0) heroTrailer = itemAtualizado.trailers[0].url;
                    else if (itemAtualizado.trailerUrl) heroTrailer = itemAtualizado.trailerUrl;
                    
                    const heroVideo = document.getElementById('hero-video');
                    if (heroVideo && heroTrailer) {
                        const wasPlaying = !heroVideo.paused && heroVideo.currentTime > 0;
                        heroVideo.src = heroTrailer;
                        heroVideo.load();
                        if (wasPlaying) heroVideo.play().catch(()=>{});
                    }
                }
            }

            // =======================================================
            // 2. ATUALIZA A TELA DE DETALHES (Se estiver aberta)
            // =======================================================
            const viewDetails = document.getElementById('view-details');
            if (viewDetails && !viewDetails.classList.contains('hidden')) {
                // Textos e Metadados
                document.getElementById('details-title').innerText = itemAtualizado.titulo || '';
                document.getElementById('details-desc').innerText = itemAtualizado.descricao || "Sem descrição disponível no momento.";
                document.getElementById('details-trilho').innerText = itemAtualizado.trilho || "Geral";
                document.getElementById('details-genero1').innerText = itemAtualizado.genero1 || "Filmes";
                document.getElementById('details-genero2').innerText = itemAtualizado.genero2 || "Aventura";
                document.getElementById('details-imdb').innerText = itemAtualizado.imdb ? `IMDb ${itemAtualizado.imdb}` : "IMDb 8.5/10";
                document.getElementById('details-ano').innerText = itemAtualizado.ano || "2024";
                document.getElementById('details-tempo').innerText = itemAtualizado.tempo || "1 h 48 min";
                document.getElementById('details-resolucao').innerText = itemAtualizado.resolucao || "4K HDR";
                document.getElementById('details-elenco').innerText = itemAtualizado.elenco || "A&M Studios, Convidados Especiais";
                document.getElementById('details-info-title').innerText = itemAtualizado.titulo || '';
                document.getElementById('details-info-trilho').innerText = itemAtualizado.trilho || "Geral";
                document.getElementById('details-info-desc').innerText = itemAtualizado.descricao || "Sem descrição disponível no momento.";

                // Atualiza Capa de Fundo
                if (capaMudou) {
                    const detailsImg = document.getElementById('details-img');
                    if (detailsImg) detailsImg.src = itemAtualizado.capaUrl;
                    const detailsVideo = document.getElementById('details-video');
                    if (detailsVideo) detailsVideo.poster = itemAtualizado.capaUrl;
                }

                // Troca o Trailer de Fundo
                if (videoMudou) {
                    let detTrailer = itemAtualizado.videoUrl;
                    if (itemAtualizado.trailers && itemAtualizado.trailers.length > 0) detTrailer = itemAtualizado.trailers[0].url;
                    else if (itemAtualizado.trailerUrl) detTrailer = itemAtualizado.trailerUrl;
                    
                    const detailsVideo = document.getElementById('details-video');
                    if (detailsVideo && detTrailer) {
                        const isPlaying = !detailsVideo.paused && detailsVideo.style.opacity !== '0';
                        detailsVideo.src = detTrailer;
                        detailsVideo.load();
                        if (isPlaying) detailsVideo.play().catch(()=>{});
                    }
                }
            }

            // =======================================================
            // 3. ATUALIZA O PLAYER FULLSCREEN (Se o usuário estiver assistindo)
            // =======================================================
            const playerFull = document.getElementById('netflix-player');
            if (playerFull && !playerFull.classList.contains('hidden')) {
                const playerTitle = document.getElementById('player-full-title');
                if (playerTitle) {
                    playerTitle.innerText = window.isWatchingTrailer ? `Trailer: ${itemAtualizado.titulo}` : itemAtualizado.titulo;
                }

                // A MÁGICA AQUI: Hot-swap do arquivo de vídeo!
                if (videoMudou) {
                    const mainVid = document.getElementById('main-full-video');
                    let novaUrl = itemAtualizado.videoUrl;
                    if (window.isWatchingTrailer) {
                        if (itemAtualizado.trailers && itemAtualizado.trailers.length > 0) novaUrl = itemAtualizado.trailers[0].url;
                        else if (itemAtualizado.trailerUrl) novaUrl = itemAtualizado.trailerUrl;
                    }

                    // Se a URL mudou de verdade, o player dá um 'refresh' interno
                    if (mainVid && mainVid.src !== novaUrl && novaUrl) {
                        const currTime = mainVid.currentTime; // Salva o tempo atual
                        const isPaused = mainVid.paused;
                        
                        mainVid.src = novaUrl;
                        mainVid.load(); // Injeta o novo arquivo instantaneamente
                        
                        // Tenta continuar de onde parou no vídeo anterior
                        mainVid.onloadedmetadata = () => {
                            if (currTime < mainVid.duration) mainVid.currentTime = currTime;
                            if (!isPaused) mainVid.play().catch(()=>{});
                        };
                        window.showToast("O arquivo deste vídeo foi atualizado.");
                    }
                }
            }
        };

        window.scrollRail = function(btn, direction) {
            const rail = btn.parentElement.querySelector('.auto-scroll-rail');
            const amount = rail.clientWidth * 0.8;
            rail.scrollBy({ left: direction * amount, behavior: 'smooth' });
        };

        window.renderizarTrilhosNaHome = function() {
            let listaHTML = "";
            let continuarHTML = "";
            let top10HTML = "";
            const categories = {}; const itemsByCategory = {};
            
            let catalogoFiltrado = [];
            if (window.currentActiveMenu === 'home') {
                // Filtra para remover a categoria "Conteúdos" e itens vinculados ao Menu 2 (TikTok) da Home principal
                catalogoFiltrado = cacheCatalogo.filter(item => 
                    item.trilho?.toLowerCase() !== 'conteúdos' && 
                    item.trilho?.toLowerCase() !== 'conteudos' &&
                    !(item.menuIds && item.menuIds.includes('menu2'))
                );
            } else if (window.currentActiveMenu === 'minhaLista') {
                catalogoFiltrado = cacheCatalogo.filter(item => minhaListaIds.includes(item.id));
            } else if (window.currentActiveMenu === 'meusDownloads') {
                // Puxa do armazenamento offline (localStorage + Cache)
                catalogoFiltrado = JSON.parse(localStorage.getItem('am_offline_metadata') || '[]');
            } else {
                catalogoFiltrado = cacheCatalogo.filter(item => (item.menuIds && item.menuIds.includes(window.currentActiveMenu)) || item.menuId === window.currentActiveMenu);
            }

            window.masterPlayOrder = []; 

            catalogoFiltrado.forEach((item) => {
                let cat = item.trilho || "Outros";
                if (window.currentActiveMenu === 'minhaLista') cat = "Sua Seleção";
                if (window.currentActiveMenu === 'meusDownloads') cat = "Vídeos Disponíveis Offline";

                if (!categories[cat]) { categories[cat] = ""; itemsByCategory[cat] = []; }
                itemsByCategory[cat].push(item);

                if (minhaListaIds.includes(item.id)) listaHTML += renderCardPaisagem(item, "text-[#2563EB]");
                
                // GERAÇÃO DO TOP 10 (Usa os 10 primeiros itens do catálogo ou lógica de popularidade)
                const top10Items = cacheCatalogo.slice(0, 10);
                if (top10Items.some(i => i.id === item.id) && window.currentActiveMenu === 'home') {
                    const rank = top10Items.findIndex(i => i.id === item.id) + 1;
                    top10HTML = ""; // Reset para reconstruir na ordem certa abaixo
                }

             // Se o item estiver no continuar assistindo, renderiza com barra de progresso
                const progressData = continuarAssistindoDocs.find(d => d.itemId === item.id);
                if (progressData && window.currentActiveMenu === 'home') {
                    
                    // O "fantasma": se o filme foi salvo ANTES da nossa atualização, ele não tem esses dados. Vamos deletá-lo.
                    const dadosAntigos = !progressData.updatedAt || !progressData.videoUrlRef;
                    
                    // Verifica se a URL do vídeo mudou ou se o Admin editou o catálogo APÓS o cliente assistir
                    const videoMudou = progressData.videoUrlRef && progressData.videoUrlRef !== item.videoUrl;
                    const adminEditouDepois = item.updatedAt && progressData.updatedAt && (item.updatedAt > progressData.updatedAt);

                    if (dadosAntigos || videoMudou || adminEditouDepois) {
                        // O arquivo foi trocado ou o registro é antigo! Remove do banco de dados para destravar o cliente
                        if (currentUser) {
                            deleteDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'continuar_assistindo', item.id)).catch(()=>{});
                        }
                    } else {
                        // Tudo certo, exibe o filme no "Continuar Assistindo"
                        continuarHTML += renderCardContinuar(item, progressData);
                    }
                }

                if (cat.toLowerCase().includes('recente') || cat.toLowerCase().includes('retrato')) categories[cat] += renderCardRetrato(item);
                else categories[cat] += renderCardPaisagem(item, "text-[var(--brand-gold)]");
            });

            const sectionContinuar = document.getElementById('section-continuar-assistindo');
            if (sectionContinuar) {
                if (window.currentActiveMenu === 'home' && continuarHTML) {
                    sectionContinuar.classList.remove('hidden');
                    document.getElementById('container-continuar-assistindo').innerHTML = continuarHTML;
                } else {
                    sectionContinuar.classList.add('hidden');
                }
            }

            const sectionListaFixa = document.getElementById('section-minha-lista');
            if (sectionListaFixa) {
                if (window.currentActiveMenu === 'home' && listaHTML) {
                    sectionListaFixa.classList.remove('hidden');
                    document.getElementById('container-minha-lista').innerHTML = listaHTML;
                } else {
                    sectionListaFixa.classList.add('hidden');
                }
            }

            const sectionTop10 = document.getElementById('section-top10');
            if (sectionTop10) {
                if (window.currentActiveMenu === 'home' && cacheCatalogo.length > 0) {
                    sectionTop10.classList.remove('hidden');
                    // Filtra o Top 10 para ignorar a categoria de Conteúdos
                    const top10Items = cacheCatalogo.filter(item => 
                        item.trilho?.toLowerCase() !== 'conteúdos' && 
                        item.trilho?.toLowerCase() !== 'conteudos' &&
                        !(item.menuIds && item.menuIds.includes('menu2'))
                    ).slice(0, 10);
                    const top10Content = top10Items.map((item, idx) => renderCardTop10(item, idx + 1)).join('');
                    document.getElementById('container-top10').innerHTML = top10Content;
                } else {
                    sectionTop10.classList.add('hidden');
                }
            }
            
            let homeRailsHTML = "";
            const sortedCategoryNames = Object.keys(categories).sort((a, b) => (window.cacheOrdemCategorias[a] || 99) - (window.cacheOrdemCategorias[b] || 99));

            sortedCategoryNames.forEach(catName => {
                const itemsCount = itemsByCategory[catName].length;
                if (itemsByCategory[catName]) window.masterPlayOrder.push(...itemsByCategory[catName]);
                
                // Lógica de visibilidade das setas
                const visibilityClass = `
                    ${itemsCount > 2 ? 'flex' : 'hidden'} 
                    ${itemsCount > 3 ? 'sm:flex' : 'sm:hidden'} 
                    ${itemsCount > 5 ? 'md:flex' : 'md:hidden'}
                `.trim();

                const isCatLiked = curtidasCategoriasIds.includes(catName);
                const catHeartClass = isCatLiked ? 'ph-fill text-[var(--brand-gold)]' : 'ph text-white/40';

                // LÓGICA DE LOGO E NOME DINÂMICO DA CATEGORIA
                const logoCat = window.cacheLogosCategorias[catName] || "";
                const ocultarTexto = window.cacheOcultarCategorias[catName] || false;
                
                let headerHTML = "";
                if(logoCat) headerHTML += `<img src="${logoCat}" class="h-8 md:h-12 object-contain mr-3">`;
                if(!ocultarTexto || !logoCat) headerHTML += `<h3 class="text-lg md:text-xl font-medium text-white uppercase tracking-wide">${catName}</h3>`;

                homeRailsHTML += `
                <div class="relative group/rail pb-4">
                    <div class="flex items-center gap-3 mb-3 md:mb-5">
                        ${headerHTML}
                        <button onclick="toggleCurtidaCategoria('${catName}')" class="focusable hover:scale-110 transition-transform flex items-center justify-center p-1" title="Curtir Categoria">
                            <i class="${catHeartClass} ph-heart text-lg md:text-xl"></i>
                        </button>
                    </div>
                    <div class="flex items-center relative">
                        <button onclick="scrollRail(this, -1)" class="absolute left-0 z-40 bg-black/80 h-[150px] w-10 md:w-12 opacity-0 group-hover/rail:opacity-100 transition-opacity items-center justify-center hover:bg-black ${visibilityClass}"><i class="ph-bold ph-caret-left text-white text-2xl md:text-3xl"></i></button>
                        <div class="auto-scroll-rail flex gap-3 md:gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory min-h-[120px] md:min-h-[150px] scroll-smooth w-full">${categories[catName]}</div>
                        <button onclick="scrollRail(this, 1)" class="absolute right-0 z-40 bg-black/80 h-[150px] w-10 md:w-12 opacity-0 group-hover/rail:opacity-100 transition-opacity items-center justify-center hover:bg-black ${visibilityClass}"><i class="ph-bold ph-caret-right text-white text-2xl md:text-3xl"></i></button>
                    </div>
                </div>`;
            });

            const homeContainer = document.getElementById('dynamic-rails-container');
            if(homeContainer) {
                homeContainer.innerHTML = homeRailsHTML || `<div class="text-brand-text text-sm flex w-full justify-center mt-20">Nenhum conteúdo encontrado nesta seção.</div>`;
                window.initGrabToScroll();
            }
        }

        function renderCardRetrato(data) {
            const dataStr = btoa(encodeURIComponent(JSON.stringify(data)));
            const isLiked = curtidasIds.includes(data.id);
            const heartClass = isLiked ? 'ph-fill text-[var(--brand-gold)]' : 'ph text-white';

            return `
            <div class="card-container relative transition-all duration-300">
                <div onclick="window.handleCardAction('${dataStr}', this)" onfocus="window.handleCardFocus('${dataStr}')" class="focusable min-w-[130px] md:min-w-[170px] h-[190px] md:h-[250px] relative group cursor-pointer snap-start transition-all" tabindex="0">
                    <div class="absolute inset-0 bg-black rounded-xl overflow-hidden border border-white/10 shadow-lg">
                        <img src="${data.capaUrl}" loading="lazy" decoding="async" fetchpriority="low" class="w-full h-full object-cover opacity-100 brightness-[1.2] saturate-[1.25] will-change-transform">
                        <div class="absolute top-0 w-full p-2 bg-gradient-to-b from-black/60 to-transparent"><p class="text-[8px] text-[var(--brand-gold)] font-bold tracking-widest uppercase">${data.selo}</p></div>
                    </div>
                    <div class="card-expand-info">
                        <p class="text-white font-bold text-[10px] uppercase truncate">${data.titulo}</p>
                        <div class="flex items-center gap-1.5 mt-1 text-[8px] font-black">
                            <span class="text-yellow-500">${data.imdb || '8.5'}/10</span>
                            <span class="text-gray-400">${data.ano || '2024'}</span>
                            <span class="border border-white/30 px-1 rounded text-white">${data.resolucao || '4K'}</span>
                        </div>
                        <div class="flex gap-2 mt-2">
                             <div class="w-6 h-6 rounded-full bg-white flex items-center justify-center text-black"><i class="ph-fill ph-play text-[10px]"></i></div>
                             <div onclick="event.stopPropagation(); toggleJoinhaById('${data.id}')" class="w-6 h-6 rounded-full bg-white/10 border border-white/30 flex items-center justify-center"><i class="${heartClass} ph-heart text-[10px]"></i></div>
                             <div class="w-6 h-6 rounded-full bg-white/10 border border-white/30 flex items-center justify-center text-white"><i class="ph ph-plus text-[10px]"></i></div>
                        </div>
                    </div>
                </div>
            </div>`;
        }

        function renderCardPaisagem(data, colorClass) {
            const dataStr = btoa(encodeURIComponent(JSON.stringify(data)));
            const isLiked = curtidasIds.includes(data.id);
            const heartClass = isLiked ? 'ph-fill text-[var(--brand-gold)]' : 'ph text-white';

            return `
            <div class="card-container relative transition-all duration-300">
                <div onclick="window.handleCardAction('${dataStr}', this)" onfocus="window.handleCardFocus('${dataStr}')" class="focusable min-w-[220px] md:min-w-[280px] h-[120px] md:h-[150px] relative group cursor-pointer snap-start transition-all" tabindex="0">
                    <div class="absolute inset-0 bg-black rounded-xl overflow-hidden border border-white/10 shadow-lg">
                        <img src="${data.capaUrl}" loading="lazy" decoding="async" fetchpriority="low" class="w-full h-full object-cover opacity-100 brightness-[1.2] saturate-[1.25] will-change-transform">
                        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-3">
                            <p class="text-[10px] md:text-xs font-bold ${colorClass} tracking-wider uppercase drop-shadow-md truncate">${data.titulo}</p>
                        </div>
                    </div>
                    <div class="card-expand-info">
                        <p class="text-white font-bold text-[10px] uppercase truncate">${data.titulo}</p>
                        <div class="flex items-center gap-1.5 mt-1 text-[8px] font-black">
                            <span class="text-yellow-500">IMDb ${data.imdb || '8.5'}</span>
                            <span class="text-gray-400">${data.ano || '2024'}</span>
                            <span class="border border-white/30 px-1 rounded text-white">${data.resolucao || '4K'}</span>
                        </div>
                        <div class="flex gap-2 mt-2">
                             <div class="w-6 h-6 rounded-full bg-white flex items-center justify-center text-black"><i class="ph-fill ph-play text-[10px]"></i></div>
                             <div onclick="event.stopPropagation(); toggleJoinhaById('${data.id}')" class="w-6 h-6 rounded-full bg-white/10 border border-white/30 flex items-center justify-center"><i class="${heartClass} ph-heart text-[10px]"></i></div>
                             <div class="w-6 h-6 rounded-full bg-white/10 border border-white/30 flex items-center justify-center text-white"><i class="ph ph-plus text-[10px]"></i></div>
                        </div>
                    </div>
                </div>
            </div>`;
        }

        function renderCardTop10(data, rank) {
            const dataStr = btoa(encodeURIComponent(JSON.stringify(data)));
            const isLiked = curtidasIds.includes(data.id);
            const heartClass = isLiked ? 'ph-fill text-[var(--brand-gold)]' : 'ph text-white';

            return `
            <div class="card-container top10-container group snap-start transition-all duration-300">
                <span class="top10-number">${rank}</span>
                <div onclick="window.handleCardAction('${dataStr}', this)" onfocus="window.handleCardFocus('${dataStr}')" class="focusable top10-card-body relative group cursor-pointer transition-all" tabindex="0">
                    <div class="absolute inset-0 bg-black rounded-xl overflow-hidden border border-white/10 shadow-2xl">
                        <img src="${data.capaUrl}" loading="lazy" decoding="async" fetchpriority="low" class="w-full h-full object-cover opacity-100 brightness-[1.2] saturate-[1.25] will-change-transform">
                        <div class="absolute top-2 right-2 bg-white text-black text-[7px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter shadow-md z-20">Novo Filme</div>
                        <div class="absolute bottom-3 left-3 w-5 h-5 bg-brand-gold rounded-sm flex items-center justify-center shadow-lg">
                            <i class="ph-fill ph-shopping-bag text-black text-[10px]"></i>
                        </div>
                    </div>
                    <div class="card-expand-info">
                        <p class="text-white font-bold text-[10px] uppercase truncate">${data.titulo}</p>
                        <div class="flex items-center gap-1.5 mt-1 text-[8px] font-black">
                            <span class="text-yellow-500">IMDb ${data.imdb || '8.5'}</span>
                            <span class="text-gray-400">${data.ano || '2024'}</span>
                            <span class="border border-white/30 px-1 rounded text-white">${data.resolucao || '4K'}</span>
                        </div>
                        <div class="flex gap-2 mt-2">
                             <div class="w-6 h-6 rounded-full bg-white flex items-center justify-center text-black"><i class="ph-fill ph-play text-[10px]"></i></div>
                             <div onclick="event.stopPropagation(); toggleJoinhaById('${data.id}')" class="w-6 h-6 rounded-full bg-white/10 border border-white/30 flex items-center justify-center"><i class="${heartClass} ph-heart text-[10px]"></i></div>
                        </div>
                    </div>
                </div>
            </div>`;
        }

        function renderCardContinuar(data, progressData) {
            const dataStr = btoa(encodeURIComponent(JSON.stringify(data)));
            const pct = (progressData.currentTime / progressData.duration) * 100;

            return `
            <div class="card-container relative transition-all duration-300">
                <div onclick="window.handleCardAction('${dataStr}', this)" onfocus="window.handleCardFocus('${dataStr}')" class="focusable min-w-[220px] md:min-w-[280px] h-[120px] md:h-[150px] relative group cursor-pointer snap-start transition-all" tabindex="0">
                    <div class="absolute inset-0 bg-black rounded-xl overflow-hidden border border-white/10 shadow-lg">
                        <img src="${data.capaUrl}" loading="lazy" decoding="async" class="w-full h-full object-cover opacity-80 brightness-[1.1]">
                        
                        <!-- BOTÃO REMOVER (X) -->
                        <button onclick="event.stopPropagation(); window.removerDeContinuarAssistindo('${data.id}')" class="absolute top-2 right-2 z-50 w-8 h-8 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10 hover:bg-red-600 hover:border-red-600 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100" title="Remover da lista">
                            <i class="ph ph-x font-bold"></i>
                        </button>

                        <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <i class="ph-fill ph-play text-white text-4xl drop-shadow-lg"></i>
                        </div>
                        <div class="absolute bottom-0 left-0 w-full h-1 bg-white/20">
                            <div class="h-full bg-red-600" style="width: ${pct}%"></div>
                        </div>
                        <div class="absolute top-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[8px] text-white font-bold backdrop-blur-sm border border-white/10 uppercase tracking-widest">Continuar</div>
                    </div>
                </div>
            </div>`;
        }

        // LÓGICA DE HERO E BOTÕES (HOME)
        window.mudarDestaque = function(dataStr, isAuto = false) {
            if(!isAuto) window.startHeroAutoCycle();
            const data = JSON.parse(decodeURIComponent(atob(dataStr)));
            // Evita re-processamento se for o mesmo item
            if (window.currentDestaqueData?.id === data.id) return;
            window.currentDestaqueData = data; 
            
            if (!isAuto) {
                const activeCard = document.querySelector(`[onclick*="${dataStr}"]`);
                if (activeCard) activeCard.focus({ preventScroll: true });
            }

            document.getElementById('hero-title').innerText = data.titulo;
            document.getElementById('hero-selo').innerText = data.selo || 'A&M ORIGINALS';
            document.getElementById('hero-subtitulo').innerText = data.subtitulo || 'Classificação: 14+ | Estreia Exclusiva';
            window.verificarStatusBotoes();

            const heroVideo = document.getElementById('hero-video');
            const heroImg = document.getElementById('hero-img');
            const btnMute = document.getElementById('btn-mute-hero');
            
            heroVideo.pause(); heroVideo.removeAttribute('src'); heroVideo.load();
            
            // Poster e Imagem definidos dinamicamente para load mais rápido
            heroVideo.poster = data.capaUrl;
            heroImg.src = data.capaUrl; 
            heroImg.style.opacity = '0.7'; 
            heroVideo.style.opacity = '0'; 
            btnMute.classList.add('hidden');
            
            clearTimeout(window.heroTimeout); clearTimeout(window.videoTimeout);
            const isPlayerOpen = !document.getElementById('netflix-player').classList.contains('hidden');
            const isDetailsOpen = !document.getElementById('view-details').classList.contains('hidden');

            let urlDoTrailerParaTocar = data.videoUrl;
            let isOficialTrailer = false;
            
            // Prioridade para múltiplos trailers ou trailer único oficial
            if (data.trailers && data.trailers.length > 0) {
                urlDoTrailerParaTocar = data.trailers[0].url;
                isOficialTrailer = true;
            } else if (data.trailerUrl) {
                urlDoTrailerParaTocar = data.trailerUrl;
                isOficialTrailer = true;
            }

            // Só roda o trailer na home se não estiver no player e NÃO estiver na aba de detalhes
            if (urlDoTrailerParaTocar && urlDoTrailerParaTocar.trim() !== "" && !isPlayerOpen && !isDetailsOpen) {
                window.heroTimeout = setTimeout(() => {
                    heroVideo.src = urlDoTrailerParaTocar; 
                    heroVideo.preload = "auto"; // Preload auto para preview instantâneo na home
                    heroVideo.setAttribute('fetchpriority', 'low'); // Prioridade baixa para não competir com a UI
                    heroVideo.muted = true;
                    heroVideo.volume = 0; // Prepara para fade in caso desmute
                    
                    heroVideo.onloadedmetadata = () => {
                        let startPos = 0;
                        let durationToPlay = 15; // default tempo limite fallback

                        if (!isOficialTrailer && heroVideo.duration > 60) {
                            startPos = heroVideo.duration / 2;
                        } else if (isOficialTrailer && isFinite(heroVideo.duration)) {
                            durationToPlay = heroVideo.duration; // Toca inteiro se for trailer oficial
                        }
                        
                        heroVideo.currentTime = startPos;
                        
                        const heroPlay = heroVideo.play();
                        if (heroPlay !== undefined) {
                            heroPlay.then(() => {
                                heroImg.style.opacity = '0'; 
                                heroVideo.style.opacity = '0.7'; 
                                btnMute.classList.remove('hidden'); 
                                
                                // Aplica o fade de áudio caso o vídeo não esteja mutado no player
                                if (!heroVideo.muted) window.fadeAudio(heroVideo, 0, 1, 1000);

                                heroVideo.ontimeupdate = () => {
                                    // Faltando 1 seg para acabar a duração proposta
                                    if (heroVideo.currentTime >= startPos + durationToPlay - 1 && heroVideo.style.opacity !== '0') {
                                        heroVideo.style.opacity = '0'; 
                                        heroImg.style.opacity = '0.7'; 
                                        btnMute.classList.add('hidden'); 
                                        if (!heroVideo.muted) window.fadeAudio(heroVideo, heroVideo.volume, 0, 1000);
                                    }
                                    
                                    if (heroVideo.currentTime >= startPos + durationToPlay || heroVideo.ended) {
                                        heroVideo.pause();
                                        heroVideo.ontimeupdate = null;
                                    }
                                };
                            }).catch(e => {}); 
                        }
                    };
                }, 100);
            }
        };

        window.abrirDetalhesViaHero = function() {
            if(!window.currentDestaqueData) return;
            const dataStr = btoa(encodeURIComponent(JSON.stringify(window.currentDestaqueData)));
            window.abrirDetalhes(dataStr);
        };

        window.toggleMinhaLista = async function() {
            if(!window.currentDestaqueData || !currentUser) return;
            const itemId = window.currentDestaqueData.id;
            if(minhaListaIds.includes(itemId)) {
                const docItem = minhaListaDocs.find(d => d.itemId === itemId);
                if(docItem) { await deleteDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'minha_lista', docItem.docId)); window.showToast("Removido da lista."); }
            } else {
                await addDoc(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'minha_lista'), { itemId: itemId, adicionadoEm: new Date().getTime() });
                window.showToast("Adicionado à lista!");
            }
        };

        window.toggleJoinha = async function() {
            if(!window.currentDestaqueData || !currentUser) return;
            await toggleJoinhaById(window.currentDestaqueData.id);
        };

        window.toggleCurtidaCategoria = async function(catName) {
            if(!currentUser) return window.openLoginPrompt();
            if(curtidasCategoriasIds.includes(catName)) {
                const docItem = curtidasCategoriasDocs.find(d => d.catId === catName);
                if(docItem) { 
                    await deleteDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'curtidas_categorias', docItem.docId)); 
                    window.showToast(`Categoria ${catName} removida dos favoritos.`); 
                }
            } else {
                await addDoc(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'curtidas_categorias'), { 
                    catId: catName, 
                    adicionadoEm: new Date().getTime() 
                });
                window.showToast(`Você curtiu a categoria ${catName}!`);
            }
        };

        // Funções espelhadas para a nova tela de Detalhes
        window.toggleMinhaListaDetails = async function() {
            await window.toggleMinhaLista();
            window.verificarStatusBotoes();
        };
        window.toggleJoinhaDetails = async function() {
            await window.toggleJoinha();
            window.verificarStatusBotoes();
        };

        // Motor de Ação de Card (Exibição Instantânea ao Clicar)
        window.handleCardAction = function(dataStr, el) {
            // Conforme solicitado, ao clicar uma vez em qualquer vídeo dentro dos Trilhos, 
            // ele entra imediatamente em modo de exibição (Detalhes + Trailer Autoplay)
            window.abrirDetalhes(dataStr);
        };

        window.handleCardFocus = function(dataStr) {
            const data = JSON.parse(decodeURIComponent(atob(dataStr)));
            // O Foco apenas muda o destaque visual no Hero (Preview)
            // Não definimos o cardReadyToOpenId aqui para garantir que o clique seja uma ação intencional
            if (window.currentDestaqueData?.id !== data.id) {
                window.mudarDestaque(dataStr, false);
            }
        };

        window.verificarStatusBotoes = function() {
            if(!window.currentDestaqueData) return;
            const itemId = window.currentDestaqueData.id;
            
            // Botões da Home
            const iconLista = document.getElementById('icon-add-lista');
            const iconListaDet = document.getElementById('details-icon-add');
            if(iconLista) {
                if(minhaListaIds.includes(itemId)) { 
                    iconLista.classList.replace('ph-plus', 'ph-check'); iconLista.classList.add('text-green-400');
                    if(iconListaDet) { iconListaDet.classList.replace('ph-plus', 'ph-check'); iconListaDet.classList.add('text-green-400'); }
                } else { 
                    iconLista.classList.replace('ph-check', 'ph-plus'); iconLista.classList.remove('text-green-400');
                    if(iconListaDet) { iconListaDet.classList.replace('ph-check', 'ph-plus'); iconListaDet.classList.remove('text-green-400'); }
                }
            }

            const iconJoinha = document.getElementById('icon-joinha');
            const iconJoinhaDet = document.getElementById('details-icon-like');
            if(iconJoinha) {
                if(curtidasIds.includes(itemId)) { 
                    iconJoinha.classList.replace('ph', 'ph-fill');
                    iconJoinha.classList.add('text-red-500');
                    if(iconJoinhaDet) { 
                        iconJoinhaDet.classList.replace('ph', 'ph-fill'); 
                        iconJoinhaDet.classList.add('text-red-500'); 
                    }
                } else { 
                    iconJoinha.classList.replace('ph-fill', 'ph');
                    iconJoinha.classList.remove('text-red-500');
                    if(iconJoinhaDet) { 
                        iconJoinhaDet.classList.replace('ph-fill', 'ph'); 
                        iconJoinhaDet.classList.remove('text-red-500'); 
                    }
                }
            }

            // Atualiza CTA Detalhes e Hero dinamicamente com base na Autenticação
            const isAnon = (!currentUser || currentUser.isAnonymous);
            const ctaTextDet = document.getElementById('details-cta-text');
            const ctaBtnHero = document.getElementById('btn-hero-assistir');
            const btnHeroLogin = document.getElementById('btn-hero-login');
            const btnDetailsLogin = document.getElementById('btn-details-login');
            
            const progressData = continuarAssistindoDocs.find(d => d.itemId === itemId);
            const progressCont = document.getElementById('details-progress-container');
            const progressFill = document.getElementById('details-progress-fill');

            if (isAnon) {
                if(ctaTextDet) ctaTextDet.innerText = "Ver Trailer";
                if(ctaBtnHero) ctaBtnHero.innerHTML = `<i class="ph-fill ph-play text-xl"></i> Ver Trailer`;
                if(btnHeroLogin) btnHeroLogin.classList.remove('hidden');
                if(btnDetailsLogin) btnDetailsLogin.classList.remove('hidden');
                if(progressCont) progressCont.classList.add('hidden');
            } else {
                let text = "FILME";
                
                // Se houver progresso salvo, o botão vira "CONTINUAR" e a barra aparece
                if (progressData) {
                    text = "CONTINUAR";
                    if (progressCont && progressFill) {
                        const pct = (progressData.currentTime / progressData.duration) * 100;
                        progressCont.classList.remove('hidden');
                        progressFill.style.width = pct + '%';
                    }
                } else {
                    if (progressCont) progressCont.classList.add('hidden');
                }

                if(ctaTextDet) ctaTextDet.innerText = text;
                if(ctaBtnHero) ctaBtnHero.innerHTML = `<i class="ph-fill ph-play text-xl"></i> ${text}`;
                if(btnHeroLogin) btnHeroLogin.classList.add('hidden');
                if(btnDetailsLogin) btnDetailsLogin.classList.add('hidden');
            }

            // Status do ícone de Download (Verifica Offline Storage)
            const iconDownload = document.getElementById('details-icon-download');
            if (iconDownload) {
                window.estaBaixado(itemId).then(isBaixado => {
                    if (isBaixado) {
                        iconDownload.classList.replace('ph', 'ph-fill');
                        iconDownload.classList.add('text-[var(--brand-gold)]');
                    } else {
                        iconDownload.classList.replace('ph-fill', 'ph');
                        iconDownload.classList.remove('text-[var(--brand-gold)]');
                    }
                });
            }
        };

        // ==========================================
        // NOVA TELA DE DETALHES (AMAZON PRIME STYLE)
        // ==========================================
        let detailsVideoTimeout;

        window.abrirDetalhes = function(dataStr) {
            const data = JSON.parse(decodeURIComponent(atob(dataStr)));
            window.currentDestaqueData = data;
            window.verificarStatusBotoes();

            // 1. Esconde a Home e Mostra os Detalhes
            document.getElementById('view-home').classList.add('hidden');
            document.getElementById('view-details').classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'instant' });

            // Para o trailer da home
            clearInterval(window.autoCycleInterval);
            document.getElementById('hero-video').pause();

            // 2. Preenche as Informações da Interface (Campos Dinâmicos)
            document.getElementById('details-title').innerText = data.titulo;
            document.getElementById('details-desc').innerText = data.descricao || "Sem descrição disponível no momento.";
            document.getElementById('details-trilho').innerText = data.trilho || "Geral";
            
            // Metadados Editáveis via Painel Adm
            document.getElementById('details-genero1').innerText = data.genero1 || "Filmes";
            document.getElementById('details-genero2').innerText = data.genero2 || "Aventura";
            document.getElementById('details-imdb').innerText = data.imdb ? `IMDb ${data.imdb}` : "IMDb 8.5/10";
            document.getElementById('details-ano').innerText = data.ano || "2024";
            document.getElementById('details-tempo').innerText = data.tempo || "1 h 48 min";
            document.getElementById('details-resolucao').innerText = data.resolucao || "4K HDR";
            document.getElementById('details-elenco').innerText = data.elenco || "A&M Studios, Convidados Especiais";

            // Preenche a aba "Detalhes"
            document.getElementById('details-info-title').innerText = data.titulo;
            document.getElementById('details-info-trilho').innerText = data.trilho || "Geral";
            document.getElementById('details-info-desc').innerText = data.descricao || "Sem descrição disponível no momento.";

            // Renderização Dinâmica de Multiplos Trailers
            const trailersDiv = document.getElementById('dynamic-trailers-container');
            trailersDiv.innerHTML = '';
            
            if (data.trailers && data.trailers.length > 0) {
                data.trailers.forEach((t, i) => {
                    trailersDiv.innerHTML += `<button onclick="playTrailerDetails('${t.url}')" title="${t.nome || 'Trailer '+(i+1)}" class="focusable bg-black/50 border-2 border-white/40 hover:border-white hover:bg-white/20 transition-all rounded-full h-[44px] px-4 flex items-center gap-2 backdrop-blur-sm" tabindex="0"><i class="ph ph-film-strip text-xl text-white"></i><span class="text-xs text-white font-bold whitespace-nowrap">${t.nome || 'Trailer '+(i+1)}</span></button>`;
                });
            } else if (data.trailerUrl) {
                trailersDiv.innerHTML = `<button onclick="playTrailerDetails('${data.trailerUrl}')" title="Ver Trailer Oficial" class="prime-btn focusable" tabindex="0"><i class="ph ph-film-strip text-xl text-white"></i></button>`;
            } else {
                trailersDiv.innerHTML = `<button onclick="playTrailerDetails(null)" title="Ver Trecho" class="prime-btn focusable" tabindex="0"><i class="ph ph-film-strip text-xl text-white"></i></button>`;
            }

            // 3. Sistema de Vídeo e Imagem de Fundo
            const vid = document.getElementById('details-video');
            const img = document.getElementById('details-img');
            
            vid.pause();
            img.src = data.capaUrl;
            vid.poster = data.capaUrl; // Poster adicionado para preview rápido
            img.style.opacity = '0.6';
            vid.style.opacity = '0';
            
            let urlDoTrailerParaTocar = data.videoUrl;
            let isOficialTrailer = false;
            
            if (data.trailers && data.trailers.length > 0) {
                urlDoTrailerParaTocar = data.trailers[0].url;
                isOficialTrailer = true;
            } else if (data.trailerUrl) {
                urlDoTrailerParaTocar = data.trailerUrl;
                isOficialTrailer = true;
            }

            if (urlDoTrailerParaTocar) {
                vid.src = urlDoTrailerParaTocar;
                vid.preload = "auto"; // Carregamento agressivo para exibição imediata
                vid.setAttribute('fetchpriority', 'high'); 
                vid.muted = true;
                vid.volume = 0;
                
                vid.onloadedmetadata = () => {
                    let mid = 0;
                    // Lógica de Exibição Inteligente: Trailers oficiais tocam do início
                    if (!isOficialTrailer && vid.duration > 60) {
                        mid = vid.duration / 2;
                    }
                    
                    const durationToPlay = (isOficialTrailer && isFinite(vid.duration)) ? vid.duration : 15;
                    vid.currentTime = mid;
                    
                    const playPromise = vid.play();
                    if (playPromise !== undefined) {
                        playPromise.then(() => {
                            setTimeout(() => {
                                // Opacidade aumentada (0.8) para destacar o trailer na exibição
                                vid.style.opacity = '0.8';
                                img.style.opacity = '0';
                                if (!vid.muted) window.fadeAudio(vid, 0, 1, 1000);
                            }, 150);
                        }).catch(e => { console.warn("Autoplay prevenido", e); });
                    }

                    // Sistema de reprodução baseada no tempo detectado
                    vid.ontimeupdate = () => {
                        // Faltando 1 seg para acabar a duração proposta, desce com fade
                        if (vid.currentTime >= mid + durationToPlay - 1 && vid.style.opacity !== '0') {
                            vid.style.opacity = '0';
                            img.style.opacity = '0.6'; // Garante fundo liso
                            if(!vid.muted) window.fadeAudio(vid, vid.volume, 0, 1000);
                        }
                        
                        // Ao atingir o limite ou fim do vídeo, reinicia o loop do trailer (Background de Detalhes)
                        if (vid.currentTime >= mid + durationToPlay || vid.ended) {
                            vid.currentTime = mid;
                            vid.style.opacity = '0.6';
                            img.style.opacity = '0';
                            if(!vid.muted) window.fadeAudio(vid, 0, 1, 1000);
                        }
                    };
                };
            }

            // 4. Renderiza a Aba "Relacionados"
            renderRelacionados(data);

            // 5. Histórico para o botão Voltar do Celular
            history.pushState({ detailsOpen: true }, null);
        };

        window.fecharDetalhes = function(fromPopstate = false) {
            document.getElementById('view-details').classList.add('hidden');
            document.getElementById('view-home').classList.remove('hidden');
            
            const vid = document.getElementById('details-video');
            vid.pause();
            vid.ontimeupdate = null; // Limpa o loop

            // Se a função foi chamada via botão da interface, mandamos recuar no histórico
            if (fromPopstate !== true && history.state && history.state.detailsOpen) {
                window.ignoreNextPopState = true;
                history.back();
            }

            window.startHeroAutoCycle();
        };

        window.playTrailerDetails = function(url = null) {
            window.abrirPlayerFull(true, url);
            window.showToast("A reproduzir o Trailer...");
        };

        window.switchDetailsTab = function(tabName) {
            const btnRel = document.getElementById('tab-relacionados');
            const btnDet = document.getElementById('tab-detalhes');
            const contentRel = document.getElementById('content-relacionados');
            const contentDet = document.getElementById('content-detalhes');

            if(tabName === 'relacionados') {
                btnRel.classList.replace('text-brand-text', 'text-white');
                btnRel.classList.replace('border-transparent', 'border-white');
                btnDet.classList.replace('text-white', 'text-brand-text');
                btnDet.classList.replace('border-white', 'border-transparent');
                
                contentRel.classList.remove('hidden');
                contentDet.classList.add('hidden');
            } else {
                btnDet.classList.replace('text-brand-text', 'text-white');
                btnDet.classList.replace('border-transparent', 'border-white');
                btnRel.classList.replace('text-white', 'text-brand-text');
                btnRel.classList.replace('border-white', 'border-transparent');
                
                contentDet.classList.remove('hidden');
                contentDet.classList.add('hidden'); // Bug do tailwind, consertado abaixo
                contentDet.style.display = 'grid'; // Força o grid
                contentRel.classList.add('hidden');
            }
        };

        function renderRelacionados(currentData) {
            // Pega filmes da mesma categoria, excluindo o atual, limite de 5
            const relacionados = cacheCatalogo.filter(c => c.trilho === currentData.trilho && c.id !== currentData.id).slice(0, 5);
            const containerSimilares = document.getElementById('details-similares');
            
            // Adicionamos padding inferior ao container do grid para permitir a expansão dos cards sem cortes
            containerSimilares.classList.add('pb-24', '-mb-24');

            if (relacionados.length > 0) {
                containerSimilares.innerHTML = relacionados.map(item => renderCardPaisagem(item, "text-[var(--brand-gold)]")).join('');
            } else {
                containerSimilares.innerHTML = `<p class="text-sm text-brand-text col-span-full">Nenhum título semelhante encontrado.</p>`;
            }

            // Gera trilhos aleatórios abaixo (Pegando as outras categorias cadastradas)
            const todasCats = [...new Set(cacheCatalogo.map(c => c.trilho))].filter(c => c !== currentData.trilho);
            // Pega até 2 categorias aleatórias
            const categoriasAleatorias = todasCats.sort(() => 0.5 - Math.random()).slice(0, 2);
            
            let randomRailsHTML = "";
            categoriasAleatorias.forEach(cat => {
                const itens = cacheCatalogo.filter(c => c.trilho === cat).slice(0, 8);
                if (itens.length > 0) {
                    let cardsHtml = itens.map(item => renderCardPaisagem(item, "text-[var(--brand-gold)]")).join('');
                    
                    randomRailsHTML += `
                    <div class="relative group/rail pb-4">
                        <h4 class="text-sm font-bold mb-3 text-brand-text uppercase tracking-wide">Mais de ${cat}</h4>
                        <div class="flex items-center relative">
                            <button onclick="scrollRail(this, -1)" class="absolute left-0 z-40 bg-black/80 h-[100px] w-10 opacity-0 group-hover/rail:opacity-100 transition-opacity flex items-center justify-center hover:bg-black"><i class="ph-bold ph-caret-left text-white text-xl"></i></button>
                            <div class="auto-scroll-rail flex gap-3 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory min-h-[120px] scroll-smooth w-full">${cardsHtml}</div>
                            <button onclick="scrollRail(this, 1)" class="absolute right-0 z-40 bg-black/80 h-[100px] w-10 opacity-0 group-hover/rail:opacity-100 transition-opacity flex items-center justify-center hover:bg-black"><i class="ph-bold ph-caret-right text-white text-xl"></i></button>
                        </div>
                    </div>`;
                }
            });
            
            document.getElementById('details-random-rails').innerHTML = randomRailsHTML;
            window.initGrabToScroll(); // Reinicia o drag de mouse pros novos carrosseis
        }


        // ==========================================
        // MOTOR DO PLAYER SUPREMO COM TRANSIÇÕES FADE
        // ==========================================
        const mainVid = document.getElementById('main-full-video');
        const playerDiv = document.getElementById('netflix-player');
        const controlsUI = document.getElementById('player-controls');
        const progressContainer = document.getElementById('progress-container');
        const thumb = document.getElementById('netflix-progress-thumb');
        
        let controlsTimeout;
        let isDraggingProgress = false;
        let nextVideoTriggered = false;

        const showPlayerControls = () => {
            // Se for propaganda, NUNCA mostra os controles do filme (Timeline/Play/Pause do filme)
            if (window.isMandatoryTrailer) {
                controlsUI.style.opacity = '0';
                controlsUI.classList.add('hidden');
                return;
            }

            controlsUI.style.opacity = '1';
            controlsUI.classList.remove('hidden');
            playerDiv.classList.remove('hide-cursor');
            clearTimeout(controlsTimeout);
            controlsTimeout = setTimeout(() => { 
                if(!mainVid.paused && !isDraggingProgress) { 
                    controlsUI.style.opacity = '0'; 
                    playerDiv.classList.add('hide-cursor'); 
                } 
            }, 3000);
        };

        playerDiv.addEventListener('mousemove', showPlayerControls);
        playerDiv.addEventListener('touchstart', showPlayerControls, { passive: true });
        mainVid.addEventListener('click', () => window.togglePlayerPlay());

        window.runVignette = function(callback, isEnding = false) {
            const overlay = document.getElementById('vignette-overlay');
            const content = document.getElementById('vignette-content');
            
            // Reset inicial
            overlay.classList.remove('hidden');
            overlay.style.opacity = '1';
            content.style.opacity = '0';
            content.style.transform = 'scale(0.9)';
            
            setTimeout(() => {
                // Fade In
                content.style.opacity = '1';
                content.style.transform = 'scale(1)';
                
                setTimeout(() => {
                    if (isEnding) {
                        // Zoom In no encerramento
                        content.style.transform = 'scale(8)';
                        content.style.opacity = '0';
                    } else {
                        // Fade Out na abertura
                        content.style.opacity = '0';
                        content.style.transform = 'scale(1.1)';
                    }
                    
                    setTimeout(() => {
                        overlay.classList.add('hidden');
                        if(callback) callback();
                    }, 800); // Tempo da transição de saída
                }, 2000); // Tempo de exibição estática (2 segundos)
            }, 50);
        };

       window.saveProgress = async (itemId, currentTime, duration) => {
            if (!currentUser || currentUser.isAnonymous || !itemId || isNaN(duration) || duration < 30) return;
            const progress = (currentTime / duration) * 100;
            
            // Se já assistiu mais de 95%, remove do "Continuar Assistindo" pois considera-se finalizado
            if (progress > 95) {
                await deleteDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'continuar_assistindo', itemId)).catch(()=>{});
                return;
            }
            
            // Só salva se tiver assistido pelo menos 1% e menos de 95%
            if (progress < 1) return;

            await setDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'continuar_assistindo', itemId), {
                itemId,
                currentTime,
                duration,
                updatedAt: new Date().getTime(),
                // SALVA A URL EXATA DO VÍDEO PARA COMPARAR SE FOI TROCADA DEPOIS
                videoUrlRef: window.currentDestaqueData?.videoUrl || "",
                trailerUrlRef: window.currentDestaqueData?.trailerUrl || ""
            }, { merge: true }).catch(()=>{});
        };

        window.abrirPlayerFull = function(isTrailer = false, specificUrl = null) {
            const isAnon = (!currentUser || currentUser.isAnonymous);
            const isOffline = !navigator.onLine;

            // Prioriza o tráfego do vídeo no player
            if (navigator.connection && navigator.connection.requestIdleCallback) {
                navigator.connection.type = 'video';
            }

            // Mostra o carregamento Netflix ao abrir o player
            const loader = document.getElementById('netflix-loader');
            if(loader) loader.style.display = 'flex';
            
            // Se estiver offline, força a reprodução do vídeo completo que está em cache
            if (isOffline) isTrailer = false;

            // Reseta estados do próximo vídeo ao iniciar um novo conteúdo
            window.isNextVideoCanceled = false;
            mainVid.loop = false;

            // INTERCEÇÃO DE CADASTRO: Se o usuário for anônimo e estiver online, ele só pode assistir ao trailer.
            if (!isTrailer && isAnon) {
                window.showToast("A reproduzir o trailer. Registe-se para assistir ao filme completo.");
                isTrailer = true;
            }

            if(!window.currentDestaqueData || !window.currentDestaqueData.videoUrl) return window.showToast("Vídeo não registado!", true);
            
            window.isWatchingTrailer = isTrailer;

            // Performance Turbo: Limpeza total de memória e priorização de requisição
            mainVid.pause();
            mainVid.removeAttribute('src'); // Força o browser a descartar buffers antigos
            mainVid.load();
            
            // POSTER do Main Video para carregamento instantâneo
            mainVid.poster = window.currentDestaqueData.capaUrl;

            clearInterval(window.autoCycleInterval);
            
            const ang = parseInt(window.currentDestaqueData.orientacao) || 0;
            mainVid.style.transform = `rotate(${ang}deg) scale(${(ang === 90 || ang === 270) ? (window.innerHeight / window.innerWidth).toFixed(2) : 1})`;

            history.pushState({ playerOpen: true }, null);
            document.getElementById('hero-video').pause();
            
            const detailsVid = document.getElementById('details-video');
            if(detailsVid) detailsVid.pause();
            
            document.getElementById('player-full-title').innerText = isTrailer ? `Trailer: ${window.currentDestaqueData.titulo}` : window.currentDestaqueData.titulo;
            
            let urlParaTocar = window.currentDestaqueData.videoUrl;
            let isOficialTrailer = false;

            if (isTrailer) {
                if (specificUrl) {
                    urlParaTocar = specificUrl;
                    isOficialTrailer = true;
                } else if (window.currentDestaqueData.trailers && window.currentDestaqueData.trailers.length > 0) {
                    urlParaTocar = window.currentDestaqueData.trailers[0].url;
                    isOficialTrailer = true;
                } else if (window.currentDestaqueData.trailerUrl) {
                    urlParaTocar = window.currentDestaqueData.trailerUrl;
                    isOficialTrailer = true;
                }
            }
            
            mainVid.src = urlParaTocar;
            
            // Força o play imediato antes da renderização da interface para ganhar milissegundos
            mainVid.play().catch(() => {
                mainVid.muted = true; 
                mainVid.play().catch(()=>{});
            });
            
            playerDiv.classList.remove('hidden');
            
            // Reset de interface
            window.isTransitioningToNext = false;
            nextVideoTriggered = false;
            document.getElementById('next-video-overlay').classList.add('hidden');

            // Configuração Modo Trailer (Esibe apenas a barra de progresso e botões de ação do trailer)
            const topBar = document.getElementById('player-top-bar');
            const buttonsBar = document.getElementById('player-buttons-bar');
            const centerIcon = document.getElementById('center-play-icon');

            const trailerTimeLabel = document.getElementById('trailer-time-label');
            const progressBar = document.getElementById('progress-bar');
            const progressThumb = document.getElementById('netflix-progress-thumb');

            if(isTrailer) {
                if(topBar) topBar.classList.add('hidden');
                if(buttonsBar) buttonsBar.classList.add('hidden');
                if(centerIcon) centerIcon.classList.add('hidden');
                if(trailerTimeLabel) trailerTimeLabel.classList.remove('hidden');
                
                // Estilo Diferenciado para Trailer: Barra Dourada
                if(progressBar) progressBar.classList.replace('bg-red-600', 'bg-[var(--brand-gold)]');
                if(progressThumb) progressThumb.classList.replace('bg-red-600', 'bg-[var(--brand-gold)]');
                
                controlsUI.classList.remove('hidden');
                controlsUI.style.opacity = '1';
                controlsUI.style.pointerEvents = 'none'; // Evita capturar cliques no centro, mas permite ver a barra
                document.getElementById('progress-container').style.pointerEvents = 'auto'; // Permite interagir com a barra
                
                document.getElementById('trailer-cta-container').classList.remove('hidden');
            } else {
                if(trailerTimeLabel) trailerTimeLabel.classList.add('hidden');
                // Estilo Padrão para Filme: Vermelho
                if(progressBar) progressBar.classList.replace('bg-[var(--brand-gold)]', 'bg-red-600');
                if(progressThumb) progressThumb.classList.replace('bg-[var(--brand-gold)]', 'bg-red-600');
                if(topBar) topBar.classList.remove('hidden');
                if(buttonsBar) buttonsBar.classList.remove('hidden');
                
                controlsUI.classList.remove('hidden');
                controlsUI.style.opacity = '0';
                controlsUI.style.pointerEvents = 'auto';
                
                document.getElementById('trailer-cta-container').classList.add('hidden');
            }

            // Lógica de Tempo e Fade Suave para Trailer Aberto
            mainVid.onloadedmetadata = () => {
                // PRIORIZAÇÃO DE VÍDEOS LONGOS (>40 min): Reduz latência de buffer de rede
                if (mainVid.duration > 2400) {
                    mainVid.setAttribute('importance', 'high');
                }

                if (!isTrailer) {
                    // Verifica se existe progresso salvo para este vídeo
                    const progressData = continuarAssistindoDocs.find(d => d.itemId === window.currentDestaqueData.id);
                    if (progressData && progressData.currentTime > 0) {
                        mainVid.currentTime = progressData.currentTime;
                        window.showToast("Retomando de onde você parou...");
                    }

                    // Removida vinheta de abertura
                    mainVid.style.opacity = '1';
                    mainVid.muted = false; // Garante que o som não comece mudo
                    mainVid.volume = 1;
                    mainVid.play().catch(()=>{});
                }

                if (isTrailer) {
                    let startPos = 0;
                    let durationToPlay = 15; // padrão 15s para Fallback
                    
                    if (!isOficialTrailer && mainVid.duration > 60) {
                        startPos = mainVid.duration / 2; // Pula pro meio no fallback
                    } else if (isOficialTrailer && isFinite(mainVid.duration)) {
                        durationToPlay = mainVid.duration; // Toca inteiro se for trailer oficial
                    }
                    
                    mainVid.currentTime = startPos;
                    window.trailerStartTime = startPos;
                    window.trailerDuration = durationToPlay;
                    mainVid.volume = 0; // Prepara áudio zerado
                    mainVid.style.opacity = '0'; // Imagem escura inicial

                    const startPlay = mainVid.play();
                    if (startPlay !== undefined) {
                        startPlay.then(() => {
                            mainVid.style.opacity = '1';
                            window.fadeAudio(mainVid, 0, 1, 1000); // Fade In
                        }).catch(e => { 
                            if(e.name !== 'AbortError') { mainVid.muted = true; mainVid.play().catch(()=>{}); } 
                        });
                    }
                    
                    const checkTrailerEnd = () => {
                        // Fade Out Visual e Áudio faltando 1 segundo pro final da exibição do trailer
                        if (mainVid.currentTime >= startPos + durationToPlay - 1 && mainVid.style.opacity !== '0') {
                            mainVid.style.opacity = '0';
                            window.fadeAudio(mainVid, mainVid.volume, 0, 1000);
                        }

                        if (mainVid.currentTime >= startPos + durationToPlay || mainVid.ended) {
                            mainVid.removeEventListener('timeupdate', checkTrailerEnd);
                            if(document.getElementById('trailer-cta-container').classList.contains('hidden')) return; // Usuário já clicou em assistir completo
                            
                            window.fecharPlayerFull(); // Retorna automaticamente para a aba Detalhes
                            
                            // GATILHO DE CADASTRO OBRIGATÓRIO (MODAL) SE FOR ANÔNIMO
                            if (isAnon) {
                                setTimeout(() => {
                                    window.openLoginPrompt();
                                }, 600);
                            }
                        }
                    };
                    mainVid.addEventListener('timeupdate', checkTrailerEnd);
                    window.currentTrailerListener = checkTrailerEnd;
                } else {
                    mainVid.style.opacity = '1';
                    mainVid.volume = 1;
                    mainVid.removeEventListener('timeupdate', window.currentTrailerListener);
                    
                    const startPlay = mainVid.play();
                    if (startPlay !== undefined) {
                        startPlay.catch(err => { 
                            if(err.name !== 'AbortError') { mainVid.muted = true; mainVid.play().catch(()=>{}); } 
                        });
                    }
                }
            };
            
            document.getElementById('control-play-icon').classList.replace('ph-play', 'ph-pause');
            document.getElementById('center-play-icon').classList.add('hidden');
            if(!isTrailer) showPlayerControls();
        };

        window.assistirVideoCompleto = function() {
            const isAnon = (!currentUser || currentUser.isAnonymous);
            
            // SE O UTILIZADOR FOR ANÓNIMO E TENTAR CLICAR EM "FILME" DURANTE O TRAILER
            if (isAnon) {
                window.fecharPlayerFull();
                setTimeout(() => {
                    window.openLoginPrompt();
                }, 500);
                return;
            }

            mainVid.removeEventListener('timeupdate', window.currentTrailerListener);
            
            // Transição direta sem vinheta - Restaura a interface completa do filme
            document.getElementById('trailer-cta-container').classList.add('hidden');
            const trailerTimeLabel = document.getElementById('trailer-time-label');
            if(trailerTimeLabel) trailerTimeLabel.classList.add('hidden');
            
            // Restaura o estilo original da barra de progresso (Vermelho)
            const progressBar = document.getElementById('progress-bar');
            const progressThumb = document.getElementById('netflix-progress-thumb');
            if(progressBar) progressBar.classList.replace('bg-[var(--brand-gold)]', 'bg-red-600');
            if(progressThumb) progressThumb.classList.replace('bg-[var(--brand-gold)]', 'bg-red-600');
            
            const topBar = document.getElementById('player-top-bar');
            const buttonsBar = document.getElementById('player-buttons-bar');
            if(topBar) topBar.classList.remove('hidden');
            if(buttonsBar) buttonsBar.classList.remove('hidden');
            
            controlsUI.classList.remove('hidden');
            controlsUI.style.opacity = '1';
            controlsUI.style.pointerEvents = 'auto';
            
            mainVid.style.opacity = '1';
            window.fadeAudio(mainVid, 0, 1, 500);

            if (mainVid.src !== window.currentDestaqueData.videoUrl) {
                mainVid.src = window.currentDestaqueData.videoUrl;
                mainVid.load();
                mainVid.play().catch(e => {});
            } else {
                mainVid.currentTime = 0;
                mainVid.play().catch(e => {});
            }
            
            document.getElementById('player-full-title').innerText = window.currentDestaqueData.titulo;
            showPlayerControls();
        };

        window.fecharPlayerFull = function(fromPopstate = false) {
            if(window.isMandatoryTrailer) return; // Impede fechar durante o anúncio
            
            // Salva progresso ao fechar o player
            if (!window.isWatchingTrailer && mainVid.duration > 0) {
                window.saveProgress(window.currentDestaqueData.id, mainVid.currentTime, mainVid.duration);
            }

            // Removida vinheta no fechamento manual (voltar para informações)
            clearInterval(window.mandatoryInterval);
            mainVid.removeEventListener('timeupdate', window.currentTrailerListener);
            mainVid.pause(); mainVid.removeAttribute('src'); mainVid.load();
            
            mainVid.style.opacity = '1';
            mainVid.volume = 1;

            playerDiv.classList.add('hidden');
            document.getElementById('trailer-cta-container').classList.add('hidden');
            
            // Restaura visibilidades para o próximo vídeo
            const topBar = document.getElementById('player-top-bar');
            const buttonsBar = document.getElementById('player-buttons-bar');
            if(topBar) topBar.classList.remove('hidden');
            if(buttonsBar) buttonsBar.classList.remove('hidden');
            
            controlsUI.classList.remove('hidden');
            controlsUI.style.opacity = '0';
            controlsUI.style.pointerEvents = 'auto';

            if (document.fullscreenElement) document.exitFullscreen();
            
            if (fromPopstate !== true && history.state && history.state.playerOpen) {
                window.ignoreNextPopState = true;
                history.back();
            }

            window.isWatchingTrailer = false;
            
            if(!document.getElementById('view-details').classList.contains('hidden')) {
                const detailsVid = document.getElementById('details-video');
                if(detailsVid.src) detailsVid.play().catch(()=>{});
            } else {
                window.startHeroAutoCycle();
            }
        };

        let lastPlayerActionTime = 0; // Trava contra cliques duplos

        window.togglePlayerPlay = function() {
            const now = Date.now();
            if (now - lastPlayerActionTime < 250) return; // Se clicou em menos de 250ms, ignora o comando
            lastPlayerActionTime = now;

            const icon = document.getElementById('control-play-icon');
            const centerIcon = document.getElementById('center-play-icon');
            
            if(mainVid.paused) { 
                const playPromise = mainVid.play(); 
                if (playPromise !== undefined) {
                    playPromise.catch(err => {
                        if (err.name !== 'AbortError') console.error(err);
                    });
                }
                icon.classList.replace('ph-play', 'ph-pause');
                centerIcon.classList.add('hidden');
            } else { 
                mainVid.pause(); 
                // Salva progresso ao pausar
                if (!window.isWatchingTrailer) window.saveProgress(window.currentDestaqueData.id, mainVid.currentTime, mainVid.duration);
                icon.classList.replace('ph-pause', 'ph-play');
                centerIcon.classList.remove('hidden');
            }
            showPlayerControls();
        };

        window.seekPlayer = function(sec) { 
            if (isFinite(mainVid.currentTime)) mainVid.currentTime += sec; 
        }

        // MONITORAMENTO DE BUFFERING E REDE (CARREGAMENTO ESTILO NETFLIX COM PERCENTAGEM)
        mainVid.addEventListener('waiting', () => {
            const loader = document.getElementById('netflix-loader');
            if(loader) loader.style.display = 'flex';
        });

        mainVid.addEventListener('playing', () => {
            const loader = document.getElementById('netflix-loader');
            if(loader) loader.style.display = 'none';
        });

        mainVid.addEventListener('canplay', () => {
            const loader = document.getElementById('netflix-loader');
            if(loader) loader.style.display = 'none';
        });

        // MOTOR DE RESOLUÇÃO ADAPTATIVA (ESTILO NETFLIX)
        window.optimizeVideoQuality = function() {
            const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
            const qualityBadge = document.getElementById('badge-hd');
            
            if (connection) {
                const type = connection.effectiveType; // '4g', '3g', '2g', 'slow-2g'
                const downlink = connection.downlink; // Mb/s estimulado

                if (type === '4g' && downlink > 5) {
                    // ALTA QUALIDADE (4K / 1080p)
                    mainVid.setAttribute('importance', 'high');
                    if(qualityBadge) { qualityBadge.innerText = '4K HDR'; qualityBadge.className = 'quality-badge bg-black/50 border border-brand-gold/50 text-brand-gold px-2 py-0.5 rounded text-[10px] font-black shadow-[0_0_5px_rgba(214,183,120,0.3)]'; }
                } else if (type === '3g' || downlink < 2) {
                    // QUALIDADE PADRÃO (720p / 480p) - Otimiza buffer para internet lenta
                    mainVid.setAttribute('importance', 'low');
                    if(qualityBadge) { qualityBadge.innerText = 'SD'; qualityBadge.className = 'quality-badge bg-black/50 border border-white/20 text-gray-400 px-2 py-0.5 rounded text-[10px] font-black'; }
                }
            }
        };

        mainVid.addEventListener('progress', () => {
            const loader = document.getElementById('netflix-loader');
            if(loader && loader.style.display === 'flex' && mainVid.duration > 0) {
                // Cálculo de Buffer Inteligente: Netflix usa o progresso do carregamento imediato
                if (mainVid.buffered.length > 0) {
                    const lastBuffer = mainVid.buffered.end(mainVid.buffered.length - 1);
                    const currentBuffer = mainVid.buffered.end(0);
                    
                    // Se estivermos perto do tempo atual, calculamos a percentagem do próximo bloco
                    let targetBuffer = currentBuffer;
                    for (let i = 0; i < mainVid.buffered.length; i++) {
                        if (mainVid.currentTime >= mainVid.buffered.start(i) && mainVid.currentTime <= mainVid.buffered.end(i)) {
                            targetBuffer = mainVid.buffered.end(i);
                            break;
                        }
                    }

                    const pct = Math.min(100, Math.round((targetBuffer / mainVid.duration) * 100));
                    const pctEl = document.getElementById('load-percentage');
                    if(pctEl) pctEl.innerText = pct + '%';
                    
                    // ACELERAÇÃO DE REPRODUÇÃO TURBO ADAPTATIVA:
                    // Se o vídeo for > 60min, iniciamos com apenas 0.7s de cache para evitar espera.
                    const threshold = (mainVid.duration > 3600) ? 0.7 : 1.2;

                    if (targetBuffer - mainVid.currentTime > threshold && mainVid.paused && !window.isMandatoryTrailer) {
                        mainVid.play().catch(()=>{});
                    }

                    // Se o buffer for suficiente para 10 segundos à frente, a resolução se mantém estável
                    if (targetBuffer - mainVid.currentTime > 10) window.optimizeVideoQuality();
                }
            }
        });

        // Resetar percentagem ao iniciar um novo carregamento
        mainVid.addEventListener('loadstart', () => {
            const pctEl = document.getElementById('load-percentage');
            if(pctEl) pctEl.innerText = '0%';
        });

        // Tempo e Barra de Progresso (Otimizado para menor uso de CPU)
        mainVid.addEventListener('timeupdate', () => {
            if(!mainVid.duration || window.isTransitioningToNext || isDraggingProgress) return;
            
            // Salva o progresso a cada ~10 segundos de reprodução se não for trailer
            if (!window.isWatchingTrailer && !window.isMandatoryTrailer && Math.floor(mainVid.currentTime) % 10 === 0) {
                window.saveProgress(window.currentDestaqueData.id, mainVid.currentTime, mainVid.duration);
            }

            if (Math.floor(mainVid.currentTime * 5) % 1 !== 0) return;

            let pct, timeStr;

            if (window.isWatchingTrailer || window.isMandatoryTrailer) {
                // Cálculo relativo APENAS à duração do trailer/anúncio
                const elapsed = Math.max(0, mainVid.currentTime - window.trailerStartTime);
                pct = Math.min(100, (elapsed / window.trailerDuration) * 100);
                
                const mE = Math.floor(elapsed / 60), sE = Math.floor(elapsed % 60);
                const mT = Math.floor(window.trailerDuration / 60), sT = Math.floor(window.trailerDuration % 60);
                timeStr = `${mE<10?'0'+mE:mE}:${sE<10?'0'+sE:sE} / ${mT<10?'0'+mT:mT}:${sT<10?'0'+sT:sT}`;
                
                const trailerLabel = document.getElementById('trailer-time-label');
                if (trailerLabel) trailerLabel.innerText = timeStr;
            } else {
                // Cálculo padrão para Filme Completo
                pct = (mainVid.currentTime / mainVid.duration) * 100;
                let mCurr = Math.floor(mainVid.currentTime / 60), sCurr = Math.floor(mainVid.currentTime % 60);
                let mTot = Math.floor(mainVid.duration / 60), sTot = Math.floor(mainVid.duration % 60);
                timeStr = `${mCurr<10?'0'+mCurr:mCurr}:${sCurr<10?'0'+sCurr:sCurr} / ${mTot<10?'0'+mTot:mTot}:${sTot<10?'0'+sTot:sTot}`;
            }

            document.getElementById('progress-bar').style.width = pct + '%';
            document.getElementById('player-time').innerText = timeStr;

            const timeLeft = mainVid.duration - mainVid.currentTime;
            const overlay = document.getElementById('next-video-overlay');
            
            // LÓGICA DE APARECER/DESAPARECER NOS 6 SEGUNDOS FINAIS
            if (timeLeft > 6 || window.isNextVideoCanceled || window.isMandatoryTrailer || window.isWatchingTrailer) {
                overlay.classList.add('hidden');
                nextVideoTriggered = false;
            } else if (timeLeft <= 6 && !nextVideoTriggered) {
                const playList = window.masterPlayOrder?.length > 0 ? window.masterPlayOrder : cacheCatalogo;
                const currentIndex = playList.findIndex(v => v.id === window.currentDestaqueData?.id);
                
                if (currentIndex !== -1 && playList.length > 1) {
                    const nextVideo = playList[(currentIndex + 1) % playList.length];
                    window.predictedNextVideo = nextVideo;
                    
                    document.getElementById('next-video-title-label').innerText = nextVideo.titulo;
                    document.getElementById('next-video-cover-img').src = nextVideo.capaUrl || '';
                    overlay.classList.remove('hidden');
                    nextVideoTriggered = true;
                }
            }

            // ATUALIZAÇÃO DO CONTADOR
            if (nextVideoTriggered && timeLeft <= 6) {
                const count = Math.max(0, Math.floor(timeLeft - 1));
                document.getElementById('next-timer-text').innerText = count;
                const offset = 126 - ((5 - count) * (126 / 5));
                document.getElementById('countdown-circle').style.strokeDashoffset = offset;
            }

            // EXECUÇÃO AUTOMÁTICA
            if (timeLeft <= 0.5 && nextVideoTriggered) {
                nextVideoTriggered = false;
                window.playNextVideo();
            }
        });

        // Motor de Arraste da Barra de Progresso (Scrubbing)
        const updateSeekPos = (e) => {
            if (!mainVid.duration || !isFinite(mainVid.duration)) return;
            const rect = progressContainer.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            let pos = (clientX - rect.left) / rect.width;
            pos = Math.max(0, Math.min(1, pos));
            mainVid.currentTime = pos * mainVid.duration;
            document.getElementById('progress-bar').style.width = (pos * 100) + '%';
        };

        const startDragging = (e) => {
            isDraggingProgress = true;
            if (thumb) { thumb.classList.add('scale-[1.8]', 'bg-white'); thumb.style.transition = 'none'; }
            updateSeekPos(e);
        };

        const stopDragging = () => {
            if (isDraggingProgress) {
                isDraggingProgress = false;
                if (thumb) { thumb.classList.remove('scale-[1.8]', 'bg-white'); thumb.style.transition = ''; }
            }
        };

        progressContainer.addEventListener('mousedown', startDragging);
        progressContainer.addEventListener('touchstart', (e) => { startDragging(e); if (e.cancelable) e.preventDefault(); }, { passive: false });
        window.addEventListener('mousemove', (e) => { if (isDraggingProgress) updateSeekPos(e); });
        window.addEventListener('touchmove', (e) => { if (isDraggingProgress) { updateSeekPos(e); if (e.cancelable) e.preventDefault(); } }, { passive: false });
        window.addEventListener('mouseup', stopDragging);
        window.addEventListener('touchend', stopDragging);
        progressContainer.addEventListener('click', (e) => { if (!mainVid.duration) return; updateSeekPos(e); });

        // Miniatura Preview (Frame Seeker)
        const framePreview = document.getElementById('frame-preview');
        const previewVid = document.getElementById('preview-frame-video');
        const previewTimeText = document.getElementById('preview-time-text');

        progressContainer.addEventListener('mousemove', (e) => {
            if (!mainVid.duration || !isFinite(mainVid.duration)) return;
            const rect = progressContainer.getBoundingClientRect();
            let pos = (e.clientX - rect.left) / rect.width;
            pos = Math.max(0, Math.min(1, pos));
            const seekTime = pos * mainVid.duration;

            framePreview.style.left = `${pos * 100}%`;
            framePreview.classList.remove('hidden');
            framePreview.style.opacity = '1';

            if (previewVid.src !== mainVid.src) { previewVid.src = mainVid.src; previewVid.load(); }
            previewVid.currentTime = seekTime;
            
            let m = Math.floor(seekTime / 60), s = Math.floor(seekTime % 60);
            previewTimeText.innerText = `${m<10?'0'+m:m}:${s<10?'0'+s:s}`;
        });

        progressContainer.addEventListener('mouseleave', () => {
            framePreview.style.opacity = '0';
            setTimeout(() => { if(framePreview.style.opacity === '0') framePreview.classList.add('hidden'); }, 200);
        });

        // ==========================================
        // GESTÃO DE NEXT VIDEO E ANÚNCIOS (COM FADE E FALLBACK)
        // ==========================================
        window.videoSessionCount = 0;
        window.isAdsApproved = false;

        window.playNextVideo = function() {
            if (window.isTransitioningToNext || window.isMandatoryTrailer) return;
            window.isTransitioningToNext = true;
            
            mainVid.pause();
            document.getElementById('next-video-overlay').classList.add('hidden');
            nextVideoTriggered = false;

            let proximo = window.predictedNextVideo;
            if (!proximo) {
                const playList = window.masterPlayOrder && window.masterPlayOrder.length > 0 ? window.masterPlayOrder : cacheCatalogo;
                const currentIndex = playList.findIndex(v => v.id === window.currentDestaqueData.id);
                proximo = playList[(currentIndex + 1) % playList.length];
            }

            window.videoSessionCount++;
            
            const freq = window.adsConfig?.frequencia || 3;
            const shouldShowAd = (window.videoSessionCount % freq === 0);

            if (shouldShowAd && !window.isAdsApproved) {
                // Se houver propaganda, removemos a vinheta da transição (conforme pedido)
                mainVid.removeAttribute('src');
                mainVid.load();
                window.iniciarTrailerObrigatorio(proximo);
            } else {
                // Se NÃO houver propaganda, exibe a vinheta de encerramento antes da troca
                window.runVignette(() => {
                    mainVid.removeAttribute('src');
                    mainVid.load(); 
                    window.executarTrocaVideo(proximo);
                }, true);
            }
        };

        window.executarTrocaVideo = function(proximo) {
            window.isTransitioningToNext = false;
            const dataStr = btoa(encodeURIComponent(JSON.stringify(proximo)));
            window.abrirDetalhes(dataStr);
            setTimeout(() => {
                window.abrirPlayerFull();
                window.showToast(`Reproduzindo: ${proximo.titulo}`);
            }, 600);
        };

        window.skipToNextVideo = function() {
            if (window.isMandatoryTrailer) return;
            window.showToast("A saltar para o próximo vídeo...");
            window.playNextVideo();
        };

        // FUNÇÃO PARA CANCELAR PRÓXIMO VÍDEO E REPETIR ATUAL
        window.cancelNextVideo = function(e) {
            if(e) e.stopPropagation();
            window.isNextVideoCanceled = true;
            mainVid.loop = true; // Força o vídeo atual a repetir ao chegar no fim
            document.getElementById('next-video-overlay').classList.add('hidden');
            window.showToast("Reprodução automática cancelada. O vídeo irá repetir.");
        };

        window.iniciarTrailerObrigatorio = function(proximoDestino) {
            window.isMandatoryTrailer = true;

            // Mostra o carregamento ao iniciar anúncio
            const loader = document.getElementById('netflix-loader');
            if(loader) loader.style.display = 'flex';
            
            let adVideoUrl = "";
            let adTitle = "Sugestão A&amp;M";
            let isFallbackLongVideo = false;

            // Escolhe anúncios exclusivos subidos no Painel Admin ou usa o catálogo como fallback
            if (window.adsConfig && window.adsConfig.videos && window.adsConfig.videos.length > 0) {
                const ads = window.adsConfig.videos;
                const randomAd = ads[Math.floor(Math.random() * ads.length)];
                adVideoUrl = randomAd.url;
                adTitle = randomAd.nome || "Publicidade";
            } else {
                const outrosVideos = cacheCatalogo.filter(v => v.id !== window.currentDestaqueData.id && (v.trailerUrl || v.videoUrl));
                const randomVideo = outrosVideos.length > 0 ? outrosVideos[Math.floor(Math.random() * outrosVideos.length)] : window.currentDestaqueData;
                
                adVideoUrl = randomVideo.trailerUrl || randomVideo.videoUrl || "";
                adTitle = `Sugestão: ${randomVideo.titulo || 'A&M'}`;
                
                // Marca se tivemos que puxar o filme grande por não ter um trailer
                isFallbackLongVideo = !randomVideo.trailerUrl && (randomVideo.videoUrl === adVideoUrl);
                mainVid.poster = randomVideo.capaUrl || '';
            }

            controlsUI.classList.add('hidden');
            document.getElementById('trailer-cta-container').classList.add('hidden');
            document.getElementById('mandatory-trailer-overlay').classList.remove('hidden');
            document.getElementById('mandatory-progress-fill').style.width = '0%';
                document.getElementById('mandatory-trailer-title').innerText = adTitle;
                
                window.trailerStartTime = 0; // Reset para ads
                window.trailerDuration = 15; // Fallback inicial

                mainVid.src = adVideoUrl;
            mainVid.load(); 

            mainVid.onloadedmetadata = () => {
                // Configuração inicial agressiva para garantir som
                mainVid.muted = false; 
                mainVid.volume = 0;
                mainVid.style.opacity = '0';
                
                document.getElementById('progress-bar').style.width = '0%';

                let startPos = 0;
                if (isFallbackLongVideo && mainVid.duration > 60) {
                    startPos = mainVid.duration / 2;
                }
                mainVid.currentTime = startPos;
                
                let durationOfAd = 15;
                if (isFinite(mainVid.duration) && mainVid.duration > 0) {
                    durationOfAd = Math.floor(mainVid.duration - startPos);
                }
                window.trailerStartTime = startPos;
                window.trailerDuration = durationOfAd;

                // Tenta tocar com som, se falhar toca mudo e avisa (política de navegadores)
                mainVid.play().then(() => {
                    mainVid.style.opacity = '1';
                    window.fadeAudio(mainVid, 0, 1, 1000);
                }).catch(e => { 
                    mainVid.muted = true; 
                    mainVid.play().then(() => { mainVid.style.opacity = '1'; });
                });

                let elapsed = 0;
                if(window.mandatoryInterval) clearInterval(window.mandatoryInterval);

                window.mandatoryInterval = setInterval(() => {
                    const currentPos = Math.floor(mainVid.currentTime - startPos);
                    elapsed = currentPos > elapsed ? currentPos : elapsed;

                    const pct = (elapsed / durationOfAd) * 100;
                    const fill = document.getElementById('mandatory-progress-fill');
                    if(fill) fill.style.width = pct + '%';
                    
                    const remaining = Math.max(0, durationOfAd - elapsed);
                    const min = Math.floor(remaining / 60);
                    const sec = remaining % 60;
                    
                    const countText = document.getElementById('mandatory-countdown-text');
                    if(countText) countText.innerText = `Publicidade • O vídeo começa em ${min}:${sec < 10 ? '0' + sec : sec}`;

                    // Verifica qualidade durante o anúncio também
                    if (remaining % 5 === 0) window.optimizeVideoQuality();

                    // Fade Out visual e sonoro apenas no último segundo
                    if (remaining === 1) {
                        mainVid.style.opacity = '0';
                        window.fadeAudio(mainVid, mainVid.volume, 0, 800);
                    }

                    if (elapsed >= durationOfAd || mainVid.ended) {
                        clearInterval(window.mandatoryInterval);
                        if (mainVid._fadeInterval) clearInterval(mainVid._fadeInterval);
                        
                        window.isMandatoryTrailer = false;
                        document.getElementById('mandatory-trailer-overlay').classList.add('hidden');
                        
                        // RESET TOTAL PARA O FILME
                        mainVid.muted = false;
                        mainVid.volume = 1;
                        mainVid.style.opacity = '1';

                        window.executarTrocaVideo(proximoDestino);
                    }
                }, 1000);
            };
        };

        // LÓGICA DE REMOÇÃO DE ANÚNCIOS (LEAD FORM)
        window.openAdsRemovalModal = () => document.getElementById('ads-removal-modal').classList.remove('hidden');
        window.closeAdsRemovalModal = () => { 
            document.getElementById('ads-removal-modal').classList.add('hidden'); 
        };
        window.toggleOutrosServicos = () => {
            const val = document.getElementById('ads-servico').value;
            document.getElementById('ads-outros-container').classList.toggle('hidden', val !== 'Outros');
        };

        window.handleAdsRemoval = async (e) => {
            e.preventDefault();
            const btn = document.getElementById('btn-submit-ads');
            const nome = document.getElementById('ads-nome').value;
            const tel = document.getElementById('ads-telefone').value;
            const serv = document.getElementById('ads-servico').value;
            const desc = document.getElementById('ads-descricao').value;

            btn.disabled = true; btn.innerText = "ENVIANDO SOLICITAÇÃO...";

            try {
                const leadId = tel.replace(/\D/g, '');
                // Status pendente para aprovação do administrador
                await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leads', leadId), {
                    nome, telefone: tel, servico: serv, mensagem: desc, 
                    origem: "Solicitação Sem Ads", status: "pendente", createdAt: new Date().getTime()
                }, { merge: true }); // Salva como merge para não sobescrever caso já exista

                // Se houver usuário logado, atualiza o statusAds no perfil oficial também
                if (currentUser && !currentUser.isAnonymous) {
                    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'user_registrations', currentUser.uid), {
                        statusAds: "pendente", updatedAt: new Date().getTime()
                    }, { merge: true });
                }

                localStorage.setItem('am_ad_requested', leadId);
                window.showToast("Solicitação enviada! Aguarde a aprovação do administrador.");
                window.closeAdsRemovalModal();
                window.checkAdsStatus(); // Inicia monitoramento caso seja usuário offline
            } catch (err) {
                window.showToast("Erro ao enviar dados.", true);
            } finally {
                btn.disabled = false; btn.innerText = "SOLICITAR PROPOSTA E REMOVER ANÚNCIOS";
            }
        };

        // Monitoramento Offline Otimizado
        window.checkAdsStatus = function() {
            const requestedId = localStorage.getItem('am_ad_requested');
            if(!requestedId || window.adsStatusUnsubscribe) return;

            window.adsStatusUnsubscribe = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'leads', requestedId), (snap) => {
                if(snap.exists() && snap.data().status === 'aprovado') {
                    window.isAdsApproved = true;
                    localStorage.setItem('am_adfree', 'true');
                    const btn = document.getElementById('btn-remover-propaganda');
                    if(btn) btn.classList.add('hidden');
                } else if(snap.exists() && snap.data().status === 'normal') {
                    window.isAdsApproved = false;
                    localStorage.removeItem('am_adfree');
                    const btn = document.getElementById('btn-remover-propaganda');
                    if(btn) btn.classList.remove('hidden');
                }
            });
        };

        // Verifica status inicial do cache
        if(localStorage.getItem('am_adfree') === 'true') {
            window.isAdsApproved = true;
            setTimeout(() => {
                const btn = document.getElementById('btn-remover-propaganda');
                if(btn) btn.classList.add('hidden');
            }, 1000);
        } else {
            window.checkAdsStatus();
        }

        // ÁUDIO E CONECTIVIDADE
        window.toggleVolumeBar = function() {
            const container = document.getElementById('volume-slider-container');
            if (container.classList.contains('w-24')) {
                container.classList.replace('w-24', 'w-0'); container.classList.remove('ml-2');
            } else {
                container.classList.replace('w-0', 'w-24'); container.classList.add('ml-2');
                clearTimeout(window.volTimeout);
                window.volTimeout = setTimeout(() => {
                    if (!container.matches(':hover')) { container.classList.replace('w-24', 'w-0'); container.classList.remove('ml-2'); }
                }, 4000);
            }
        };
        window.setPlayerVolume = function(val) { mainVid.volume = parseFloat(val); mainVid.muted = (val == 0); };
        window.toggleFullscreenPlayer = function() {
            if (!document.fullscreenElement) { playerDiv.requestFullscreen(); document.getElementById('control-fs-icon').classList.replace('ph-corners-out', 'ph-corners-in'); } 
            else { document.exitFullscreen(); document.getElementById('control-fs-icon').classList.replace('ph-corners-in', 'ph-corners-out'); }
        }
        window.togglePiP = async function() {
            if (!document.pictureInPictureEnabled) return window.showToast("Seu navegador não suporta PiP.", true);
            try {
                if (mainVid !== document.pictureInPictureElement) { 
                    await mainVid.requestPictureInPicture(); 
                    window.showToast("Vídeo desprendido!"); 
                } else { 
                    await document.exitPictureInPicture(); 
                }
            } catch (e) {
                console.error("Erro ao alternar PiP", e);
            }
        };

        // Ouvintes para mudar o ícone conforme o estado da tela
        mainVid.addEventListener('enterpictureinpicture', () => {
            const icon = document.getElementById('pip-icon');
            if(icon) {
                icon.classList.remove('ph-picture-in-picture');
                icon.classList.add('ph-arrow-square-out');
            }
        });
        mainVid.addEventListener('leavepictureinpicture', () => {
            const icon = document.getElementById('pip-icon');
            if(icon) {
                icon.classList.remove('ph-arrow-square-out');
                icon.classList.add('ph-picture-in-picture');
            }
        });
        window.toggleRemotePlayback = async function() {
            try {
                if (mainVid.remote && typeof mainVid.remote.prompt === 'function') { 
                    await mainVid.remote.prompt(); 
                } else if (mainVid.webkitShowPlaybackTargetPicker) { 
                    mainVid.webkitShowPlaybackTargetPicker(); 
                } else { 
                    window.showToast("Seu dispositivo não suporta espelhamento nativo.", true); 
                }
            } catch (e) {
                console.warn("Transmissão cancelada ou erro: ", e);
            }
        };

        window.toggleMuteHero = function() {
            const v = document.getElementById('hero-video'); 
            v.muted = !v.muted;
            // Ao desmutar, forçamos o volume para 1 pois a prévia inicia em 0 para o fade
            if (!v.muted) {
                v.volume = 1;
            }
            document.getElementById('icon-mute-hero').classList.replace(v.muted ? 'ph-speaker-high' : 'ph-speaker-slash', v.muted ? 'ph-speaker-slash' : 'ph-speaker-high');
        };

        // FUNÇÕES DE NAVEGAÇÃO E ARRASTE
        window.isUserDraggingRail = false;
        window.initGrabToScroll = function() {
            document.querySelectorAll('.auto-scroll-rail').forEach(slider => {
                let isDown = false, startX, scrollLeft;
                slider.addEventListener('mousedown', (e) => { isDown = true; window.isUserDraggingRail = true; slider.style.scrollBehavior = 'auto'; startX = e.pageX - slider.offsetLeft; scrollLeft = slider.scrollLeft; });
                slider.addEventListener('mouseleave', () => { isDown = false; window.isUserDraggingRail = false; slider.style.scrollBehavior = 'smooth'; });
                slider.addEventListener('mouseup', () => { isDown = false; window.isUserDraggingRail = false; slider.style.scrollBehavior = 'smooth'; });
                slider.addEventListener('mousemove', (e) => { if (!isDown) return; e.preventDefault(); slider.scrollLeft = scrollLeft - ((e.pageX - slider.offsetLeft) - startX) * 2.5; });
            });
        };
        
        window.autoCycleInterval = null;
        window.startHeroAutoCycle = function() {
            clearInterval(window.autoCycleInterval);
            window.autoCycleInterval = setInterval(() => {
                const list = window.currentActiveMenu === 'home' 
                    ? cacheCatalogo.filter(item => 
                        item.trilho?.toLowerCase() !== 'conteúdos' && 
                        item.trilho?.toLowerCase() !== 'conteudos' &&
                        !(item.menuIds && item.menuIds.includes('menu2'))
                      ) 
                    : cacheCatalogo.filter(i => (i.menuIds && i.menuIds.includes(window.currentActiveMenu)) || i.menuId === window.currentActiveMenu);
                
                if (list && list.length > 1) {
                    const currIdx = list.findIndex(v => v.id === window.currentDestaqueData?.id);
                    const nextItem = list[(currIdx + 1) % list.length];
                    if(nextItem) window.mudarDestaque(btoa(encodeURIComponent(JSON.stringify(nextItem))), true);
                }
            }, 15000);
        };

        // ==========================================
        // SISTEMA DE PESQUISA GLOBAL
        // ==========================================
        window.openSearch = function() {
            document.getElementById('view-search').classList.remove('hidden');
            document.getElementById('search-input').focus();
            document.body.style.overflow = 'hidden';
            window.renderSearchHistory();
            history.pushState({ searchOpen: true }, null);
        };

        window.renderSearchHistory = function() {
            const list = document.getElementById('search-history-list');
            const container = document.getElementById('search-history-container');
            if(!list || !container) return;

            if (searchHistory.length === 0 || document.getElementById('search-input').value.length > 0) {
                container.classList.add('hidden');
                return;
            }

            container.classList.remove('hidden');
            list.innerHTML = searchHistory.slice(0, 8).map(h => `
                <button onclick="document.getElementById('search-input').value='${h.query}'; window.handleSearch('${h.query}')" class="focusable bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-xs text-white transition flex items-center gap-2">
                    <i class="ph ph-magnifying-glass opacity-50"></i> ${h.query}
                </button>
            `).join('');
        };

        window.closeSearch = function(fromPopstate = false) {
            document.getElementById('view-search').classList.add('hidden');
            document.getElementById('search-input').value = '';
            document.getElementById('search-grid').innerHTML = '';
            document.getElementById('search-initial-msg').classList.remove('hidden');
            document.getElementById('search-empty-msg').classList.add('hidden');
            document.body.style.overflow = '';
            
            if (fromPopstate !== true && history.state && history.state.searchOpen) {
                window.ignoreNextPopState = true;
                history.back();
            }
        };

        window.handleSearch = function(query) {
            const grid = document.getElementById('search-grid');
            const initialMsg = document.getElementById('search-initial-msg');
            const emptyMsg = document.getElementById('search-empty-msg');
            const historyCont = document.getElementById('search-history-container');
            
            if (!query || query.trim().length < 2) {
                grid.innerHTML = '';
                initialMsg.classList.remove('hidden');
                emptyMsg.classList.add('hidden');
                if(searchHistory.length > 0) historyCont.classList.remove('hidden');
                return;
            }

            historyCont.classList.add('hidden');
            initialMsg.classList.add('hidden');
            
            // Salva no histórico do Firebase após 1.5s de inatividade na digitação
            clearTimeout(window.searchSaveTimeout);
            window.searchSaveTimeout = setTimeout(async () => {
                if (currentUser && !currentUser.isAnonymous && query.trim().length > 3) {
                    const exists = searchHistory.find(h => h.query.toLowerCase() === query.toLowerCase().trim());
                    if (!exists) {
                        await addDoc(collection(db, 'artifacts', appId, 'users', currentUser.uid, 'search_history'), {
                            query: query.trim(),
                            timestamp: new Date().getTime()
                        });
                    }
                }
            }, 1500);

            const term = query.toLowerCase().trim();
            
            const results = cacheCatalogo.filter(item => 
                item.titulo.toLowerCase().includes(term) || 
                (item.trilho && item.trilho.toLowerCase().includes(term)) ||
                (item.elenco && item.elenco.toLowerCase().includes(term)) ||
                (item.descricao && item.descricao.toLowerCase().includes(term))
            );

            if (results.length > 0) {
                emptyMsg.classList.add('hidden');
                grid.innerHTML = results.map(item => {
                    const dataStr = btoa(encodeURIComponent(JSON.stringify(item)));
                    return `
                    <div onclick="closeSearch(); window.abrirDetalhes('${dataStr}')" class="focusable bg-[#1A1C23] rounded-xl overflow-hidden border border-white/5 relative cursor-pointer transition-all hover:scale-105 shadow-xl aspect-[2/3] group" tabindex="0">
                        <img src="${item.capaUrl}" loading="lazy" decoding="async" class="w-full h-full object-cover brightness-110">
                        <div class="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                            <p class="text-white font-bold text-xs uppercase drop-shadow-md">${item.titulo}</p>
                            <p class="text-[var(--brand-gold)] text-[10px] font-black uppercase mt-1">${item.trilho || ''}</p>
                        </div>
                    </div>`;
                }).join('');
            } else {
                grid.innerHTML = '';
                emptyMsg.classList.remove('hidden');
            }
        };

        window.railsScrollInterval = null;
        window.startRailsAutoScroll = function() {
            clearInterval(window.railsScrollInterval);
            window.railsScrollInterval = setInterval(() => {
                if (window.isUserDraggingRail) return;
                // Ajustado para rolar automaticamente APENAS o Top 10, removendo a movimentação automática das categorias gerais
                const top10Rail = document.getElementById('container-top10');
                if (top10Rail && top10Rail.scrollWidth > top10Rail.clientWidth) {
                    if (top10Rail.scrollLeft >= top10Rail.scrollWidth - top10Rail.clientWidth - 20) {
                        top10Rail.scrollTo({ left: 0, behavior: 'smooth' });
                    } else {
                        top10Rail.scrollBy({ left: 280, behavior: 'smooth' });
                    }
                }
            }, 8000);
        };

        // LÓGICA DE NAVEGAÇÃO ESPACIAL DE TV
        document.addEventListener('touchend', function(e) {
            const focusableEl = e.target.closest('.focusable');
            if (focusableEl) {
                if (window.isUserDraggingRail) return;
                focusableEl.focus(); focusableEl.click();
                if (e.cancelable) e.preventDefault();
            }
        }, { passive: false });

        function navigateTV(direction) {
            const current = document.activeElement;
            const focusables = Array.from(document.querySelectorAll('.focusable:not(.hidden)'));
            if (!current || !current.classList.contains('focusable')) { if (focusables.length > 0) focusables[0].focus(); return; }
            const currentRect = current.getBoundingClientRect();
            let nextElement = null, minDistance = Infinity;

            focusables.forEach(el => {
                if (el === current) return;
                const elRect = el.getBoundingClientRect();
                let isCandidate = false; const threshold = 15;
                switch(direction) {
                    case 'UP': isCandidate = elRect.bottom <= currentRect.top + threshold; break;
                    case 'DOWN': isCandidate = elRect.top >= currentRect.bottom - threshold; break;
                    case 'LEFT': isCandidate = elRect.right <= currentRect.left + threshold; break;
                    case 'RIGHT': isCandidate = elRect.left >= currentRect.right - threshold; break;
                }
                if (isCandidate) {
                    const dist = Math.sqrt(Math.pow((elRect.left + elRect.width/2) - (currentRect.left + currentRect.width/2), 2) + Math.pow((elRect.top + elRect.height/2) - (currentRect.top + currentRect.height/2), 2));
                    if (dist < minDistance) { minDistance = dist; nextElement = el; }
                }
            });
            if (nextElement) { nextElement.focus(); nextElement.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' }); }
        }

        window.addEventListener('keydown', (e) => {
            const isPlayerOpen = !document.getElementById('netflix-player').classList.contains('hidden');
            const isDetailsOpen = !document.getElementById('view-details').classList.contains('hidden');
            const isEnterKey = [13, 29443, 117, 65376].includes(e.keyCode);

            // Bloqueio Total se for Trailer Obrigatório
            if(window.isMandatoryTrailer) {
                if([13, 37, 38, 39, 40, 27, 8, 461, 10009].includes(e.keyCode)) {
                    e.preventDefault();
                    window.showToast("Assista ao anúncio para continuar...", true);
                    return;
                }
            }

            if (!isPlayerOpen && !isDetailsOpen) {
                switch(e.keyCode) {
                    case 37: navigateTV('LEFT'); e.preventDefault(); break;
                    case 38: navigateTV('UP'); e.preventDefault(); break;
                    case 39: navigateTV('RIGHT'); e.preventDefault(); break;
                    case 40: navigateTV('DOWN'); e.preventDefault(); break;
                    case 13: if(isEnterKey && document.activeElement && document.activeElement.classList.contains('focusable')) { document.activeElement.click(); e.preventDefault(); } break;
                }
            } else if(isDetailsOpen && !isPlayerOpen) {
                switch(e.keyCode) {
                    case 37: navigateTV('LEFT'); e.preventDefault(); break;
                    case 38: navigateTV('UP'); e.preventDefault(); break;
                    case 39: navigateTV('RIGHT'); e.preventDefault(); break;
                    case 40: navigateTV('DOWN'); e.preventDefault(); break;
                    case 13: if(isEnterKey && document.activeElement && document.activeElement.classList.contains('focusable')) { document.activeElement.click(); e.preventDefault(); } break;
                    case 461: case 10009: case 8: case 27: e.preventDefault(); window.fecharDetalhes(); break;
                }
            } else {
                const showPlayerControls = () => {
                    const controlsUI = document.getElementById('player-controls');
                    const playerDiv = document.getElementById('netflix-player');
                    controlsUI.style.opacity = '1';
                    playerDiv.classList.remove('hide-cursor');
                    clearTimeout(window.controlsTimeout);
                    window.controlsTimeout = setTimeout(() => { 
                        if(!document.getElementById('main-full-video').paused) { 
                            controlsUI.style.opacity = '0'; 
                            playerDiv.classList.add('hide-cursor'); 
                        } 
                    }, 3000);
                };
                showPlayerControls();
                switch(e.keyCode) {
                    case 13: if (document.activeElement && document.activeElement.classList.contains('focusable')) { document.activeElement.click(); } else { window.togglePlayerPlay(); } break;
                    case 37: navigateTV('LEFT'); e.preventDefault(); break;
                    case 39: navigateTV('RIGHT'); e.preventDefault(); break;
                    case 38: navigateTV('UP'); e.preventDefault(); break;
                    case 40: navigateTV('DOWN'); e.preventDefault(); break;
                    case 415: case 19: window.togglePlayerPlay(); break;
                    case 461: case 10009: case 8: case 27: e.preventDefault(); window.fecharPlayerFull(); break;
                }
            }
        });

        // Proteção do Botão Voltar do Android e controle de Histórico
        window.addEventListener('popstate', (e) => {
            if (window.ignoreNextPopState) {
                window.ignoreNextPopState = false;
                return;
            }

            const player = document.getElementById('netflix-player');
            const details = document.getElementById('view-details');
            const auth = document.getElementById('registration-modal');
            const install = document.getElementById('install-modal');
            const adsRemoval = document.getElementById('ads-removal-modal');
            const searchView = document.getElementById('view-search');
            const iosInst = document.getElementById('ios-instructions-modal');
            const andInst = document.getElementById('android-instructions-modal');
            const confModal = document.getElementById('confirm-modal');

            if (!player.classList.contains('hidden')) { window.fecharPlayerFull(true); } 
            else if (!details.classList.contains('hidden')) { window.fecharDetalhes(true); }
            else if (searchView && !searchView.classList.contains('hidden')) { window.closeSearch(true); }
            else if (confModal && !confModal.classList.contains('hidden')) { confModal.classList.add('hidden'); history.pushState(null, null); }
            else if (adsRemoval && !adsRemoval.classList.contains('hidden')) { window.closeAdsRemovalModal(); history.pushState(null, null); }
            else if (!auth.classList.contains('hidden')) { window.closeRegistrationModal(); history.pushState(null, null); } 
            else if (!install.classList.contains('hidden')) { window.closeInstallModal(); history.pushState(null, null); } 
            else if (iosInst && !iosInst.classList.contains('hidden')) { window.closeIosInstructions(); history.pushState(null, null); }
            else if (andInst && !andInst.classList.contains('hidden')) { window.closeAndroidInstructions(); history.pushState(null, null); }
            else { history.pushState(null, null); window.showToast("Pressione Início no controle para sair."); }
        });
        history.pushState(null, null);

        // ==========================================
        // MOTOR DE DOWNLOAD E VISUALIZAÇÃO OFFLINE
        // ==========================================
        const OFFLINE_CACHE_NAME = 'aem-offline-v1';

        window.toggleDownloadDetails = async function() {
            if(!window.currentDestaqueData) return;
            const data = window.currentDestaqueData;
            const isDownloaded = await window.estaBaixado(data.id);
            
            if (isDownloaded) {
                window.showConfirm(
                    "Remover Download", 
                    `Deseja eliminar "${data.titulo}" do armazenamento do seu dispositivo?`, 
                    async () => {
                        await window.removerDownload(data.id);
                        window.showToast("Download removido com sucesso.");
                        window.verificarStatusBotoes();
                    }
                );
            } else {
                window.baixarParaOffline(data);
            }
        };

        window.baixarParaOffline = async function(data) {
            if (!('caches' in window)) return window.showToast("Seu dispositivo não suporta downloads offline.", true);
            
            const btnIcon = document.getElementById('details-icon-download');
            const progressCont = document.getElementById('download-progress-container');
            const progressFill = document.getElementById('download-progress-fill');
            const progressText = document.getElementById('download-pct-text');
            
            btnIcon.classList.replace('ph-download-simple', 'ph-circle-notch');
            btnIcon.classList.add('animate-spin');
            progressCont.classList.remove('hidden');
            
            window.showToast("A transferir conteúdo...");

            try {
                const cache = await caches.open(OFFLINE_CACHE_NAME);
                
                // Ativos essenciais do vídeo
                const urls = [data.capaUrl];
                if(data.videoUrl && data.videoUrl.trim() !== "") urls.push(data.videoUrl);
                if(data.trailerUrl && data.trailerUrl.trim() !== "") urls.push(data.trailerUrl);
                
                // Download silencioso de ativos de marca se ainda não existirem no cache
                const systemAssets = [
                    "https://pub-a62c7f1bfc0248cab53121a7a3f99245.r2.dev/0416.mp4",
                    "https://pub-a62c7f1bfc0248cab53121a7a3f99245.r2.dev/Cinematic%20logo%20intro%20sound%20effect%20(no%20copyright)%20%23logointro%20%23soundeffects%20%23cinematic%20-%20Vfx%20Secrets%20(youtube).mp3"
                ];
                if (window.brandingConfig?.logoUrl) systemAssets.push(window.brandingConfig.logoUrl);

                for (const sUrl of systemAssets) {
                    const match = await cache.match(sUrl);
                    if (!match) fetch(sUrl).then(r => cache.put(sUrl, r)).catch(()=>{});
                }

                let completed = 0;
                for (const url of urls) {
                    if(!url || url.trim() === "") { completed++; continue; }
                    
                    try {
                        // MOTOR DE INTEGRIDADE: Forçamos o download integral via .blob() 
                        // para garantir que o vídeo não fique corrompido no cache.
                        let response = await fetch(url);
                        if (!response.ok) {
                            response = await fetch(url, { mode: 'no-cors' });
                        }
                        
                        const fullBlob = await response.blob();
                        const fullResponse = new Response(fullBlob, {
                            status: 200,
                            statusText: 'OK',
                            headers: response.headers
                        });
                        
                        await cache.put(url, fullResponse);
                    } catch (e) {
                        // Fallback em caso de erro de rede severo
                        try {
                            const fallbackResp = await fetch(url, { mode: 'no-cors' });
                            const b = await fallbackResp.blob();
                            await cache.put(url, new Response(b));
                        } catch(err) { console.error("Erro crítico ao baixar:", url); }
                    }
                    
                    completed++;
                    const pct = Math.round((completed / urls.length) * 100);
                    progressFill.style.width = pct + '%';
                    progressText.innerText = pct + '%';
                }

                // Salva metadados no localStorage para reconstrução da UI em modo avião
                let offlineList = JSON.parse(localStorage.getItem('am_offline_metadata') || '[]');
                if (!offlineList.find(i => i.id === data.id)) {
                    offlineList.push(data);
                    localStorage.setItem('am_offline_metadata', JSON.stringify(offlineList));
                }

                // SINCRONIZA COM A CONTA (Login)
                if (currentUser && !currentUser.isAnonymous) {
                    await setDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'downloads', data.id), {
                        ...data,
                        baixadoEm: new Date().getTime()
                    });
                }

                window.showToast("Conteúdo disponível offline!");
                setTimeout(() => progressCont.classList.add('hidden'), 2000);
            } catch (err) {
                console.error(err);
                window.showToast("Erro no download. Verifique sua conexão.", true);
                progressCont.classList.add('hidden');
            } finally {
                btnIcon.classList.replace('ph-circle-notch', 'ph-download-simple');
                btnIcon.classList.remove('animate-spin');
                window.verificarStatusBotoes();
            }
        };

        window.removerDownload = async function(itemId) {
            const cache = await caches.open(OFFLINE_CACHE_NAME);
            const offlineList = JSON.parse(localStorage.getItem('am_offline_metadata') || '[]');
            const item = offlineList.find(i => i.id === itemId);
            
            if (item) {
                if(item.capaUrl) await cache.delete(item.capaUrl);
                if(item.videoUrl) await cache.delete(item.videoUrl);
                if(item.trailerUrl) await cache.delete(item.trailerUrl);
                
                const newList = offlineList.filter(i => i.id !== itemId);
                localStorage.setItem('am_offline_metadata', JSON.stringify(newList));

                // REMOVE DA SINCRONIA DA CONTA
                if (currentUser && !currentUser.isAnonymous) {
                    await deleteDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'downloads', itemId));
                }
            }
        };

        window.estaBaixado = async function(itemId) {
            const offlineList = JSON.parse(localStorage.getItem('am_offline_metadata') || '[]');
            return offlineList.some(i => i.id === itemId);
        };

        window.atualizarModoConexao = function() {
            const isOnline = navigator.onLine;
            const nav = document.querySelector('nav');
            const searchIcon = document.querySelector('.ph-magnifying-glass');
            const installBtn = document.getElementById('btn-install-header');
            
            if (!isOnline) {
                // TENTA "LOGIN" OFFLINE RECUPERANDO DADOS DO LOCALSTORAGE
                const offlineUser = JSON.parse(localStorage.getItem('am_offline_user') || 'null');
                if (offlineUser) {
                    document.getElementById('profile-welcome-msg').innerText = `Utilizador: ${offlineUser.nome}`;
                    if (offlineUser.photoUrl) {
                        const img = document.getElementById('profile-img-preview');
                        img.src = offlineUser.photoUrl; img.classList.remove('hidden');
                        document.getElementById('profile-img-icon').classList.add('hidden');
                    }
                }

                // AJUSTA INTERFACE PARA "MODO APP OFFLINE" (Aba Única)
                if (nav) {
                    nav.innerHTML = `
                        <div class="flex w-full justify-center items-center">
                            <button class="nav-link active pb-1 text-brand-gold font-black flex items-center gap-3 text-sm md:text-lg tracking-widest" style="border-bottom: 3px solid var(--brand-gold);">
                                <i class="ph-fill ph-download-simple text-xl"></i> MEUS DOWNLOADS
                            </button>
                        </div>
                    `;
                }
                if (searchIcon) searchIcon.classList.add('hidden');
                if (installBtn) installBtn.classList.add('hidden');

                window.showToast("Ligação perdida. A carregar biblioteca offline.", true);
                window.renderizarModoOffline();
            } else {
                // RESTAURA TUDO AO VOLTAR ONLINE
                if (searchIcon) searchIcon.classList.remove('hidden');
                if(window.renderizarTrilhosNaHome) window.renderizarTrilhosNaHome();
                
                // Pré-carrega ativos de sistema na entrada online
                window.precacheSystem();
            }
        };

        window.precacheSystem = async function() {
            if (!('caches' in window)) return;
            const cache = await caches.open(OFFLINE_CACHE_NAME);
            const core = [
                "https://pub-a62c7f1bfc0248cab53121a7a3f99245.r2.dev/0416.mp4",
                "https://pub-a62c7f1bfc0248cab53121a7a3f99245.r2.dev/Cinematic%20logo%20intro%20sound%20effect%20(no%20copyright)%20%23logointro%20%23soundeffects%20%23cinematic%20-%20Vfx%20Secrets%20(youtube).mp3"
            ];
            core.forEach(url => {
                caches.match(url).then(m => { if(!m) fetch(url).then(r => cache.put(url, r)).catch(()=>{}); });
            });
        };

        window.renderizarModoOffline = function() {
            const offlineList = JSON.parse(localStorage.getItem('am_offline_metadata') || '[]');
            const container = document.getElementById('dynamic-rails-container');
            const sectionLista = document.getElementById('section-minha-lista');
            const hero = document.querySelector('#view-home > div.relative');
            
            if (sectionLista) sectionLista.classList.add('hidden');
            if (hero) hero.classList.add('hidden'); // Oculta o Hero online para focar na aba única
            
            if (offlineList.length === 0) {
                container.innerHTML = `
                    <div class="flex flex-col items-center justify-center py-40 text-center px-8">
                        <i class="ph ph-cloud-slash text-7xl text-white/10 mb-6"></i>
                        <h3 class="text-2xl font-bold text-white mb-3 uppercase tracking-tighter">Nenhum vídeo disponível</h3>
                        <p class="text-brand-text text-sm max-w-xs mx-auto leading-relaxed">Os seus downloads aparecerão aqui quando estiver sem internet.</p>
                    </div>
                `;
                return;
            }

            let cardsHtml = offlineList.map(item => renderCardPaisagem(item, "text-[var(--brand-gold)]")).join('');
            
            container.innerHTML = `
                <div class="relative pb-10 animate-fadeIn px-4 md:px-0">
                    <div class="flex items-center justify-between mb-8">
                        <h3 class="text-xl md:text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                            <i class="ph-fill ph-download-simple text-[var(--brand-gold)]"></i> Seus Downloads Offline
                        </h3>
                        <span class="text-[10px] bg-brand-gold/10 text-brand-gold px-3 py-1 rounded-full font-bold border border-brand-gold/20">${offlineList.length} TÍTULOS</span>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        ${cardsHtml.replace(/min-w-\[220px\]/g, 'w-full')} 
                    </div>
                </div>
            `;
        };

        window.addEventListener('online', window.atualizarModoConexao);
        window.addEventListener('offline', window.atualizarModoConexao);
        
        // Execução Imediata: Verifica se já iniciou offline para evitar ecrãs de erro do Firebase
        if (!navigator.onLine) {
            setTimeout(window.atualizarModoConexao, 100);
        } else {
            setTimeout(window.atualizarModoConexao, 3000);
        }
    \n\n