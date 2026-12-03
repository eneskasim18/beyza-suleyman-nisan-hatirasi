# Beyza & Süleyman — Nişan Hatırası

Kalıcı QR giriş adresi: https://eneskasim18.github.io/beyza-suleyman-nisan-hatirasi/

## GitHub Pages
Settings > Pages > Build and deployment > Deploy from a branch > main / (root) > Save.
Kök index.html misafirleri yayınlanan Google Apps Script uygulamasına otomatik yönlendirir.
Apps Script dağıtım adresi değişirse yalnızca kök index.html içindeki üç URL'yi güncelleyin. QR adresi değişmez.

## Kaynak kod
apps-script/ klasöründe mevcut Google Apps Script projesinin kaynakları ve kurulum notları vardır.
Mevcut Drive klasörü ve dağıtım kullanılmaya devam eder; yeniden kurulum gerekmez.
Baskıdan önce gizli sekmede ve gerçek iPhone/Android cihazlarda fotoğraf, büyük video ve kesinti testlerini yapın.
Yükleme bağlantısını bilen herkes dosya gönderebilir; Drive klasörü varsayılan olarak özeldir. Etkinlikten sonra dağıtımı kapatın.

## Albüm görünümü (isteğe bağlı)
Drive'daki bu etkinliğe özel klasörde Paylaş > Genel erişim > Bağlantıya sahip olan herkes > Görüntüleyici seçin. Bu işlem tüm mevcut ve yeni içerikleri bağlantıyı bilen kişilere açar; yalnızca etkinliğe özel klasörü paylaşın. Apps Script > Proje ayarları > Komut dosyası özellikleri bölümüne GALLERY_ENABLED = true ekleyin. Code.gs ve index.html dosyalarını güncel kaynaklardan kopyalayın, aynı web uygulamasını yeni sürümle dağıtın. Galeri 12'şer önizleme gösterir; fotoğraf/video Google Drive görüntüleyicisinde açılır. Drive küçük resim hazırlamamışsa simge gösterilir. Galeri yükleme sırasında yeni istek başlatmaz. Kapatmak için GALLERY_ENABLED özelliğini false yapın ve klasör paylaşımını Kısıtlı olarak değiştirin. Paylaşım izni olmadan tam dosya görüntülenemez. QR adresi değişmez.
