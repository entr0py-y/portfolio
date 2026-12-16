// Shared page content. Imported by the pages that render it and by the
// site-wide preloader so every asset can be fetched on first visit.

// 12 sketches arranged so column heights balance evenly in 4-column (desktop) and 2-column (mobile) masonry
export const sketches = [
  // Col 1 items (tall + short + medium):
  { src: "/sketch/sketch7.jpeg", width: 1080, height: 1920, aspect: "1080/1920", title: "Sketch 1" },
  { src: "/sketch/sketch1.png", width: 1000, height: 732, aspect: "1000/732", title: "Sketch 2" },
  { src: "/sketch/sketch4.jpeg", width: 1080, height: 1351, aspect: "1080/1351", title: "Sketch 3" },

  // Col 2 items (tall + short + medium):
  { src: "/sketch/sketch8.jpeg", width: 1080, height: 1920, aspect: "1080/1920", title: "Sketch 4" },
  { src: "/sketch/sketch2.jpeg", width: 1000, height: 750, aspect: "1000/750", title: "Sketch 5" },
  { src: "/sketch/sketch5.jpeg", width: 1080, height: 1350, aspect: "1080/1350", title: "Sketch 6" },

  // Col 3 items (medium + square + medium):
  { src: "/sketch/sketch3.jpeg", width: 800, height: 1000, aspect: "800/1000", title: "Sketch 7" },
  { src: "/sketch/24.jpg", width: 736, height: 736, aspect: "1/1", title: "Sketch 8" },
  { src: "/sketch/23.jpg", width: 736, height: 981, aspect: "736/981", title: "Sketch 9" },

  // Col 4 items (medium + square + medium):
  { src: "/sketch/sketch6.jpeg", width: 1080, height: 1350, aspect: "1080/1350", title: "Sketch 10" },
  { src: "/sketch/25.jpg", width: 736, height: 736, aspect: "1/1", title: "Sketch 11" },
  { src: "/sketch/26.jpg", width: 735, height: 897, aspect: "735/897", title: "Sketch 12" },
];

export interface PcSpec {
  label: string;
  value: string;
}

export interface GearItem {
  name: string;
  detail: string;
  image: string;
  url: string;
}

export interface GearCategory {
  title: string;
  jp: string;
  items: GearItem[];
}

export const pcSpecs: PcSpec[] = [
  { label: "CPU", value: "Ryzen 7 9700X" },
  { label: "GPU", value: "Gigabyte RTX 5070 OC 12GB" },
  { label: "RAM", value: "32GB DDR5 7000MT/s Patriot Viper Venom" },
  { label: "Storage", value: "ADATA XPG Gammix S60 1TB Gen4" },
  { label: "Motherboard", value: "MSI B850 Gaming Pro WiFi 6E" },
  { label: "PSU", value: "MSI 850W 80+ Gold" },
];

export const gearCategories: GearCategory[] = [
  {
    title: "Desk & Peripherals",
    jp: "周辺機器",
    items: [
      {
        name: "Redragon K617 Fizz",
        detail: "60% mechanical keyboard",
        image: "/gear/redragon-k617-fizz.png",
        url: "https://www.amazon.in/s?k=Redragon+K617+Fizz",
      },
      {
        name: "Redragon Predator Pro",
        detail: "Wireless gaming mouse",
        image: "/gear/redragon-predator-pro.png",
        url: "https://www.amazon.in/s?k=Redragon+Predator+Pro",
      },
      {
        name: "8BitDo Ultimate 2",
        detail: "Wireless controller · White with dock",
        image: "/gear/8bitdo-ultimate-2.jpg",
        url: "https://www.amazon.in/s?k=8BitDo+Ultimate+controller",
      },
    ],
  },
  {
    title: "Audio & Sound",
    jp: "音響",
    items: [
      {
        name: "Tangzu Wan'er SG2",
        detail: "IEMs · Red Lion Edition",
        image: "/gear/tangzu-waner.jpg",
        url: "https://www.amazon.in/s?k=Tangzu+Wan%27er+SG2",
      },
      {
        name: "Audiocular D07",
        detail: "Portable DAC",
        image: "/gear/audiocular-d07.png",
        url: "https://www.amazon.in/s?k=Audiocular+D07+DAC",
      },
      {
        name: "HyperX Cloud Stinger 2",
        detail: "Headphones",
        image: "/gear/hyperx-stinger2.jpg",
        url: "https://www.amazon.in/s?k=HyperX+Cloud+Stinger+2",
      },
      {
        name: "OnePlus Buds 4",
        detail: "Wireless earbuds",
        image: "/gear/oneplus-buds4.png",
        url: "https://www.oneplus.in/buds-4",
      },
    ],
  },
  {
    title: "Daily Tech & Mobile",
    jp: "日常機器",
    items: [
      {
        name: "MacBook Air M1",
        detail: "Portable setup",
        image: "/gear/macbook-air-m1.jpg",
        url: "https://www.amazon.in/s?k=MacBook+Air+M1",
      },
      {
        name: "OnePlus Nord 5",
        detail: "Daily driver · 12/256",
        image: "/gear/oneplus-nord5.png",
        url: "https://www.oneplus.in/nord-5",
      },
      {
        name: "iPhone SE 2016",
        detail: "Secondary phone · music player",
        // Image: Apple product renders (support.apple.com), space grey back + front
        image: "/gear/iphone-se-2016.png",
        url: "https://www.amazon.in/s?k=iPhone+SE+2016",
      },
    ],
  },
  {
    title: "Analog & Tools",
    jp: "道具",
    items: [
      {
        name: "Pentel GraphGear 1000",
        detail: "Drafting mechanical pencil",
        image: "/gear/pentel-graphgear-1000.jpg",
        url: "https://www.amazon.in/s?k=Pentel+GraphGear+1000",
      },
    ],
  },
];
