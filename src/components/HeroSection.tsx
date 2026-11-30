// تشغيل الصوت تلقائياً عند التحميل أو أول تفاعل، وإعادته بعد دقيقة راحة (60 ثانية)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let retryTimer: ReturnType<typeof setTimeout>;
    let loopTimer: ReturnType<typeof setTimeout>;

    const playWelcomeAudio = () => {
      audio.play()
        .then(() => {
          setIsPlaying(true);
          // إزالة مستمعي التفاعل بمجرد نجاح التشغيل
          window.removeEventListener('click', playWelcomeAudio);
          window.removeEventListener('touchstart', playWelcomeAudio);
          window.removeEventListener('scroll', playWelcomeAudio);
        })
        .catch(() => {
          // في حال منع المتصفح التشغيل التلقائي قبل لمس الشاشة، سيعمل فور أول لمسة أو تمرير
          setIsPlaying(false);
        });
    };

    const handleAudioEnded = () => {
      setIsPlaying(false);
      // الانتظار دقيقة كاملة (60,000 مللي ثانية) ثم إعادة التشغيل تلقائياً
      loopTimer = setTimeout(() => {
        audio.currentTime = 0;
        playWelcomeAudio();
      }, 60000);
    };

    audio.addEventListener('ended', handleAudioEnded);

    // محاولة التشغيل التلقائي فور اكتمال تحميل الموقع
    retryTimer = setTimeout(playWelcomeAudio, 800);

    // تشغيل فوري عند أول لمسة أو ضغطة أو تمرير للصفحة في حال حظر المتصفح للتشغيل الصامت
    window.addEventListener('click', playWelcomeAudio, { once: true });
    window.addEventListener('touchstart', playWelcomeAudio, { once: true });
    window.addEventListener('scroll', playWelcomeAudio, { once: true });

    return () => {
      clearTimeout(retryTimer);
      clearTimeout(loopTimer);
      audio.removeEventListener('ended', handleAudioEnded);
      window.removeEventListener('click', playWelcomeAudio);
      window.removeEventListener('touchstart', playWelcomeAudio);
      window.removeEventListener('scroll', playWelcomeAudio);
    };
  }, []);
