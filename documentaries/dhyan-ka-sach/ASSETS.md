# ध्यान का सच: सामग्री कहाँ है

यह रिपॉज़िटरी सार्वजनिक है, इसलिए यहाँ केवल पाठ और कोड है। तैयार वीडियो, कथन की आवाज़-फ़ाइलें, फ़ॉन्ट और बापूजी की तस्वीर यहाँ नहीं हैं।

## बनाने का क्रम

1. `anim/assets/fonts/` में Google Fonts से Mukta, Rozha One और Tiro Devanagari Sanskrit (OFL लाइसेंस); `anim/fonts.css` उन्हीं फ़ाइलों को पढ़ती है।
2. `anim/assets/bapuji-young.jpg`: Magnific में आपकी अपलोड "JAWAN BAPUJI ASLI PHOTO (director ne bheji, 11 Dec)"।
3. कथन: नीचे की Magnific फ़ाइलें `vo/` में उतारें, `laukik-alaukik/pilot2/clean_vo.py` से साफ़ करें, फिर tempo: अभ्यास वाले अंश (b61–b65, b71–b73, b75) 1.0, बाक़ी 1.15, 48 kHz।
4. `node timeline.mjs <vo2>` → `python3 mix.py <vo2> mix.wav` → `node render.cjs full picture.mp4 3 24` → `node docs.mjs`
5. जोड़ना: `ffmpeg -i picture.mp4 -i mix.wav -c:v copy -c:a aac -b:a 192k -af loudnorm=I=-16:TP=-1.5 -shortest dhyan-ka-sach.mp4`

आवाज़: Google Gemini 3.8 TTS (sonic_boom), Charon (702), लगभग 2,200 क्रेडिट।
संगीत और घंटी `mix.py` में कोड से बनते हैं; कोई बाहरी संगीत नहीं।

## कथन की Magnific फ़ाइलें

| अंश | Magnific पहचान |
|---|---|
| b01 | 5jIv298Kxe |
| b02 | fHMd4uHCDY |
| b03 | rgvEYsTxtc |
| b04 | 1lhCnsbr4r |
| b05 | SyF5DPRUb8 |
| b06 | nVO9HKyYQD |
| b07 | 79b1dtZJAL |
| b08 | cp4i5LO0eP |
| b09 | u5eo6zBQLD |
| b10 | tCWVJvomZJ |
| b11 | xSauclkjfW |
| b12 | lJuqMJGgv9 |
| b13 | UPHKe4Swny |
| b14 | KLtazDwkqp |
| b15 | YMyNblPWeC |
| b16 | yikj8FmPW9 |
| b17 | dt2nlitXSL |
| b18 | lJuqD4Ygv9 |
| b19 | 1lhCW71r4r |
| b20 | LwCFV9uswO |
| b21 | lJuqD3Vgv9 |
| b22 | cp4ikOi0eP |
| b23 | IfYTJnutvE |
| b24 | fHMdNMDCDY |
| b25 | gOQbpHcSXO |
| b26 | CqDXiluEEy |
| b27 | gOQbeA6SXO |
| b28 | lJuqpApgv9 |
| b29 | P31LmMx42C |
| b30 | bx8hztQ5Y2 |
| b31 | 8an0J0SIrU |
| b32 | SyF5dKlUb8 |
| b33 | w4qkBx07EI |
| b34 | iGsUEd43uK |
| b35 | N2jgfdM6D9 |
| b36 | MBi2sqRDCm |
| b37 | lJuqeWngv9 |
| b38 | 79b18jdJAL |
| b39 | EbpBRtduuO |
| b40 | lJuqerJgv9 |
| b41 | KLtaWHzkqp |
| b42 | 1lhCTnyr4r |
| b43 | u5eo2iYQLD |
| b44 | vQTp69ba47 |
| b45 | VX6ZsLsMMU |
| b46 | ovzcOdg829 |
| b47 | fHMd3vmCDY |
| b48 | bx8hYbj5Y2 |
| b49 | ovzcyI7829 |
| b50 | P31LatU42C |
| b51 | UPHK8Bnwny |
| b52 | hu0D6NAvqL |
| b53 | P31LaaO42C |
| b54 | xSaupL9jfW |
| b55 | 9ZxlEiyNYZ |
| b56 | 79b1m4aJAL |
| b57 | aFVeRHDfSh |
| b58 | SyF5888Ub8 |
| b59 | dt2nJO0XSL |
| b60 | jUfQeBlLD0 |
| b61 | SyF58hhUb8 |
| b62 | xSauewbjfW |
| b63 | TdNRg8jVNR |
| b64 | 1lhCD7kr4r |
| b65 | O6KxaGpynm |
| b66 | IfYTNzmtvE |
| b67 | 9ZxlurHNYZ |
| b68 | aFVeZMyfSh |
| b69 | KLtaVvPkqp |
| b70 | w4qkhGf7EI |
| b71 | lJuq82Wgv9 |
| b72 | 9ZxlQpYNYZ |
| b73 | hu0DRlwvqL |
| b74 | yikjCFePW9 |
| b75 | Do3A742pcl |
