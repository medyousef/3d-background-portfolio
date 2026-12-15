// Edit here, then refresh index.html. Use plain text. Empty strings hide optional fields.
// links example format: [{label: 'Portfolio', url: 'https://...'}]
const artist = {
 name: 'Primo', role: '3D Background Artist',
 bio: '[Short Bio]', location: '[Location]', availability: '[Availability]',
 email: '[Email Address]', links: [{label: 'Instagram @primoyearzero', url: 'https://www.instagram.com/primoyearzero/'}],
 pdf: '', // Add a local filename to activate the download
 cv: {
   Experience: '[Experience]',
   'Selected Credits': '[Selected Credits]',
   'Skills and Software': '[Skills and Software]',
   Education: '[Education]'
 }
};

// Move entire project blocks to reorder. Move image lines to regroup.
// For a new original use {file:'photo.jpg', alt:'Description'}.
// preview:true uses a smaller copy with the same filename in previews/.
// hero:true adds a slide. opening:true selects the first slide.
// wide:true spans the grid. portrait:true uses a taller thumbnail.
// ratio is width ÷ height (e.g. 1.778 for 16:9). Optional; it only prevents layout jumps.
// compare:'sunset' / compare:'night' marks the two images for the light study slider.
const projects = [
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'fabd3af3-63e8-4a96-a0bc-91d2142b725b.jpeg', ratio:1.778, alt:'Tiled roofs above a stone bridge at sunset', preview:true, hero:true, opening:true, compare:'sunset'},
      {file:'982b11ae-25df-4f8e-bcec-b2256008b8e0.jpeg', ratio:1.778, alt:'Moonlit avenue between layered rooftops', preview:true, hero:true},
      {file:'896356c6-7f8e-46d8-9586-2bf09f276a35.jpeg', ratio:1.778, alt:'Stone bridge and pavilion at night', preview:true, compare:'night'},
      {file:'ec7c061c-5be5-4382-af71-2c83792983aa.jpeg', ratio:1.778, alt:'Lanterns hanging above a narrow street', preview:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'a2f51181-8bd9-4ddd-9ea2-841b829ee5d8.jpeg', ratio:1.778, alt:'Suspended walkways among towers in the clouds', preview:true, hero:true, wide:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'1da7a580-b412-4e9e-bd21-f8ecd652df73.jpeg', ratio:1.778, alt:'Golden armillary sphere and a traveler in a vaulted hall', preview:true, hero:true},
      {file:'3ac146ae-2ed8-4def-9789-5e7e00a9b6b9.jpeg', ratio:1.076, alt:'Balcony view over the sunlit hall', preview:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'7247d337-5a3b-42f8-bbab-d385fa9fbaab.jpeg', ratio:2.0, alt:'Three street views under cherry blossoms', preview:true, hero:true, wide:true},
      {file:'e3c8aca2-2853-4dad-9ffb-fe4a0bd19ab5.jpeg', ratio:0.667, alt:'Red handrail beside sunlit steps', preview:true, portrait:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'9b620870-9fd2-4988-93d6-db2aa91588d9.jpeg', ratio:0.667, alt:'Counter and stools beneath exposed pipes', preview:true, portrait:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'92669789-fb50-4233-b8df-f54930d998ef.jpeg', ratio:0.667, alt:'Yellow railing in a skylit industrial corridor', preview:true, portrait:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'72cb76b7-bea1-4352-843f-5c4dc990da97.jpeg', ratio:0.792, alt:'White citadel under a red moon', preview:true, portrait:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'475cb577-3f26-4bd7-830a-6f34dc28db93.jpeg', ratio:0.8, alt:'Heavy truck in a smoky hangar', preview:true, portrait:true, tall:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'1751795a-cb76-491b-a6ea-9e0788bc922f.jpeg', ratio:1.778, alt:'Machinery and stacked barrels in a warehouse', preview:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'692ce768-bad7-4652-91c9-74e68e425f04.jpeg', ratio:1.778, alt:'Figures on a floodlit dock', preview:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'061e7501-e161-49ef-a55f-b81158a6c2d6.jpeg', ratio:2.178, alt:'Vehicle on a neon city street', preview:true},
    ]
  },
  {
    title: '[Project Title]',
    description: '[Short Description]',
    role: '[My Role and Contributions]',
    software: '[Software Used]',
    credits: '[Collaborator Credits, if applicable]',
    images: [
      {file:'7c6597c4-0a5b-44ba-bbf9-187f80d19273.jpeg', ratio:1.6, alt:'Tracked vehicle against a dark backdrop', preview:true},
    ]
  },
];
