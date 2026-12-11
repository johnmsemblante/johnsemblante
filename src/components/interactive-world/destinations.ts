export const destinations = [
  { id: "home", label: "Home", name: "Digital HQ", href: "/", x: 0, z: .1, door: [0, 4.45] },
  { id: "work", label: "Work", name: "Creative Development Studio", href: "/work/", x: -12.7, z: -5.65, door: [-12.7, -2.65] },
  { id: "about", label: "About", name: "Personal Residence", href: "/about/", x: -.45, z: -11.9, door: [-.45, -8.9] },
  { id: "ventures", label: "Ventures", name: "Business Hub", href: "/ventures/", x: 12.5, z: -5.9, door: [12.5, -2.6] },
  { id: "blog", label: "Blog", name: "Digital Library", href: "/blog/", x: -12.75, z: 8.7, door: [-12.75, 5.7] },
  { id: "contact", label: "Contact", name: "Communication Center", href: "/contact/", x: 12.35, z: 8.7, door: [12.35, 5.7] },
] as const;

export type Destination = typeof destinations[number];
export type DestinationId = Destination["id"];
