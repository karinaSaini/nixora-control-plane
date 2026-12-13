import { DeviceAuthorization } from "@/components/auth/device-authorization";

export default function AuthorizeDevicePage() {
  return <DeviceAuthorization initialStatus="pending" />;
}
