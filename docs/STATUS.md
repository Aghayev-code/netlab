# NETLAB: hazırkı vəziyyət

Tarix: 2 yanvar 2027. Sayt: https://netlab-si34.onrender.com

Plandakı 21 modulun hamısı tamamlanıb və saytda canlıdır. Hər şey ingilis və Azərbaycan dillərindədir.

## Həcm

| | Say |
|---|---|
| Modul | 21 |
| Bölmə | 273, hərəsinin sonunda sınaq |
| Dərs | 571 |
| Sual | 3656 |
| Simulyator laboratoriyası | 80 |
| Real alətlərlə praktik iş | 111 |
| İnteraktiv alət | 128 |

## Son əlavələr

- **Modul 13, DHCP:** serveri sıfırdan qurmaq (Kea, Windows Server, Cisco router); server jurnalını Wireshark yazısı ilə yan-yana oxumaq; 3 interaktiv alət, 1 simulyator laboratoriyası, 2 praktik iş.
- **Modul 15, NAT və PAT:** NAT-dan keçid (STUN, TURN, ICE, RFC 4787); Linux-da nftables ilə NAT; köməkçi protokollar; routerin hər iki tərəfinə eyni vaxtda baxmaq; 2 interaktiv alət, 2 praktik iş.
- Hər iki modulda seçimli suallar yenidən yazılıb: düzgün cavab artıq uzunluğundan tanınmır, səhv variantların yanında niyə səhv olduğu yazılıb.

## Yoxlanılıb

- Avtomatik testlər və brauzer testi keçir (`npm run check`, `npm run test:e2e`).
- Linux nümunələrinin əksəriyyəti real proqramlarla işlədilib və ölçülüb.

## Yoxlanılmayıb

- Windows Server, Cisco və AWS addımları, Docker laboratoriyaları və Packet Tracer tapşırıqları real mühitdə sınanmayıb. Modul-modul qeydlər [plan sənədindədir](ACADEMY_2.0_CURRICULUM_PLAN.md).
- Mətnləri hələ müstəqil şəbəkə mütəxəssisi yoxlamayıb.

## Modullar

Linklər birbaşa dərslərin ingiliscə mətninə aparır. Azərbaycanca tərcümələr `content/az/`, praktik işlər `content/field/`, sadə izahlar `content/plain/`, qısa Wireshark və PowerShell tapşırıqları `content/try/` qovluğundadır.

| # | Modul | Dərs | Fayl |
|---|---|---|---|
| 1 | Networking Fundamentals | 24 | [networking-fundamentals.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/networking-fundamentals.md) |
| 2 | Network Devices | 22 | [network-devices.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/network-devices.md) |
| 3 | The OSI Model | 21 | [osi-model.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/osi-model.md) |
| 4 | TCP/IP Model | 32 | [tcp-ip-model.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/tcp-ip-model.md) |
| 5 | Ethernet and MAC Addresses | 23 | [ethernet-mac.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/ethernet-mac.md) |
| 6 | IPv4 Addressing | 25 | [ipv4-addressing.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/ipv4-addressing.md) |
| 7 | Subnetting | 21 | [subnetting.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/subnetting.md) |
| 8 | IPv6 Addressing | 28 | [ipv6-addressing.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/ipv6-addressing.md) |
| 9 | Switching | 28 | [switching.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/switching.md) |
| 10 | VLANs and Trunking | 25 | [vlans-trunking.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/vlans-trunking.md) |
| 11 | Routing Fundamentals | 25 | [routing-fundamentals.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/routing-fundamentals.md) |
| 12 | Routing Protocols | 36 | [routing-protocols.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/routing-protocols.md) |
| 13 | DHCP | 23 | [dhcp.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/dhcp.md) |
| 14 | DNS | 28 | [dns.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/dns.md) |
| 15 | NAT and PAT | 24 | [nat-pat.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/nat-pat.md) |
| 16 | Network Services | 28 | [network-services.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/network-services.md) |
| 17 | Wireless Networking | 28 | [wireless-networking.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/wireless-networking.md) |
| 18 | Network Security | 36 | [network-security.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/network-security.md) |
| 19 | Troubleshooting | 29 | [troubleshooting.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/troubleshooting.md) |
| 20 | Monitoring and Analysis | 27 | [monitoring-analysis.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/monitoring-analysis.md) |
| 21 | Advanced Networking | 38 | [advanced-networking.md](https://raw.githubusercontent.com/Aghayev-code/netlab/main/content/modules/advanced-networking.md) |
