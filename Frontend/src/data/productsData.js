export const CATEGORIES = [
  { name: "Solar System", subs: ["On Grid Systems", "Off Grid Systems", "Hybrid Systems"] },
  { name: "Solar Panels", subs: ["Mono PERC", "Bifacial", "TOPCon"] },
  { name: "Solar Inverters", subs: ["On Grid Inverter", "Hybrid Inverter"] },
  { name: "Solar Batteries", subs: ["Lithium Battery", "Tubular Battery"] },
  { name: "EV Chargers", subs: ["AC Home Charger", "AC Commercial Charger", "DC Fast Charger", "Portable EV Charger", "Solar EV Charging Kit"] },
  { name: "EV Batteries", subs: ["2 Wheeler Battery", "3 Wheeler Battery", "4 Wheeler Battery"] },
  { name: "Installation Kits", subs: ["Mounting Kit", "Cable Kit", "Structure Kit"] },
];

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;
const SOLAR = img("1509391366360-2e959784a276");
const PANEL = img("1508514177221-188b1cf16e9d");
const FARM = img("1497440001374-f26997328c1b");
const EV = img("1593941707882-a5bba14938c7");

// [name, subcategory index, price, kW, sqft, backup hr, description]
const RAW = [
  [SOLAR, [
    ["3 kW On Grid System", 0, 185000, 3, 300, 0, "Cuts home power bills with net metering."],
    ["5 kW On Grid System", 0, 295000, 5, 500, 0, "For larger homes and small offices."],
    ["3 kW Off Grid System", 1, 245000, 3, 300, 8, "Runs essentials where the grid is unreliable."],
    ["5 kW Hybrid System", 2, 420000, 5, 500, 10, "Solar, battery and grid in one setup."],
    ["10 kW Hybrid System", 2, 690000, 10, 1000, 12, "High capacity power for commercial sites."]]],
  [PANEL, [
    ["540W Mono PERC Panel", 0, 12500, 0.5, 28, 0, "Reliable output at a sensible price."],
    ["450W Mono PERC Panel", 0, 10500, 0.5, 24, 0, "Compact panel for smaller roofs."],
    ["550W Bifacial Panel", 1, 15500, 0.5, 28, 0, "Captures light on both faces."],
    ["575W TOPCon Panel", 2, 17000, 0.5, 28, 0, "High efficiency with low degradation."],
    ["600W TOPCon Panel", 2, 18500, 0.6, 30, 0, "More watts from each mounting spot."]]],
  [FARM, [
    ["3 kW On Grid Inverter", 0, 24000, 3, 5, 0, "Single phase inverter with WiFi monitoring."],
    ["5 kW On Grid Inverter", 0, 38000, 5, 6, 0, "Efficient conversion for rooftop plants."],
    ["10 kW On Grid Inverter", 0, 82000, 10, 8, 0, "Three phase unit for commercial use."],
    ["3.5 kW Hybrid Inverter", 1, 56000, 3.5, 6, 0, "Switches to battery during power cuts."],
    ["5 kW Hybrid Inverter", 1, 85000, 5, 8, 0, "Manages solar, battery and grid."]]],
  [SOLAR, [
    ["2.4 kWh Lithium Battery", 0, 52000, 1.2, 5, 4, "Wall mounted and maintenance free."],
    ["5 kWh Lithium Battery", 0, 98000, 2.5, 8, 8, "Long cycle life for daily backup."],
    ["10 kWh Lithium Battery", 0, 185000, 5, 12, 16, "Whole home backup storage."],
    ["150Ah Tubular Battery", 1, 14500, 0.9, 5, 3, "Proven, affordable backup."],
    ["200Ah Tubular Battery", 1, 19000, 1.2, 6, 5, "Longer backup for heavier loads."]]],
  [EV, [
    ["7.4 kW AC Home Charger", 0, 42000, 7.4, 8, 0, "Charges your car overnight at home."],
    ["10 kW Commercial Charger", 1, 78000, 10, 12, 0, "For offices, malls and societies."],
    ["10 kW DC Fast Charger", 2, 260000, 10, 20, 0, "Quick top ups for fleets."],
    ["3.3 kW Portable Charger", 3, 18000, 3.3, 5, 0, "Plug in wherever there is a socket."],
    ["Solar EV Charging Kit", 4, 310000, 5, 450, 0, "Charge your EV using sunlight."]]],
  [EV, [
    ["60V 30Ah Scooter Battery", 0, 38000, 1.8, 5, 0, "Lightweight lithium pack for scooters."],
    ["72V 40Ah Bike Battery", 0, 56000, 2.9, 5, 0, "Extra range for electric bikes."],
    ["48V 105Ah Rickshaw Battery", 1, 68000, 5, 6, 0, "Built for long working days."],
    ["51V 140Ah Cargo Battery", 1, 96000, 7, 8, 0, "Handles heavy three wheeler loads."],
    ["10 kWh Car Battery Module", 2, 240000, 10, 12, 0, "Replacement module for electric cars."]]],
  [PANEL, [
    ["Rooftop Mounting Kit", 0, 8500, 3, 300, 0, "Rust resistant rails and clamps."],
    ["Elevated Mounting Kit", 0, 16000, 5, 500, 0, "Keeps your terrace usable."],
    ["DC Cable Kit", 1, 6000, 5, 5, 0, "UV resistant cables with MC4 connectors."],
    ["AC Cable Kit", 1, 5500, 5, 5, 0, "Safe wiring from inverter to board."],
    ["GI Structure Kit", 2, 22000, 5, 500, 0, "Galvanised frame for strong winds."]]],
];

export const slugifyProduct = (name) =>
  String(name ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export const DUMMY_PRODUCTS = RAW.flatMap(([image, list], c) =>
  list.map(([name, s, price, power, area, backup, description], i) => ({
    id: `${c}-${i}`,
    slug: slugifyProduct(name),
    category: CATEGORIES[c].name,
    subCategory: CATEGORIES[c].subs[s],
    name,
    price,
    power,
    area,
    backup,
    description,
    images: [image],
  }))
);

export const findProductBySlug = (slug, list = DUMMY_PRODUCTS) => {
  const target = slugifyProduct(decodeURIComponent(slug ?? ""));
  return list.find(
    (p) =>
      p.slug === target ||
      slugifyProduct(p.name) === target ||
      String(p.id) === String(slug)
  );
};
