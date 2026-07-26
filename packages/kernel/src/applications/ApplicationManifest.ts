export interface ApplicationManifest {
    id: string;
    name: string;
    version: string;
    description?: string;
    icon?: React.ComponentType;
    component: React.ComponentType;
}
