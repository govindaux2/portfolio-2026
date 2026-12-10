export const devices = [
  {
    id: 'iphone-17',
    label: 'iPhone 17',
    family: 'phone',
    width: 402,
    height: 874,
    radius: 55,
    safeTop: 62,
    safeBottom: 34,
    inset: 16,
  },
  {
    id: 'iphone-17-pro',
    label: 'iPhone 17 Pro',
    family: 'phone',
    width: 402,
    height: 874,
    radius: 55,
    safeTop: 62,
    safeBottom: 34,
    inset: 16,
  },
  {
    id: 'ipad-mini',
    label: 'iPad Mini',
    family: 'ipad',
    width: 744,
    height: 1133,
    radius: 18,
    safeTop: 24,
    safeBottom: 20,
    inset: 20,
  },
  {
    id: 'ipad-13',
    label: 'iPad 13-inch',
    family: 'ipad',
    width: 1032,
    height: 1376,
    radius: 28,
    safeTop: 24,
    safeBottom: 20,
    inset: 24,
  },
] as const;

export type DeviceId = (typeof devices)[number]['id'];
export type DeviceFamily = (typeof devices)[number]['family'];

export function isDeviceId(value: string | null): value is DeviceId {
  return devices.some((device) => device.id === value);
}
