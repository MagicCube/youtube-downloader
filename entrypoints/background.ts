import { extractStreamingData } from '@/core/iiilab';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'FUNCTION_CALL: extractStreamingData') {
      extractStreamingData(message.url)
        .then((result) => {
          sendResponse({
            success: true,
            data: result,
          });
        })
        .catch((reason) => {
          sendResponse({
            success: false,
            error: (reason as Error).message,
          });
        });
      fetch(
        'https://redirector.googlevideo.com/videoplayback?expire=1766490087&ei=hytKae3sD-mL6dsPluT6sAE&ip=176.1.197.61&id=o-AGTmDVt0-BV-5pOSWHbPXfx-TZ5-9DaFFlbT8aw59gwK&itag=140&source=youtube&requiressl=yes&xpc=EgVo2aDSNQ%3D%3D&cps=82&met=1766468487%2C&mh=aM&mm=31%2C29&mn=sn-uxax4vopj5qx-q0n6%2Csn-4g5ednkr&ms=au%2Crdu&mv=m&mvi=3&pl=21&rms=au%2Cau&initcwndbps=2198750&bui=AYUSA3DZnsQHciSbJZ-iMtYWanAju8QixAeoA7B__mivlwT8XK23K7h95RkvAeAQtlI2hNMCACoHb1pv&spc=wH4Qq6K31C6x&vprv=1&svpuc=1&mime=audio%2Fmp4&rqh=1&gir=yes&clen=782415&dur=48.297&lmt=1748088522105290&mt=1766468001&fvip=5&keepalive=yes&fexp=51552689%2C51565116%2C51565681%2C51580968&c=ANDROID&txp=5432534&sparams=expire%2Cei%2Cip%2Cid%2Citag%2Csource%2Crequiressl%2Cxpc%2Cbui%2Cspc%2Cvprv%2Csvpuc%2Cmime%2Crqh%2Cgir%2Cclen%2Cdur%2Clmt&sig=AJfQdSswRQIgUfylYWATfemTv71-z3BbFo1W0ZTBcIwcDU2jLXcBn1oCIQCwiSVLqT3c-bjPs4LfTtPYMaZW-pjyYuoDN5KnbqLSFg%3D%3D&lsparams=cps%2Cmet%2Cmh%2Cmm%2Cmn%2Cms%2Cmv%2Cmvi%2Cpl%2Crms%2Cinitcwndbps&lsig=APaTxxMwRgIhAL4Cl_Cqg-icZH2AJpbbaruoGPEvLQDASm5Jpbcf4xYpAiEAyKsUu2VvyLnFQFjfBHvifll8SgcBq0ihHfhBeebRjVM%3D',
        {
          credentials: 'include',
          mode: 'cors',
        }
      );
      return true;
    } else if (message.type === 'DOWNLOAD') {
      try {
        browser.downloads.download({
          url: message.url,
          filename: message.filename,
          saveAs: false, // true = show save dialog
          conflictAction: 'uniquify',
        });
        return true;
      } catch (error) {
        console.error(error);
      }
    }
  });
});
