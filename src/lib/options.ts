const names = new Intl.DisplayNames(["en"], { type: "region" });
export const countries = ["MY","BD","IN","PK","ID","SG","TH","PH","VN","CN","JP","KR","NP","LK","SA","AE","QA","TR","EG","NG","ZA","GB","DE","FR","IT","ES","NL","RU","US","CA","BR","MX","AU","NZ"].map((c) => [c, names.of(c) ?? c]);
export const languages = ["Bangla","English","Malay","Hindi","Urdu","Chinese","Tamil","Arabic","Indonesian"].map((l) => [l, l]);
export const interests = ["Music","Movies","Games","Sports","Travel","Study","Technology","Food"].map((i) => [i, i]);
