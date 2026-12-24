import { Product } from './types';

type CatalogProduct = Omit<Product, 'tags' | 'slug'> & {
  tags?: string[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const installationSpec: Product['specs'][number] = {
  label: 'Installation',
  value: 'Excluded',
};

const catalogProducts: CatalogProduct[] = [
  {
    id: '7',
    name: 'Crystal Gear Knob',
    price: 699,
    category: 'Gear Knob',
    image: 'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/67ce8f91fb4f-1780894162196_p7bcmg_crystal_gearknob_699_1.jpg',
    images: [
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/67ce8f91fb4f-1780894162196_p7bcmg_crystal_gearknob_699_1.jpg',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894162945_5zspyj_crystal_gearknob_699_2.jpeg',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894163481_s4nlxv_crystal_gearknob_699_3.jpeg',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894163981_3jeuqe_crystal_gearknob_699_4.jpeg',
    ],
    tagline: 'A sharper centre-console detail.',
    description:
      'Crystal gear knob upgrade for BMW interiors. A compact cabin detail for owners who want the centre console to match the premium steering wheel upgrade.',
    features: ['Crystal Finish', 'Interior Upgrade', 'BMW Cabin Detail', 'Premium Look'],
    specs: [
      { label: 'Finish', value: 'Crystal' },
      { label: 'Category', value: 'Gear knob' },
      { label: 'Price', value: 'RM699' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    fitment: 'Model check required',
  },
  {
    id: '8',
    name: 'CS Steering [Carbon]',
    price: 1499,
    category: 'CS Steering',
    image: 'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/0fdb68eae5ce-1780894164528_luywm1_CS_Steering__Carbon____RM1499.jpg',
    images: [
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/0fdb68eae5ce-1780894164528_luywm1_CS_Steering__Carbon____RM1499.jpg',
    ],
    tagline: 'CS-inspired carbon detail.',
    description:
      'CS steering wheel design with carbon finishing for BMW owners who want a sharper motorsport-inspired cockpit look.',
    features: ['CS Design', 'Carbon Finish', 'BMW Steering Upgrade', 'Sport Interior'],
    specs: [
      { label: 'Design', value: 'CS steering' },
      { label: 'Finish', value: 'Carbon' },
      { label: 'Price', value: 'RM1499' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    hotSelling: true,
    fitment: 'Model check required',
  },
  {
    id: '9',
    name: 'CS Steering [Full Carbon]',
    price: 1999,
    category: 'CS Steering',
    image: 'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/0c9fe8ac04f3-1780894165361_qnrdr6_CS_Steering__Full_Carbon____RM1999.jpg',
    images: [
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/0c9fe8ac04f3-1780894165361_qnrdr6_CS_Steering__Full_Carbon____RM1999.jpg',
    ],
    tagline: 'Full carbon presence.',
    description:
      'Full carbon CS steering wheel option for a more aggressive BMW interior upgrade and a stronger visual contrast from the factory wheel.',
    features: ['CS Design', 'Full Carbon', 'BMW Steering Upgrade', 'Premium Finish'],
    specs: [
      { label: 'Design', value: 'CS steering' },
      { label: 'Finish', value: 'Full carbon' },
      { label: 'Price', value: 'RM1999' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    fitment: 'Model check required',
  },
  {
    id: '10',
    name: 'CS Steering [Silver]',
    price: 1449,
    category: 'CS Steering',
    image: 'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/d6791d284cbd-1780894166089_l92jfn_CS_Steering__Silver____RM1449.jpg',
    images: [
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/d6791d284cbd-1780894166089_l92jfn_CS_Steering__Silver____RM1449.jpg',
    ],
    tagline: 'CS shape with silver contrast.',
    description:
      'CS steering wheel design with silver finishing for BMW owners who want a clean motorsport-style steering upgrade.',
    features: ['CS Design', 'Silver Finish', 'BMW Steering Upgrade', 'Sport Interior'],
    specs: [
      { label: 'Design', value: 'CS steering' },
      { label: 'Finish', value: 'Silver' },
      { label: 'Price', value: 'RM1449' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    fitment: 'Model check required',
  },
  {
    id: '11',
    name: 'Digital Meter',
    price: 1599,
    category: 'Digital Meter',
    image: 'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/8e49057a55c6-1780894166622_bc1i50_Digital_meter___RM1699_with_installation_1.jpg',
    images: [
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/8e49057a55c6-1780894166622_bc1i50_Digital_meter___RM1699_with_installation_1.jpg',
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/fd95591f5681-1780894167140_3t867i_Digital_meter___RM1699_with_installation_2.jpg',
    ],
    videos: [
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894169771_jbwcgq_Digital_meter___RM1699_with_installation_3.mp4',
    ],
    tagline: 'A cleaner instrument upgrade.',
    description:
      'Digital meter upgrade based on the uploaded product catalog.',
    features: ['Digital Display', 'Installation Optional', 'BMW Interior Upgrade', 'Modern Cluster Look'],
    specs: [
      { label: 'Category', value: 'Digital meter' },
      { label: 'Price', value: 'RM1599' },
      { label: 'Media', value: 'Images and video available' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    fitment: 'Model check required',
  },
  {
    id: '12',
    name: 'HF Digital Meter',
    price: 2399,
    category: 'Digital Meter',
    image: 'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/f4ebe75a6958-1780894170748_73sfk9_HF_Digital_Meter___RM2499_1.jpg',
    images: [
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/e286ebde802e-1780894171871_ygs74f_HF_Digital_Meter___RM2499_2.jpg',
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/269eaf8f74af-1780894172399_6nqejb_HF_Digital_Meter___RM2499_3.jpg',
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/825f0f6b5164-1780894173819_ucxzkb_HF_Digital_Meter___RM2499_4.jpg',
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/4d1866f57b21-1780894174608_p6mjg1_HF_Digital_Meter___RM2499_5.jpg',
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/d1715db96832-1780894175271_rk89s7_HF_Digital_Meter___RM2499_6.jpg',
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/c97cfad9c87a-1780894176950_e7y7nr_HF_Digital_Meter___RM2499_7.jpg',
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/f4ebe75a6958-1780894170748_73sfk9_HF_Digital_Meter___RM2499_1.jpg',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894178210_v1wc7d_HF_Digital_Meter___RM2499_8.jpeg',
    ],
    tagline: 'HF cluster upgrade.',
    description:
      'HF digital meter upgrade with multiple product views from the uploaded catalog.',
    features: ['HF Digital Display', 'BMW Interior Upgrade', 'Modern Cluster Look', 'Multiple Product Views'],
    specs: [
      { label: 'Category', value: 'HF digital meter' },
      { label: 'Price', value: 'RM2399' },
      { label: 'Images', value: '8 catalog images' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    hotSelling: true,
    fitment: 'Model check required',
  },
  {
    id: '13',
    name: 'M-Performance Alcantara Steering',
    price: 999,
    category: 'Alcantara Steering',
    image: 'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/36447bb70872-1780894179685_w431ji_M_Performance_Alcantara_Steering_RM999.jpg',
    images: [
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/36447bb70872-1780894179685_w431ji_M_Performance_Alcantara_Steering_RM999.jpg',
    ],
    tagline: 'M-Performance texture and grip.',
    description:
      'M-Performance Alcantara steering option for BMW interiors with a more tactile motorsport-style finish.',
    features: ['Alcantara Finish', 'M-Performance Style', 'BMW Steering Upgrade', 'Tactile Grip'],
    specs: [
      { label: 'Finish', value: 'Alcantara' },
      { label: 'Style', value: 'M-Performance' },
      { label: 'Price', value: 'RM999' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    hotSelling: true,
    fitment: 'Model check required',
  },
  {
    id: '14',
    name: 'M3 Flat Bottom Customized Red',
    price: 849,
    category: 'Flat Bottom',
    image: 'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894182664_al66j1_M3_Flat_Bottom_Customized_Red___RM849.jpeg',
    images: [
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894182664_al66j1_M3_Flat_Bottom_Customized_Red___RM849.jpeg',
    ],
    tagline: 'Flat bottom with red customization.',
    description:
      'M3 flat bottom steering wheel with red customization for BMW owners who want a more expressive cabin accent.',
    features: ['Flat Bottom', 'Red Custom Finish', 'M3 Style', 'BMW Steering Upgrade'],
    specs: [
      { label: 'Style', value: 'M3 flat bottom' },
      { label: 'Finish', value: 'Customized red' },
      { label: 'Price', value: 'RM849' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    fitment: 'Model check required',
  },
  {
    id: '15',
    name: 'M3/M6 Carbon Fibre Steering',
    price: 1099,
    category: 'Carbon Fibre',
    image: 'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/03b8314a969b-1780894184420_8l2x0w_M3_M6_Carbon_Fibre_Steering___RM1099.jpg',
    images: [
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/03b8314a969b-1780894184420_8l2x0w_M3_M6_Carbon_Fibre_Steering___RM1099.jpg',
    ],
    tagline: 'Carbon fibre for M3/M6 style cabins.',
    description:
      'M3/M6 carbon fibre steering option from the uploaded catalog, priced as a standalone steering wheel product.',
    features: ['Carbon Fibre', 'M3/M6 Style', 'BMW Steering Upgrade', 'Sport Interior'],
    specs: [
      { label: 'Style', value: 'M3/M6' },
      { label: 'Finish', value: 'Carbon fibre' },
      { label: 'Price', value: 'RM1099' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    hotSelling: true,
    fitment: 'Model check required',
  },
  {
    id: '16',
    name: 'M3/M6 Carbon Fibre Steering [Black]',
    price: 1149,
    category: 'Carbon Fibre',
    image: 'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/a60be6fc2195-1780894185752_4ong6o_M3_M6_Carbon_Fibre_Steering__Black____RM1149.jpg',
    images: [
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/a60be6fc2195-1780894185752_4ong6o_M3_M6_Carbon_Fibre_Steering__Black____RM1149.jpg',
    ],
    tagline: 'Carbon fibre with black details.',
    description:
      'Black M3/M6 carbon fibre steering option for a darker and more aggressive interior finish.',
    features: ['Carbon Fibre', 'Black Finish', 'M3/M6 Style', 'BMW Steering Upgrade'],
    specs: [
      { label: 'Style', value: 'M3/M6' },
      { label: 'Finish', value: 'Carbon fibre black' },
      { label: 'Price', value: 'RM1149' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    fitment: 'Model check required',
  },
  {
    id: '17',
    name: 'M3/M6 Flat Bottom Steering',
    price: 799,
    category: 'Flat Bottom',
    image: 'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/7d0b4e01b7b5-1780894187184_0dtxg1_M3_M6_Flat_Bottom_Steering___RM799.jpg',
    images: [
      'https://agyuvnvyssyhjpupvslp.supabase.co/storage/v1/object/public/product-images/watermarked-v3/7d0b4e01b7b5-1780894187184_0dtxg1_M3_M6_Flat_Bottom_Steering___RM799.jpg',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913830218_l1msf3_t_silver_flat_799_M3_M6_Flat_Bottom_Steering__1.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913844392_a10nr0_t_silver_flat_799_M3_M6_Flat_Bottom_Steering__Remove_background_project_10.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913853936_xxm2be_t_silver_flat_799_M3_M6_Flat_Bottom_Steering__Remove_background_project_7.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780914142613_77jviv_t_silver_flat_799_M3_M6_Flat_Bottom_Steering__Remove_background_project_8.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780914158961_p278hw_t_silver_flat_799_M3_M6_Flat_Bottom_Steering__Remove_background_project_9.png',
    ],
    tagline: 'Flat bottom M3/M6 style.',
    description:
      'M3/M6 flat bottom steering wheel from the uploaded catalog with a sportier steering wheel profile.',
    features: ['Flat Bottom', 'M3/M6 Style', 'BMW Steering Upgrade', 'Sport Interior'],
    specs: [
      { label: 'Style', value: 'M3/M6' },
      { label: 'Shape', value: 'Flat bottom' },
      { label: 'Price', value: 'RM799' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    fitment: 'Model check required',
  },
  {
    id: '18',
    name: 'M3/M6 Flat Bottom Steering [Black]',
    price: 799,
    category: 'Flat Bottom',
    image: 'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894188699_1zpzej_M3_M6_Flat_Bottom_Steering__Black____RM799.jpeg',
    images: [
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894188699_1zpzej_M3_M6_Flat_Bottom_Steering__Black____RM799.jpeg',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913731384_d0v8k8_t_black_flat_799_M3_M6_Flat_Bottom_Steering_Black__Remove_background_project_2.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913741338_jya243_t_black_flat_799_M3_M6_Flat_Bottom_Steering_Black__Remove_background_project_3.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913757910_uwtze3_t_black_flat_799_M3_M6_Flat_Bottom_Steering_Black__Remove_background_project_4.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913766737_ylldhl_t_black_flat_799_M3_M6_Flat_Bottom_Steering_Black__Remove_background_project_5.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913777795_pwkq93_t_black_flat_799_M3_M6_Flat_Bottom_Steering_Black__Remove_background_project_6.png',
    ],
    tagline: 'Flat bottom, darker finish.',
    description:
      'Black M3/M6 flat bottom steering wheel for a stealthier BMW interior upgrade.',
    features: ['Flat Bottom', 'Black Finish', 'M3/M6 Style', 'BMW Steering Upgrade'],
    specs: [
      { label: 'Style', value: 'M3/M6' },
      { label: 'Shape', value: 'Flat bottom black' },
      { label: 'Price', value: 'RM799' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    fitment: 'Model check required',
  },
  {
    id: '19',
    name: 'M3/M6 Steering',
    price: 649,
    category: 'Full Leather',
    image: 'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894189574_t4qsms_M3_M6_Steering___RM649.jpeg',
    images: [
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894189574_t4qsms_M3_M6_Steering___RM649.jpeg',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913785412_x93m7b_t_silver_M3_M6_649__Remove_background_project_17.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913797625_5n2kfb_t_silver_M3_M6_649__Remove_background_project_18.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913805782_a54yis_t_silver_M3_M6_649__Remove_background_project_19.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913813471_ypjkfs_t_silver_M3_M6_649__Remove_background_project_20.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913822522_mlwni0_t_silver_M3_M6_649__Remove_background_project_21.png',
    ],
    tagline: 'Classic M3/M6 steering style.',
    description:
      'M3/M6 steering option from the uploaded product catalog, positioned as a classic steering wheel upgrade.',
    features: ['M3/M6 Style', 'BMW Steering Upgrade', 'Classic Shape', 'Interior Refresh'],
    specs: [
      { label: 'Style', value: 'M3/M6' },
      { label: 'Finish', value: 'Standard' },
      { label: 'Price', value: 'RM649' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    fitment: 'Model check required',
  },
  {
    id: '20',
    name: 'M3/M6 Steering [Black]',
    price: 699,
    category: 'Full Leather',
    image: 'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894190604_32ftpv_M3_M6_Steering__Black____RM699.jpeg',
    images: [
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780894190604_32ftpv_M3_M6_Steering__Black____RM699.jpeg',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913616952_es1g4d_t_black_699_M3_M6_Steering_Black__Gemini_Generated_Image_dbvdzzdbvdzzdbvd.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913676680_ifvndl_t_black_699_M3_M6_Steering_Black__Remove_background_project_22.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913698370_y0uzmr_t_black_699_M3_M6_Steering_Black__Remove_background_project_23.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913705787_yqiqsw_t_black_699_M3_M6_Steering_Black__Remove_background_project_24.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913714729_8mw46l_t_black_699_M3_M6_Steering_Black__Remove_background_project_25.png',
      'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1780913723931_mjar49_t_black_699_M3_M6_Steering_Black__Remove_background_project_26.png',
    ],
    tagline: 'Classic M3/M6 shape in black.',
    description:
      'Black M3/M6 steering wheel option from the uploaded catalog for a cleaner dark interior look.',
    features: ['M3/M6 Style', 'Black Finish', 'BMW Steering Upgrade', 'Interior Refresh'],
    specs: [
      { label: 'Style', value: 'M3/M6' },
      { label: 'Finish', value: 'Black' },
      { label: 'Price', value: 'RM699' },
      { label: 'Fitment', value: 'Verify by model' },
    ],
    instagramReels: [],
    tiktokVideos: [],
    fitment: 'Model check required',
  },
];

export const products: Product[] = catalogProducts.map((product) => ({
  ...product,
  slug: slugify(product.name) || product.id,
  sortOrder: Number(product.id) || 999,
  tags: product.tags ?? [product.category],
  specs: [...product.specs, installationSpec],
}));
