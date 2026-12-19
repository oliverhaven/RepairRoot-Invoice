// RepairRoot BD Catalog Data (Bangladeshi Market BDT ৳ Pricing)
window.REPAIRROOT_PRODUCTS = [
  // Laptop Batteries
  {
    id: 'bat-hp-ht03xl',
    sku: 'RR-BAT-HT03XL',
    name: 'HP HT03XL Original-Grade 3-Cell Laptop Battery (Pavilion 14 / 15 / 240 G7)',
    category: 'Batteries',
    brand: 'HP',
    compatBrands: ['HP'],
    regularPrice: 3200,
    price: 2550,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-battery.svg',
    shortSpecs: ['11.55V 41.9Wh', '3-Cell Li-Ion', 'Part HT03XL', '6 Mo Warranty'],
    compatibility: 'HP Pavilion 14-CE/CF, 15-CS/DA/DB, HP 240 G7, 250 G7, 255 G7',
    warranty: '6 Months Direct Replacement',
    specs: {
      'Part Numbers': 'HT03XL, HSTNN-DB8R, L11119-855',
      'Voltage / Capacity': '11.55V • 41.9Wh (3630mAh)',
      'Cell Grade': 'Grade-A Zero-Cycle Li-Ion',
      'Warranty': '6 Months Replacement'
    }
  },
  {
    id: 'bat-dell-rj40g',
    sku: 'RR-BAT-RJ40G',
    name: 'Dell RJ40G 63Wh 4-Cell OEM Li-Ion Battery (Latitude 5420 / 5520)',
    category: 'Batteries',
    brand: 'Dell',
    compatBrands: ['Dell'],
    regularPrice: 5400,
    price: 4650,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-battery.svg',
    shortSpecs: ['15.2V 63Wh', '4-Cell Li-Ion', 'Type RJ40G', '6 Mo Warranty'],
    compatibility: 'Dell Latitude 5420, 5520, Precision 3560',
    warranty: '6 Months Direct Replacement',
    specs: {
      'Part Numbers': 'RJ40G, 01K2CF, 075X16, WY9DX',
      'Voltage / Capacity': '15.2V • 63Wh (3941mAh)',
      'BMS Chip': 'OEM Smart Protection IC',
      'Warranty': '6 Months Replacement'
    }
  },
  {
    id: 'bat-lenovo-57wh',
    sku: 'RR-BAT-LNV57',
    name: 'Lenovo ThinkPad 57Wh Internal Battery (FRU 5B10W139 / T490 / T14)',
    category: 'Batteries',
    brand: 'Lenovo',
    compatBrands: ['Lenovo'],
    regularPrice: 5800,
    price: 4950,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-battery.svg',
    shortSpecs: ['11.52V 57Wh', '3-Cell Li-Po', 'FRU 5B10W139', '6 Mo Warranty'],
    compatibility: 'ThinkPad T490, T495, P43s, T14 Gen 1 & Gen 2, P14s',
    warranty: '6 Months Direct Replacement',
    specs: {
      'FRU Numbers': '5B10W13958, L19M3P71, L18M3P73',
      'Voltage / Capacity': '11.52V • 57Wh (4950mAh)',
      'Connector': '8-Pin Internal Cable',
      'Warranty': '6 Months Replacement'
    }
  },

  // Laptop Displays
  {
    id: 'dsp-156-fhd30',
    sku: 'RR-DSP-156FHD30',
    name: '15.6" FHD (1920×1080) IPS Slim Narrow-Bezel Display (30-Pin eDP)',
    category: 'Displays',
    brand: 'BOE / Innolux',
    compatBrands: ['Universal', 'HP', 'Dell', 'Lenovo'],
    regularPrice: 7800,
    price: 6500,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-display.svg',
    shortSpecs: ['15.6" IPS FHD', '30-Pin eDP', 'Slim Bracketless', 'Anti-Glare'],
    compatibility: 'HP 15s, Pavilion 15, Dell Inspiron 3511/5510, Lenovo IdeaPad 3/5',
    warranty: '6 Months Warranty (Zero Dead Pixel)',
    specs: {
      'Size & Resolution': '15.6" FHD (1920 × 1080) IPS',
      'Connector': '30-Pin eDP (Bottom-Right)',
      'Finish': 'Matte Anti-Glare • No Screw Ears',
      'Warranty': '6 Months Panel Warranty'
    }
  },
  {
    id: 'dsp-140-fhd30',
    sku: 'RR-DSP-140WUXGA',
    name: '14.0" FHD / WUXGA IPS 400-Nit Laptop Display Panel (30-Pin eDP)',
    category: 'Displays',
    brand: 'LG / AUO',
    compatBrands: ['Lenovo', 'Dell', 'HP', 'Universal'],
    regularPrice: 8900,
    price: 7600,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-display.svg',
    shortSpecs: ['14.0" IPS', '400 Nits', '100% sRGB', '30-Pin eDP'],
    compatibility: 'ThinkPad T14, Dell Latitude 5420/7430, HP EliteBook 840 G8/G9',
    warranty: '6 Months Panel Warranty',
    specs: {
      'Size & Resolution': '14.0" 1920×1080 / 1920×1200 IPS',
      'Brightness': '400 nits Low-Power',
      'Connector': '30-Pin eDP',
      'Warranty': '6 Months Panel Warranty'
    }
  },
  {
    id: 'dsp-156-144hz',
    sku: 'RR-DSP-156FHD144',
    name: '15.6" FHD 144Hz Gaming & Creator IPS Display (40-Pin eDP)',
    category: 'Displays',
    brand: 'AUO / BOE',
    compatBrands: ['Universal', 'HP', 'Dell', 'Lenovo'],
    regularPrice: 11500,
    price: 9800,
    stock: 'low-stock',
    stockLabel: 'Low Stock',
    image: 'assets/images/prod-display.svg',
    shortSpecs: ['15.6" 144Hz', '40-Pin eDP', 'IPS Matte', 'Gaming Grade'],
    compatibility: 'HP Victus, Pavilion Gaming, Dell G15, Lenovo IdeaPad Gaming / Legion',
    warranty: '6 Months Panel Warranty',
    specs: {
      'Size & Refresh': '15.6" FHD 144Hz IPS',
      'Connector': '40-Pin eDP (0.4mm Narrow Pitch)',
      'Color Gamut': '72% NTSC / 100% sRGB',
      'Warranty': '6 Months Panel Warranty'
    }
  },

  // RAM & Memory
  {
    id: 'ram-crucial-8d4',
    sku: 'RR-RAM-CR8D4',
    name: 'Crucial 8GB DDR4-3200MHz Laptop SO-DIMM RAM',
    category: 'RAM',
    brand: 'Crucial',
    compatBrands: ['Universal', 'HP', 'Dell', 'Lenovo'],
    regularPrice: 2800,
    price: 2250,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-ram.jpg',
    shortSpecs: ['8GB DDR4', '3200 MT/s', '1.2V CL22', '3 Yr Warranty'],
    compatibility: 'Intel 8th–12th Gen & AMD Ryzen 3000–5000 DDR4 Laptops',
    warranty: '3 Years Replacement Warranty',
    specs: {
      'Capacity': '8 GB Single Module',
      'Speed': 'DDR4-3200 (PC4-25600)',
      'Form Factor': '260-Pin SO-DIMM (1.2V)',
      'Warranty': '3 Years Replacement'
    }
  },
  {
    id: 'ram-samsung-16d4',
    sku: 'RR-RAM-SM16D4',
    name: 'Samsung 16GB DDR4-3200MHz Laptop SO-DIMM (OEM Original)',
    category: 'RAM',
    brand: 'Samsung',
    compatBrands: ['Universal', 'HP', 'Dell', 'Lenovo'],
    regularPrice: 4900,
    price: 4150,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-ram.jpg',
    shortSpecs: ['16GB DDR4', '3200 MT/s', 'OEM Module', '3 Yr Warranty'],
    compatibility: 'All DDR4 Laptops & Mini-PCs (HP, Dell, Lenovo, Asus, Acer)',
    warranty: '3 Years Replacement Warranty',
    specs: {
      'Capacity': '16 GB Single Module',
      'Part Ref': 'M471A2K43EB1-CWE',
      'Speed / Voltage': '3200 MT/s • 1.2V',
      'Warranty': '3 Years Replacement'
    }
  },
  {
    id: 'ram-crucial-16d5',
    sku: 'RR-RAM-CR16D5',
    name: 'Crucial 16GB DDR5-5600MHz Laptop SO-DIMM Memory',
    category: 'RAM',
    brand: 'Crucial',
    compatBrands: ['Universal', 'Dell', 'Lenovo', 'HP'],
    regularPrice: 6800,
    price: 5900,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-ram.jpg',
    shortSpecs: ['16GB DDR5', '5600 MT/s', '1.1V CL46', '3 Yr Warranty'],
    compatibility: 'Intel 13th/14th Gen Core & Ryzen 7000/8000 DDR5 Laptops',
    warranty: '3 Years Replacement Warranty',
    specs: {
      'Capacity': '16 GB Single Module',
      'Speed': 'DDR5-5600 (PC5-44800)',
      'Form Factor': '262-Pin SO-DIMM (1.1V)',
      'Warranty': '3 Years Replacement'
    }
  },

  // SSD & Storage
  {
    id: 'ssd-sn850x-1t',
    sku: 'RR-SSD-SN850-1T',
    name: 'WD Black SN850X 1TB NVMe PCIe Gen4 M.2 2280 SSD',
    category: 'SSD',
    brand: 'Western Digital',
    compatBrands: ['Universal', 'Desktop', 'HP', 'Dell', 'Lenovo'],
    regularPrice: 11800,
    price: 10200,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-ssd.jpg',
    shortSpecs: ['1TB NVMe', 'PCIe Gen4', '7,300 MB/s', '3 Yr Warranty'],
    compatibility: 'All M.2 2280 NVMe Laptops & Desktops (Gen3 / Gen4)',
    warranty: '3 Years Official Warranty',
    specs: {
      'Capacity': '1 TB M.2 2280',
      'Interface': 'PCIe Gen4 x4 NVMe',
      'Seq. Read': 'Up to 7,300 MB/s',
      'Warranty': '3 Years Replacement'
    }
  },
  {
    id: 'ssd-990pro-2t',
    sku: 'RR-SSD-990P2T',
    name: 'Samsung 990 PRO 2TB NVMe PCIe 4.0 M.2 SSD',
    category: 'SSD',
    brand: 'Samsung',
    compatBrands: ['Universal', 'Desktop', 'Dell', 'Lenovo', 'HP'],
    regularPrice: 23500,
    price: 20500,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-ssd.jpg',
    shortSpecs: ['2TB NVMe', 'PCIe 4.0 x4', '7,450 MB/s', '5 Yr Warranty'],
    compatibility: 'Workstations, Gaming Laptops, Creators & Desktop Rigs',
    warranty: '5 Years Official Warranty',
    specs: {
      'Capacity': '2 TB M.2 2280',
      'Seq. Read / Write': '7,450 / 6,900 MB/s',
      'TBW Endurance': '1,200 TBW',
      'Warranty': '5 Years Warranty'
    }
  },
  {
    id: 'ssd-kingston-500g',
    sku: 'RR-SSD-KNG500',
    name: 'Kingston NV2 500GB M.2 NVMe / Crucial 2.5" SATA Upgrade SSD',
    category: 'SSD',
    brand: 'Kingston',
    compatBrands: ['Universal', 'Desktop', 'HP', 'Dell', 'Lenovo'],
    regularPrice: 4600,
    price: 3950,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-ssd.jpg',
    shortSpecs: ['500GB NVMe', 'M.2 2280', '3,500 MB/s', '3 Yr Warranty'],
    compatibility: 'Budget-friendly OS speed boost for laptops & office desktops',
    warranty: '3 Years Replacement Warranty',
    specs: {
      'Capacity': '500 GB',
      'Interface': 'PCIe 4.0 NVMe M.2 2280',
      'Seq. Read': '3,500 MB/s',
      'Warranty': '3 Years Replacement'
    }
  },

  // Business Laptops
  {
    id: 'ltp-thinkpad-t14',
    sku: 'RR-LTP-T14G3',
    name: 'Lenovo ThinkPad T14 Gen 3 (Core i5-1245U / 16GB / 512GB NVMe / 14" FHD)',
    category: 'Laptops',
    brand: 'Lenovo',
    compatBrands: ['Lenovo'],
    regularPrice: 68000,
    price: 59500,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-laptop.svg',
    shortSpecs: ['Core i5 12th Gen', '16GB RAM', '512GB NVMe', '1 Yr Warranty'],
    compatibility: 'Grade-A Corporate Imported Business Ultrabook with Original Charger',
    warranty: '1 Year Service + 15 Days Replacement',
    specs: {
      'Processor': 'Intel Core i5-1245U (10 Cores)',
      'Memory & Storage': '16GB DDR4 + 512GB NVMe SSD',
      'Display': '14.0" WUXGA 1920×1200 IPS',
      'Warranty': '1 Year Service + 15d Replacement'
    }
  },
  {
    id: 'ltp-dell-7430',
    sku: 'RR-LTP-LAT7430',
    name: 'Dell Latitude 7430 Carbon Business Laptop (i7-1265U / 16GB / 512GB)',
    category: 'Laptops',
    brand: 'Dell',
    compatBrands: ['Dell'],
    regularPrice: 74500,
    price: 64900,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-laptop.svg',
    shortSpecs: ['Core i7 12th Gen', '16GB RAM', '512GB NVMe', 'Backlit KB'],
    compatibility: 'Ultralight executive laptop with Type-C Thunderbolt 4 charging',
    warranty: '1 Year Service + 15 Days Replacement',
    specs: {
      'Processor': 'Intel Core i7-1265U vPro',
      'Memory & Storage': '16GB RAM + 512GB Gen4 NVMe',
      'Display': '14.0" FHD IPS Anti-Glare',
      'Warranty': '1 Year Service Warranty'
    }
  },
  {
    id: 'ltp-hp-eb840',
    sku: 'RR-LTP-EB840G9',
    name: 'HP EliteBook 840 G9 Aluminum Laptop (Core i5-1235U / 16GB / 512GB)',
    category: 'Laptops',
    brand: 'HP',
    compatBrands: ['HP'],
    regularPrice: 66000,
    price: 57500,
    stock: 'low-stock',
    stockLabel: 'Low Stock',
    image: 'assets/images/prod-laptop.svg',
    shortSpecs: ['Core i5-1235U', '16GB DDR5', '512GB NVMe', 'Bang & Olufsen'],
    compatibility: 'Premium CNC aluminum chassis for developers & corporate teams',
    warranty: '1 Year Service + 15 Days Replacement',
    specs: {
      'Processor': 'Intel Core i5-1235U',
      'Memory & Storage': '16GB DDR5 + 512GB NVMe',
      'Display': '14.0" WUXGA 16:10 IPS',
      'Warranty': '1 Year Service Warranty'
    }
  },

  // Charger, Keyboard, Cooling Fan & Etc.
  {
    id: 'acc-adapter-65w',
    sku: 'RR-ACC-ADP65W',
    name: '65W Type-C / Blue-Pin Original Laptop Power Adapter + Power Cord',
    category: 'Accessories',
    brand: 'OEM / GaN',
    compatBrands: ['Universal', 'HP', 'Dell', 'Lenovo'],
    regularPrice: 2200,
    price: 1650,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-accessories.svg',
    shortSpecs: ['65W PD / Pin', 'Surge Guard', 'Power Cable Inc.', '6 Mo Warranty'],
    compatibility: 'Specify HP Blue-Pin, Dell 4.5mm, Lenovo Slim-Tip, or USB-C PD at checkout',
    warranty: '6 Months Replacement Warranty',
    specs: {
      'Output': '65W (20V 3.25A / 19.5V 3.33A)',
      'Connector Options': 'USB-C PD / HP / Dell / Lenovo',
      'Included': 'AC 3-Pin Power Cord',
      'Warranty': '6 Months Replacement'
    }
  },
  {
    id: 'acc-keyboard-us',
    sku: 'RR-ACC-KBUS01',
    name: 'Backlit Laptop Replacement Keyboard (HP / Dell / Lenovo US Layout)',
    category: 'Accessories',
    brand: 'OEM Genuine',
    compatBrands: ['HP', 'Dell', 'Lenovo'],
    regularPrice: 2400,
    price: 1850,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-accessories.svg',
    shortSpecs: ['US Layout', 'LED Backlit', 'Spill-Guard', '6 Mo Warranty'],
    compatibility: 'Exact model matched for Pavilion, EliteBook, Latitude, IdeaPad & ThinkPad',
    warranty: '6 Months Key & Backlight Warranty',
    specs: {
      'Layout': 'US English ANSI',
      'Backlight': 'White LED Backlit',
      'Testing': '100% Key Matrix Checked',
      'Warranty': '6 Months Replacement'
    }
  },
  {
    id: 'acc-cooling-fan',
    sku: 'RR-ACC-FAN01',
    name: 'CPU/GPU Laptop Cooling Fan + PTM7950 Thermal Paste Service Kit',
    category: 'Accessories',
    brand: 'OEM Thermal',
    compatBrands: ['Universal', 'HP', 'Dell', 'Lenovo'],
    regularPrice: 1800,
    price: 1350,
    stock: 'in-stock',
    stockLabel: 'In Stock',
    image: 'assets/images/prod-accessories.svg',
    shortSpecs: ['5V 4-Pin PWM', 'Low Noise', 'Thermal Kit', '3 Mo Warranty'],
    compatibility: 'Replacement blower fan + thermal interface for overheating laptops',
    warranty: '3 Months Fan Bearing Warranty',
    specs: {
      'Voltage': 'DC 5V • 4-Pin PWM',
      'Thermal Compound': 'PTM7950 Phase-Change Pad',
      'Benefit': 'Solves thermal throttling & fan noise',
      'Warranty': '3 Months Replacement'
    }
  }
];
