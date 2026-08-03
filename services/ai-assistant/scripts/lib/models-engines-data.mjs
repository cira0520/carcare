/** Vehicle models, engines, maintenance — illustrative dataset */

export const MODELS_ENGINES = [
  {
    manufacturerName: "Ford",
    modelName: "Focus",
    generations: [
      {
        name: "Mk3 (2011-2018)",
        yearsFrom: 2011,
        yearsTo: 2018,
        engines: [
          { code: "Sigma 1.6 Ti-VCT", displacement: "1.6L", fuel: "petrol", powerKw: 92, knownFailures: ["Clutch judder on Powershift", "EPAS column knock"] },
          { code: "EcoBoost 1.0", displacement: "1.0L", fuel: "petrol", powerKw: 92, knownFailures: ["Coolant loss from degas bottle", "Timing belt wet belt wear"] },
          { code: "TDCi 1.6", displacement: "1.6L", fuel: "diesel", powerKw: 85, knownFailures: ["DPF clogging on short trips", "EGR cooler leak"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil and filter", intervalKm: 15000, intervalMonths: 12, description: "Use Ford WSS-M2C913-D or equivalent 5W-20/5W-30" },
          { title: "Air filter", intervalKm: 30000, intervalMonths: 24, description: "Replace engine air filter element" },
          { title: "Spark plugs (petrol)", intervalKm: 60000, intervalMonths: 48, description: "Iridium plugs on EcoBoost" },
          { title: "Timing belt (1.6 TDCi)", intervalKm: 160000, intervalMonths: 120, description: "Replace belt, tensioner, water pump" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "5W-20 or 5W-30 ACEA A5/B5", capacityLiters: 4.1 },
          { name: "Coolant", spec: "Ford orange OAT", capacityLiters: 6.5 },
          { name: "Brake fluid", spec: "DOT 4 LV", capacityLiters: 0.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Ford",
    modelName: "F-150",
    generations: [
      {
        name: "13th Gen (2015-2020)",
        yearsFrom: 2015,
        yearsTo: 2020,
        engines: [
          { code: "3.5L EcoBoost V6", displacement: "3.5L", fuel: "petrol", powerKw: 272, knownFailures: ["Cam phaser rattle", "Intercooler condensation"] },
          { code: "5.0L Coyote V8", displacement: "5.0L", fuel: "petrol", powerKw: 294, knownFailures: ["Oil consumption on early builds", "ISC gasket leak"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 13000, intervalMonths: 12, description: "SAE 5W-20 for 5.0L; 5W-30 for 3.5 EB" },
          { title: "Spark plugs 3.5 EB", intervalKm: 97000, intervalMonths: 96, description: "Replace all six plugs" },
          { title: "Transmission fluid", intervalKm: 240000, intervalMonths: 120, description: "Inspect; change if towing heavily" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "SAE 5W-20 / 5W-30", capacityLiters: 6.6 },
          { name: "Coolant", spec: "Motorcraft Orange", capacityLiters: 13.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Volkswagen",
    modelName: "Golf",
    generations: [
      {
        name: "Mk7 (2013-2020)",
        yearsFrom: 2013,
        yearsTo: 2020,
        engines: [
          { code: "1.4 TSI ACT", displacement: "1.4L", fuel: "petrol", powerKw: 110, knownFailures: ["Timing chain tensioner", "Water pump leak"] },
          { code: "2.0 TDI", displacement: "2.0L", fuel: "diesel", powerKw: 110, knownFailures: ["EGR cooler crack", "DPF regeneration issues"] },
          { code: "1.6 TDI", displacement: "1.6L", fuel: "diesel", powerKw: 81, knownFailures: ["DPF pressure sensor", "Dual-mass flywheel"] },
        ],
        maintenanceIntervals: [
          { title: "LongLife service", intervalKm: 30000, intervalMonths: 24, description: "VW 504.00/507.00 oil when using LongLife" },
          { title: "Fixed interval service", intervalKm: 15000, intervalMonths: 12, description: "For severe duty / city driving" },
          { title: "Spark plugs 1.4 TSI", intervalKm: 60000, intervalMonths: 48, description: null },
          { title: "Timing belt 1.6 TDI", intervalKm: 210000, intervalMonths: 180, description: "Check belt condition" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "VW 504.00 5W-30", capacityLiters: 4.3 },
          { name: "Coolant", spec: "G13 purple", capacityLiters: 7.0 },
          { name: "DSG fluid (if equipped)", spec: "VW G 052 182", capacityLiters: 1.7 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Toyota",
    modelName: "Corolla",
    generations: [
      {
        name: "E210 (2019-present)",
        yearsFrom: 2019,
        yearsTo: 2026,
        engines: [
          { code: "2.0 Dynamic Force", displacement: "2.0L", fuel: "petrol", powerKw: 126, knownFailures: ["Rare oil dilution on short trips", "Direct injection carbon"] },
          { code: "1.8 Hybrid", displacement: "1.8L", fuel: "hybrid", powerKw: 90, knownFailures: ["EGR cooler clog (earlier gen carryover)", "12V battery failure"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 15000, intervalMonths: 12, description: "Toyota Genuine 0W-16 or 0W-20" },
          { title: "Hybrid inverter coolant", intervalKm: 160000, intervalMonths: 192, description: "Inspect at 80k km" },
          { title: "Spark plugs 2.0", intervalKm: 160000, intervalMonths: 192, description: "Iridium long-life" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-16 / 0W-20", capacityLiters: 4.2 },
          { name: "Coolant", spec: "Toyota SLLC", capacityLiters: 6.8 },
        ],
      },
      {
        name: "E170 (2014-2018)",
        yearsFrom: 2014,
        yearsTo: 2018,
        engines: [
          { code: "1.6 Valvematic", displacement: "1.6L", fuel: "petrol", powerKw: 97, knownFailures: ["CVT shudder on some markets", "Water pump seep"] },
          { code: "1.4 D-4D", displacement: "1.4L", fuel: "diesel", powerKw: 66, knownFailures: ["EGR valve carbon", "Turbo actuator"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 15000, intervalMonths: 12, description: "5W-30 ACEA A1/B1" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "5W-30", capacityLiters: 3.9 },
        ],
      },
    ],
  },
  {
    manufacturerName: "BMW",
    modelName: "3 Series",
    generations: [
      {
        name: "G20 (2019-present)",
        yearsFrom: 2019,
        yearsTo: 2026,
        engines: [
          { code: "B48 2.0T", displacement: "2.0L", fuel: "petrol", powerKw: 135, knownFailures: ["Coolant weep from expansion tank", "Timing chain guide (high mileage)"] },
          { code: "B47 2.0D", displacement: "2.0L", fuel: "diesel", powerKw: 140, knownFailures: ["EGR cooler leak", "Swirl flap delete history"] },
        ],
        maintenanceIntervals: [
          { title: "Condition Based Service", intervalKm: null, intervalMonths: 12, description: "CBS indicator — typically 15-20k km oil" },
          { title: "Brake fluid", intervalKm: null, intervalMonths: 24, description: "DOT 4 flush" },
          { title: "Spark plugs B48", intervalKm: 60000, intervalMonths: 48, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "LL-17FE+ 0W-30", capacityLiters: 5.5 },
          { name: "Coolant", spec: "BMW HT-12 blue", capacityLiters: 8.0 },
        ],
      },
      {
        name: "F30 (2012-2019)",
        yearsFrom: 2012,
        yearsTo: 2019,
        engines: [
          { code: "N47 2.0D", displacement: "2.0L", fuel: "diesel", powerKw: 135, knownFailures: ["Timing chain at rear of engine", "Swirl flaps"] },
          { code: "N20 2.0T", displacement: "2.0L", fuel: "petrol", powerKw: 180, knownFailures: ["Timing chain guides", "Oil filter housing gasket"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil CBS", intervalKm: 15000, intervalMonths: 12, description: "LL-01 5W-30" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "BMW LL-01 5W-30", capacityLiters: 5.0 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Honda",
    modelName: "Civic",
    generations: [
      {
        name: "10th Gen (2016-2021)",
        yearsFrom: 2016,
        yearsTo: 2021,
        engines: [
          { code: "1.5 VTEC Turbo", displacement: "1.5L", fuel: "petrol", powerKw: 134, knownFailures: ["Diluted oil in cold climates", "AC condenser fan"] },
          { code: "2.0 i-VTEC", displacement: "2.0L", fuel: "petrol", powerKw: 118, knownFailures: ["A/C compressor clutch", "Clear coat peel (cosmetic)"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil MM", intervalKm: 12000, intervalMonths: 12, description: "0W-20 Honda HTO-06" },
          { title: "Transmission fluid CVT", intervalKm: 60000, intervalMonths: 48, description: "Honda HCF-2" },
          { title: "Spark plugs 1.5T", intervalKm: 100000, intervalMonths: 84, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-20", capacityLiters: 3.7 },
          { name: "CVT fluid", spec: "Honda HCF-2", capacityLiters: 3.9 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Mercedes-Benz",
    modelName: "C-Class",
    generations: [
      {
        name: "W205 (2014-2021)",
        yearsFrom: 2014,
        yearsTo: 2021,
        engines: [
          { code: "M274 2.0T", displacement: "2.0L", fuel: "petrol", powerKw: 135, knownFailures: ["Timing chain stretch", "Cam adjuster magnet leak"] },
          { code: "OM651 2.1 CDI", displacement: "2.1L", fuel: "diesel", powerKw: 125, knownFailures: ["Oil cooler seal", "AdBlue heater"] },
        ],
        maintenanceIntervals: [
          { title: "Service A", intervalKm: 20000, intervalMonths: 12, description: "ASSYST — oil and filter" },
          { title: "Service B", intervalKm: 40000, intervalMonths: 24, description: "Includes A items plus filters, brake fluid check" },
          { title: "Spark plugs M274", intervalKm: 80000, intervalMonths: 72, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "MB 229.5 5W-30", capacityLiters: 5.5 },
          { name: "Coolant", spec: "MB 325.5 blue", capacityLiters: 8.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Chevrolet",
    modelName: "Cruze",
    generations: [
      {
        name: "J400 (2016-2019)",
        yearsFrom: 2016,
        yearsTo: 2019,
        engines: [
          { code: "1.4 Turbo", displacement: "1.4L", fuel: "petrol", powerKw: 110, knownFailures: ["PCV diaphragm tear", "Coolant loss"] },
          { code: "1.6 CDTi", displacement: "1.6L", fuel: "diesel", powerKw: 100, knownFailures: ["EGR valve", "DPF"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 12000, intervalMonths: 12, description: "dexos1 Gen 2 5W-30" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "dexos1 5W-30", capacityLiters: 4.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Hyundai",
    modelName: "i30",
    generations: [
      {
        name: "PD (2017-present)",
        yearsFrom: 2017,
        yearsTo: 2026,
        engines: [
          { code: "1.4 T-GDI", displacement: "1.4L", fuel: "petrol", powerKw: 103, knownFailures: ["Dual-clutch DCT shudder", "Turbo wastegate rattle"] },
          { code: "1.6 CRDi", displacement: "1.6L", fuel: "diesel", powerKw: 100, knownFailures: ["DPF regen on city use", "EGR cooler"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 15000, intervalMonths: 12, description: "ACEA A5/B5 5W-30" },
          { title: "DCT fluid", intervalKm: 60000, intervalMonths: 48, description: "Inspect first at 40k" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "5W-30", capacityLiters: 4.0 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Kia",
    modelName: "Ceed",
    generations: [
      {
        name: "CD (2018-present)",
        yearsFrom: 2018,
        yearsTo: 2026,
        engines: [
          { code: "1.0 T-GDI", displacement: "1.0L", fuel: "petrol", powerKw: 88, knownFailures: ["Timing chain tension (early 1.0T)", "Clutch DCT"] },
          { code: "1.6 CRDi", displacement: "1.6L", fuel: "diesel", powerKw: 100, knownFailures: ["DPF", "Dual-mass flywheel"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 15000, intervalMonths: 12, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "5W-30 ACEA A5", capacityLiters: 4.2 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Renault",
    modelName: "Clio",
    generations: [
      {
        name: "V (2019-present)",
        yearsFrom: 2019,
        yearsTo: 2026,
        engines: [
          { code: "1.0 TCe 100", displacement: "1.0L", fuel: "petrol", powerKw: 74, knownFailures: ["EGR on earlier engines", "Turbo oil feed"] },
          { code: "1.5 dCi", displacement: "1.5L", fuel: "diesel", powerKw: 85, knownFailures: ["EGR valve", "Injector seal leak"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 20000, intervalMonths: 12, description: "5W-30 RN17" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "RN17 5W-30", capacityLiters: 4.1 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Peugeot",
    modelName: "308",
    generations: [
      {
        name: "T9 (2014-2021)",
        yearsFrom: 2014,
        yearsTo: 2021,
        engines: [
          { code: "1.2 PureTech", displacement: "1.2L", fuel: "petrol", powerKw: 96, knownFailures: ["Wet timing belt degradation", "Oil consumption"] },
          { code: "1.5 BlueHDi", displacement: "1.5L", fuel: "diesel", powerKw: 96, knownFailures: ["AdBlue crystallization", "EGR"] },
        ],
        maintenanceIntervals: [
          { title: "Oil service", intervalKm: 20000, intervalMonths: 12, description: "Peugeot B71 2290" },
          { title: "PureTech timing belt", intervalKm: 180000, intervalMonths: 72, description: "Wet belt — critical interval" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-30 PSA B71 2290", capacityLiters: 3.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Škoda",
    modelName: "Octavia",
    generations: [
      {
        name: "Mk3 (2013-2020)",
        yearsFrom: 2013,
        yearsTo: 2020,
        engines: [
          { code: "1.4 TSI", displacement: "1.4L", fuel: "petrol", powerKw: 110, knownFailures: ["Timing chain", "Water pump"] },
          { code: "2.0 TDI", displacement: "2.0L", fuel: "diesel", powerKw: 110, knownFailures: ["EGR cooler", "DSG mechatronic (DQ200)"] },
        ],
        maintenanceIntervals: [
          { title: "LongLife", intervalKm: 30000, intervalMonths: 24, description: "VW Group 504.00 oil" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "VW 504.00 5W-30", capacityLiters: 4.6 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Audi",
    modelName: "A4",
    generations: [
      {
        name: "B9 (2016-2023)",
        yearsFrom: 2016,
        yearsTo: 2023,
        engines: [
          { code: "2.0 TFSI", displacement: "2.0L", fuel: "petrol", powerKw: 140, knownFailures: ["Timing chain tensioner", "PCV diaphragm"] },
          { code: "2.0 TDI", displacement: "2.0L", fuel: "diesel", powerKw: 140, knownFailures: ["EGR cooler crack", "Oil pump balance shaft"] },
        ],
        maintenanceIntervals: [
          { title: "Fixed service", intervalKm: 15000, intervalMonths: 12, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "VW 504.00", capacityLiters: 5.2 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Nissan",
    modelName: "Qashqai",
    generations: [
      {
        name: "J11 (2014-2021)",
        yearsFrom: 2014,
        yearsTo: 2021,
        engines: [
          { code: "1.2 DIG-T", displacement: "1.2L", fuel: "petrol", powerKw: 85, knownFailures: ["Timing chain rattle", "Clutch DCT"] },
          { code: "1.5 dCi", displacement: "1.5L", fuel: "diesel", powerKw: 81, knownFailures: ["EGR", "Turbo actuator"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 20000, intervalMonths: 12, description: "5W-30" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "5W-30", capacityLiters: 4.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Mazda",
    modelName: "3",
    generations: [
      {
        name: "BP (2019-present)",
        yearsFrom: 2019,
        yearsTo: 2026,
        engines: [
          { code: "2.0 Skyactiv-G", displacement: "2.0L", fuel: "petrol", powerKw: 90, knownFailures: ["Rare carbon on direct injection", "i-Stop battery wear"] },
          { code: "1.8 Skyactiv-D", displacement: "1.8L", fuel: "diesel", powerKw: 85, knownFailures: ["DPF", "EGR valve"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 15000, intervalMonths: 12, description: "0W-20 Mazda Genuine" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-20", capacityLiters: 4.3 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Subaru",
    modelName: "Forester",
    generations: [
      {
        name: "SK (2019-present)",
        yearsFrom: 2019,
        yearsTo: 2026,
        engines: [
          { code: "2.0 FB20", displacement: "2.0L", fuel: "petrol", powerKw: 110, knownFailures: ["CVT fluid degradation", "Rear wheel bearing hum"] },
          { code: "2.5 FB25", displacement: "2.5L", fuel: "petrol", powerKw: 136, knownFailures: ["Oil consumption (older FB)", "Head gasket (legacy concern)"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 12000, intervalMonths: 12, description: "0W-20 synthetic" },
          { title: "CVT fluid", intervalKm: 40000, intervalMonths: 48, description: "Subaru High Torque CVT fluid" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-20", capacityLiters: 5.1 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Volvo",
    modelName: "XC60",
    generations: [
      {
        name: "SPA (2018-present)",
        yearsFrom: 2018,
        yearsTo: 2026,
        engines: [
          { code: "B5 Mild Hybrid", displacement: "2.0L", fuel: "petrol", powerKw: 184, knownFailures: ["TCM software updates", "ERAD coolant pump"] },
          { code: "D4", displacement: "2.0L", fuel: "diesel", powerKw: 140, knownFailures: ["EGR", "AdBlue injector"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 15000, intervalMonths: 12, description: "VCC RBS0-2AE 0W-20" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-20 VCC", capacityLiters: 5.6 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Tesla",
    modelName: "Model 3",
    generations: [
      {
        name: "1st Gen (2017-present)",
        yearsFrom: 2017,
        yearsTo: 2026,
        engines: [
          { code: "RWD Standard Range", displacement: "N/A", fuel: "electric", powerKw: 208, knownFailures: ["12V battery failure", "MCU eMMC (early)", "Rear cam harness"] },
          { code: "Long Range Dual Motor", displacement: "N/A", fuel: "electric", powerKw: 258, knownFailures: ["Heat pump valve (cold climate)", "Charge port latch"] },
        ],
        maintenanceIntervals: [
          { title: "Cabin air filter", intervalKm: 32000, intervalMonths: 24, description: "Replace HEPA/cabin filter" },
          { title: "Brake fluid check", intervalKm: 32000, intervalMonths: 24, description: "Test contamination" },
          { title: "Tire rotation", intervalKm: 10000, intervalMonths: 6, description: null },
        ],
        fluidSpecifications: [
          { name: "Brake fluid", spec: "DOT 3", capacityLiters: 1.0 },
          { name: "Battery coolant", spec: "Tesla specific", capacityLiters: null },
        ],
      },
    ],
  },
  {
    manufacturerName: "Fiat",
    modelName: "500",
    generations: [
      {
        name: "312 (2007-2020)",
        yearsFrom: 2007,
        yearsTo: 2020,
        engines: [
          { code: "1.2 Fire", displacement: "1.2L", fuel: "petrol", powerKw: 51, knownFailures: ["Dual-mass flywheel (1.3 MultiJet pairing)", "Clutch cable"] },
          { code: "1.3 MultiJet", displacement: "1.3L", fuel: "diesel", powerKw: 70, knownFailures: ["EGR", "Timing belt interval critical"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 15000, intervalMonths: 12, description: "5W-40" },
          { title: "Timing belt 1.3 MJ", intervalKm: 120000, intervalMonths: 48, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "5W-40 ACEA C3", capacityLiters: 3.1 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Jeep",
    modelName: "Wrangler",
    generations: [
      {
        name: "JL (2018-present)",
        yearsFrom: 2018,
        yearsTo: 2026,
        engines: [
          { code: "2.0 Turbo", displacement: "2.0L", fuel: "petrol", powerKw: 199, knownFailures: ["ESS module", "Coolant pump recall era"] },
          { code: "3.6 Pentastar", displacement: "3.6L", fuel: "petrol", powerKw: 209, knownFailures: ["Pentastar tick", "Clutch fan bearing"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 12000, intervalMonths: 12, description: "FCA MS-6395 0W-20" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-20", capacityLiters: 5.7 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Dacia",
    modelName: "Duster",
    generations: [
      {
        name: "II (2018-present)",
        yearsFrom: 2018,
        yearsTo: 2026,
        engines: [
          { code: "1.3 TCe", displacement: "1.3L", fuel: "petrol", powerKw: 96, knownFailures: ["Turbo oil line", "Clutch judder"] },
          { code: "1.5 dCi", displacement: "1.5L", fuel: "diesel", powerKw: 85, knownFailures: ["EGR", "DPF on city use"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 20000, intervalMonths: 12, description: "Renault RN17" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "5W-30 RN17", capacityLiters: 4.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Opel",
    modelName: "Astra",
    generations: [
      {
        name: "K (2016-2021)",
        yearsFrom: 2016,
        yearsTo: 2021,
        engines: [
          { code: "1.4 Turbo", displacement: "1.4L", fuel: "petrol", powerKw: 110, knownFailures: ["Wet belt 1.0/1.2 cousins", "PCV"] },
          { code: "1.6 CDTi", displacement: "1.6L", fuel: "diesel", powerKw: 100, knownFailures: ["EGR cooler", "DPF"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 15000, intervalMonths: 12, description: "dexos2 5W-30" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "dexos2 5W-30", capacityLiters: 4.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Seat",
    modelName: "Leon",
    generations: [
      {
        name: "Mk3 (2013-2020)",
        yearsFrom: 2013,
        yearsTo: 2020,
        engines: [
          { code: "1.4 TSI", displacement: "1.4L", fuel: "petrol", powerKw: 110, knownFailures: ["Timing chain", "Water pump"] },
          { code: "2.0 TDI", displacement: "2.0L", fuel: "diesel", powerKw: 135, knownFailures: ["EGR", "DSG DQ200 dry clutch"] },
        ],
        maintenanceIntervals: [
          { title: "LongLife", intervalKm: 30000, intervalMonths: 24, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "VW 504.00", capacityLiters: 4.3 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Mitsubishi",
    modelName: "Outlander",
    generations: [
      {
        name: "GN (2018-present)",
        yearsFrom: 2018,
        yearsTo: 2026,
        engines: [
          { code: "2.4 MIVEC", displacement: "2.4L", fuel: "petrol", powerKw: 126, knownFailures: ["CVT judder TSB era", "Rear diff seal"] },
          { code: "PHEV 2.4", displacement: "2.4L", fuel: "hybrid", powerKw: 165, knownFailures: ["Charging cable overheating (recall era)", "12V aux battery"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 15000, intervalMonths: 12, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-20", capacityLiters: 4.9 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Suzuki",
    modelName: "Vitara",
    generations: [
      {
        name: "LY (2015-present)",
        yearsFrom: 2015,
        yearsTo: 2026,
        engines: [
          { code: "1.4 Boosterjet", displacement: "1.4L", fuel: "petrol", powerKw: 103, knownFailures: ["Turbo coolant line", "Clutch AWD coupling"] },
          { code: "1.6 DDiS", displacement: "1.6L", fuel: "diesel", powerKw: 88, knownFailures: ["DPF", "EGR"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 15000, intervalMonths: 12, description: "0W-20" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-20", capacityLiters: 3.6 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Porsche",
    modelName: "911",
    generations: [
      {
        name: "992 (2019-present)",
        yearsFrom: 2019,
        yearsTo: 2026,
        engines: [
          { code: "3.0 Twin-Turbo Flat-6", displacement: "3.0L", fuel: "petrol", powerKw: 283, knownFailures: ["Coolant pipe (rare)", "PDK mechatronic fluid age"] },
        ],
        maintenanceIntervals: [
          { title: "Annual inspection", intervalKm: 20000, intervalMonths: 12, description: "PDK and engine oil every 2 years typical" },
          { title: "Spark plugs", intervalKm: 60000, intervalMonths: 48, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "Porsche A40 0W-40", capacityLiters: 8.5 },
          { name: "PDK fluid", spec: "Porsche PDK fluid", capacityLiters: 8.0 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Land Rover",
    modelName: "Discovery Sport",
    generations: [
      {
        name: "L550 facelift (2019-present)",
        yearsFrom: 2019,
        yearsTo: 2026,
        engines: [
          { code: "2.0 Ingenium", displacement: "2.0L", fuel: "petrol", powerKw: 183, knownFailures: ["Timing chain guides", "Coolant level sensor"] },
          { code: "2.0 Ingenium Diesel", displacement: "2.0L", fuel: "diesel", powerKw: 132, knownFailures: ["EGR cooler leak", "AdBlue pump"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 21000, intervalMonths: 12, description: "JLR STJLR.03.5003" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-30 JLR", capacityLiters: 5.7 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Jaguar",
    modelName: "XE",
    generations: [
      {
        name: "X760 (2015-2023)",
        yearsFrom: 2015,
        yearsTo: 2023,
        engines: [
          { code: "2.0 Ingenium Petrol", displacement: "2.0L", fuel: "petrol", powerKw: 184, knownFailures: ["Timing chain", "Coolant weep"] },
          { code: "2.0 Ingenium Diesel", displacement: "2.0L", fuel: "diesel", powerKw: 132, knownFailures: ["Oil dilution on short trips", "EGR"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 21000, intervalMonths: 12, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-30 JLR", capacityLiters: 5.6 },
        ],
      },
    ],
  },
  {
    manufacturerName: "BYD",
    modelName: "Atto 3",
    generations: [
      {
        name: "1st Gen (2022-present)",
        yearsFrom: 2022,
        yearsTo: 2026,
        engines: [
          { code: "FWD Blade Battery", displacement: "N/A", fuel: "electric", powerKw: 150, knownFailures: ["12V aux battery", "Infotainment OTA glitches (software)"] },
        ],
        maintenanceIntervals: [
          { title: "Cabin filter", intervalKm: 20000, intervalMonths: 12, description: null },
          { title: "Brake fluid", intervalKm: 40000, intervalMonths: 24, description: null },
        ],
        fluidSpecifications: [
          { name: "Brake fluid", spec: "DOT 4", capacityLiters: 0.8 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Alfa Romeo",
    modelName: "Giulia",
    generations: [
      {
        name: "952 (2016-present)",
        yearsFrom: 2016,
        yearsTo: 2026,
        engines: [
          { code: "2.0 Turbo", displacement: "2.0L", fuel: "petrol", powerKw: 206, knownFailures: ["Timing chain tensioner TSB", "Rear cam variator"] },
          { code: "2.2 JTD", displacement: "2.2L", fuel: "diesel", powerKw: 132, knownFailures: ["EGR", "DPF"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 18000, intervalMonths: 12, description: "9.55535-CR1 5W-40" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "5W-40 ACEA C2", capacityLiters: 5.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Citroën",
    modelName: "C3",
    generations: [
      {
        name: "III (2017-present)",
        yearsFrom: 2017,
        yearsTo: 2026,
        engines: [
          { code: "1.2 PureTech", displacement: "1.2L", fuel: "petrol", powerKw: 81, knownFailures: ["Wet timing belt", "Oil consumption"] },
          { code: "1.5 BlueHDi", displacement: "1.5L", fuel: "diesel", powerKw: 75, knownFailures: ["AdBlue", "EGR"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 20000, intervalMonths: 12, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-30 PSA", capacityLiters: 3.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Ram",
    modelName: "1500",
    generations: [
      {
        name: "DT (2019-present)",
        yearsFrom: 2019,
        yearsTo: 2026,
        engines: [
          { code: "5.7 HEMI eTorque", displacement: "5.7L", fuel: "petrol", powerKw: 295, knownFailures: ["MDS lifter tick", "Exhaust manifold bolts"] },
          { code: "3.0 EcoDiesel", displacement: "3.0L", fuel: "diesel", powerKw: 194, knownFailures: ["EGR cooler", "Oil cooler seal"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 13000, intervalMonths: 12, description: "FCA MS-6395" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-20 / 5W-40 diesel", capacityLiters: 6.6 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Genesis",
    modelName: "G70",
    generations: [
      {
        name: "IK (2018-present)",
        yearsFrom: 2018,
        yearsTo: 2026,
        engines: [
          { code: "2.0 Turbo Theta III", displacement: "2.0L", fuel: "petrol", powerKw: 185, knownFailures: ["Idle vibration TSB", "LPFP"] },
          { code: "3.3 Twin-Turbo", displacement: "3.3L", fuel: "petrol", powerKw: 272, knownFailures: ["Coolant bypass valve", "Turbo wastegate rattle"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 12000, intervalMonths: 12, description: "Full synthetic 5W-30" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "5W-30", capacityLiters: 5.7 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Lexus",
    modelName: "IS",
    generations: [
      {
        name: "XE30 (2014-2020)",
        yearsFrom: 2014,
        yearsTo: 2020,
        engines: [
          { code: "2.5 4GR-FSE", displacement: "2.5L", fuel: "petrol", powerKw: 153, knownFailures: ["Carbon on direct injection", "Water pump weep"] },
          { code: "2.5 Hybrid", displacement: "2.5L", fuel: "hybrid", powerKw: 164, knownFailures: ["Hybrid battery fan dust", "12V battery"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 15000, intervalMonths: 12, description: "0W-20" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-20", capacityLiters: 4.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Mini",
    modelName: "Cooper",
    generations: [
      {
        name: "F56 (2014-present)",
        yearsFrom: 2014,
        yearsTo: 2026,
        engines: [
          { code: "B38 1.5 Turbo", displacement: "1.5L", fuel: "petrol", powerKw: 100, knownFailures: ["Timing chain tension", "Water pump leak"] },
          { code: "B48 2.0 Turbo", displacement: "2.0L", fuel: "petrol", powerKw: 141, knownFailures: ["Oil filter housing gasket", "Clutch judder auto"] },
        ],
        maintenanceIntervals: [
          { title: "CBS service", intervalKm: 15000, intervalMonths: 12, description: "LL-17FE+ 0W-30" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-30 BMW LL", capacityLiters: 4.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Volkswagen",
    modelName: "Passat",
    generations: [
      {
        name: "B8 (2015-2022)",
        yearsFrom: 2015,
        yearsTo: 2022,
        engines: [
          { code: "2.0 TDI", displacement: "2.0L", fuel: "diesel", powerKw: 140, knownFailures: ["AdBlue heater", "EGR cooler"] },
          { code: "1.8 TSI", displacement: "1.8L", fuel: "petrol", powerKw: 132, knownFailures: ["Timing chain", "Water pump"] },
        ],
        maintenanceIntervals: [
          { title: "LongLife", intervalKm: 30000, intervalMonths: 24, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "VW 504.00", capacityLiters: 4.6 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Toyota",
    modelName: "RAV4",
    generations: [
      {
        name: "XA50 (2019-present)",
        yearsFrom: 2019,
        yearsTo: 2026,
        engines: [
          { code: "2.5 Dynamic Force", displacement: "2.5L", fuel: "petrol", powerKw: 152, knownFailures: ["Fuel pump recall era", "Transmission software updates"] },
          { code: "2.5 Hybrid", displacement: "2.5L", fuel: "hybrid", powerKw: 160, knownFailures: ["12V battery", "Hybrid coolant pump"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 15000, intervalMonths: 12, description: "0W-16" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-16", capacityLiters: 4.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Honda",
    modelName: "CR-V",
    generations: [
      {
        name: "5th Gen (2017-2022)",
        yearsFrom: 2017,
        yearsTo: 2022,
        engines: [
          { code: "1.5 VTEC Turbo", displacement: "1.5L", fuel: "petrol", powerKw: 142, knownFailures: ["Oil dilution cold climate", "AC issues"] },
          { code: "2.0 Hybrid", displacement: "2.0L", fuel: "hybrid", powerKw: 135, knownFailures: ["12V battery", "Fuel injector cleaning"] },
        ],
        maintenanceIntervals: [
          { title: "Engine oil", intervalKm: 12000, intervalMonths: 12, description: "0W-20" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "0W-20", capacityLiters: 3.8 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Ford",
    modelName: "Transit",
    generations: [
      {
        name: "Mk8 (2014-present)",
        yearsFrom: 2014,
        yearsTo: 2026,
        engines: [
          { code: "2.0 EcoBlue", displacement: "2.0L", fuel: "diesel", powerKw: 125, knownFailures: ["EGR cooler leak", "AdBlue pump", "Dual-mass flywheel"] },
          { code: "3.5 EcoBoost (USA)", displacement: "3.5L", fuel: "petrol", powerKw: 198, knownFailures: ["Cam phaser", "Alternator bracket"] },
        ],
        maintenanceIntervals: [
          { title: "Service", intervalKm: 30000, intervalMonths: 24, description: "Severe duty 15k km" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "5W-30 ACEA C2", capacityLiters: 6.8 },
        ],
      },
    ],
  },
  {
    manufacturerName: "BMW",
    modelName: "X5",
    generations: [
      {
        name: "G05 (2019-present)",
        yearsFrom: 2019,
        yearsTo: 2026,
        engines: [
          { code: "xDrive40i B58", displacement: "3.0L", fuel: "petrol", powerKw: 250, knownFailures: ["Coolant expansion tank", "Timing chain (high mileage)"] },
          { code: "xDrive30d B57", displacement: "3.0L", fuel: "diesel", powerKw: 195, knownFailures: ["EGR", "AdBlue injector"] },
        ],
        maintenanceIntervals: [
          { title: "CBS service", intervalKm: 15000, intervalMonths: 12, description: null },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "LL-17FE+ 0W-30", capacityLiters: 6.5 },
        ],
      },
    ],
  },
  {
    manufacturerName: "Mercedes-Benz",
    modelName: "E-Class",
    generations: [
      {
        name: "W213 (2016-2023)",
        yearsFrom: 2016,
        yearsTo: 2023,
        engines: [
          { code: "E300 M274", displacement: "2.0L", fuel: "petrol", powerKw: 180, knownFailures: ["Timing chain", "Cam magnet leak"] },
          { code: "E220d OM654", displacement: "2.0L", fuel: "diesel", powerKw: 143, knownFailures: ["Oil cooler seal", "AdBlue quality sensor"] },
        ],
        maintenanceIntervals: [
          { title: "Service A/B", intervalKm: 20000, intervalMonths: 12, description: "ASSYST Plus" },
        ],
        fluidSpecifications: [
          { name: "Engine oil", spec: "MB 229.5", capacityLiters: 5.5 },
        ],
      },
    ],
  },
];
