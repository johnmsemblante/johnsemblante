export const destinations = [
  { id: "home", label: "Home", name: "Digital HQ", icon: "home", href: "/", x: 0, z: .1, door: [0, 4.45], bend: [0, 4.45], accent: "#ffd29a" },
  { id: "work", label: "Work", name: "Creative Development Studio", icon: "code", href: "/work/", x: -12.7, z: -5.65, door: [-12.7, -2.65], bend: [-10.2, 2.1], accent: "#91d9ec" },
  { id: "about", label: "About", name: "Personal Residence", icon: "person", href: "/about/", x: -.45, z: -11.9, door: [-.45, -8.9], bend: [1.9, -6.65], accent: "#f6c49c" },
  { id: "ventures", label: "Ventures", name: "Business Hub", icon: "rocket", href: "/ventures/", x: 12.5, z: -5.9, door: [12.5, -2.6], bend: [10.5, 1.8], accent: "#ffb17b" },
  { id: "blog", label: "Blog", name: "Digital Library", icon: "book", href: "/blog/", x: -12.75, z: 8.7, door: [-12.75, 5.7], bend: [-8.65, 5.35], accent: "#e8c9a6" },
  { id: "contact", label: "Contact", name: "Communication Center", icon: "mail", href: "/contact/", x: 12.35, z: 8.7, door: [12.35, 5.7], bend: [8.6, 5.45], accent: "#a9d3f5" },
] as const;

export type Destination = typeof destinations[number];
export type DestinationId = Destination["id"];
