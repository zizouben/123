import { Printer } from '../types';

// Empty default array - No fake pre-saved printers
export const INITIAL_SAVED_PRINTERS: Printer[] = [];

// Clean regular desktop document printers for USB OTG connection testing
export const AVAILABLE_USB_TEMPLATES: Omit<Printer, 'lastConnected' | 'isConnected' | 'isDefault'>[] = [
  {
    id: 'hp_deskjet_2700',
    name: 'HP DeskJet / LaserJet Pro (A4/Letter)',
    manufacturer: 'HP Inc. (Hewlett-Packard)',
    vendorId: 0x03f0,
    productId: 0x002a,
    serialNumber: 'HP-USB-DOC-2700',
    connectionType: 'USB OTG Direct',
    isFavorite: true,
    notes: 'Standard desktop USB document printer (Supports A4, Letter, Legal)',
    driverType: 'ANDROID_PRINT',
    paperWidthMm: 210,
  },
  {
    id: 'canon_pixma_ts',
    name: 'Canon PIXMA / imageCLASS (Document & Photo)',
    manufacturer: 'Canon Inc.',
    vendorId: 0x04a9,
    productId: 0x17b3,
    serialNumber: 'CANON-USB-DOC-TS',
    connectionType: 'USB OTG Direct',
    isFavorite: true,
    notes: 'Multifunction desktop Inkjet / Laser printer (Color & Mono)',
    driverType: 'ANDROID_PRINT',
    paperWidthMm: 210,
  },
  {
    id: 'epson_ecotank_l',
    name: 'Epson EcoTank / WorkForce (High-Speed Doc)',
    manufacturer: 'Seiko Epson Corp.',
    vendorId: 0x04b8,
    productId: 0x0005,
    serialNumber: 'EPSON-DOC-ECO-L',
    connectionType: 'USB OTG Direct',
    isFavorite: false,
    notes: 'High volume office document printer (A4/Letter/A5)',
    driverType: 'ANDROID_PRINT',
    paperWidthMm: 210,
  },
  {
    id: 'brother_hl_series',
    name: 'Brother HL / MFC Laser Printer',
    manufacturer: 'Brother Industries, Ltd.',
    vendorId: 0x04f9,
    productId: 0x0042,
    serialNumber: 'BROTHER-USB-HL-LASER',
    connectionType: 'USB OTG Direct',
    isFavorite: false,
    notes: 'Fast office monochrome/color laser document printer',
    driverType: 'ANDROID_PRINT',
    paperWidthMm: 210,
  }
];
