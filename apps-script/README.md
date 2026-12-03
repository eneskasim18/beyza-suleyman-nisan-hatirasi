# Süleyman & Beyza — Nişan hatırası

Bu dal bağımsız bir Google Apps Script web uygulamasıdır. **main dalındaki eski albüm/API kullanılmaz.** Fotoğraf veya videolar orijinal kalitede, özel bir Drive klasörüne, 4 MiB parçalarla gönderilir. Drive API resumable upload kullanılır; tamamlanma, dosya kimliği ve boyutu üzerinden doğrulanır. Ağ hatalarında aynı açık sayfada devam edilir. Sayfa yenilenirse/kapatılırsa seçilen yerel dosyalar ve oturumlar korunmaz; yeniden seçim gerekebilir. Dosya başına sınır 1 GiB. Google Drive boş alanı, servis kotaları ve telefonun bağlantısı sınırlandırıcıdır. %100 hatasızlık garanti edilmez.

## Kurulum (bir kez)
1. [script.google.com](https://script.google.com/) üzerinden yeni, bağımsız bir Apps Script projesi oluşturun; eski nişan projesini kullanmayın.
2. Code.gs içeriğini editöre kopyalayın. HTML dosyası ekleyip adını **index** yapın; index.html içeriğini kopyalayın.
3. Project Settings > Show "appsscript.json" manifest file in editor seçeneğini açın; manifesti bu daldaki appsscript.json ile değiştirin. Drive v3 gelişmiş hizmetinin etkin olduğunu kontrol edin. Özel Google Cloud projesi kullanıyorsanız Drive API'yi de orada etkinleştirin.
4. Etkinlik kodu gerekmez; bağlantıyı bilen herkes dosya yükleyebilir. Bağlantıyı yalnızca davetlilerle paylaşın.
5. Editörde setup_ fonksiyonunu seçip Run'a basın, izinleri onaylayın. Fonksiyon yeni bir özel Drive klasörü oluşturur; yürütme günlüğündeki klasör bağlantısını kaydedin. Tekrar çalıştırmak mevcut klasörü değiştirmez. FOLDER_ID ve SIGNING_SECRET özellikleri otomatik oluşur; değiştirmeyin.
6. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone (hesap/kurum izin veriyorsa, Google hesabı olmayan misafirler için). Deploy; /exec adresini kopyalayın. GitHub Pages adresi yerine **bu /exec adresini** QR kod olarak paylaşın.
7. Drive klasörünün boş alanını ve erişim izinlerini kontrol edin. İsteğe bağlı galeri için aşağıdaki Albüm görünümü bölümünü uygulayın.
8. Güncelleme yaparsanız Deploy > Manage deployments > Edit > New version ile aynı web uygulamasını güncelleyin.

## Nişandan önce gerçek cihaz testi (zorunlu)
- iPhone Safari ve Android Chrome, Google oturumu kapalı/gizli sekme: /exec üzerinden kod gerektirmeden yükleme.
- 1 JPEG, 1 HEIC, 1 MP4 ve iPhone MOV; karma çoklu seçim; 100-500 MB video; yüklenen dosyaları Drive'da açıp orijinalleriyle boyutlarını karşılaştırın.
- Büyük video sırasında interneti kesip yeniden bağlayın; aynı sayfada tekrar deneme; yalnız başarılı dosyaların doğrulandığını kontrol edin.
- Boş dosya, desteklenmeyen tür, 1 GiB üstü dosya ve yetersiz Drive alanı: başarı mesajı çıkmamalı.
- Aynı anda birkaç farklı cihazdan yükleyin. Drive klasöründe kopya/eksik dosya olup olmadığını kontrol edin.
- Etkinlikten sonra web uygulamasını devre dışı bırakın; Drive klasörünü yedekleyin.

## Bilinen sınırlar
Etkinlik kodu kaldırılmıştır; bağlantıyı bilen herkes dosya yükleyebilir. Kullanıcı kimliği doğrulaması, CAPTCHA veya gelişmiş saldırı/rate limiting koruması yoktur. URL'yi yalnız misafirlerle paylaşın. Drive klasörü varsayılan olarak özeldir. Dosya uzantısı kontrolü içerik taraması veya zararlı yazılım taraması değildir; yüklenen dosyaları güvenilmeyen içerik olarak ele alın. Drive API/Apps Script kotası nedeniyle çok yoğun eşzamanlı kullanımda deneme gerekebilir. Albüm varsayılan olarak özel kalır; GALLERY_ENABLED ile isteğe bağlı önizleme galerisi açılır. Yeni çiftin fotoğrafı olmadığı için eski çiftin görseli kullanılmamıştır.

Resmi kaynaklar: https://developers.google.com/workspace/drive/api/guides/manage-uploads · https://developers.google.com/apps-script/guides/web · https://developers.google.com/apps-script/guides/services/quotas

## Albüm görünümü (isteğe bağlı)
Drive'daki bu etkinliğe özel klasörde Paylaş > Genel erişim > Bağlantıya sahip olan herkes > Görüntüleyici seçin. Bu işlem tüm mevcut ve yeni içerikleri bağlantıyı bilen kişilere açar; yalnızca etkinliğe özel klasörü paylaşın. Apps Script > Proje ayarları > Komut dosyası özellikleri bölümüne GALLERY_ENABLED = true ekleyin. Code.gs ve index.html dosyalarını güncel kaynaklardan kopyalayın, aynı web uygulamasını yeni sürümle dağıtın. Galeri 12'şer önizleme gösterir; fotoğraf/video Google Drive görüntüleyicisinde açılır. Drive küçük resim hazırlamamışsa simge gösterilir. Galeri yükleme sırasında yeni istek başlatmaz. Kapatmak için GALLERY_ENABLED özelliğini false yapın ve klasör paylaşımını Kısıtlı olarak değiştirin. Paylaşım izni olmadan tam dosya görüntülenemez. QR adresi değişmez.
