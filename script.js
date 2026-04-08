// Soundboard ma'lumotlari
        const sounds = [
            { name: "Applause", emoji: "👏", key: "a", file: "https://www.soundjay.com/misc/sounds/applause-01.mp3" },
            { name: "Bell", emoji: "🔔", key: "s", file: "https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3" },
            { name: "Boom", emoji: "💥", key: "d", file: "https://www.soundjay.com/misc/sounds/explosion-01.mp3" },
            { name: "Click", emoji: "🖱️", key: "f", file: "https://www.soundjay.com/misc/sounds/button-click-01.mp3" },
            { name: "Gun", emoji: "🔫", key: "g", file: "https://www.soundjay.com/misc/sounds/gun-shot-01.mp3" },
            { name: "Horn", emoji: "📯", key: "h", file: "https://www.soundjay.com/misc/sounds/car-horn-01.mp3" },
            { name: "Laugh", emoji: "😂", key: "j", file: "https://www.soundjay.com/misc/sounds/laughing-01.mp3" },
            { name: "Coin", emoji: "🪙", key: "k", file: "https://www.soundjay.com/misc/sounds/coin-drop-01.mp3" },
            { name: "Alarm", emoji: "⏰", key: "l", file: "https://www.soundjay.com/misc/sounds/alarm-clock-01.mp3" }
        ];

        let audioElements = {};
        let currentAudio = null;
        let mediaRecorder = null;
        let audioChunks = [];
        let isRecording = false;
        let customSounds = [];

        // Ovoz balandligi
        let currentVolume = 0.7;

        // Dark/Light rejim
        function initTheme() {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'dark') {
                document.body.classList.add('dark');
                document.getElementById('themeToggle').textContent = '☀️ Light rejim';
            }
        }

        function toggleTheme() {
            document.body.classList.toggle('dark');
            const isDark = document.body.classList.contains('dark');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            const themeBtn = document.getElementById('themeToggle');
            themeBtn.textContent = isDark ? '☀️ Light rejim' : '🌙 Dark rejim';
        }

        // Ovozni o'ynatish
        function playSound(sound, isCustom = false) {
            try {
                let audio;
                if (isCustom) {
                    audio = new Audio(sound.file);
                } else {
                    if (audioElements[sound.name]) {
                        audioElements[sound.name].pause();
                        audioElements[sound.name].currentTime = 0;
                    }
                    audio = new Audio(sound.file);
                    audioElements[sound.name] = audio;
                }
                
                audio.volume = currentVolume;
                audio.play().catch(e => console.log('Audio play error:', e));
                
                updateStatus(`🔊 Ovoz o'ynayapti: ${sound.name}`);
                
                audio.onended = () => {
                    updateStatus(`✅ Tayyor. Keyingi ovozni tanlang!`);
                };
            } catch (error) {
                console.error('Error playing sound:', error);
                updateStatus(`❌ Xatolik: Ovozni o'ynatib bo'lmadi`, true);
            }
        }

        // Barcha ovozlarni to'xtatish
        function stopAllSounds() {
            for (let name in audioElements) {
                if (audioElements[name]) {
                    audioElements[name].pause();
                    audioElements[name].currentTime = 0;
                }
            }
            if (currentAudio) {
                currentAudio.pause();
                currentAudio = null;
            }
            updateStatus("⏹️ Barcha ovozlar to'xtatildi");
        }

        // Statusni yangilash
        function updateStatus(message, isError = false) {
            const statusDiv = document.getElementById('status');
            statusDiv.innerHTML = message;
            if (isError) {
                setTimeout(() => {
                    if (statusDiv.innerHTML === message) {
                        statusDiv.innerHTML = "✅ Tayyor. Tugmalarni bosing!";
                    }
                }, 3000);
            }
        }

        // Ovoz balandligini o'zgartirish
        function updateVolume(value) {
            currentVolume = value / 100;
            document.getElementById('volumeValue').textContent = value + '%';
            updateStatus(`🔊 Ovoz balandligi: ${value}%`);
        }

        // Sound grid yaratish
        function createSoundGrid() {
            const grid = document.getElementById('soundGrid');
            grid.innerHTML = '';
            
            // Default soundlar
            sounds.forEach(sound => {
                const btn = document.createElement('button');
                btn.className = 'sound-btn';
                btn.innerHTML = `
                    <div class="sound-emoji">${sound.emoji}</div>
                    <div class="sound-name">${sound.name}</div>
                    <div class="sound-key">[${sound.key.toUpperCase()}]</div>
                `;
                btn.onclick = () => playSound(sound);
                grid.appendChild(btn);
            });
            
            // Custom soundlar
            customSounds.forEach((sound, index) => {
                const btn = document.createElement('button');
                btn.className = 'sound-btn';
                btn.innerHTML = `
                    <div class="sound-emoji">🎵</div>
                    <div class="sound-name">${sound.name}</div>
                    <div class="sound-key">[Custom]</div>
                `;
                btn.onclick = () => playSound(sound, true);
                grid.appendChild(btn);
            });
        }

        // Klaviatura eventlari
        function handleKeyPress(e) {
            const key = e.key.toLowerCase();
            const sound = sounds.find(s => s.key === key);
            if (sound) {
                playSound(sound);
                // Tugmani animatsiya qilish
                const btns = document.querySelectorAll('.sound-btn');
                btns.forEach(btn => {
                    if (btn.innerHTML.includes(sound.name)) {
                        btn.style.transform = 'scale(0.95)';
                        setTimeout(() => { btn.style.transform = ''; }, 100);
                    }
                });
            }
        }

        // Ovoz yozish funksiyasi
        async function startRecording() {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorder = new MediaRecorder(stream);
                audioChunks = [];

                mediaRecorder.ondataavailable = event => {
                    audioChunks.push(event.data);
                };

                mediaRecorder.onstop = () => {
                    const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
                    const audioUrl = URL.createObjectURL(audioBlob);
                    const soundName = prompt('Ovozga nom bering:', `Mening ovozim ${customSounds.length + 1}`);
                    if (soundName) {
                        customSounds.push({
                            name: soundName,
                            file: audioUrl,
                            emoji: '🎤'
                        });
                        createSoundGrid();
                        updateStatus(`✅ Yangi ovoz qo'shildi: ${soundName}`);
                    }
                    stream.getTracks().forEach(track => track.stop());
                };

                mediaRecorder.start();
                isRecording = true;
                const recordBtn = document.getElementById('recordBtn');
                recordBtn.textContent = '🔴 Yozish... (To\'xtatish uchun bosing)';
                recordBtn.classList.add('recording');
                updateStatus("🎤 Ovoz yozilmoqda... Gapiring va tugmani bosing!");
            } catch (error) {
                console.error('Microphone error:', error);
                updateStatus("❌ Mikrofonga ruxsat berilmadi yoki xatolik yuz berdi!", true);
            }
        }

        function stopRecording() {
            if (mediaRecorder && isRecording) {
                mediaRecorder.stop();
                isRecording = false;
                const recordBtn = document.getElementById('recordBtn');
                recordBtn.textContent = '🎤 Ovoz yozish';
                recordBtn.classList.remove('recording');
                updateStatus("✅ Ovoz yozib olindi!");
            }
        }

        function toggleRecording() {
            if (isRecording) {
                stopRecording();
            } else {
                startRecording();
            }
        }

        // Event Listeners
        document.getElementById('themeToggle').addEventListener('click', toggleTheme);
        document.getElementById('stopAllBtn').addEventListener('click', stopAllSounds);
        document.getElementById('recordBtn').addEventListener('click', toggleRecording);
        document.getElementById('volumeSlider').addEventListener('input', (e) => updateVolume(e.target.value));
        document.addEventListener('keydown', handleKeyPress);

        // Initialisation
        initTheme();
        createSoundGrid();
        updateVolume(70);
        updateStatus("✅ Soundboard tayyor! Tugmalarni bosing yoki A, S, D, F, G, H, J, K, L tugmalarini ishlating!");