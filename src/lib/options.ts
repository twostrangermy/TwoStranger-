const names = new Intl.DisplayNames(["en"], { type: "region" });
export const countries = ["MY","BD","IN","PK","ID","SG","TH","PH","VN","CN","JP","KR","NP","LK","SA","AE","QA","TR","EG","NG","ZA","GB","DE","FR","IT","ES","NL","RU","US","CA","BR","MX","AU","NZ","MM","KH","BN","LA","MV","OM","KW","BH","JO","IQ","IR","AF","UZ","KZ","HK","TW","IE","SE","NO","DK","FI","CH","AT","BE","PL","PT","GR","UA","RO","MA","DZ","TN","KE","ET","GH","AR","CL","CO","PE"].map((c) => [c, names.of(c) ?? c]);
export const languages = ["Bangla","English","Malay","Hindi","Urdu","Chinese","Tamil","Arabic","Indonesian"].map((l) => [l, l]);
export const interests = ["Music","Movies","Games","Sports","Travel","Study","Technology","Food"].map((i) => [i, i]);
export const flag = (code?: string | null) => (code && /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0))) : "");
