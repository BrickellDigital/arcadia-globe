// ============================================================
// ARCADIA GLOBE — LOCATION DATA
// The office list supplied by the team. Card photos were pulled from the
// Figma where available; cities without a photo yet show a text-only card
// (the missing image collapses automatically). When real photos/coords
// arrive, only this file changes.
//
// Each point:
//   id    – unique slug (also used to find its photo file)
//   city  – shown in the card as: "Arcadia Capital HQ (city)"
//   lat/lng – position on the globe
//   photo – card image (assets/cities/<slug>.jpg); missing photos are hidden
//
// `chain` is the ORDER of the single continuous line that connects the
// points. A leg is only drawn while both of its points are on the visible
// side of the globe, so the line retracts to the visible points as it spins.
// The order sweeps continent-by-continent to keep the legs tidy.
// ============================================================
window.ARCADIA_DATA = {
  points: [
    // Headquarters — the hub every other point connects to
    { id: 'miami',         city: 'Miami', hq: true, lat: 25.76, lng: -80.19, photo: 'assets/cities/miami.jpg' },
    // North America — West
    { id: 'vancouver',     city: 'Vancouver',     lat:  49.28, lng: -123.12, photo: 'assets/cities/vancouver.jpg' },
    { id: 'seattle',       city: 'Seattle',       lat:  47.61, lng: -122.33, photo: 'assets/cities/seattle.jpg' },
    { id: 'san-francisco', city: 'San Francisco', key: true, lat: 37.77, lng: -122.42, photo: 'assets/cities/san-francisco.jpg' },
    { id: 'los-angeles',   city: 'Los Angeles',   key: true, lat: 34.05, lng: -118.24, photo: 'assets/cities/los-angeles.jpg' },
    // North America — Central / East
    { id: 'denver',        city: 'Denver',        lat:  39.74, lng: -104.99, photo: 'assets/cities/denver.jpg' },
    { id: 'dallas',        city: 'Dallas',        key: true, lat: 32.78, lng: -96.80, photo: 'assets/cities/dallas.jpg' },
    { id: 'mexico-city',   city: 'Mexico City',   lat:  19.43, lng:  -99.13, photo: 'assets/cities/mexico-city.jpg' },
    { id: 'chicago',       city: 'Chicago',       lat:  41.88, lng:  -87.63, photo: 'assets/cities/chicago.jpg' },
    { id: 'charlotte',     city: 'Charlotte',     lat:  35.23, lng:  -80.84, photo: 'assets/cities/charlotte.jpg' },
    { id: 'toronto',       city: 'Toronto',       lat:  43.65, lng:  -79.38, photo: 'assets/cities/toronto.jpg' },
    { id: 'new-york',      city: 'New York',      key: true, lat: 40.71, lng: -74.01, photo: 'assets/cities/new-york.jpg' },
    { id: 'boston',        city: 'Boston',        key: true, lat: 42.36, lng: -71.06, photo: 'assets/cities/boston.jpg' },
    // South America
    { id: 'santiago',      city: 'Santiago',      lat: -33.45, lng:  -70.67, photo: 'assets/cities/santiago.jpg' },
    { id: 'buenos-aires',  city: 'Buenos Aires',  lat: -34.60, lng:  -58.38, photo: 'assets/cities/buenos-aires.jpg' },
    { id: 'sao-paulo',     city: 'São Paulo',     lat: -23.55, lng:  -46.63, photo: 'assets/cities/sao-paulo.jpg' },
    // Europe
    { id: 'london',        city: 'London',        lat:  51.51, lng:   -0.13, photo: 'assets/cities/london.jpg' },
    { id: 'amsterdam',     city: 'Amsterdam',     lat:  52.37, lng:    4.90, photo: 'assets/cities/amsterdam.jpg' },
    { id: 'frankfurt',     city: 'Frankfurt',     lat:  50.11, lng:    8.68, photo: 'assets/cities/frankfurt.jpg' },
    { id: 'paris',         city: 'Paris',         lat:  48.86, lng:    2.35, photo: 'assets/cities/paris.jpg' },
    { id: 'barcelona',     city: 'Barcelona',     lat:  41.39, lng:    2.17, photo: 'assets/cities/barcelona.jpg' },
    { id: 'madrid',        city: 'Madrid',        lat:  40.42, lng:   -3.70, photo: 'assets/cities/madrid.jpg' },
    // Middle East
    { id: 'tel-aviv',      city: 'Tel Aviv',      lat:  32.08, lng:   34.78, photo: 'assets/cities/tel-aviv.jpg' },
    // Africa — photo still to come; the card shows text-only until the file
    // exists, so just drop cape-town.jpg into assets/cities/ when it arrives.
    { id: 'cape-town',     city: 'Cape Town',     lat: -33.92, lng:   18.42, photo: 'assets/cities/cape-town.jpg' },
    // Oceania
    { id: 'sydney',        city: 'Sydney',        lat: -33.87, lng:  151.21, photo: 'assets/cities/sydney.jpg' },
    { id: 'melbourne',     city: 'Melbourne',     lat: -37.81, lng:  144.96, photo: 'assets/cities/melbourne.jpg' },
    { id: 'auckland',      city: 'Auckland',      lat: -36.85, lng:  174.76, photo: 'assets/cities/auckland.jpg' },
  ],

  // Spider-web connections: every other point is joined to this hub, so the
  // lines radiate out from Miami like spokes. (Set to null and add a `chain`
  // array instead to go back to one continuous line through all points.)
  hub: 'miami',
};
