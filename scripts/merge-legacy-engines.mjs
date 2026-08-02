import { readFileSync, writeFileSync, existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const jsonPath = path.join(
  root,
  "src",
  "features",
  "vehicles",
  "data",
  "mobile-de-catalog.json",
);

function loadLegacyFromGit() {
  // Prefer engines baked into previous curated catalog if still present as backup
  const backup = path.join(root, "scripts", "legacy-engines.json");
  if (existsSync(backup)) {
    return new Map(Object.entries(JSON.parse(readFileSync(backup, "utf8"))));
  }
  return new Map();
}

/** Hardcoded curated engines from the previous catalog (make|model → engines). */
const CURATED = {
  "audi|a3": ["1.0 TFSI", "1.4 TFSI", "1.5 TFSI", "2.0 TFSI", "2.0 TDI"],
  "audi|a4": ["1.4 TFSI", "2.0 TFSI", "2.0 TDI", "3.0 TDI"],
  "audi|a6": ["2.0 TFSI", "2.0 TDI", "3.0 TFSI", "3.0 TDI"],
  "audi|q3": ["1.5 TFSI", "2.0 TFSI", "2.0 TDI"],
  "audi|q5": ["2.0 TFSI", "2.0 TDI", "3.0 TDI"],
  "audi|q7": ["3.0 TFSI", "3.0 TDI"],
  "bmw|1 series": ["116i", "118i", "120i", "118d", "120d"],
  "bmw|3 series": ["318i", "320i", "330i", "318d", "320d", "330d"],
  "bmw|5 series": ["520i", "530i", "520d", "530d"],
  "bmw|x1": ["sDrive18i", "xDrive20i", "xDrive18d", "xDrive20d"],
  "bmw|x3": ["xDrive20i", "xDrive30i", "xDrive20d", "xDrive30d"],
  "bmw|x5": ["xDrive40i", "xDrive30d", "xDrive40d"],
  "citroën|c3": ["1.2 PureTech", "1.5 BlueHDi"],
  "citroën|c4": ["1.2 PureTech", "1.5 BlueHDi"],
  "citroën|c5 aircross": ["1.2 PureTech", "1.5 BlueHDi", "1.6 PureTech"],
  "citroën|berlingo": ["1.2 PureTech", "1.5 BlueHDi"],
  "dacia|sandero": ["1.0 SCe", "1.0 TCe", "1.0 ECO-G"],
  "dacia|logan": ["1.0 SCe", "1.0 TCe", "1.5 dCi"],
  "dacia|duster": ["1.0 TCe", "1.3 TCe", "1.5 Blue dCi", "1.6 SCe"],
  "dacia|jogger": ["1.0 TCe", "1.0 ECO-G", "Hybrid 140"],
  "dacia|spring": ["Electric 45", "Electric 65"],
  "fiat|500": ["1.0 FireFly", "1.2", "Electric"],
  "fiat|panda": ["1.0 FireFly", "1.2", "0.9 TwinAir"],
  "fiat|tipo": ["1.0 FireFly", "1.4", "1.6 MultiJet"],
  "fiat|500x": ["1.0 FireFly", "1.3 FireFly", "1.6 MultiJet"],
  "ford|fiesta": ["1.0 EcoBoost", "1.1", "1.5 TDCi"],
  "ford|focus": ["1.0 EcoBoost", "1.5 EcoBoost", "1.5 EcoBlue", "2.0 EcoBlue"],
  "ford|puma": ["1.0 EcoBoost", "1.0 EcoBoost Hybrid"],
  "ford|kuga": ["1.5 EcoBoost", "2.0 EcoBlue", "2.5 PHEV"],
  "ford|transit custom": ["2.0 EcoBlue"],
  "honda|civic": ["1.0 VTEC Turbo", "1.5 VTEC Turbo", "2.0 Hybrid"],
  "honda|cr-v": ["1.5 VTEC Turbo", "2.0 Hybrid", "2.0 i-MMD"],
  "honda|hr-v": ["1.5 i-VTEC", "1.5 e:HEV"],
  "honda|jazz": ["1.3 i-VTEC", "1.5 e:HEV"],
  "hyundai|i20": ["1.0 T-GDi", "1.2", "1.0 T-GDi 48V"],
  "hyundai|i30": ["1.0 T-GDi", "1.5 T-GDi", "1.6 CRDi"],
  "hyundai|tucson": ["1.6 T-GDi", "1.6 CRDi", "1.6 T-GDi Hybrid", "1.6 T-GDi PHEV"],
  "hyundai|kona": ["1.0 T-GDi", "1.6 T-GDi", "Electric", "Hybrid"],
  "hyundai|santa fe": ["1.6 T-GDi Hybrid", "2.2 CRDi", "1.6 T-GDi PHEV"],
  "kia|rio": ["1.0 T-GDi", "1.2"],
  "kia|ceed": ["1.0 T-GDi", "1.5 T-GDi", "1.6 CRDi"],
  "kia|sportage": ["1.6 T-GDi", "1.6 CRDi", "1.6 T-GDi Hybrid", "1.6 T-GDi PHEV"],
  "kia|niro": ["Hybrid 1.6", "PHEV 1.6", "Electric"],
  "kia|stonic": ["1.0 T-GDi", "1.2"],
  "kia|ev6": ["RWD 58 kWh", "RWD 77 kWh", "AWD 77 kWh"],
  "mazda|2": ["1.5 Skyactiv-G"],
  "mazda|3": ["2.0 Skyactiv-G", "2.0 Skyactiv-X", "1.8 Skyactiv-D"],
  "mazda|cx-30": ["2.0 Skyactiv-G", "2.0 Skyactiv-X"],
  "mazda|cx-5": ["2.0 Skyactiv-G", "2.5 Skyactiv-G", "2.2 Skyactiv-D"],
  "mazda|cx-60": ["2.5 PHEV", "3.3 e-Skyactiv D"],
  "mercedes-benz|a-class": ["A180", "A200", "A180d", "A200d"],
  "mercedes-benz|c-class": ["C180", "C200", "C220d", "C300"],
  "mercedes-benz|e-class": ["E200", "E220d", "E300", "E300de"],
  "mercedes-benz|gla": ["GLA 200", "GLA 200d", "GLA 250"],
  "mercedes-benz|glc": ["GLC 200", "GLC 220d", "GLC 300"],
  "mercedes-benz|gle": ["GLE 300d", "GLE 350de", "GLE 450"],
  "nissan|micra": ["1.0", "0.9 IG-T"],
  "nissan|qashqai": ["1.3 DIG-T", "1.5 e-POWER", "1.5 dCi"],
  "nissan|juke": ["1.0 DIG-T", "1.6 Hybrid"],
  "nissan|x-trail": ["1.5 e-POWER", "1.3 DIG-T"],
  "nissan|leaf": ["40 kWh", "62 kWh"],
  "opel|corsa": ["1.2", "1.2 Turbo", "Electric"],
  "opel|astra": ["1.2 Turbo", "1.5 Diesel", "PHEV"],
  "opel|mokka": ["1.2 Turbo", "Electric"],
  "opel|crossland": ["1.2 Turbo", "1.5 Diesel"],
  "opel|grandland": ["1.2 Turbo", "1.5 Diesel", "Hybrid"],
  "peugeot|208": ["1.2 PureTech", "1.5 BlueHDi", "Electric"],
  "peugeot|308": ["1.2 PureTech", "1.5 BlueHDi", "PHEV"],
  "peugeot|2008": ["1.2 PureTech", "1.5 BlueHDi", "Electric"],
  "peugeot|3008": ["1.2 PureTech", "1.5 BlueHDi", "1.6 PureTech", "PHEV"],
  "peugeot|5008": ["1.2 PureTech", "1.5 BlueHDi", "1.6 PureTech"],
  "renault|clio": ["1.0 SCe", "1.0 TCe", "1.5 Blue dCi", "E-Tech Hybrid"],
  "renault|megane": ["1.3 TCe", "1.5 Blue dCi", "E-Tech PHEV", "Electric"],
  "renault|captur": ["1.0 TCe", "1.3 TCe", "1.5 Blue dCi", "E-Tech PHEV"],
  "renault|austral": ["1.3 TCe", "E-Tech Hybrid"],
  "renault|kadjar": ["1.3 TCe", "1.5 Blue dCi", "1.7 Blue dCi"],
  "renault|scenic": ["Electric"],
  "skoda|fabia": ["1.0 MPI", "1.0 TSI", "1.5 TSI"],
  "skoda|octavia": ["1.0 TSI", "1.5 TSI", "2.0 TSI", "2.0 TDI"],
  "skoda|superb": ["1.5 TSI", "2.0 TSI", "2.0 TDI"],
  "skoda|kamiq": ["1.0 TSI", "1.5 TSI"],
  "skoda|karoq": ["1.0 TSI", "1.5 TSI", "2.0 TDI"],
  "skoda|kodiaq": ["1.5 TSI", "2.0 TSI", "2.0 TDI"],
  "skoda|enyaq": ["50", "60", "80", "80x", "RS"],
  "toyota|yaris": ["1.0 VVT-i", "1.5 Hybrid"],
  "toyota|corolla": ["1.8 Hybrid", "2.0 Hybrid"],
  "toyota|c-hr": ["1.8 Hybrid", "2.0 Hybrid", "PHEV"],
  "toyota|rav4": ["2.0 Hybrid", "2.5 Hybrid", "2.5 PHEV"],
  "toyota|yaris cross": ["1.5 Hybrid"],
  "toyota|land cruiser": ["2.8 D-4D", "3.3 D-4D"],
  "volkswagen|polo": ["1.0 MPI", "1.0 TSI", "1.6 TDI"],
  "volkswagen|golf": ["1.0 TSI", "1.5 TSI", "2.0 TSI", "2.0 TDI", "eHybrid", "GTI"],
  "volkswagen|passat": ["1.5 TSI", "2.0 TSI", "2.0 TDI"],
  "volkswagen|t-roc": ["1.0 TSI", "1.5 TSI", "2.0 TSI", "2.0 TDI"],
  "volkswagen|tiguan": ["1.5 TSI", "2.0 TSI", "2.0 TDI"],
  "volkswagen|touran": ["1.5 TSI", "2.0 TDI"],
  "volkswagen|id.3": ["Pro", "Pro S", "GTX"],
  "volkswagen|id.4": ["Pure", "Pro", "GTX"],
  "volkswagen|caddy": ["1.5 TSI", "2.0 TDI"],
  "volvo|xc40": ["B3", "B4", "Recharge Twin", "Electric"],
  "volvo|xc60": ["B4", "B5", "B6", "T6 Recharge", "T8 Recharge"],
  "volvo|xc90": ["B5", "B6", "T8 Recharge"],
  "volvo|v60": ["B3", "B4", "T6 Recharge"],
  "volvo|s60": ["B4", "B5", "T8 Recharge"],
  "alfa romeo|giulia": ["2.0 Turbo", "2.2 Diesel", "Quadrifoglio"],
  "alfa romeo|stelvio": ["2.0 Turbo", "2.2 Diesel", "Quadrifoglio"],
  "alfa romeo|tonale": ["1.5 Hybrid", "1.6 Diesel", "PHEV"],
  "seat|ibiza": ["1.0 MPI", "1.0 TSI", "1.5 TSI"],
  "seat|leon": ["1.0 TSI", "1.5 TSI", "2.0 TSI", "2.0 TDI"],
  "seat|arona": ["1.0 TSI", "1.5 TSI"],
  "seat|ateca": ["1.0 TSI", "1.5 TSI", "2.0 TDI"],
  "cupra|formentor": ["1.5 TSI", "2.0 TSI", "2.0 TDI", "e-Hybrid", "VZ"],
  "cupra|leon": ["1.5 eTSI", "2.0 TSI", "e-Hybrid"],
  "cupra|born": ["58 kWh", "77 kWh"],
  "suzuki|swift": ["1.2 Dualjet", "1.2 Hybrid"],
  "suzuki|vitara": ["1.4 Boosterjet", "1.4 Hybrid"],
  "suzuki|s-cross": ["1.4 Boosterjet Hybrid"],
  "suzuki|jimny": ["1.5 VVT"],
  "tesla|model 3": ["RWD", "Long Range", "Performance"],
  "tesla|model y": ["RWD", "Long Range", "Performance"],
  "tesla|model s": ["Long Range", "Plaid"],
  "tesla|model x": ["Long Range", "Plaid"],
};

const data = JSON.parse(readFileSync(jsonPath, "utf8"));
const legacy = loadLegacyFromGit();
let hit = 0;

for (const make of data.makes) {
  for (const model of make.models) {
    const key = `${make.name.toLowerCase()}|${model.name.toLowerCase()}`;
    const engines = CURATED[key] || legacy.get(key);
    if (engines?.length) {
      model.engines = engines;
      hit += 1;
    }
  }
}

writeFileSync(jsonPath, JSON.stringify(data));
console.log(`Merged engines onto ${hit} models`);
