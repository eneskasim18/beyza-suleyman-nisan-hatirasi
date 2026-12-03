# Süleyman & Beyza — Nişan hatırası

Bu dal bağımsız bir Google Apps Script web uygulamasıdır. **main dalındaki eski albüm/API kullanılmaz.** Fotoğraf veya videolar orijinal kalitede, özel bir Drive klasörüne, 4 MiB parçalarla gönderilir. Drive API resumable upload kullanılır; tamamlanma, dosya kimliği ve boyutu üzerinden doğrulanır. Ağ hatalarında aynı açık sayfada devam edilir. Sayfa yenilenirse/kapatılırsa seçilen yerel dosyalar ve oturumlar korunmaz; yeniden seçim gerekebilir. Dosya başına sınır 1 GiB. Google Drive boş alanı, servis kotaları ve telefonun bağlantısı sınırlandırıcıdır. %100 hatasızlık garanti edilmez.

## Kurulum (bir kez)
1. [script.google.com](https://script.google.com/) üzerinden yeni, bağımsız bir Apps Script projesi oluşturun; eski nişan projesini kullanmayın.
2. Code.gs içeriğini editöre kopyalayın. HTML dosyası ekleyip adını **index** yapın; index.html içeriğini kopyalayın.
3. Project Settings > Show "appsscript.json" manifest file in editor seçeneğini açın; manifesti bu daldaki appsscript.json ile değiştirin. Drive v3 gelişmiş hizmetinin etkin olduğunu kontrol edin. Özel Google Cloud projesi kullanıyorsanız Drive API'yi de orada etkinleştirin.
4. Etkinlik kodu gerekmez; bağlantıyı bilen herkes dosya yükleyebilir. Bağlantıyı yalnızca davetlilerle paylaşın.
5. Editörde setup_ fonksiyonunu seçip Run'a basın, izinleri onaylayın. Fonksiyon yeni bir özel Drive klasörü oluşturur; yürütme günlüğündeki klasör bağlantısını kaydedin. Tekrar çalıştırmak mevcut klasörü değiştirmez. FOLDER_ID ve SIGNING_SECRET özellikleri otomatik oluşur; değiştirmeyin.
6. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone (hesap/kurum izin veriyorsa, Google hesabı olmayan misafirler için). Deploy; /exec adresini kopyalayın. GitHub Pages adresi yerine **bu /exec adresini** QR kod olarak paylaşın.
7. Drive klasörünün boş alanını ve erişim izinlerini kontrol edin. İsteğe bağlı galeri: sadece paylaşmak istiyorsanız uygun Drive klasörünü misafirlerle paylaşın, Script Properties'de GALLERY_URL olarak Drive klasör bağlantısı girin. Varsayılan kapalı; uygulama dosyaları herkese açık yapmaz.
8. Güncelleme yaparsanız Deploy > Manage deployments > Edit > New version ile aynı web uygulamasını güncelleyin.

## Nişandan önce gerçek cihaz testi (zorunlu)
- iPhone Safari ve Android Chrome, Google oturumu kapalı/gizli sekme: /exec üzerinden kod gerektirmeden yükleme.
- 1 JPEG, 1 HEIC, 1 MP4 ve iPhone MOV; karma çoklu seçim; 100-500 MB video; yüklenen dosyaları Drive'da açıp orijinalleriyle boyutlarını karşılaştırın.
- Büyük video sırasında interneti kesip yeniden bağlayın; aynı sayfada tekrar deneme; yalnız başarılı dosyaların doğrulandığını kontrol edin.
- Boş dosya, desteklenmeyen tür, 1 GiB üstü dosya ve yetersiz Drive alanı: başarı mesajı çıkmamalı.
- Aynı anda birkaç farklı cihazdan yükleyin. Drive klasöründe kopya/eksik dosya olup olmadığını kontrol edin.
- Etkinlikten sonra web uygulamasını devre dışı bırakın; Drive klasörünü yedekleyin.

## Bilinen sınırlar
Etkinlik kodu kaldırılmıştır; bağlantıyı bilen herkes dosya yükleyebilir. Kullanıcı kimliği doğrulaması, CAPTCHA veya gelişmiş saldırı/rate limiting koruması yoktur. URL'yi yalnız misafirlerle paylaşın. Drive klasörü varsayılan olarak özeldir. Dosya uzantısı kontrolü içerik taraması veya zararlı yazılım taraması değildir; yüklenen dosyaları güvenilmeyen içerik olarak ele alın. Drive API/Apps Script kotası nedeniyle çok yoğun eşzamanlı kullanımda deneme gerekebilir. Albüm varsayılan olarak özel kalır; önceki sitedeki herkese açık gömülü galeri yerine isteğe bağlı Drive bağlantısı kullanılır. Yeni çiftin fotoğrafı olmadığı için eski çiftin görseli kullanılmamıştır.

Resmi kaynaklar: https://developers.google.com/workspace/drive/api/guides/manage-uploads · https://developers.google.com/apps-script/guides/web · https://developers.google.com/apps-script/guides/services/quotas
